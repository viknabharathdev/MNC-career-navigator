# AWS setup checklist

This repository has an Amplify build specification, an Express entry point, MySQL migrations and optional AWS SDK integrations. Local MySQL tests use disposable MySQL, with a TLS read-only application account. AWS account configuration and deployment require an approved staging account and successful smoke tests. See [the deployment guide](infrastructure/aws/README.md).

Start with an owner-approved Mumbai staging account and the Express same-origin deployment. The Express artifact includes the built frontend and serves the guest, student and administrator experiences on one HTTPS hostname. Amplify can host a separate guest build. The [cost estimate](docs/aws-cost-estimate.md) models both and shows the SMS-route sensitivity.

## Account and services

| Service | Required setup and readiness check |
| --- | --- |
| Backend hosting | Choose Elastic Beanstalk or EC2, a Node.js 24 runtime, a dedicated execution role, HTTPS, and a health check at `/api/health`. Place the reverse proxy and backend in the approved network. |
| Amazon RDS for MySQL | Use a private encrypted instance with backups. Allow port 3306 only from backend and approved migration security groups. Verify TLS hostname validation and restore a backup in staging before launch. |
| AWS Secrets Manager | Store three separate SQL credentials, the two Cognito client secrets and the challenge-state key. Replace backend instances after rotation so all processes read the approved versions. |
| AWS Amplify Hosting | Connect the reviewed branch. Use the included build specification from the repository root, publish `frontend/dist`, and configure the SPA rewrite and approved HTTPS origin. |
| Amazon Bedrock | Optional. Select an approved model or inference profile that supports Converse in the chosen region. Verify ranking and the local search fallback. |
| Amazon Location Service | Optional. Enable Places geocoding in the chosen region. Verify the attribution shown with returned results and an address outside the locally indexed catalogue. |
| AWS IAM | Use an operator identity for deployment and a separate backend IAM execution role. Keep credentials out of browser assets and environment files committed to Git. |
| Amazon CloudWatch | Configure a dedicated log group, retention, and alarms for repeated 5xx and health failures. Avoid logging chat text, coordinates or database credentials. |
| Cognito and AWS End User Messaging SMS | Before enabling accounts, configure independent student and administrator pools, confidential clients, authenticator MFA, permitted SMS destinations, approved spending and the applicable carrier registration. Use three distinct MySQL credentials and serve private APIs on the browser's origin. [Authentication setup](AUTHENTICATION_SETUP.md) |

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

- Grant the runtime `secretsmanager:GetSecretValue` on the exact secrets it reads. When a customer-managed KMS key protects those secrets, grant `kms:Decrypt` on that key and restrict use to Secrets Manager in the region.
- Grant `bedrock:InvokeModel` only for the approved model or inference profile and required backing model ARNs. For Location, grant `geo-places:Geocode` as required by the service, with region constraints where applicable.
- Allow the process log agent to create log streams and write events only in the designated CloudWatch log group. Use the operator role to create and configure the group and alarms.
- Use a MySQL migration account for schema changes and a distinct runtime account with only catalogue `SELECT`. The Amplify build role needs no database, Bedrock or secret permissions.
- For accounts, use the table-specific public reader and separate writers. Give the Cognito runtime role only its documented pool permissions and use a separate SMS delivery role. [MySQL grants](database/account-grants.sql) · [Cognito roles and configuration](AUTHENTICATION_SETUP.md)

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

## Staging console runbook

Use an owner-approved account and a single region for the backend, database, secrets and optional services. Record the selected region, application hostnames, named IAM roles and monthly spending ceiling in your deployment notes.

1. **Billing and identity.** In Billing and Cost Management → Budgets, create the approved monthly cost budget and confirm its email recipients. In IAM, create the backend EC2 instance profile and Elastic Beanstalk service role separately. Attach the platform's web-tier permissions to the instance role. Add the scoped application permissions above only for enabled features. Use a separate operator role to deploy.
2. **RDS and migration.** In RDS → Databases → Create database, select MySQL, private subnets, **Public access → No**, encryption, automated backups and the approved DB instance class. Allow port 3306 from the backend security group and a controlled migration security group. Use RDS-managed master credentials for administration if approved. From the migration host, set `RDS_ENDPOINT` to the database DNS hostname, `MIGRATION_USER` to the database migration account, and `RDS_CA` to the regional CA bundle path. For a new database called `career_navigator`, run the following from the repository root.

   ```sh
   mysql --host="$RDS_ENDPOINT" --user="$MIGRATION_USER" --password \
     --ssl-mode=VERIFY_IDENTITY --ssl-ca="$RDS_CA" \
     --execute='CREATE DATABASE career_navigator CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci'
   cat database/schema.sql database/verified/*.sql | mysql --host="$RDS_ENDPOINT" --user="$MIGRATION_USER" --password \
     --ssl-mode=VERIFY_IDENTITY --ssl-ca="$RDS_CA" \
     --default-character-set=utf8mb4 career_navigator
   ```

   Confirm that the importer can prompt for a password on its terminal or use an approved MySQL login path. For an upgrade, take a backup, verify the currently applied schema and data batch numbers, and apply only pending files in order. Create the distinct runtime users and apply the table-specific grants. [MySQL grants](database/account-grants.sql)
