import assert from 'node:assert/strict';
import { generateKeyPairSync, sign } from 'node:crypto';
import test from 'node:test';
import { CognitoIdentityProviderClient } from '@aws-sdk/client-cognito-identity-provider';
import { CognitoJwtVerifier } from 'aws-jwt-verify';
import { cognitoProvider } from '../src/account/provider.js';

const config = {
  AWS_REGION: 'ap-south-1', STUDENT_USER_POOL_ID: 'ap-south-1_StudentPool', ADMIN_USER_POOL_ID: 'ap-south-1_AdminPool',
  STUDENT_CLIENT_ID: 'student-fixture', STUDENT_CLIENT_SECRET: 'local-fixture-secret',
  ADMIN_CLIENT_ID: 'admin-fixture', ADMIN_CLIENT_SECRET: 'local-admin-secret'
};
const studentPool = {
  MfaConfiguration: 'OFF',
  UsernameAttributes: ['phone_number'], Policies: { SignInPolicy: { AllowedFirstAuthFactors: ['SMS_OTP'] } }
};
const adminMfa = { MfaConfiguration: 'ON', SoftwareTokenMfaConfiguration: { Enabled: true } };
const tokens = { AuthenticationResult: { AccessToken: 'signed-token-fixture', RefreshToken: 'refresh-token-fixture' } };

function providerFixture(t, operation, mfa = adminMfa, adminCreateOnly = true) {
  t.mock.method(CognitoIdentityProviderClient.prototype, 'send', async command => {
    const name = command.constructor.name;
    if (name === 'DescribeUserPoolCommand') {
      if (command.input.UserPoolId === config.ADMIN_USER_POOL_ID) {
        return { UserPool: { AdminCreateUserConfig: { AllowAdminCreateUserOnly: adminCreateOnly } } };
      }
      assert.equal(command.input.UserPoolId, config.STUDENT_USER_POOL_ID);
      return { UserPool: studentPool };
    }
    if (name === 'GetUserPoolMfaConfigCommand') {
      assert.equal(command.input.UserPoolId, config.ADMIN_USER_POOL_ID);
      return mfa;
    }
    return operation(name, command.input);
  });
  t.mock.method(CognitoJwtVerifier, 'create', options => ({
    async verify(token) {
      assert.equal(token, 'signed-token-fixture');
      assert.equal(options.tokenUse, 'access');
      const admin = options.userPoolId === config.ADMIN_USER_POOL_ID;
      assert.equal(options.clientId, admin ? config.ADMIN_CLIENT_ID : config.STUDENT_CLIENT_ID);
      return { sub: admin ? 'admin-subject' : 'student-subject', username: 'verified-user',
        'cognito:groups': ['SUPER_ADMIN'] };
    }
  }));
}

test('Cognito signup confirms phone proof and consumes the confirmation session without asking for a password', async t => {
  const phone = '+919876543210';
  const calls = [];
  providerFixture(t, (name, input) => {
    calls.push(name);
    if (name === 'SignUpCommand') {
      assert.equal(input.Username, phone);
      assert.equal(input.Password, undefined);
      assert.ok(input.SecretHash);
      return { CodeDeliveryDetails: { DeliveryMedium: 'SMS' } };
    }
    if (name === 'ConfirmSignUpCommand') {
      assert.equal(input.Username, phone);
      assert.equal(input.ConfirmationCode, '123456');
      return { Session: 'confirmation-session' };
    }
    if (name === 'InitiateAuthCommand') {
      assert.equal(input.AuthFlow, 'USER_AUTH');
      assert.equal(input.Session, 'confirmation-session');
      assert.ok(input.AuthParameters.SECRET_HASH);
      return tokens;
    }
    assert.equal(name, 'RevokeTokenCommand');
    assert.equal(input.ClientId, config.STUDENT_CLIENT_ID);
    return {};
  });
  const provider = await cognitoProvider(config, true);
  try {
    const identity = await provider.finishStudent(await provider.startStudent(phone, true), '123456');
    assert.deepEqual(identity, { sub: 'student-subject', providerName: 'verified-user', role: 'STUDENT' });
    assert.deepEqual(calls, ['SignUpCommand','ConfirmSignUpCommand','InitiateAuthCommand','RevokeTokenCommand']);
  } finally { provider.close(); }
});

