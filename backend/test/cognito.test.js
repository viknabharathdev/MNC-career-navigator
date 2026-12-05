import assert from 'node:assert/strict';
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
  const provider = await cognitoProvider(config);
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
  const provider = await cognitoProvider(config);
  try {
    const state = await provider.startAdmin('owner@example.test', 'locally-verified-password');
    assert.equal(state.setupKey, 'local-secret-key');
    assert.equal((await provider.finishAdmin(state, '654321')).identity.role, 'SUPER_ADMIN');
    assert.deepEqual(stages, ['InitiateAuthCommand','AssociateSoftwareTokenCommand','VerifySoftwareTokenCommand','RespondToAuthChallengeCommand','RevokeTokenCommand']);
  } finally { provider.close(); }
});

test('Cognito rejects optional admin MFA and password-only authentication results', async t => {
  await t.test('startup rejects an optional pool', async context => {
    providerFixture(context, () => assert.fail('Unexpected auth call'), { ...adminMfa, MfaConfiguration: 'OPTIONAL' });
    await assert.rejects(cognitoProvider(config), /must enforce authenticator MFA/);
  });
  await t.test('startup rejects administrator self-registration', async context => {
    providerFixture(context, () => assert.fail('Unexpected auth call'), adminMfa, false);
    await assert.rejects(cognitoProvider(config), /must disable self-registration/);
  });
  await t.test('login rejects tokens returned before any TOTP challenge', async context => {
    providerFixture(context, () => tokens);
    const provider = await cognitoProvider(config);
    try { await assert.rejects(provider.startAdmin('owner@example.test', 'password-only'), { status: 401 }); }
    finally { provider.close(); }
  });
});
