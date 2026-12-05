import { createHash, createHmac, scryptSync, timingSafeEqual } from 'node:crypto';
import {
  AdminDeleteUserCommand, AssociateSoftwareTokenCommand, CognitoIdentityProviderClient,
  ConfirmSignUpCommand, DescribeUserPoolCommand, GetUserPoolMfaConfigCommand, InitiateAuthCommand, ResendConfirmationCodeCommand,
  RespondToAuthChallengeCommand, RevokeTokenCommand, SignUpCommand, VerifySoftwareTokenCommand
} from '@aws-sdk/client-cognito-identity-provider';
import { CognitoJwtVerifier } from 'aws-jwt-verify';
import { RequestError } from './security.js';

const failed = () => new RequestError(401, 'The supplied credentials or code could not be verified.');
const temporary = () => new RequestError(503, 'Authentication is temporarily unavailable. Please try again later.');

export async function cognitoProvider(config, studentEnabled) {
  const { AWS_REGION: region, STUDENT_USER_POOL_ID: studentPool, ADMIN_USER_POOL_ID: adminPool,
    STUDENT_CLIENT_ID: studentClient, ADMIN_CLIENT_ID: adminClient,
    STUDENT_CLIENT_SECRET: studentSecret, ADMIN_CLIENT_SECRET: adminSecret } = config;
  if (!region || !adminPool || !adminClient || !adminSecret) {
    throw new Error('Configure the administrator Cognito pool and confidential client.');
  }
  if (studentEnabled && (!studentPool || !studentClient || !studentSecret ||
      studentPool === adminPool || studentClient === adminClient)) {
    throw new Error('Separate student and administrator Cognito pools and clients are required.');
  }
  const client = new CognitoIdentityProviderClient({ region });
  const send = command => client.send(command, { abortSignal: AbortSignal.timeout(8_000) });
  try {
    const [mfa, adminConfiguration, studentConfiguration] = await Promise.all([
      send(new GetUserPoolMfaConfigCommand({ UserPoolId: adminPool })),
      send(new DescribeUserPoolCommand({ UserPoolId: adminPool })),
      studentEnabled ? send(new DescribeUserPoolCommand({ UserPoolId: studentPool })) : undefined
    ]);
    if (mfa.MfaConfiguration !== 'ON' || !mfa.SoftwareTokenMfaConfiguration?.Enabled ||
        mfa.SmsMfaConfiguration || mfa.EmailMfaConfiguration) {
      throw new Error('Administrator Cognito pool must enforce authenticator MFA as its only factor.');
    }
    if (adminConfiguration.UserPool?.AdminCreateUserConfig?.AllowAdminCreateUserOnly !== true) {
      throw new Error('Administrator Cognito pool must disable self-registration.');
    }
    if (!studentEnabled && adminConfiguration.UserPool.SmsConfiguration) {
      throw new Error('Administrator Cognito pool must not configure SMS when student authentication is disabled.');
    }
    const pool = studentConfiguration?.UserPool;
    const firstFactors = pool?.Policies?.SignInPolicy?.AllowedFirstAuthFactors;
    if (studentEnabled && (pool?.MfaConfiguration !== 'OFF' || !pool.UsernameAttributes?.includes('phone_number') ||
        firstFactors?.length !== 1 || firstFactors[0] !== 'SMS_OTP')) {
      throw new Error('Use a dedicated student pool with phone sign-in, SMS_OTP as the only first factor and MFA disabled.');
    }
  } catch (error) {
    client.destroy();
    throw error;
  }
  const verifiers = {
    ...(studentEnabled && { student: CognitoJwtVerifier.create({ userPoolId: studentPool, tokenUse: 'access', clientId: studentClient }) }),
    admin: CognitoJwtVerifier.create({ userPoolId: adminPool, tokenUse: 'access', clientId: adminClient })
  };
  const secretHash = (username, realm) => {
    const [secret, id] = realm === 'student' ? [studentSecret, studentClient] : [adminSecret, adminClient];
    return createHmac('sha256', secret).update(username + id).digest('base64');
  };

  async function identity(result, realm) {
    const auth = result.AuthenticationResult;
    if (!auth?.AccessToken || !auth.RefreshToken) throw temporary();
    const clientId = realm === 'student' ? studentClient : adminClient;
    const clientSecret = realm === 'student' ? studentSecret : adminSecret;
    const claims = await verifiers[realm].verify(auth.AccessToken);
    await send(new RevokeTokenCommand({ ClientId: clientId, ClientSecret: clientSecret, Token: auth.RefreshToken }));
    const groupClaim = claims['cognito:groups'];
    const groups = Array.isArray(groupClaim) ? groupClaim : [];
    const role = realm === 'student' ? 'STUDENT' : groups.includes('SUPER_ADMIN') ? 'SUPER_ADMIN' :
      groups.includes('ADMIN') ? 'ADMIN' : null;
    if (!role || !claims.sub || !claims.username) throw failed();
    return { sub: claims.sub, providerName: claims.username, role };
  }

  async function startStudent(phone, signup) {
    if (signup) {
      try {
        const response = await send(new SignUpCommand({ ClientId: studentClient, Username: phone,
          SecretHash: secretHash(phone, 'student'), UserAttributes: [{ Name: 'phone_number', Value: phone }] }));
        if (response.UserConfirmed || response.CodeDeliveryDetails?.DeliveryMedium !== 'SMS') throw temporary();
        return { stage: 'confirmation', username: phone };
      } catch (error) {
        if (error.name !== 'UsernameExistsException') throw error;
        try {
          const response = await send(new ResendConfirmationCodeCommand({ ClientId: studentClient,
            Username: phone, SecretHash: secretHash(phone, 'student') }));
          if (response.CodeDeliveryDetails?.DeliveryMedium !== 'SMS') throw temporary();
          return { stage: 'confirmation', username: phone };
        } catch (resendError) {
          if (resendError.name !== 'InvalidParameterException') throw resendError;
        }
      }
    }
    const result = await send(new InitiateAuthCommand({ ClientId: studentClient, AuthFlow: 'USER_AUTH',
      AuthParameters: { USERNAME: phone, SECRET_HASH: secretHash(phone, 'student'), PREFERRED_CHALLENGE: 'SMS_OTP' } }));
    if (result.ChallengeName !== 'SMS_OTP' || !result.Session) throw failed();
    return { stage: 'sms', session: result.Session, username: result.ChallengeParameters?.USERNAME || phone };
  }

  async function finishStudent(state, code) {
    let result;
    if (state.stage === 'confirmation') {
      const confirmation = await send(new ConfirmSignUpCommand({ ClientId: studentClient,
        Username: state.username, SecretHash: secretHash(state.username, 'student'), ConfirmationCode: code }));
      if (!confirmation.Session) throw temporary();
      result = await send(new InitiateAuthCommand({ ClientId: studentClient, AuthFlow: 'USER_AUTH',
        Session: confirmation.Session, AuthParameters: { USERNAME: state.username, SECRET_HASH: secretHash(state.username, 'student') } }));
    } else {
      result = await send(new RespondToAuthChallengeCommand({ ClientId: studentClient, ChallengeName: 'SMS_OTP',
        Session: state.session, ChallengeResponses: { USERNAME: state.username, SECRET_HASH: secretHash(state.username, 'student'), SMS_OTP_CODE: code } }));
    }
    return identity(result, 'student');
  }

  async function adminChallenge(result, username) {
    const stage = result.ChallengeName;
    const responseName = result.ChallengeParameters?.USER_ID_FOR_SRP || result.ChallengeParameters?.USERNAME || username;
    if (!result.Session || !['NEW_PASSWORD_REQUIRED', 'SOFTWARE_TOKEN_MFA', 'MFA_SETUP'].includes(stage)) throw failed();
    if (stage !== 'MFA_SETUP') return { stage, username: responseName, session: result.Session };
    const enrol = await send(new AssociateSoftwareTokenCommand({ Session: result.Session }));
    if (!enrol.Session || !enrol.SecretCode) throw temporary();
    return { stage, username: responseName, session: enrol.Session, setupKey: enrol.SecretCode };
  }
  async function startAdmin(email, password) {
    const result = await send(new InitiateAuthCommand({ ClientId: adminClient, AuthFlow: 'USER_PASSWORD_AUTH',
      AuthParameters: { USERNAME: email, SECRET_HASH: secretHash(email, 'admin'), PASSWORD: password } }));
    return adminChallenge(result, email);
  }
  async function finishAdmin(state, answer) {
    const { stage, username, session } = state;
    const fields = {
      NEW_PASSWORD_REQUIRED: 'NEW_PASSWORD',
      SOFTWARE_TOKEN_MFA: 'SOFTWARE_TOKEN_MFA_CODE'
    };
    if (stage === 'MFA_SETUP') {
      const enrol = await send(new VerifySoftwareTokenCommand({ Session: session, UserCode: answer }));
      if (enrol.Status !== 'SUCCESS' || !enrol.Session) throw failed();
      const result = await send(new RespondToAuthChallengeCommand({ ClientId: adminClient, ChallengeName: stage,
        Session: enrol.Session, ChallengeResponses: { USERNAME: username, SECRET_HASH: secretHash(username, 'admin') } }));
      return result.AuthenticationResult ? { identity: await identity(result, 'admin') } : { state: await adminChallenge(result, username) };
    }
    const result = await send(new RespondToAuthChallengeCommand({ ClientId: adminClient,
      ChallengeName: stage, Session: session,
      ChallengeResponses: { USERNAME: username, SECRET_HASH: secretHash(username, 'admin'), [fields[stage]]: answer } }));
    if (stage === 'SOFTWARE_TOKEN_MFA' && result.AuthenticationResult) return { identity: await identity(result, 'admin') };
    return { state: await adminChallenge(result, username) };
  }

  async function deleteStudent(providerName) {
    try { await send(new AdminDeleteUserCommand({ UserPoolId: studentPool, Username: providerName })); }
    catch (error) { if (error.name !== 'UserNotFoundException') throw error; }
  }
  return {
    ...(studentEnabled && { startStudent, finishStudent, deleteStudent }),
    startAdmin, finishAdmin, close: () => client.destroy()
  };
}