test('Cognito administrator MFA setup completes before a privileged identity is accepted', async t => {
  const stages = [];
  providerFixture(t, (name, input) => {
    stages.push(name);
    if (name === 'InitiateAuthCommand') {
      assert.equal(input.AuthFlow, 'USER_PASSWORD_AUTH');
      assert.equal(input.ClientId, config.ADMIN_CLIENT_ID);
      return { Session: 'mfa-setup-session', ChallengeName: 'MFA_SETUP', ChallengeParameters: { USER_ID_FOR_SRP: 'owner-subject' } };
    }
    if (name === 'AssociateSoftwareTokenCommand') {
      assert.equal(input.Session, 'mfa-setup-session');
      return { Session: 'associate-session', SecretCode: 'local-secret-key' };
    }
    if (name === 'VerifySoftwareTokenCommand') {
      assert.deepEqual(input, { Session: 'associate-session', UserCode: '654321' });
      return { Status: 'SUCCESS', Session: 'verified-session' };
    }
    if (name === 'RespondToAuthChallengeCommand') {
      assert.equal(input.ChallengeName, 'MFA_SETUP');
      assert.equal(input.Session, 'verified-session');
      assert.equal(input.ChallengeResponses.USERNAME, 'owner-subject');
      return tokens;
    }
    assert.equal(name, 'RevokeTokenCommand');
    assert.equal(input.ClientId, config.ADMIN_CLIENT_ID);
    return {};
  });
  const provider = await cognitoProvider(config, true);
  try {
    const state = await provider.startAdmin('owner@example.test', 'locally-verified-password');
    assert.equal(state.setupKey, 'local-secret-key');
    assert.equal((await provider.finishAdmin(state, '654321')).identity.role, 'SUPER_ADMIN');
    assert.deepEqual(stages, ['InitiateAuthCommand','AssociateSoftwareTokenCommand','VerifySoftwareTokenCommand','RespondToAuthChallengeCommand','RevokeTokenCommand']);
  } finally { provider.close(); }
});

test('administrator-only Cognito uses the admin pool and TOTP without a student configuration', async t => {
  const adminConfig = {
    AWS_REGION: config.AWS_REGION, ADMIN_USER_POOL_ID: config.ADMIN_USER_POOL_ID,
    ADMIN_CLIENT_ID: config.ADMIN_CLIENT_ID, ADMIN_CLIENT_SECRET: config.ADMIN_CLIENT_SECRET
  };
  let adminPoolSms;
  const calls = [];
  t.mock.method(CognitoIdentityProviderClient.prototype, 'send', async command => {
    const name = command.constructor.name;
    calls.push(name);
    const { input } = command;
    if (name === 'GetUserPoolMfaConfigCommand') {
      assert.equal(input.UserPoolId, config.ADMIN_USER_POOL_ID);
      return adminMfa;
    }
    if (name === 'DescribeUserPoolCommand') {
      assert.equal(input.UserPoolId, config.ADMIN_USER_POOL_ID);
      return { UserPool: { AdminCreateUserConfig: { AllowAdminCreateUserOnly: true }, SmsConfiguration: adminPoolSms } };
    }
    assert.equal(input.ClientId, config.ADMIN_CLIENT_ID);
    if (name === 'InitiateAuthCommand') {
      assert.equal(input.AuthFlow, 'USER_PASSWORD_AUTH');
      return { Session: 'mfa-session', ChallengeName: 'SOFTWARE_TOKEN_MFA' };
    }
    if (name === 'RespondToAuthChallengeCommand') {
      assert.equal(input.ChallengeName, 'SOFTWARE_TOKEN_MFA');
      return tokens;
    }
    assert.equal(name, 'RevokeTokenCommand');
    return {};
  });
  t.mock.method(CognitoJwtVerifier, 'create', options => {
    assert.equal(options.userPoolId, config.ADMIN_USER_POOL_ID);
    return { verify: async () => ({ sub: 'editor', username: 'editor', 'cognito:groups': ['ADMIN'] }) };
  });
  const provider = await cognitoProvider(adminConfig, false);
  try {
    assert.equal(provider.startStudent, undefined);
    assert.equal(provider.finishStudent, undefined);
    assert.equal(provider.deleteStudent, undefined);
    const mfa = await provider.startAdmin('editor@example.test', 'password-from-admin');
    assert.equal((await provider.finishAdmin(mfa, '402058')).identity.role, 'ADMIN');
    assert.deepEqual(calls, ['GetUserPoolMfaConfigCommand', 'DescribeUserPoolCommand', 'InitiateAuthCommand',
      'RespondToAuthChallengeCommand', 'RevokeTokenCommand']);
  } finally { provider.close(); }
  adminPoolSms = { SnsCallerArn: 'arn:aws:iam::123456789012:role/example-sms-role' };
  await assert.rejects(cognitoProvider(adminConfig, false), /must not configure SMS/);
});

