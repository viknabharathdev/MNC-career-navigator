# ₹0 college pilot deployment

For the immediate database-free preview, use the existing Render Web Service at [mnc-career-navigator.onrender.com](https://mnc-career-navigator.onrender.com) with the [manual recovery settings](infrastructure/render/README.md#repair-the-existing-services). That setup has no external database or AWS service calls. This guide's database and Cognito gates apply to the later pilot with hosted persistence and approved administrator access.

Reviewed on 5 December 2026. The owner expects fewer than 1,000 users and has no credit card. TiDB Cloud Starter is the preferred database, pending hosted validation. Oracle HeatWave requires an eligible card and Railway's free credit falls short of the continuous MySQL budget. Keep the existing guest service in place while validating the hosted candidate. [Oracle Free Tier FAQ](https://www.oracle.com/cloud/free/faq/) · [Railway evaluation](DEVELOPMENT_PROGRESS.md#railway-native-mysql--5-december-2026)

## Allowances and exhaustion

| Service | Verified allowance or terms | Hard limit, overage or remaining check |
| --- | --- | --- |
| Render Free web instance | Render publishes 750 Free instance hours per workspace per month and spin-down after 15 minutes without incoming traffic. One 31-day month is at most 744 hours for this service. Other free services share the allowance. | Treat instance hours as an availability ceiling. Confirm the reset and suspension behavior on the selected workspace. Do not add keep-alives or a second service to avoid cold starts. [Render's published configuration reference](https://github.com/render-oss/skills/blob/main/skills/render-deploy/references/configuration-guide.md#free-tier-limitations) |
| Render outbound bandwidth, builds and payment | Render's published reference confirms included outbound bandwidth and build usage. The workspace proxy denied access to Render's direct pricing, bandwidth and build documentation. | The current GB and build-minute allowances, payment verification requirements, and whether exceeding either quota suspends service or charges overage are **unverified**. Check them for the actual workspace plan in the Render dashboard before launch. Free instance selection alone does not establish a workspace-wide spending cap. [Pricing](https://render.com/pricing) · [Outbound bandwidth](https://render.com/docs/outbound-bandwidth) · [Build pipeline](https://render.com/docs/build-pipeline) |
| TiDB Cloud Starter | Eligible organizations can create up to five free instances without a credit card. A $0 instance includes 5 GiB row storage, 5 GiB columnar storage and 50 million request units per month. | New connections are denied when the free quota is reached, and existing ones are throttled. Confirm the instance's displayed $0 limit and monitor usage during the pilot. SQL work and database egress count toward request units. [Spending limits](https://docs.pingcap.com/tidbcloud/manage-serverless-spend-limit/) · [Starter limits](https://docs.pingcap.com/tidbcloud/serverless-tier-limitations/) |
| Cognito Lite direct sign-in | The published allowance is 10,000 direct user-pool MAUs per month per account or AWS organization for Lite and Essentials. Authenticator MFA is included on Lite. TOTP is generated on the authenticator and has no separate messaging charge. AWS currently says most new customers can sign up without a payment method, with verification exceptions. | MAUs are a billing allowance, not a hard cap on a paid AWS account. Plus has no free MAU allowance. Other pools may consume the shared allowance. Confirm Lite eligibility, remaining MAUs and service availability in the intended account. The separate AWS Free account plan and its temporary credits have their own eligibility and expiry. [Cognito pricing](https://aws.amazon.com/cognito/pricing/) · [TOTP setup](https://docs.aws.amazon.com/cognito/latest/developerguide/user-pool-settings-mfa-totp.html) · [AWS Free Tier FAQ](https://aws.amazon.com/free/free-tier-faqs/) |
| AWS SMS | Cognito bills SMS separately for delivery. AWS End User Messaging rates vary by destination, carrier, route and message segment. India defaults to the international route unless the applicable registration qualifies for local routing. | The pilot sends zero SMS and costs ₹0 for delivery. The official pricing page was accessible, but the linked outbound pricing CSV returned HTTP 403 from the workspace. Before separate approval, price the account's actual route and carriers and include login, resend and verification volume, registration, origination identity and taxes. [AWS SMS pricing](https://aws.amazon.com/end-user-messaging/pricing/) · [India sender ID registration](https://docs.aws.amazon.com/sms-voice/latest/userguide/registrations-sms-senderid-india.html) |

The owner verified a card-free $0 Starter instance running `v8.5.3-serverless`, Community edition, on TiKV. Migration 011 replaces the dependency on column grants with scoped views and table grants. The hosted schema, role permissions and connectivity still need acceptance testing. [TiDB compatibility results](DEVELOPMENT_PROGRESS.md#hosted-starter-853-compatibility--5-december-2026)

## Railway MySQL and continuous operation

The workspace proxy blocked Railway's live documentation. The figures below come from Railway's signed documentation history at 17 October 2026, preserved in a public GitHub fork. Railway's current dashboard terms and this owner's account were unavailable. [Dated documentation snapshot](https://github.com/jamesmurdza/railway-docs/tree/72354493198302677fb6be6c692dd75c64cae2c6/content/docs)

- **Continuous budget.** At $10/GB-month for RAM, $1 covers about 0.1 GB of average RAM for the month before CPU ($20/vCPU-month), storage ($0.15/GB-month), backups and egress. With the verified catalogue loaded and no concurrent requests, local MySQL 8.4.13 used about 476 MiB of process resident memory with stock settings and about 225 MiB with a smaller buffer pool, fewer connections and Performance Schema disabled. At comparable metered usage, RAM alone would cost roughly $4.60–$4.90/month for stock MySQL or $2.20–$2.40/month for the reduced profile. The 213 MiB data directory fits the documented volume cap. These local snapshots estimate cost. Railway's metering and capacity under the service limits require a hosted measurement. **Railway Free is unsuitable for this pilot's continuously available database, even with fewer than 1,000 users.** [Railway plan rates](https://docs.railway.com/pricing/plans#resource-usage-pricing)
- **Connectivity and TLS.** The native template uses the official MySQL Docker image and starts private. Public Access creates a TCP proxy with a DNS hostname and port. Render would use that public endpoint. The docs establish TCP forwarding without specifying a MySQL TLS certificate that identifies the public hostname. Hosted acceptance would require a trusted CA chain and a certificate matching that DNS name, plus an encrypted connection and a hostname-mismatch test using the actual Render route. [Native MySQL](https://docs.railway.com/databases/mysql) · [TCP proxy](https://docs.railway.com/networking/tcp-proxy)
- **Persistence.** Railway documents persistent volumes and metered incremental backups, with manual backups limited to 50% of volume capacity. It also documents deletion of Trial-created volumes 30 days after trial credit expiry. A trial is suitable only for a disposable test with an external recovery copy. Serverless sleep can reduce active usage, but introduces wake-up behavior and depends on outbound inactivity. It does not establish continuous availability within $1. [Volume backups](https://docs.railway.com/volumes/backups) · [Trial retention](https://docs.railway.com/pricing/free-trial) · [Serverless](https://docs.railway.com/deployments/serverless)

## Traffic estimates for the pilot

Assume two guest visits per student per month, 2 MB of outbound traffic and eight API requests per visit, and 1 GB of shared Render headroom. Allow 30 build minutes a month. Allow up to five direct Cognito MAUs if administrator access is enabled. Health checks, cache refreshes and administrative actions can generate separate SQL traffic. These estimates cover the Render and Cognito inputs. A ₹0 budget with hosted persistence remains unverified.

| Students per month | Guest visits | Guest API requests | Estimated Render outbound |
| ---: | ---: | ---: | ---: |
| 100 | 200 | 1,600 | 1.4 GB |
| 500 | 1,000 | 8,000 | 3 GB |
| 1,000 planning ceiling | 2,000 | 16,000 | 5 GB |

## Keep the pilot within its allowances

- The [Render Blueprint](render.yaml) enables `FREE_PILOT=true`. With that setting, startup rejects student authentication, Bedrock, paid geocoding and Secrets Manager ARN settings before creating clients or connecting to the database. Enter scoped SQL credentials in Render's server environment. Use only the CA and settings documented in the [Render runbook](infrastructure/render/README.md). The AWS deployment can continue using its separate configuration.
- Keep `STUDENT_AUTH_ENABLED=false`, `LOCATION_ENABLED=false` and `BEDROCK_MODEL_ID` and DB secret ARNs unset. The location selector still uses device location and the local office and PIN index. The map uses bundled geography, and the assistant falls back to catalogue search. Guest traffic makes no Cognito calls. With `AUTH_MODE=disabled` there are no application AWS service calls in this pilot configuration.
- If administrator access is approved, use Cognito Lite with a confidential client, owner-only enrollment and required TOTP. Permit the runtime only the scoped admin pool policy reads. The app also uses Cognito authentication, TOTP enrollment, challenge responses and token revocation. Keep SMS configuration, sender roles and unneeded triggers or add-ons off. Student SMS and administrator recovery by SMS stay disabled. Do not add paid logs, model inference, maps, secrets retrieval or a gateway for the free pilot. [Authentication setup](AUTHENTICATION_SETUP.md#college-pilot-without-sms)
- Treat AWS Budgets cost and usage notices as alerts. Billing and notifications can arrive after charges accrue. Use the disabled routes and integrations, least-privilege IAM, provider plan restrictions and an owner decision to pause traffic before verified quotas are reached. Review actual usage during a small trial and set a lower operating threshold than the providers' verified limits. [AWS Budgets timing](https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html)

## TiDB Starter owner setup

1. Use the existing **Starter** instance. Confirm its spending limit is **$0** in **My TiDB**. Stage the SQL in a disposable database such as `career_validation` on the same instance. Keep Render on the working guest preview during validation. [Starter spending limits](https://docs.pingcap.com/tidbcloud/manage-serverless-spend-limit/)
2. In **Connect → Public**, copy the endpoint DNS hostname, port and username prefix. Save the generated owner password securely. In **Settings → Networking**, allow the verified Render outbound CIDRs for the service and the temporary migration client IP. Use the readable system CA bundle or the Let's Encrypt CA published by PingCAP. Connect using MySQL CLI with `--ssl-mode=VERIFY_IDENTITY`, `--ssl-ca=<CA bundle>` and `-p` for the prompt. Use the DNS name and the quoted prefixed owner username, such as `'PREFIX.root'`. [Public endpoints](https://docs.pingcap.com/tidbcloud/connect-via-standard-connection-serverless/) · [Firewall rules](https://docs.pingcap.com/tidbcloud/configure-serverless-firewall-rules-for-public-endpoints/) · [TLS and CA](https://docs.pingcap.com/tidbcloud/secure-connections-to-serverless-clusters/)
3. Run the [SQL Editor checks](#hosted-sql-editor-checks) before connecting Render. If Starter rejects the CHECK setting, omits coordinate checks or fails a privacy or cascade test, stop.
4. Load [the consolidated schema](database/schema.sql), followed by all [verified catalogue SQL files](database/verified/) in filename order. The consolidated schema includes migration 011. To upgrade existing data, back it up, pause writers and apply only unapplied migrations through [011](database/migrations/011_portable_scoped_grants.sql). The migration backfills session subjects from the active session table. DDL commits individually on MySQL and TiDB. Use a durable schema-owner account to create the views so their definer remains valid after credential rotation.
5. Create fresh principals and apply [the table-specific grant template](database/account-grants.sql). When upgrading, use new usernames and retire old credentials that have access to the student base tables. Validate as each SQL principal and use a disposable dataset for CSV, publishing, archival, rollback and restore. Verify TLS hostname and pooling from the Render network before changing the public service.
6. After the hosted checks pass, retain the existing Render URL and `VITE_API_BASE_URL=/api`. Set `CATALOG_MODE=mysql`, `DB_ENGINE=tidb`, `CATALOG_INCLUDE_SAMPLES=false`, `DB_HOST`, `DB_PORT`, `DB_NAME=career_navigator`, `DB_USER`, `DB_PASSWORD`, `DB_SSL_CA_PATH` and `DB_SSL_VERIFY_IDENTITY=true`. Use the scoped public credentials for the reader. Keep `FREE_PILOT=true`, `STUDENT_AUTH_ENABLED=false`, `LOCATION_ENABLED=false` and initially `AUTH_MODE=disabled`. Confirm health, counts and idle reconnect. [Render environment settings](infrastructure/render/README.md#runtime-settings-and-database)
7. Configure the Cognito Lite admin pool, with required TOTP and owner-managed users. Set `AUTH_MODE=cognito`, `AUTH_ORIGIN=https://mnc-career-navigator.onrender.com`, `AUTH_STATE_KEY`, `AWS_REGION`, `ADMIN_USER_POOL_ID`, `ADMIN_CLIENT_ID`, `ADMIN_CLIENT_SECRET`, `ADMIN_DB_USER` and `ADMIN_DB_PASSWORD`. Use a private runtime credential with the scoped policy reads and verify `TRUST_PROXY_HOPS` on the actual forwarding chain. Test TOTP, role boundaries, logout, a reviewed publish and the public search and filter update. Use disposable fixture records for the hosted acceptance test. Keep student SMS and paid integrations disabled. [First administrator enrollment](AUTHENTICATION_SETUP.md#3-create-the-administrator-pool-and-your-first-super_admin)
8. If the cutover fails, restore the verified guest configuration with `CATALOG_MODE=sample`. Retain the hosted data and backups for reconciliation. Keep recurring spending at $0.

### Hosted SQL Editor checks

Run these first as the schema owner, before importing `database/schema.sql` into the scratch database. Confirm the owner-reported 8.5.3 release, `CHECK` enabled and foreign keys set to `1`. If CHECKs are off, run `SET GLOBAL tidb_enable_check_constraint = ON;` and rerun the check before creating the schema. If Starter prevents enabling it, stop.

```sql
SELECT TIDB_VERSION();
SHOW GLOBAL VARIABLES LIKE 'tidb_enable_check_constraint';
SELECT @@GLOBAL.foreign_key_checks AS foreign_keys;
CREATE DATABASE career_validation CHARACTER SET utf8mb4;
USE career_validation;
```

To import the full catalogue from the repository root, set `DB_HOST`, `DB_PORT`, `DB_SSL_CA_PATH` and `MIGRATION_USER` to the values from **Connect** and your CA bundle. The command prompts for the password.

```bash
cat database/schema.sql database/verified/*.sql |
  mysql --host="$DB_HOST" --port="$DB_PORT" --user="$MIGRATION_USER" -p \
    --ssl-mode=VERIFY_IDENTITY --ssl-ca="$DB_SSL_CA_PATH" career_validation
```

After the schema and verified imports, inspect both views for `SQL SECURITY DEFINER` and both session cascades. The count query must return 25, 173, 50, 75 and 33 in order. Run each out-of-range update separately in a transaction, confirm it fails with a CHECK violation, then roll back.

```sql
SHOW CREATE VIEW student_admin_roster;
SHOW CREATE VIEW catalogue_industries;
SHOW CREATE TABLE student_session_subjects;
SHOW CREATE TABLE student_sessions;
SHOW CREATE TABLE company_locations;
SELECT (SELECT COUNT(*) FROM companies),
       (SELECT COUNT(*) FROM company_locations),
       (SELECT COUNT(*) FROM company_locations WHERE lat IS NOT NULL AND lng IS NOT NULL),
       (SELECT COUNT(*) FROM roles),
       (SELECT COUNT(*) FROM learning_resources);
SET @office_id = (SELECT MIN(id) FROM company_locations);
START TRANSACTION;
UPDATE company_locations SET lat=91 WHERE id=@office_id;
ROLLBACK;
START TRANSACTION;
UPDATE company_locations SET lng=181 WHERE id=@office_id;
ROLLBACK;
```

Replace `PREFIX` with the prefix from **Connect** and use independently generated passwords. Avoid saving the password-bearing query in a shared SQL worksheet. For the scratch grant file, replace `career_navigator.` with `career_validation.` and substitute the three actual usernames. Use the same template with the target schema and fresh principals for production.

```sql
CREATE USER 'PREFIX.career_public_v11'@'%' IDENTIFIED BY '<reader password>' REQUIRE SSL;
CREATE USER 'PREFIX.career_students_v11'@'%' IDENTIFIED BY '<student password>' REQUIRE SSL;
CREATE USER 'PREFIX.career_admin_v11'@'%' IDENTIFIED BY '<admin password>' REQUIRE SSL;
```

Open separate TLS connections as these users and execute each query individually. Every query marked `denied` must produce a database permission error. A successful empty result is a failure for those checks.

```sql
-- Public reader
SELECT id, name FROM catalogue_industries LIMIT 1;
SELECT id FROM student_admin_roster LIMIT 0;        -- denied
UPDATE companies SET name=name WHERE 1=0;           -- denied
-- Student account
SELECT id FROM student_accounts LIMIT 0;
SELECT digest FROM admin_sessions LIMIT 0;          -- denied
SELECT id FROM admin_audit_log LIMIT 0;              -- denied
-- Administrator
SELECT id, consent_at, deleting FROM student_admin_roster LIMIT 1;
SELECT subject FROM student_session_subjects LIMIT 1;
SELECT provider_name FROM student_accounts LIMIT 0;               -- denied
SELECT display_name FROM student_accounts LIMIT 0;                -- denied
SELECT digest FROM student_sessions LIMIT 0;                      -- denied
SELECT sealed_state FROM student_challenges LIMIT 0;               -- denied
SELECT record_id FROM student_bookmarks LIMIT 0;                   -- denied
DELETE FROM student_sessions WHERE 1=0;                           -- denied
UPDATE industries SET id=id WHERE 1=0;                            -- denied
UPDATE industry_label_revisions SET name=name WHERE 1=0;           -- denied
```

As owner on the scratch database, create a synthetic subject with two sessions and one bookmark.

```sql
INSERT INTO student_accounts(id,provider_name,consent_version,consent_at)
VALUES ('scope-fixture','synthetic-provider','fixture',1);
INSERT INTO student_session_subjects(subject) VALUES ('scope-fixture');
INSERT INTO student_sessions(digest,subject,role_name,expires_at)
VALUES (REPEAT('a',64),'scope-fixture','STUDENT',9999999999999),
       (REPEAT('b',64),'scope-fixture','STUDENT',9999999999999);
INSERT INTO student_bookmarks(student_id,category,record_id,saved_at)
VALUES ('scope-fixture','companies','infosys',1);
```

As administrator, run `START TRANSACTION; DELETE FROM student_session_subjects WHERE subject='scope-fixture'; ROLLBACK;`. As owner, check the counts below return 2 and 1. Repeat the administrator transaction with `COMMIT`. The counts must become 0 and 1. Re-create the control row and one session as owner, then delete the synthetic account as the student SQL user. Verify the counts are 0 and 0, and that the subject row and roster entry have also disappeared.

```sql
SELECT COUNT(*) FROM student_sessions WHERE subject='scope-fixture';
SELECT COUNT(*) FROM student_bookmarks WHERE student_id='scope-fixture';
SELECT COUNT(*) FROM student_session_subjects WHERE subject='scope-fixture';
SELECT COUNT(*) FROM student_admin_roster WHERE id='scope-fixture';
```

Use provider recovery or a TiDB-supported backup tool and restore to a disposable schema before cutover. Keep the view definers valid on restore and rerun the permission checks. Local TiDB restore used a quiesced dump because MySQL's `mysqldump --single-transaction` returned a TiDB savepoint error.