export function fixtureProvider(config, studentEnabled) {
  if (!['development', 'test'].includes(config.NODE_ENV) || config.AUTH_MODE !== 'fixture') {
    throw new Error('The authentication fixture requires an explicit development or test process.');
  }
  if (studentEnabled && (!/^\d{6}$/.test(config.AUTH_FIXTURE_STUDENT_CODE || '') ||
      config.AUTH_FIXTURE_STUDENT_CODE === config.AUTH_FIXTURE_ADMIN_CODE) ||
      !/^\d{6}$/.test(config.AUTH_FIXTURE_ADMIN_CODE || '') ||
      !config.AUTH_FIXTURE_ADMIN_EMAIL || (config.AUTH_FIXTURE_ADMIN_PASSWORD || '').length < 12) {
    throw new Error('Configure distinct development verification codes and a fixture administrator.');
  }
  const salt = 'career-fixture-admin';
  const passwordDigest = scryptSync(config.AUTH_FIXTURE_ADMIN_PASSWORD, salt, 32);
  const fixtureStudent = phone => 'fixture-' + createHash('sha256').update(phone).digest('hex');
  return {
    async startStudent(phone) { return { phone }; },
    async finishStudent(state, code) {
      if (code !== config.AUTH_FIXTURE_STUDENT_CODE) throw failed();
      const sub = fixtureStudent(state.phone);
      return { sub, providerName: sub, role: 'STUDENT' };
    },
    async startAdmin(email, password) {
      const matches = timingSafeEqual(scryptSync(password, salt, 32), passwordDigest);
      if (email !== config.AUTH_FIXTURE_ADMIN_EMAIL.toLowerCase() || !matches) throw failed();
      return { stage: 'SOFTWARE_TOKEN_MFA' };
    },
    async finishAdmin(_state, code) {
      if (code !== config.AUTH_FIXTURE_ADMIN_CODE) throw failed();
      return { identity: { sub: 'fixture-admin', role: config.AUTH_FIXTURE_ADMIN_ROLE === 'ADMIN' ? 'ADMIN' : 'SUPER_ADMIN' } };
    },
    async deleteStudent() {},
    close() {}
  };
}

export async function providerRequest(action) {
  try {
    return await action();
  } catch (error) {
    if (error instanceof RequestError) throw error;
    if (['CodeMismatchException', 'ExpiredCodeException', 'NotAuthorizedException',
      'UserNotFoundException', 'UserNotConfirmedException'].includes(error.name)) throw failed();
    if (['LimitExceededException', 'TooManyRequestsException', 'TooManyFailedAttemptsException'].includes(error.name)) {
      throw new RequestError(429, 'Too many verification requests. Please try again later.');
    }
    if (['InvalidPasswordException', 'PasswordHistoryPolicyViolationException'].includes(error.name)) {
      throw new RequestError(400, 'Choose a new password that meets the pool’s password requirements.');
    }
    console.error('Authentication provider failure:', error.name);
    throw temporary();
  }
}