test('Cognito rejects optional admin MFA and password-only authentication results', async t => {
  await t.test('startup rejects an optional pool', async context => {
    providerFixture(context, () => assert.fail('Unexpected auth call'), { ...adminMfa, MfaConfiguration: 'OPTIONAL' });
    await assert.rejects(cognitoProvider(config, true), /must enforce authenticator MFA/);
  });
  await t.test('startup rejects administrator self-registration', async context => {
    providerFixture(context, () => assert.fail('Unexpected auth call'), adminMfa, false);
    await assert.rejects(cognitoProvider(config, true), /must disable self-registration/);
  });
  await t.test('login rejects tokens returned before any TOTP challenge', async context => {
    providerFixture(context, () => tokens);
    const provider = await cognitoProvider(config, true);
    try { await assert.rejects(provider.startAdmin('owner@example.test', 'password-only'), { status: 401 }); }
    finally { provider.close(); }
  });
});

test('Cognito verifies signed admin access tokens before accepting group claims', async t => {
  const { publicKey, privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const jwk = { ...publicKey.export({ format: 'jwk' }), kid: 'test-key', alg: 'RS256', use: 'sig' };
  const issuer = `https://cognito-idp.${config.AWS_REGION}.amazonaws.com/${config.ADMIN_USER_POOL_ID}`;
  const claims = { iss: issuer, client_id: config.ADMIN_CLIENT_ID, token_use: 'access',
    exp: Math.floor(Date.now() / 1000) + 60, sub: 'owner-subject', username: 'owner',
    'cognito:groups': ['SUPER_ADMIN'] };
  const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url');
  function jwt(overrides = {}) {
    const data = encode({ kid: jwk.kid, alg: 'RS256' }) + '.' + encode({ ...claims, ...overrides });
    return data + '.' + sign('RSA-SHA256', Buffer.from(data), privateKey).toString('base64url');
  }
  const createVerifier = CognitoJwtVerifier.create.bind(CognitoJwtVerifier);
  t.mock.method(CognitoJwtVerifier, 'create', options => {
    const verifier = createVerifier(options);
    verifier.cacheJwks({ keys: [jwk] });
    return verifier;
  });
  let accessToken;
  let revoked = 0;
  t.mock.method(CognitoIdentityProviderClient.prototype, 'send', async command => {
    switch (command.constructor.name) {
      case 'GetUserPoolMfaConfigCommand': return adminMfa;
      case 'DescribeUserPoolCommand': return { UserPool: command.input.UserPoolId === config.STUDENT_USER_POOL_ID
        ? studentPool : { AdminCreateUserConfig: { AllowAdminCreateUserOnly: true } } };
      case 'RespondToAuthChallengeCommand': return { AuthenticationResult: { AccessToken: accessToken, RefreshToken: 'local-fixture' } };
      case 'RevokeTokenCommand': revoked++; return {};
      default: assert.fail('Unexpected Cognito request');
    }
  });
  const provider = await cognitoProvider(config, true);
  const state = { stage: 'SOFTWARE_TOKEN_MFA', username: 'owner', session: 'local-fixture' };
  try {
    for (const overrides of [{ iss: 'https://other.example' }, { client_id: config.STUDENT_CLIENT_ID },
      { token_use: 'id' }, { exp: 1 }]) {
      accessToken = jwt(overrides);
      await assert.rejects(provider.finishAdmin(state, '654321'));
    }
    const [header, , signature] = jwt().split('.');
    accessToken = [header, encode({ ...claims, sub: 'other' }), signature].join('.');
    await assert.rejects(provider.finishAdmin(state, '654321'));
    assert.equal(revoked, 0);

    for (const groups of [[], ['former-SUPER_ADMIN'], 'former-SUPER_ADMIN']) {
      accessToken = jwt({ 'cognito:groups': groups });
      await assert.rejects(provider.finishAdmin(state, '654321'), { status: 401 });
    }
    accessToken = jwt();
    assert.equal((await provider.finishAdmin(state, '654321')).identity.role, 'SUPER_ADMIN');
    assert.equal(revoked, 4);
  } finally { provider.close(); }
});
