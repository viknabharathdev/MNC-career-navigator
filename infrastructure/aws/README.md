# AWS deployment guide

Local development uses the sample catalogue. The following deployment is an operator-run workflow. The included Amplify build specification runs during a hosting build once the operator connects the repository.

See the [AWS setup checklist](../../AWS_SETUP_CHECKLIST.md) for configuration and staging acceptance checks.

## Before creating infrastructure

Choose an account, region and monthly spending limit with the account owner. Estimate the cost of Amplify builds and CDN transfer, application compute, load balancing, the database instance and storage, networking, log retention, Location lookups, Secrets Manager and Bedrock inference. RDS, EC2, load balancers and NAT gateways can accrue charges while the site is idle. [AWS Pricing Calculator](https://calculator.aws/)

In Billing and Cost Management, create a monthly cost budget with actual-spend email alerts at 50%, 80% and 100% plus a forecast alert at 100%. Confirm the alert recipients. Billing data and alerts can arrive after usage occurs. Limit Bedrock and Location usage with application rate limits, review service quotas, and set CloudWatch log retention. Tag resources by project and stage so costs can be reviewed and cleaned up together. [AWS Budgets](https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html)

## Database and credentials

1. Create an encrypted RDS for MySQL database on private subnets. Configure automated backups, a retention period and an appropriate maintenance window.
2. Permit database traffic on port 3306 from the backend security group and an approved migration client. Keep public database access disabled.
3. Create an empty database and load `database/schema.sql` with a migration account. `database/seed.sql` loads clearly labelled examples for a demonstration environment. Import the reviewed batches from `database/verified/` in filename order and keep `CATALOG_INCLUDE_SAMPLES=false` in production. For an existing database, apply only pending migrations through 011 and pending verified batches. Create fresh principals using the table-specific grant template and keep the schema owner available as the view definer. [Staging and recovery runbook](../../AWS_SETUP_CHECKLIST.md)
4. Create a separate application account with `SELECT` access to the catalogue. Store its credentials in Secrets Manager. Configure `DB_SECRET_ARN`, `DB_NAME` and the RDS endpoint on the backend. Mount the current RDS CA bundle at the path given by `DB_SSL_CA_PATH` and set `DB_SSL_VERIFY_IDENTITY=true`. Test reconnection after rotating the secret.
5. Assign the backend compute an IAM role. Allow `secretsmanager:GetSecretValue` only on explicitly approved runtime secrets. When accounts are enabled, use distinct public, student and administrator databases users and scope Cognito permissions as documented. If using a customer-managed KMS key, allow `kms:Decrypt` on that key via the Secrets Manager service in the selected region. [Authentication configuration](../../AUTHENTICATION_SETUP.md)

[Connecting securely to RDS for MySQL](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/UsingWithRDS.SSL.html)

## Backend on Elastic Beanstalk or EC2

Run a Node.js 24 environment. Build from the repository root with `npm ci` and `npm run build`. Use the root `npm start` as the web process. With EC2, run the process under a dedicated service user and a process supervisor. With Elastic Beanstalk, package the workspaces, lockfile and built web assets at the root of the deployment archive. Supply the platform's proxy listener port through `PORT`. Terminate public HTTPS at the load balancer or reverse proxy.

Set `CATALOG_MODE=mysql`, the database settings, and `ALLOWED_ORIGINS` to the actual frontend HTTPS origin. Check `GET /api/health` and a catalogue query from the deployed app. Restrict ingress to the backend listener to the load balancer or reverse proxy. The frontend build and CI roles require no database credentials.

Set `AWS_REGION` and `BEDROCK_MODEL_ID` only after choosing an approved model. Scope `bedrock:InvokeModel` to that model or inference profile and its required destination models. Test retrieval with a known sample query and a query with no matching records. Enable `LOCATION_ENABLED=true` for address lookup after granting `geo-places:Geocode` on the Places provider in the selected region. Check a real address, its visual placement and the service's attribution requirements before public launch. [Amazon Bedrock IAM](https://docs.aws.amazon.com/bedrock/latest/userguide/security-iam.html) · [Amazon Location Service actions](https://docs.aws.amazon.com/service-authorization/latest/reference/list_amazonlocationserviceplaces.html)

## Frontend on Amplify Hosting

Connect the reviewed GitHub branch to Amplify. Build from the repository root using the contents of [amplify.yml](amplify.yml) as the app's build specification. Select a build image with Node.js 24 available to nvm. Set the public build variable `VITE_API_BASE_URL` to the deployed backend HTTPS URL ending in `/api`. Amplify publishes `frontend/dist`.

Add a 200 rewrite for client-side routes to `/index.html`, with the documented static-file exclusions. Use an HTTPS custom domain if desired and place that origin in the backend CORS allowlist. Verify a direct visit to a company profile, a role, and a filtered explorer after refreshing. [Amplify SPA rewrites](https://docs.aws.amazon.com/amplify/latest/userguide/redirect-rewrite-examples.html)

## Assets, monitoring and cleanup

The frontend includes its own bundled artwork. To host additional source-reviewed assets on S3, keep the bucket private, enable encryption and block public access. Serve approved public assets through CloudFront with origin access control and grant object reads only for the published prefix. Give any asset publisher write access only to the specific prefix it manages.

Send backend process logs and errors to a dedicated CloudWatch log group using the platform log agent. Give the log writer permissions on that group, set an explicit retention period and alarm on repeated API failures. Keep coordinates, chat text, database connection strings and credentials out of application logs. Track request volumes and check monthly cost and usage reports after launch.

At the end of a demonstration, remove unused hosting branches, compute environments, load balancers, NAT gateways and log groups. Apply the agreed backup policy before removing the database, then review retained snapshots, storage and secrets that can continue incurring charges.