3. **Secrets Manager and Cognito.** Store the three SQL credentials in separate JSON secrets with `username` and `password`. Set `DB_HOST` to the RDS DNS endpoint, `DB_PORT=3306` and `DB_NAME=career_navigator`. If a secret supplies connection metadata, it takes precedence, so use the same DNS endpoint and schema in all three. Set `DB_SECRET_ARN`, `STUDENT_DB_SECRET_ARN` and `ADMIN_DB_SECRET_ARN` to the respective ARNs. Keep master credentials with the migration operator. Create the two pools and confidential clients using [Authentication setup](AUTHENTICATION_SETUP.md). On supported Elastic Beanstalk platform versions, store each app-client secret and the state key as a separate raw secret, then bind their ARNs to `STUDENT_CLIENT_SECRET`, `ADMIN_CLIENT_SECRET` and `AUTH_STATE_KEY` in the platform's environment secrets namespace. On EC2, inject them at service start with the scoped instance role. Confirm all backend instances receive the same current challenge-state key. [Elastic Beanstalk environment secrets](https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/AWSHowTo.secrets.env-vars.html)
4. **Backend package.** Build from a clean checkout of the exact reviewed commit. The following commands create a ZIP with repository files and the built frontend at the expected paths. The app starts from the ZIP root.

   ```sh
   release_dir=$(mktemp -d)
   release_zip=$(mktemp -d)/mnc-career-staging.zip
   git archive HEAD | tar -xf - -C "$release_dir"
   (
     cd "$release_dir" || exit 1
     npm ci && npm run build &&
       zip -qr "$release_zip" . -x 'node_modules/*' '*/node_modules/*'
   )
   unzip -Z1 "$release_zip" | grep -E '^(package.json|backend/src/server.js|frontend/dist/index.html)$'
   ```

   In Elastic Beanstalk → **Create application**, select a managed Node.js platform that runs Node 24, upload the ZIP, and choose the reviewed service role and EC2 instance profile. If Node 24 is unavailable in that region, use an approved EC2 Node 24 service with a supervised `npm start` process and HTTPS reverse proxy. For load-balanced staging, configure the application load balancer's 443 listener with an ACM certificate, HTTP to HTTPS redirect, and health path `/api/health`. Use the platform's assigned backend port. Under **Configuration → Updates, monitoring, and logging → Environment properties**, set the backend variables above and mount the regional RDS CA bundle on the deployment. Use `TRUST_PROXY_HOPS` only after verifying the proxy chain and blocking access that bypasses it.
5. **Amplify Hosting.** Choose **Deploy an app → GitHub**, connect the repository and reviewed branch, and use the repository root as the build location. Paste the contents of the included build specification and confirm that Node 24 is available. Set `VITE_API_BASE_URL` in **Hosting → Environment variables** before building. In **Rewrites and redirects**, add the following 200 rewrites for client routes. Static requests, including the `.tex` download, use their own URLs. [Amplify build specification](infrastructure/aws/amplify.yml)

   ```json
   [
     {"source":"/explore/<*>","target":"/index.html","status":"200","country":null},
     {"source":"/companies/<*>","target":"/index.html","status":"200","country":null},
     {"source":"/roles/<*>","target":"/index.html","status":"200","country":null},
     {"source":"/roles","target":"/index.html","status":"200","country":null},
     {"source":"/assistant","target":"/index.html","status":"200","country":null},
     {"source":"/resources","target":"/index.html","status":"200","country":null},
     {"source":"/resume","target":"/index.html","status":"200","country":null}
   ]
   ```

   Add the exact Amplify HTTPS origin to backend `ALLOWED_ORIGINS`, apply the backend configuration, and check the browser's Network panel after refreshing each kind of deep link. The separate-origin Amplify setup can serve the guest site. For accounts, use Express on one HTTPS origin or route `/api/account` and `/api/admin` through an approved same-origin proxy before SPA rewrites. Include `/student/<*>` and `/admin/<*>` in the relevant SPA rewrites, preserve cookies and origin on API requests, and disable caching for private responses. [Authenticated hosting](AUTHENTICATION_SETUP.md)
