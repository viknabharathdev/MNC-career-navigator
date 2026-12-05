import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import { createApp } from '../src/app.js';
import { connectDatabase } from '../src/config/database.js';
import { configureAccounts } from '../src/account/configuration.js';

const fixture = {
  NODE_ENV: 'test', AUTH_MODE: 'fixture', AUTH_ORIGIN: 'https://review.example',
  AUTH_STATE_KEY: '2'.repeat(64), AUTH_SMS_DAILY_LIMIT: '50',
  AUTH_FIXTURE_STUDENT_CODE: '123456', AUTH_FIXTURE_ADMIN_CODE: '654321',
  AUTH_FIXTURE_ADMIN_EMAIL: 'owner@example.test', AUTH_FIXTURE_ADMIN_PASSWORD: 'testing-only-passphrase'
};
const start = { phone: '9876543210', intent: 'signup', adult: true, consent: 'student-privacy-v1' };

async function setup(t, overrides = {}) {
  const db = await connectDatabase('sample');
  const accounts = await configureAccounts(db, { ...fixture, ...overrides });
  let time = 1_800_000_000_000;
  accounts.config.now = () => time;
  const server = createApp({ db, accounts }).listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(async () => {
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
    await db.close();
  });
  async function call(path, method = 'GET', data, cookie, origin = fixture.AUTH_ORIGIN) {
    const headers = cookie ? { cookie: cookie.split(';', 1)[0] } : {};
    if (method !== 'GET') Object.assign(headers, { 'content-type': 'application/json', 'x-career-request': '1', origin });
    const response = await fetch(`http://127.0.0.1:${server.address().port}/api${path}`,
      { method, headers, ...(method !== 'GET' && { body: JSON.stringify(data ?? {}) }) });
    return { status: response.status, value: await response.json(), cookie: response.headers.getSetCookie().at(-1) ?? null };
  }
  async function signup(phone) {
    const challenge = await call('/account/start', 'POST', { ...start, ...(phone && { phone }) });
    assert.equal(challenge.status, 200);
    return call('/account/verify', 'POST', { challenge: challenge.value.challenge, code: '123456' });
  }
  return { db, call, signup, tick: ms => { time += ms; } };
}

test('accounts are optional, and the production process rejects a fixture', async () => {
  const db = await connectDatabase('sample');
  try {
    assert.equal(await configureAccounts(db, {}), undefined);
    await assert.rejects(configureAccounts(db, { ...fixture, NODE_ENV: 'production' }), /explicit development/);
  } finally { await db.close(); }
});

test('guest access stays open and signup requires eligibility, consent and a valid number', async t => {
  const { call } = await setup(t);
  assert.equal((await call('/companies')).status, 200);
  assert.deepEqual((await call('/account/session')).value, { enabled: true, student: null });
  assert.equal((await call('/account/bookmarks')).status, 401);
  assert.equal((await call('/account/start', 'POST', { ...start, adult: false })).status, 400);
  assert.equal((await call('/account/start', 'POST', { ...start, consent: undefined })).status, 400);
  assert.equal((await call('/account/start', 'POST', { ...start, phone: '+9990000123' })).status, 400);
  assert.equal((await call('/account/start', 'POST', { ...start, role: 'SUPER_ADMIN' })).status, 400);
  assert.equal((await call('/account/start', 'POST', start, null, 'https://other.example')).status, 403);
});

test('OTP cooldown, expiry, invalid attempts and destination budget apply across phone formats', async t => {
  const { call, tick } = await setup(t);
  const begin = () => call('/account/start', 'POST', start);
  const first = (await begin()).value;
  const resend = challenge => call('/account/resend', 'POST', { challenge });
  const verify = (challenge, code) => call('/account/verify', 'POST', { challenge, code });
  assert.equal((await resend(first.challenge)).status, 429);
  assert.equal((await verify(first.challenge, '432100')).status, 401);
  tick(60_000);
  const second = await resend(first.challenge);
  assert.equal(second.status, 200);
  assert.equal((await verify(first.challenge, '123456')).status, 400);
  tick(180_001);
  assert.equal((await verify(second.value.challenge, '123456')).status, 400);
  const third = await call('/account/start', 'POST', { ...start, phone: '+91 98765 43210' });
  assert.equal(third.status, 200);
  assert.equal((await begin()).status, 429);
  for (let count = 0; count < 5; count++) {
    assert.equal((await verify(third.value.challenge, '432100')).status, 401);
  }
  assert.equal((await verify(third.value.challenge, '123456')).status, 400);
});

