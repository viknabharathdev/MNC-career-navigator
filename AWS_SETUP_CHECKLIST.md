# AWS setup checklist

This repository has an Amplify build specification, an Express entry point, MySQL migrations and optional AWS SDK integrations. Local MySQL tests use disposable MySQL, with a TLS read-only application account. AWS account configuration and deployment require an approved staging account and successful smoke tests. See [the deployment guide](infrastructure/aws/README.md).

## Account and services

| Service | Required setup and readiness check |
| --- | --- |
| Backend hosting | Choose Elastic Beanstalk or EC2, a Node.js 24 runtime, a dedicated execution role, HTTPS, and a health check at `/api/health`. Place the reverse proxy and backend in the approved network. |
| Amazon RDS for MySQL | Use a private encrypted instance with backups. Allow port 3306 only from backend and approved migration security groups. Verify TLS hostname validation and restore a backup in staging before launch. |
| AWS Secrets Manager | Store the read-only database credentials. Configure rotation and recycle the backend processes after rotation because their connection pools read the secret at startup. |
| AWS Amplify Hosting | Connect the reviewed branch. Use the included build specification from the repository root, publish `frontend/dist`, and configure the SPA rewrite and approved HTTPS origin. |
| Amazon Bedrock | Optional. Select an approved model or inference profile that supports Converse in the chosen region. Verify ranking and the local search fallback. |
| Amazon Location Service | Optional. Enable Places geocoding in the chosen region. Verify the attribution shown with returned results and an address outside the locally indexed catalogue. |
| AWS IAM | Use an operator identity for deployment and a separate backend IAM execution role. Keep credentials out of browser assets and environment files committed to Git. |
| Amazon CloudWatch | Configure a dedicated log group, retention, and alarms for repeated 5xx and health failures. Avoid logging chat text, coordinates or database credentials. |

## Environment configuration

| Settings | Where and how to set them |
| --- | --- |
| `VITE_API_BASE_URL` | Amplify build variable. Use the backend HTTPS origin followed by `/api`. This value is public. |
| `PORT`, `ALLOWED_ORIGINS` | Backend listener port expected by the hosting proxy and a comma-separated list of approved frontend origins. |
| `TRUST_PROXY_HOPS` | Backend only. Set to the deployment’s fixed number of trusted proxy hops after direct public access to the backend listener is blocked. Leave unset when Express handles requests directly. Check that rate limiting keys on the visitor’s IP. |
| `CATALOG_MODE=mysql`, `CATALOG_INCLUDE_SAMPLES=false` | Backend production settings. Use `CATALOG_MODE=sample` for local examples. |
| `DB_HOST`, `DB_PORT`, `DB_NAME` | RDS endpoint, port (usually 3306), and catalogue database. The secret may supply these as `host`, `port`, and `dbname`. |
| `DB_SECRET_ARN` | Backend secret ARN. The secret must contain `username` and `password`. Use `DB_USER` and `DB_PASSWORD` for the separate local database route. |
| `DB_SSL_CA_PATH`, `DB_SSL_VERIFY_IDENTITY=true` | Mount the regional RDS CA bundle and connect with the RDS DNS name. |
| `AWS_REGION`, `BEDROCK_MODEL_ID`, `LOCATION_ENABLED` | Backend AWS region and optional cloud features. Keep Bedrock model unset and Location disabled until explicitly tested in staging. |

Use the AWS SDK credential chain with the backend's execution role. For staging operator checks, use an approved short-lived AWS CLI/SSO profile. Confirm its identity and account with `aws sts get-caller-identity` before any cloud command.

## IAM permissions

- Grant the runtime `secretsmanager:GetSecretValue` on the single database secret. When a customer-managed KMS key protects that secret, grant `kms:Decrypt` on that key and restrict use to Secrets Manager in the region.
- Grant `bedrock:InvokeModel` only for the approved model or inference profile and required backing model ARNs. For Location, grant `geo-places:Geocode` as required by the service, with region constraints where applicable.
- Allow the process log agent to create log streams and write events only in the designated CloudWatch log group. Use the operator role to create and configure the group and alarms.
- Use a MySQL migration account for schema changes and a distinct runtime account with only catalogue `SELECT`. The Amplify build role needs no database, Bedrock or secret permissions.

## Build, migrate and verify

Run these from the repository root with Node.js 24.

```bash
npm ci
npm test
npm run build
CATALOG_MODE=sample npm start
```

The automated suite exercises Bedrock Converse, Places Geocode and Secrets Manager through local fixtures. Those tests use loopback and fixture credentials. Exercise the API with `curl --fail http://localhost:4000/api/health`. For a disposable MySQL test, follow the migrations in [.github/workflows/ci.yml](.github/workflows/ci.yml).

After account-owner approval, run `npm ci` and `npm run build` for the backend package. Configure the backend web process as `npm start`. Run the schema from an approved migration client against an empty database or apply only the pending migrations to an existing catalogue. For a fresh verified catalogue, import `database/schema.sql` and then each SQL file under `database/verified/` in filename order. Use the MySQL client's approved credential mechanism and `--ssl-mode=VERIFY_IDENTITY --ssl-ca=/path/to/rds-ca.pem`. Record applied batches so an upgrade loads only the pending files.

Start the backend and verify `curl --fail "$STAGING_API_BASE/health"` with `STAGING_API_BASE` set to its HTTPS URL ending in `/api`. Check verified company and role results, the rate limits, source citation fallbacks, and the browser’s CORS behaviour. Build the Amplify branch and refresh a company profile URL to test the SPA rewrite. Verify Location and Bedrock one at a time with approved test requests. Check CloudWatch for logs and alarms before enabling public traffic.

## Cost and release gates

- Obtain account-owner approval for budgets and charges. Configure actual-spend alerts at 50%, 80% and 100%, and a forecast alert at 100%. Review service quotas and dashboard latency. Alerts can arrive after usage.
- RDS instances, backups, storage, backend compute, load balancers and networking can charge while idle. Amplify builds and transfer, Bedrock tokens, Location requests, Secrets Manager storage and calls, KMS and CloudWatch can also incur charges.
- Use a separate tagged staging environment, small approved instance sizes, log retention, and request throttles. Keep optional model inference and remote geocoding disabled until tested. Remove unused staging resources and review retained snapshots and log groups after the demo.