6. **Optional Bedrock and Location.** AWS lists a Places endpoint in Mumbai. The Bedrock endpoint and each model's support are separate checks. In the Mumbai Bedrock console, verify a model or inference profile supports Converse and that its destination regions and charges are acceptable. Grant the scoped invocation permission and set `BEDROCK_MODEL_ID` only after approval. Test a source-cited question, then turn off the model setting and confirm the catalogue fallback. Separately grant `geo-places:Geocode`, set `LOCATION_ENABLED=true` and test an address outside the catalogue. [Bedrock models by region](https://docs.aws.amazon.com/bedrock/latest/userguide/models-regions.html) · [Location endpoints](https://docs.aws.amazon.com/general/latest/gr/location.html)
7. **CloudWatch and acceptance.** Enable instance log streaming in Elastic Beanstalk or configure the CloudWatch agent on EC2. Use a short approved retention period and alarms for unhealthy targets, 5xx responses, RDS storage and connections, and SMS failures and spend. At the reverse proxy, log the path and status without query strings, request bodies, cookies or authorization headers. Review ALB and WAF logging separately because request URLs can contain coordinates. Before allowing traffic, verify that the chosen log sinks exclude private request data and that an approved test alarm reaches its recipient.
8. **Estimate and retire.** In AWS Pricing Calculator, enter the selected region, approximately 730 hours per always-on compute or database instance per month, database storage and backup storage, load balancer hours and capacity units, any NAT hours and traffic, Amplify build minutes and transfer, CloudWatch ingestion and retention, and projected Bedrock tokens and Places requests. Review the estimate with the owner. At teardown, disable optional service usage, delete or disconnect the Amplify branch, terminate compute environments, remove unused load balancers and NAT, and follow the approved retention plan for the RDS instance and snapshots, secrets and log groups. Recheck Cost Explorer for resources that continue billing. [AWS Pricing Calculator](https://calculator.aws/)

## Staging acceptance and recovery

1. Configure Express with `NODE_ENV=production`, `CATALOG_MODE=mysql`, `CATALOG_INCLUDE_SAMPLES=false`, `DB_SSL_VERIFY_IDENTITY=true` and the regional `DB_SSL_CA_PATH`. Deploy initially with `AUTH_MODE=disabled`. Point the HTTPS hostname and ACM certificate at the reviewed ALB. Confirm listener ingress and proxy hop count. Set `ALLOWED_ORIGINS` to the exact HTTPS guest frontends that need cross-origin public reads. Leave the authenticated bundle's API base unset so the browser uses the current origin for all APIs. [RDS TLS](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/UsingWithRDS.SSL.html)
2. Set `STAGING_ORIGIN` locally to the staging HTTPS origin. Run `curl -fsS "$STAGING_ORIGIN/api/health"` and verify `catalog=mysql`. Test a company deep link, its source and the Overleaf download. As the migration operator, verify the three SQL accounts and a rejected connection through a DNS name outside the certificate. Review the deployment version and CloudWatch.
3. Complete the DLT and sending gates in [Authentication setup](AUTHENTICATION_SETUP.md). Set `AUTH_MODE=cognito`, the exact `AUTH_ORIGIN` and both pool/client IDs. Enable `STUDENT_AUTH_ENABLED=true` with `AUTH_SMS_COUNTRIES=IN` and the approved daily request ceiling only once the owner permits India testing. Verify secure cookie attributes, logout and session expiry, OTP expiry and resend limits, blocked cross-origin writes, and student/admin separation. Enroll the first owner and a separate ADMIN. Confirm the editor cannot approve, publish or revoke student sessions. Publish and revert a staging test edit using a synthetic record. Verify account deletion in Cognito and MySQL using approved test identities.
4. **Backup.** In RDS, enable automated backups with the approved retention window. Before a migration, confirm the deployment's latest restorable time. In **RDS → Databases → Actions → Take snapshot**, create an encrypted snapshot named for the release and wait for **Available**. Record the snapshot identifier, source commit, applied migration and verified-data batches, and application version in the restricted release record. [RDS backups](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_WorkingWithAutomatedBackups.html)
5. **Restore drill.** Select the snapshot and choose **Actions → Restore snapshot**, or use **Restore to point in time** on the source instance. Use a new identifier, private subnets, encryption, and an isolated security group that allows the approved migration/test host. Keep the existing instance in service while validating the restore. From the test host, connect with `mysql --ssl-mode=VERIFY_IDENTITY --ssl-ca="$RDS_CA" --host="$RESTORED_ENDPOINT" --user="$MIGRATION_USER" --password career_navigator`. Confirm schema version, verified counts, SQL grants and backups. Before binding a restored database to live traffic, reconcile later publishes and account deletions and revoke restored student and admin sessions and challenges. Use the restored hostname in every secret that supplies connection metadata and verify a new connection. [Restore a snapshot](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_RestoreFromSnapshot.html) · [Point-in-time restore](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_PIT.html)
6. **Rollback.** Pause account traffic and admin publishing by deploying with `AUTH_MODE=disabled` if writes need to stop. In Elastic Beanstalk, select the last validated application version and redeploy it with its compatible environment settings. On EC2, switch to the last versioned artifact, restart the service and wait for health. For an Amplify guest branch, redeploy the last validated branch job. Keep the database in place when its schema is compatible. If schema or data cannot be recovered in place, follow the restore drill and obtain owner approval before switching the app to the restored endpoint, since writes after that time need reconciliation. Repeat HTTPS, catalogue and logging checks before reopening private routes. Keep secrets and recovery snapshots under the approved retention policy.