test('signup, session rotation, international signup and existing student login work', async t => {
  const { call, signup } = await setup(t);
  const login = { phone: start.phone, intent: 'login' };
  const unknown = await call('/account/start', 'POST', login);
  assert.equal((await call('/account/verify', 'POST', { challenge: unknown.value.challenge, code: '123456' })).status, 403);
  const created = await signup();
  assert.equal(created.status, 200);
  assert.match(created.cookie, /^__Host-career-student=.*Secure.*SameSite=Strict/);
  assert.equal((await call('/account/session', 'GET', null, created.cookie)).value.student.id, created.value.id);
  const returning = await call('/account/start', 'POST', login);
  const loggedIn = await call('/account/verify', 'POST', { challenge: returning.value.challenge, code: '123456' }, created.cookie);
  assert.equal(loggedIn.value.id, created.value.id);
  assert.equal((await call('/account/session', 'GET', null, created.cookie)).value.student, null);
  assert.equal((await signup('+44 7911 123456')).status, 200);
  assert.equal((await call('/account/logout', 'POST', {}, loggedIn.cookie)).status, 200);
  assert.equal((await call('/account/session', 'GET', null, loggedIn.cookie)).value.student, null);
});

test('bookmarks are scoped to the student and account deletion cascades', async t => {
  const { call, signup, db } = await setup(t);
  const student = await signup();
  const other = await signup('+44 7911 123456');
  assert.equal((await call('/account/profile', 'PUT', { name: 'Student' }, student.cookie)).value.displayName, 'Student');
  for (const [category, id] of [['companies', 'infosys'], ['roles', 'infosys-ceo'], ['resources', 'react-quick-start']]) {
    assert.equal((await call(`/account/bookmarks/${category}/${id}`, 'PUT', { saved: true }, student.cookie)).status, 200);
  }
  assert.equal((await call('/account/bookmarks', 'GET', null, student.cookie)).value.length, 3);
  assert.deepEqual((await call('/account/bookmarks', 'GET', null, other.cookie)).value, []);
  assert.equal((await call('/account/profile', 'DELETE', { confirmation: 'DELETE' }, student.cookie)).status, 200);
  assert.equal((await db.query('SELECT COUNT(*) AS count FROM student_bookmarks'))[0].count, 0);
  assert.equal((await call('/account/bookmarks', 'GET', null, student.cookie)).status, 401);
});

test('administrator authentication requires the separate MFA challenge', async t => {
  const { call, signup } = await setup(t);
  const student = await signup();
  assert.equal((await call('/admin/auth/session', 'GET', null, student.cookie)).value.admin, null);
  const login = await call('/admin/auth/login', 'POST', {
    email: fixture.AUTH_FIXTURE_ADMIN_EMAIL, password: fixture.AUTH_FIXTURE_ADMIN_PASSWORD
  });
  assert.equal(login.value.stage, 'SOFTWARE_TOKEN_MFA');
  assert.equal(login.cookie, null);
  assert.equal((await call('/admin/auth/verify', 'POST', { challenge: login.value.challenge, answer: '123456' })).status, 401);
  const admin = await call('/admin/auth/verify', 'POST', { challenge: login.value.challenge, answer: '654321' });
  assert.equal(admin.value.admin.role, 'SUPER_ADMIN');
  assert.equal((await call('/admin/auth/session', 'GET', null, admin.cookie)).value.admin.role, 'SUPER_ADMIN');
  assert.equal((await call('/account/session', 'GET', null, admin.cookie)).value.student, null);
  assert.equal((await call('/admin/auth/logout', 'POST', {}, admin.cookie)).status, 200);
  assert.equal((await call('/admin/auth/session', 'GET', null, admin.cookie)).value.admin, null);
});
