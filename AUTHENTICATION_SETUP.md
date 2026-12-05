# Authentication setup

The public site works without an account. Student sign-in uses passwordless SMS and administrator sign-in uses a password followed by authenticator MFA. Live configuration requires an approved AWS account, credentials, budget, sender identity and permitted destination countries. The implementation was developed using a fixture that sends no SMS.

## Development fixture

Use a disposable local catalogue and synthetic records. In a local shell, set the following development-only values before starting the app. On Windows PowerShell set the same variables with `$env:NAME = 'value'`. Run `node -p "require('node:crypto').randomBytes(32).toString('hex')"` to generate the state key.

```bash
export NODE_ENV=development AUTH_MODE=fixture AUTH_ORIGIN=http://localhost:5173
export AUTH_STATE_KEY='<64 hexadecimal characters from the Node command>'
export AUTH_SMS_DAILY_LIMIT=100
export AUTH_FIXTURE_STUDENT_CODE=123456 AUTH_FIXTURE_ADMIN_CODE=654321
export AUTH_FIXTURE_ADMIN_EMAIL=owner@example.test
export AUTH_FIXTURE_ADMIN_PASSWORD='<choose a local password with at least 12 characters>'
npm run dev
```

Open the Vite URL exactly as configured in `AUTH_ORIGIN`. Use `/student/signup` with a synthetic valid-format number such as `+91 98765 43210`. Open `/admin/login` with the fixture email, password you set and the distinct fixture MFA code. For `npm run build && npm start`, use the Express URL (normally `http://localhost:4000`) as `AUTH_ORIGIN`. The fixture refuses to load with `NODE_ENV=production`. Set `AUTH_MODE=disabled` or leave it unset to run the public site by itself.

## 1. Prepare the environments

1. Approve the staging account, region and spending ceiling before creating services. Use a staging origin on HTTPS and serve the frontend and `/api` from the same origin. The Express production build supports this directly. For separate hosting, configure a same-origin proxy for the private APIs, preserving the request origin and cookies and disabling cache. An ordinary client-side Amplify rewrite for pages is insufficient for private API requests.
2. Apply pending MySQL migrations through 009 before starting the authenticated backend. For a new database, the consolidated `database/schema.sql` already contains them. Load the verified catalogue only. Create a fresh public reader, student writer and administrator writer with distinct credentials and `REQUIRE SSL`. Run the table-specific grants as the migration operator and retire the previous schema-wide public reader. [MySQL grant template](database/account-grants.sql)
3. Keep credentials, app client secrets and the encryption key in backend secret bindings. Give the backend role `cognito-idp:DescribeUserPool` and `cognito-idp:AdminDeleteUser` on the student pool, and `cognito-idp:GetUserPoolMfaConfig` on the admin pool. Keep pool creation, app client retrieval, group administration and MFA reset with the owner operator role. The public application does not require SMS send permissions. Cognito assumes a separate delivery role.
4. Start with the adult-only policy. The student form requires self-attestation of age 18 or older and versioned privacy consent before sending a signup code. Before opening accounts to minors, obtain an owner-reviewed jurisdiction-specific policy, an age-assurance decision and any required verifiable parental consent and withdrawal flow. Minors retain anonymous browsing. The application records an identity reference, consent receipt, optional display name and saved items. The provider holds the verified number. Verify provider deletion and retention obligations during staging.

## 2. Create the student Cognito pool

