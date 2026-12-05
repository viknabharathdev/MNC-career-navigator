import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createServer as createHttp2Server } from 'node:http2';
import { once } from 'node:events';
import { test } from 'node:test';
import { connectDatabase } from '../src/config/database.js';
import { cloudServices, validateFreePilot } from '../src/services/cloud.js';

test('free pilot allows optional admin Cognito and rejects billable integrations before startup', () => {
  const pilot = { FREE_PILOT: 'true', AUTH_MODE: 'cognito', STUDENT_AUTH_ENABLED: 'false', LOCATION_ENABLED: 'false' };
  assert.doesNotThrow(() => validateFreePilot(pilot));
  const integrations = { STUDENT_AUTH_ENABLED: 'true', LOCATION_ENABLED: 'true', BEDROCK_MODEL_ID: 'model',
    DB_SECRET_ARN: 'catalogue-secret', ADMIN_DB_SECRET_ARN: 'admin-secret', STUDENT_DB_SECRET_ARN: 'student-secret' };
  for (const [key, value] of Object.entries(integrations)) {
    assert.throws(() => validateFreePilot({ ...pilot, [key]: value }), new RegExp(key));
  }
  assert.doesNotThrow(() => validateFreePilot(integrations));
  assert.throws(() => validateFreePilot({ FREE_PILOT: 'yes' }), /must be true or false/);
});

test('AWS adapters use local Bedrock, Places and Secrets Manager fixtures', async () => {
  for (const name of ['AWS_PROFILE', 'AWS_DEFAULT_PROFILE', 'AWS_SESSION_TOKEN']) delete process.env[name];
  const requests = [];
  let secretString = JSON.stringify({ username: 'fixture-reader', password: 'fixture-only' });
  async function reply(req, res) {
    let raw = '';
    for await (const part of req) raw += part;
    requests.push({ url: req.url, body: JSON.parse(raw) });
    res.setHeader('Content-Type', 'application/json');

    if (req.url.includes('/converse')) {
      res.end(JSON.stringify({
        output: { message: { role: 'assistant', content: [{ text: '["known","unknown","known"]' }] } },
        stopReason: 'end_turn',
        usage: { inputTokens: 1, outputTokens: 1, totalTokens: 2 },
        metrics: { latencyMs: 1 }
      }));
    } else if (req.url.includes('/geocode')) {
      res.end(JSON.stringify({
        ResultItems: [{ Title: 'Fixture Office', Position: [77.6, 12.97], Address: { Locality: 'Fixture' } }]
      }));
    } else {
      res.end(JSON.stringify({ SecretString: secretString }));
    }
  }
  const placesAndSecrets = createServer(reply).listen(0, '127.0.0.1');
  const bedrock = createHttp2Server(reply).listen(0, '127.0.0.1');
  await Promise.all([once(placesAndSecrets, 'listening'), once(bedrock, 'listening')]);
  const endpoint = server => `http://127.0.0.1:${server.address().port}`;
  Object.assign(process.env, {
    AWS_REGION: 'ap-south-1',
    AWS_ACCESS_KEY_ID: 'LOCALONLY',
    AWS_SECRET_ACCESS_KEY: 'LOCALONLY',
    AWS_ENDPOINT_URL_BEDROCK_RUNTIME: endpoint(bedrock),
    AWS_ENDPOINT_URL_GEO_PLACES: endpoint(placesAndSecrets),
    AWS_ENDPOINT_URL_SECRETS_MANAGER: endpoint(placesAndSecrets),
    AWS_EC2_METADATA_DISABLED: 'true',
    DB_SECRET_ARN: 'fixture-secret'
  });
  const cloud = cloudServices({ AWS_REGION: 'ap-south-1', BEDROCK_MODEL_ID: 'fixture-model', LOCATION_ENABLED: 'true' });
  try {
    const disabled = cloudServices({});
    assert.equal(disabled.selectMatches, undefined);
    assert.equal(disabled.lookupPlace, undefined);
    assert.deepEqual(await cloud.selectMatches('question', [{ key: 'known' }]), ['known']);
    assert.match(requests[0].url, /converse/);
    const [location] = await cloud.lookupPlace('Fixture Office');
    assert.match(requests[1].url, /geocode/i);
    assert.deepEqual([location.lat, location.lng], [12.97, 77.6]);
    assert.equal(location.attribution, 'Amazon Location Service');
    const database = await connectDatabase('mysql');
    await database.close();
    assert.equal(requests[2].body.SecretId, 'fixture-secret');
    secretString = 'private01';
    await assert.rejects(connectDatabase('mysql'), error => {
      assert.equal(error.message, 'The database secret must contain valid JSON.');
      assert.doesNotMatch(error.stack, /private01/);
      return true;
    });
    secretString = '{"username":"fixture-reader"}';
    await assert.rejects(connectDatabase('mysql'), /must contain a username and password/);
  } finally {
    cloud.close();
    const closed = [once(placesAndSecrets, 'close'), once(bedrock, 'close')];
    placesAndSecrets.close();
    bedrock.close();
    await Promise.all(closed);
  }
});

test('production MySQL requires hostname verification even when accounts are disabled', async () => {
  await assert.rejects(connectDatabase('mysql', { NODE_ENV: 'production', AUTH_MODE: 'disabled' }),
    /Production MySQL requires DB_SSL_VERIFY_IDENTITY=true/);
  await assert.rejects(connectDatabase('mysql', { NODE_ENV: 'production', DB_SSL_VERIFY_IDENTITY: 'true' }),
    /DB_SSL_CA_PATH is required/);
});

test('MySQL rejects identity verification without a CA certificate', async () => {
  const previousCa = process.env.DB_SSL_CA_PATH;
  const previousIdentity = process.env.DB_SSL_VERIFY_IDENTITY;
  try {
    delete process.env.DB_SSL_CA_PATH;
    process.env.DB_SSL_VERIFY_IDENTITY = 'true';
    await assert.rejects(connectDatabase('mysql'), /DB_SSL_CA_PATH is required/);
  } finally {
    if (previousCa === undefined) delete process.env.DB_SSL_CA_PATH;
    else process.env.DB_SSL_CA_PATH = previousCa;
    if (previousIdentity === undefined) delete process.env.DB_SSL_VERIFY_IDENTITY;
    else process.env.DB_SSL_VERIFY_IDENTITY = previousIdentity;
  }
});

test('MySQL hostname verification rejects literal IP endpoints', async () => {
  for (const host of ['127.0.0.1', '::1']) {
    await assert.rejects(connectDatabase('mysql', {
      DB_HOST: host, DB_SSL_CA_PATH: '/unused/ca.pem', DB_SSL_VERIFY_IDENTITY: 'true'
    }), /requires the database DNS hostname/);
  }
});