1. In **Amazon Cognito → User pools → Create user pool**, choose the Essentials or Plus feature plan. Choose phone number as the sign-in attribute, enable self-registration and automatic phone verification, and configure SMS OTP as the only first factor. Disable MFA on this pool so the supported passwordless flow can complete. Keep email and recovery flows disabled unless separately reviewed. [Cognito authentication factors](https://docs.aws.amazon.com/cognito/latest/developerguide/amazon-cognito-user-pools-authentication-flow-methods.html)
2. In **App integration → App clients**, create a confidential app client with a generated secret. Enable `ALLOW_USER_AUTH`, set **Prevent user existence errors** to enabled and keep token revocation enabled. Avoid additional public app clients that would bypass the backend's request limits. Give the confidential client read/write access to the phone attribute only as required for signup and verification. Use a three-minute authentication session and short provider access-token lifetime.
3. Configure SMS direct delivery in the pool's SMS configuration. AWS publishes the current regional availability. Its direct path requires AWS End User Messaging SMS in the same region as the user pool. AWS currently lists Thailand, Hong Kong and Malaysia as exceptions to the direct path. Mumbai is an option for the approved India staging plan subject to your account's SMS setup and registration. [Cognito SMS configuration and regional availability](https://docs.aws.amazon.com/cognito/latest/developerguide/user-pool-sms-settings.html)
4. Set Cognito `SmsConfiguration.EumsSms` with `CallerArn`, the scoped `OriginationIdentity` ARN, an external ID and your optional configuration set. Grant `sms-voice:SendTextMessage` for that same identity ARN to the delivery role. In its trust policy use `cognito-idp.amazonaws.com`, the student pool ARN, your account as `aws:SourceAccount` and a matching `sts:ExternalId`. Use the CLI or SDK if the console does not expose the direct configuration. Preserve all existing pool settings when applying `UpdateUserPool`. [SMS configuration API](https://docs.aws.amazon.com/cognito-user-identity-pools/latest/APIReference/API_SmsConfigurationType.html)
5. The application starts existing-user sign-in with `USER_AUTH` and `PREFERRED_CHALLENGE=SMS_OTP`. For signup it confirms the phone code using `ConfirmSignUp`, then uses the returned session with `InitiateAuth` to finish the first sign-in. The backend verifies the access token signature, issuer, client and expiration, then revokes the unused provider refresh token. It issues its own opaque eight-hour student session. [ConfirmSignUp](https://docs.aws.amazon.com/cognito-user-identity-pools/latest/APIReference/API_ConfirmSignUp.html) · [InitiateAuth](https://docs.aws.amazon.com/cognito-user-identity-pools/latest/APIReference/API_InitiateAuth.html)

### Indian local-route DLT and SMS sandbox

1. Register your organisation as a principal entity through a TRAI-approved DLT portal. Use your authorised organisation documents and register the sender header and message templates for signup verification, resend and passwordless login. Follow the operator's telemarketer-chain instructions. Confirm the approved message template and use an exact match in Cognito's SMS configuration. Coordinate the pool's configured template coverage with AWS before launch. [AWS India sender ID registration](https://docs.aws.amazon.com/sms-voice/latest/userguide/registrations-sms-senderid-india.html)
2. In **AWS End User Messaging SMS → Registrations**, complete India sender ID registration in your selected region. Use the approved sender ID ARN as the origination identity and set the DLT entity and template IDs as `EumsSms.InEntityId` and `EumsSms.InTemplateId`. Scope the delivery role to the identity. Confirm what countries your origination configuration supports before adding destinations to the application's allowlist. E.164 support in the application does not establish carrier delivery in any country. [Cognito direct SMS and India fields](https://docs.aws.amazon.com/cognito/latest/developerguide/user-pool-sms-settings.html)
3. A new region starts in the SMS sandbox. AWS documents a limit of 10 verified destinations and a USD 1 monthly SMS spending limit in the sandbox. Use approved simulator or verified destinations for staging checks, and request production access before opening registration to unverified numbers. Live verification messages may incur charges. [AWS SMS sandbox](https://docs.aws.amazon.com/sms-voice/latest/userguide/sandbox.html)

## 3. Create the administrator pool and your first SUPER_ADMIN

1. Create a second Cognito pool with email as its sign-in attribute. Set MFA to **Required** and select authenticator apps (TOTP) as its only second factor. Disable self-registration and SMS/email MFA. Set a strong password policy. Create a separate confidential app client with `ALLOW_USER_PASSWORD_AUTH`, prevent user enumeration, enable token revocation and use a short authentication session. Require all administrators to finish MFA setup before doing any catalogue work. [Cognito MFA](https://docs.aws.amazon.com/cognito/latest/developerguide/user-pool-settings-mfa.html)
2. In the administrator pool's **Groups** section, create `ADMIN` and `SUPER_ADMIN`. In **Users → Create user**, enter the owner's email and use the console's temporary-password flow. Keep the temporary password in secure owner-controlled storage. If invitation delivery is disabled, convey the temporary password through an approved separate channel. Give the owner account only the `SUPER_ADMIN` group. Grant `ADMIN` to authorised catalogue editors. Student registration has no group assignment surface.
3. At the staging website open `/admin/login`. Sign in with the owner address and temporary password, set a new password when prompted, and add the displayed enrollment key to an authenticator app. Enter the authenticator's current six-digit code. The backend rejects successful password responses that did not go through a software-token challenge. Confirm the dashboard identifies the session as Super administrator.
4. To remove an administrator, disable the user or remove the group in the admin pool. Operator access to MySQL can revoke existing application sessions immediately by deleting from `admin_sessions` by the affected Cognito subject. Use a parameterised query in your operator client. Existing administrator sessions have a 30-minute maximum lifetime. Reset MFA through the operator only after verifying ownership. Keep operator access and app credentials separate.

## 4. Configure the backend

| Setting | Value |
| --- | --- |
| `NODE_ENV`, `AUTH_MODE` | `production`, `cognito` after approval. |
| `AUTH_ORIGIN` | The exact HTTPS origin used by the browser, without a trailing slash. |
| `AUTH_STATE_KEY` | A private, random 32-byte value encoded as 64 hexadecimal characters. Share it among backend instances. Rotating it makes unfinished challenges unreadable. |
| `AUTH_SMS_COUNTRIES`, `AUTH_SMS_DAILY_LIMIT` | For example, `IN` for the first approved country and an approved daily request ceiling from 1 to 1000. Add international destinations after verifying delivery and cost. |
| `AWS_REGION` | The Cognito pool region. |
| `STUDENT_USER_POOL_ID`, `STUDENT_CLIENT_ID`, `STUDENT_CLIENT_SECRET` | The student pool and confidential app client. |
| `ADMIN_USER_POOL_ID`, `ADMIN_CLIENT_ID`, `ADMIN_CLIENT_SECRET` | The separate administrator pool and confidential app client. |
| `DB_SECRET_ARN`, `STUDENT_DB_SECRET_ARN`, `ADMIN_DB_SECRET_ARN` | Three separate MySQL credentials. Local variables split similarly into `DB_USER/DB_PASSWORD`, `STUDENT_DB_USER/STUDENT_DB_PASSWORD` and `ADMIN_DB_USER/ADMIN_DB_PASSWORD`. |
| `CATALOG_MODE`, `CATALOG_INCLUDE_SAMPLES`, `DB_SSL_CA_PATH`, `DB_SSL_VERIFY_IDENTITY` | `mysql`, `false`, regional RDS trust bundle path, and `true`. |

The backend verifies the administrator MFA policy and student first factor at startup. It keeps credential and OTP inputs out of MySQL. Opaque session tokens are hashed, temporary provider states are encrypted, and explicit logout revokes the local session. Student writes require the exact configured origin, JSON and a request marker. Application session cookies are HttpOnly, SameSite Strict and Secure on HTTPS. Expired rows are removed periodically. Source record publication and administration are documented separately. [Admin user guide](ADMIN_USER_GUIDE.md)

## 5. Cost controls and acceptance

- Estimate monthly Cognito active-user charges for your selected plan, plus SMS per destination and message segment, origination or registration fees, CloudWatch and Secrets Manager. Price the expected resend and verification traffic too. Rates vary by country and change over time. [Cognito pricing](https://aws.amazon.com/cognito/pricing/) · [AWS End User Messaging pricing](https://aws.amazon.com/end-user-messaging/pricing/)
- Use an approved SMS spend threshold, destination protect configuration, budget alerts and delivery/error monitoring. The backend adds shared database-backed IP, destination, attempt and daily-start limits and a one-minute resend cooldown. Review proxy hop configuration so client IPs are reliable. Apply an AWS WAF policy and review delivery or spend alerts before enabling wider signup. App limits count verification starts and cannot substitute for AWS account-level quotas.
- In approved staging, verify one signup and repeat sign-in per launch destination, expired codes and cooldown, session eviction, deletion, MFA enrollment and repeat login, group separation, publish without redeploying, and the MySQL grant boundaries. Keep guest browsing available while paid messaging access is pending.
