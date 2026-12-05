# Development progress

## Recovered checkpoint

The previous working tree was recovered on top of the original README commit, `faad63c`. The repository had no prior application commits or stashes. The files below were recovered in place.

| Phase | Recovered files and features |
| --- | --- |
| 1. Shared UI | React/Vite/Tailwind workspace, shared color and layout tokens, navbar, footer, theme switch, illustrated landing and geographic entry cards in `frontend/`. |
| 2. Explorer | Nearby, India and worldwide page, location selector, advanced filters, bundled map and company profile components. |
| 3. Career guidance | Role list and details, skill links, learning library, chat UI, and resume guidance with ATS formatting and a text template. |
| 4. Catalogue | MySQL schema, initial migration, sample seed, database adapter and read model in `database/` and `backend/`. |
| 5. Delivery | Workspace scripts, initial GitHub CI, project documentation, AWS operator guide and Amplify build spec. |

## Current phase

The next target is a ₹0/month college pilot with anonymous browsing for fewer than 1,000 expected users. The owner has no credit card. The Render preview is established and the hosted database remains open. The existing AWS production deployment remains a separate track.

### College pilot inspection · 5 December 2026

- **Verified baseline.** Local HEAD, GitHub's `development/resume-checkpoint` and open draft PR #1 all matched `f918adc216a73d482ec54e4ca9279002f73c1722`. Both push and pull request checks passed. CI runs the suite, frontend build and MySQL 8.4 API integration. It has no Render, TiDB or live Cognito coverage. [Draft PR](https://github.com/viknabharathdev/MNC-career-navigator/pull/1) · [Push CI](https://github.com/viknabharathdev/MNC-career-navigator/actions/runs/47480884429) · [PR CI](https://github.com/viknabharathdev/MNC-career-navigator/actions/runs/47480889536)
- **Completed functionality.** Guest discovery, maps, company and role profiles, career resources, résumé guidance and catalogue-backed assistant are available. The verified catalogue has 25 companies, 173 addresses, 50 sourced map pins, 75 roles and 33 learning resources. The checkpoint also implements student OTP accounts and the MFA-protected admin portal with review, publication and audit history. Both account workflows were validated with fixtures.
- **Hosting and dependencies.** A single Render Free Node web service can use the existing Express entry point to serve the built React UI and `/api` on one HTTPS origin. Build at the repository root with Node 24 and `npm ci --include=dev && npm run build`, start with `npm start`, use Render's injected `PORT` and check `/api/health`. Leave `VITE_API_BASE_URL` unset. Before launch, confirm repository access, Free instance availability, shared hours and bandwidth, cold starts, external database egress and the proxy hop count. Confirm the service can reach the TiDB DNS endpoint and apply network restrictions where supported. The workspace proxy blocked direct Render documentation checks. [Render Free](https://render.com/docs/free) · [Render outbound IPs](https://render.com/docs/outbound-ip-addresses)
- **Database gate.** Proposed guest settings are `NODE_ENV=production`, `CATALOG_MODE=mysql`, `CATALOG_INCLUDE_SAMPLES=false`, `DB_SSL_VERIFY_IDENTITY=true`, and the TiDB TLS CA path, DNS hostname, port, database and scoped reader credentials in server settings. Use the platform-assigned username prefix. Import the consolidated schema and ordered verified batches with a separate migration identity. Prove TLS hostname rejection, schema and import compatibility, catalogue counts and reader write denial. An authenticated pilot also needs transaction, publish rollback and least-privilege tests. PingCAP documents that TiDB lacks column-level privileges. The existing admin grant uses `SELECT (id,consent_at,deleting)` on student accounts and `SELECT (subject)` on student sessions. This blocks the current admin grant set on TiDB. Any pilot-specific account mode must preserve isolation without widening access to either table. [TiDB MySQL compatibility](https://github.com/pingcap/docs/blob/master/mysql-compatibility.md) · [TiDB TLS](https://github.com/pingcap/docs/blob/master/tidb-cloud/secure-connections-to-serverless-clusters.md)
- **Authentication gate at the inspected checkpoint.** At `f918adc`, Cognito mode required both pools. The pilot authentication checkpoint below adds an independent admin path. Leave `BEDROCK_MODEL_ID` unset and set `LOCATION_ENABLED=false` for the pilot. [Cognito setup](AUTHENTICATION_SETUP.md)
- **₹0 gate.** PingCAP lists 5 GiB row storage, 5 GiB columnar storage and 50 million monthly request units for an eligible free Starter instance. Keep paid scaling disabled and plan for rejected new connections when the free quota is exhausted. AWS lists 10,000 direct monthly active users across the account or organization for eligible Lite or Essentials pools. Confirm the remaining allowance, use the lowest tier that supports the required TOTP flow, and leave paid add-ons and SMS disabled. Verify Render's Free limits and billing settings before approval. No provider resources were created and no remote compatibility tests were run. [TiDB free quotas](https://github.com/pingcap/docs/blob/master/tidb-cloud/manage-serverless-spend-limit.md) · [Cognito pricing](https://aws.amazon.com/cognito/pricing/)

### Free database compatibility · 5 December 2026

PingCAP's February 2026 release notes list TiDB **v8.5.3** as the default for new Starter instances. The official self-managed image of that version reported `8.0.11-TiDB-v8.5.3` from `VERSION()` and `v8.5.3` from `TIDB_VERSION()`. The MySQL protocol version prefix does not identify the engine. The deployed version and settings of a specific Starter instance require an actual hosted connection. No hosted endpoint was tested or provisioned. [Starter release notes](https://github.com/pingcap/docs/blob/master/tidb-cloud/releases/tidb-cloud-release-notes.md#february-10-2026)

| Local check | MySQL 8.4.13 | TiDB v8.5.3 |
| --- | --- | --- |
| Fresh schema, migrations 001–009 and ordered verified batches | Both paths passed | Both paths passed |
| Guest catalogue with accounts disabled | Verified counts and reader write denial passed | Verified counts and reader write denial passed |
| Public, student and admin SQL accounts | Exact grants enforced. Admin could read the permitted columns and revoke by subject. Provider name and session digest remained restricted. | Accepted all 50 statements and listed both column grants in `SHOW GRANTS`. The admin's allowed student and session reads and delete by subject still failed. Restricted reads were denied. |
| Foreign keys, cascades, duplicate keys and coordinate checks | Passed | Foreign keys, cascades and duplicate keys passed. Default import omitted coordinate `CHECK` enforcement. Enabling `tidb_enable_check_constraint` before a separate fresh import let the coordinate check reject an invalid value. |
| Transactions, publishing and audit | Read-only snapshot, successful publish, failed-batch rollback, revision and append-only audit passed | Direct fixture-authenticated publish, failed-batch rollback, revision and append-only audit passed. The app's `START TRANSACTION WITH CONSISTENT SNAPSHOT, READ ONLY` returned a syntax error. With accounts enabled, health, catalogue reads and the admin dashboard failed. |
| TLS, connection pooling and persistence | DNS match, mismatch and plaintext rejection passed. Eighteen concurrent queries reused the six-connection pool. Catalogue, publication and audit survived a container restart. | Same local TLS, pool and restart checks passed using disposable disk-backed UniStore. Hosted storage and TLS were outside this run. |

Both import paths preserved 25 companies, 173 addresses, 50 pins, 75 roles and 33 resources. All 45 automated tests and the production build passed. The fixtures used disposable databases and synthetic publishes. TiDB is unsuitable for the existing account-enabled app. Keep the grant boundaries and MySQL engine requirement. [TiDB privilege differences](https://github.com/pingcap/docs/blob/master/mysql-compatibility.md) · [TiDB CHECK setting](https://github.com/pingcap/docs/blob/master/system-variables.md#tidb_enable_check_constraint)

- **Oracle Cloud HeatWave Always Free** is the managed MySQL candidate. Oracle lists free database compute, storage and backup meters. Confirm availability and zero-cost eligibility in the chosen region, the actual MySQL version, endpoint reachability from the app, verified TLS and effective scoped grants before selecting it. [Always Free services](https://www.oracle.com/cloud/free/) · [MySQL pricing](https://www.oracle.com/cloud/price-list/#mysql)
- **Self-managed MySQL 8.4 on Oracle Always Free Compute** would retain the locally validated engine. Confirm availability, storage and outbound allowances, and ownership of backups, updates and access controls. This would require approval for a different hosting topology. [Always Free Compute](https://www.oracle.com/cloud/free/)
- **Aiven MySQL Free** stopped accepting new services on 6 November 2026 and is scheduled to shut down remaining free services on 21 December 2026. **Amazon RDS Free** offers time-limited credits. **Clever Cloud DEV** documents MySQL 8.0, with no verified ₹0 offer or effective column-grant test for this application. [Aiven retirement](https://github.com/aiven/aiven-docs/blob/main/docs/products/mysql/howto/mysql-free-tier-migration-options.md) · [Amazon RDS Free Tier](https://aws.amazon.com/rds/free/) · [Clever Cloud MySQL](https://github.com/CleverCloud/doc.clever-cloud.com/blob/main/doc/addons/mysql/_index.md)

### College pilot authentication

- `STUDENT_AUTH_ENABLED=false` is the default. In Cognito mode this registers only admin authentication, skips the student provider and SQL connection, and rejects an admin pool configured for SMS. The admin pool remains owner-created with required TOTP and existing `ADMIN` and `SUPER_ADMIN` roles. Student login, signup and profile deep links show an availability message and a guest link. The student code and data remain available for a later approved opt-in. [Pilot setup](AUTHENTICATION_SETUP.md#college-pilot-without-sms)
- Passed 21 targeted tests, all 47 automated tests and the production build. Chromium exercised the three disabled routes, guest browsing, direct student API rejection, rejected fixture credentials and administrator TOTP using production configuration, scoped MySQL over TLS and mocked Cognito. Live Cognito and hosted MySQL validation are pending.

### Production security review

- Reviewed GitHub checkpoint `d4f2f84` and the admin credential, JWT, session, catalogue-write, database and audit paths. Verified that public users cannot register as administrators, student sessions have no admin access, and ADMIN cannot approve, reject, publish, edit another editor's draft or revoke student sessions. Production still refuses the auth fixture and the pilot does not mount student SMS endpoints.
- Closed production MySQL TLS configuration gaps, sanitized invalid database secret errors, rejected invalid proxy-hop settings, moved private body parsing after request guards, removed implicit development origins from production CORS and required exact Cognito group membership in array claims.
- Passed 28 targeted tests, all 53 automated tests and the production build. Local production-mode checks used a simulated proxy, disposable MySQL 8.4 with trusted TLS and mocked Cognito. Chromium passed guest access, disabled SMS and admin TOTP. Live provider validation is pending. [Severity and release checks](PROJECT_READINESS.md#production-security-findings--5-december-2026)

### Render Free deployment preparation

- Added a root Blueprint and a Render environment template for a single Node 24 Free web service with external MySQL over verified TLS. Verified the specified install, build and start commands under production settings and checked that synthetic backend secrets were absent from the public bundle.
- Local Express used the assigned port on `0.0.0.0` and served the compiled UI, a company deep link and the résumé download. Health now checks the database even with a warm catalogue. The running process recovered after MySQL closed idle connections and after a database restart. Verified catalogue rows remained in MySQL. All 54 tests passed.
- Chromium passed same-origin guest and admin flows with scoped local MySQL and mocked Cognito. Render's actual HTTPS edge, Free-plan Secret Files availability and managed database connectivity remain unverified. The runbook includes a public CA file option that requires no persistent disk. [Render deployment guide](infrastructure/render/README.md)

### Free pilot cost review

- Verified Render's published 750 Free instance hours per workspace and 15-minute idle spin-down, Oracle's Always Free HeatWave meters and account terms, and the Cognito Lite direct-sign-in allowance and TOTP support. Render's exact bandwidth and build limits remained launch checks. Oracle HeatWave was the candidate at this stage. [Allowances and traffic estimates](FREE_DEPLOYMENT_GUIDE.md)
- The Render Blueprint now sets `FREE_PILOT=true`. Startup blocks student SMS, Bedrock, paid geocoding and Secrets Manager settings in this mode. Local catalogue responses, maps and location lookup stay available. The separate AWS deployment retains its existing configuration.
- All 55 tests and the production build passed. Local MySQL over TLS served the free-pilot health check, catalogue lookup and assistant fallback. The student SMS endpoint returned 404 and a conflicting Bedrock setting failed startup.
- The cohort estimates require 1.4, 3, 5 and 21 GB of monthly Render outbound traffic for 100, 500, 1,000 and 5,000 students respectively under the guide's assumptions. All are conditional on the verified limits and approved zero-cost database route. No providers were provisioned.

### Final pre-deployment validation

- Revalidated the local Render and free-pilot commits on top of GitHub checkpoint `3efd2c7`. A clean dependency install, all 55 automated tests, backend syntax checks and the production build passed. A targeted tracked-file scan and synthetic-secret build check passed. Production dependency audit reported zero known vulnerabilities.
- MySQL 8.4.13 fresh and migrated imports matched the verified baseline of 25 companies, 173 addresses, 50 map pins, 75 roles and 33 learning resources. Scoped permissions, DNS-verified TLS, pool reuse, admin publication and failed-batch rollback passed on disposable database copies. Verified source records were preserved.
- Desktop and mobile Chromium passed guest, search, filters and disabled student flows. Local fixtures exercised student signup and deletion, administrator TOTP, authorization and CSV publication. Twenty-eight Axe page scans found no violations. Live Render, hosted MySQL and Cognito checks remain pending approved resources. [Final readiness results](PROJECT_READINESS.md#final-pre-deployment-checks--5-december-2026)

### Existing Render service recovery

- Verified GitHub checkpoint `bb1f797`. The workspace proxy denied both Render hosts before any HTTP response arrived. In a clean local checkout without a frontend build, the API-only Express process returned 404 for `/` and the company deep link while both session and catalogue APIs returned 200. A static-only frontend build reproduced the session request's same-origin 404.
- Documented settings to build and serve the site from the existing Web Service. Database-free sample mode now honors explicit `CATALOG_INCLUDE_SAMPLES=false` so the preview can serve source-verified records only. The hosted MySQL settings and catalogue sources are unchanged.
- All 47 targeted tests, the production build and the complete 56-test suite passed. Production startup, JSON health and disabled sessions, guest catalogue, HTML deep-link refresh and search and filters passed locally. Desktop and mobile Chromium recorded no console errors or unexpected request failures on the single-service preview. Live Render configuration, responses and cold start remain pending owner redeploy. [Render recovery steps](infrastructure/render/README.md#repair-the-existing-services)

### Owner-confirmed Render preview

- The owner configured and deployed the existing Render Free Web Service and reported HTTP 200 for all pages they tested. [Public preview](https://mnc-career-navigator.onrender.com)
- Independent probes of the home page, health, catalogue and session APIs, India explorer, Infosys profile and resources were blocked by a workspace proxy CONNECT 403 before reaching Render. Live catalogue loading, search, filters, maps, profiles, resources, sessions and responsive navigation remain independently unverified. The earlier local browser results still apply to the tested checkout.

### Dynamic catalogue and authentication handoff · 5 December 2026

- Reused the existing review queue, authorized publishing, revision cache, audit trail, role and course associations, company archives and CSV import. The homepage now reads verified counts. Explorer cards return 24 summaries per page. Map requests return marker fields only. Location options cascade by country, state and district. Industries, categories, qualifications, experience and available salary bands come from catalogue records. The dashboard publishes industries, custom company categories and same-origin PNG logos. Duplicate company names and repeated roles within the same source, department and level are rejected.
- The complete backend suite passed 57 tests with zero skipped and the production build passed. Desktop and mobile Chromium passed guest discovery, pagination, maps, dependent filters, dark theme and fixture authentication. Twenty-eight Axe scans found no violations. Disposable MySQL 8.4.13 validated the migration chain and the consolidated schema, the verified-only import (25 companies, 173 addresses, 50 pins, 75 roles and 33 resources), scoped TLS publication, transaction rollback, an archived company and audit history after restart, and dump restoration. Fixture records stayed in disposable databases.
- Local synthetic sizes 25, 100, 500, 1,000 and 5,000 passed card paging, search, totals and marker counts. At 5,000 companies, the first page was about 10 kB and all 5,025 compact points about 1.52 MB uncompressed. Wide maps still send all matching marker records for client-side clustering. The server filters a cached catalogue snapshot in memory. These checks measured local behavior and did not establish Render Free capacity.
- The guest deployment still uses the owner's verified preview configuration. Render health was blocked by the workspace proxy before reaching the origin. Hosted MySQL and Cognito remain pending. Existing separate administrator auth, required TOTP, role enforcement and session controls were exercised with local fixtures. Student login and signup are visible when enabled and remain disabled in the pilot. AWS India carrier-rate CSV access was blocked. No SMS were sent.

### Railway native MySQL · 5 December 2026

- Evaluated the clean GitHub checkpoint `cd7453d`. The owner ruled out Oracle HeatWave because of its card requirement. Railway's live documentation returned a proxy CONNECT 403. Railway's signed 17 October documentation snapshot lists a card-free $5 trial for up to 30 days, then $1/month on Free with one replica, 0.5 GB RAM, 1 vCPU and a 0.5 GB persistent volume limit. Paid subscriptions require a credit card. The native template uses the official MySQL image and documents external access through a metered TCP proxy. [Archived Railway documentation](https://github.com/jamesmurdza/railway-docs/tree/72354493198302677fb6be6c692dd75c64cae2c6/content/docs) · [Free deployment guide](FREE_DEPLOYMENT_GUIDE.md#railway-mysql-and-continuous-operation)
- **Local MySQL 8.4.13 passed** migrations 001–010 and the consolidated schema, verified-only import (25 companies, 173 addresses, 50 pins, 75 roles and 33 resources), separate users and column grants, transactions and rollback, CSV import and duplicate detection, company publishing and archival, dynamic filters and search, and administrator permissions and audit. Tests verified trusted hostname TLS through a local TCP forwarder and rejected a mismatched hostname and an IP endpoint. The catalogue and audit persisted after restart. The 196 KiB logical dump restored to a separate database, with matching exports before restart and after restoration.
- **Decision.** The $1 monthly credit buys about 0.1 GB of continuous RAM before other meters. Local stock and reduced MySQL profiles used about 476 and 225 MiB of resident memory. Railway Free is unsuitable for the always-on pilot even with little traffic. Hosted Railway tests are pending access to an eligible account and endpoint. The deployed image version, owner verification, external TLS identity, actual metering, mounted-volume recovery and trial or Free-tier behavior were outside the local checks. No cloud resources were provisioned and the live Render service was left in place. [Plan terms and cost model](FREE_DEPLOYMENT_GUIDE.md#railway-mysql-and-continuous-operation)

### TiDB Starter adaptation · 5 December 2026

- Preserved Railway findings in `7b068d3` on top of the prior remote `cd7453d`. Oracle and Railway are excluded for this card-free pilot. PingCAP's public release notes list v8.5.3 as the default for new Starter instances. The later v8.5.6 default in those notes applies to Dedicated. The console was blocked by the workspace proxy and no hosted endpoint was available to query. [TiDB Cloud release notes](https://github.com/pingcap/docs/blob/master/tidb-cloud/releases/tidb-cloud-release-notes.md) · [Native column privileges in v8.5.6](https://docs.pingcap.com/tidb/v8.5/release-8.5.6/)
- Added opt-in `DB_ENGINE=tidb` while retaining the native MySQL default and the existing grant template. TiDB catalogue reads use a repeatable-read snapshot under the scoped reader account. The adapter permits non-locking SELECT statements in that read path and uses pessimistic write transactions. Startup requires v8.5.6 or newer, enabled and installed coordinate CHECKs, and effective administrator access to the permitted student columns without access to identities, digests, challenges or bookmarks.
- Disposable TiDB 8.5.6 passed both schema paths through 010, all verified imports, scoped grants, account fixtures, CSV, publishing and archive, search and filters, rollback, concurrent locks, snapshot consistency, TLS hostname tests and 18 concurrent pooled queries. Catalogue counts remain 25 companies, 173 addresses, 50 pins, 75 roles and 33 resources. MySQL 8.4.13 publication regression, all 59 automated tests and the production build passed.
- Disk-backed TiDB retained the archived company and its three publication audit events across restart. A quiesced logical dump restored matching table data into a separate database. MySQL's `mysqldump --single-transaction` failed with a savepoint error against TiDB. Validate the provider's backup and restore or a TiDB-supported backup tool on the hosted instance.
- An 8.5.3 lab probe confirmed that a definer view can hide identity columns. TiDB rejected deletion through the session view. A separate session-subject table could cascade revocation without exposing digests, but an older-version release would also need a tested migration for existing sessions and an equivalent restriction on industry updates. The application keeps its native column grants. Hosted version, effective permissions, CHECK controls, Render network access and recovery are release gates. [Setup and cutover gates](FREE_DEPLOYMENT_GUIDE.md#tidb-starter-owner-setup)

### Hosted Starter 8.5.3 compatibility · 5 December 2026

- The owner reported `v8.5.3-serverless`, Community edition, TiKV store, build time 2026-10-27 07:34:53 UTC, with card-free sign-up and a $0 spending limit. The hosted instance is still awaiting SQL acceptance checks. Render stays on the guest preview.
- Migration 011 creates a definer roster view holding only student IDs, consent dates and deletion state. A separate subject table controls session revocation through foreign-key cascades. Identity fields and session digests stay behind the student SQL account. The admin principal has append-only access to industry label history and cannot update industry IDs or label history. The application reads the industry view separately in the same snapshot to accommodate a view-join privilege regression in TiDB 8.5.6.
- Disposable TiDB 8.5.3 and MySQL 8.4.13 passed fresh and populated migration paths, the full verified catalogue counts, actual privilege denials, account-deletion and revocation cascades, fixtures for student and admin sign-in, CSV, publication, industry rename and label reuse, dynamic discovery, rollback, concurrent locks, snapshots, constraints, TLS and pooling. TiDB 8.5.6 passed the migration, permissions and publication regression. The automated suite passed 59 tests and the production build passed.
- A mismatched TLS hostname and an overbroad administrator grant both failed closed on TiDB 8.5.3 and MySQL 8.4.13. Logical backups restored identical table data, and both engines retained the archived fixture, relabelled industry and publication audit after restart. The TiDB backup used a quiet database and the MySQL backup used a single transaction.

## Known errors and limitations

- The recovered font, stylesheet, server entry point and empty test suite issues are fixed.
- The verified catalogue covers 25 companies and 173 published office addresses in 13 countries, including 17 Indian states and union territories. Fifty offices have sourced map points. The default MySQL catalogue excludes demonstration data.
- Zoho Tenkasi and the four Infosys offices in Visakhapatnam, GIFT City, Gurugram and Noida Sector 132 have verified published addresses. Their building-level coordinates remain unverified. Regional and company results include these addresses. Nearby distances require a corroborated point.
- Accenture's verified World Trade Center Kochi address lists Units 603 and 604. Both tower footprints are documented. Tenant-to-tower evidence is still missing, so that office is address-only.
- The verified Infosys career path has no published office assignment, numeric experience requirement or compensation range. TCS provides 2026 national programme ranges for Prime and Digital, without an office-level breakdown. The verified catalogue includes 75 career roles across 15 companies. Google postings account for 34 of those roles. The closed TCS Talent Acquisition programme documents HR qualifications and up to two years of experience. Infosys executive profiles describe responsibilities. Office-specific compensation remains unavailable in the verified catalogue.
- Thirty-three learning resources have reviewed publisher links. Oracle University returned a maintenance page, AWS Skill Builder could not be content-checked and YouTube was denied. The verified catalogue includes alternative publisher-owned Oracle, AWS and freeCodeCamp materials.
- Bedrock, Amazon Location Service, Secrets Manager and RDS still require a staging credential binding and approved service configuration. The AWS SDK could not obtain credentials in the current environment.
- Real Cognito sign-ins, SMS delivery and carrier approval require an approved staging configuration. Student account eligibility is 18+ while verifiable parental consent and age assurance for younger students remain unimplemented. Guest access is available to younger students.
- Native Windows setup, Firefox and Safari remain outside the local validation environment.

## Pending tasks

- Broaden career coverage using more employers and prioritise Indian job-location and compensation evidence.
- Match published office addresses to precise map features before adding pins. Source role requirements and compensation at the role, company and office scope.
- Validate the optional AWS integrations in an approved account following the deployment guide.
- Validate the two Cognito pools, direct SMS delivery, approved country coverage, production MySQL grants, and separate administrator enrollment in staging. Complete Indian DLT registration before enabling India local-route messaging.

## Exact next development step

Keep the Render guest preview in service. On the existing $0 TiDB Starter instance, run the hosted SQL Editor checks with a disposable schema. Require CHECK and foreign-key enforcement, permission denials, the expected revocation cascade and a test restore. Then verify the Render TLS route, Cognito Lite administrator TOTP and publishing with `FREE_PILOT=true` and `STUDENT_AUTH_ENABLED=false`. [TiDB Starter owner setup](FREE_DEPLOYMENT_GUIDE.md#tidb-starter-owner-setup)

## Completed after recovery

### Express discovery API

- Added `backend/src/app.js`, `server.js`, `routes/catalogue.js` and the discovery, assistant and optional AWS services. The API reuses the recovered database adapter, seed and read model.
- Nearby search defaults to 500 km and uses per-office Haversine distances. Country, region, role, office-linked salary and experience filters are available across the corresponding exploration modes.
- The assistant retrieves catalogue records, can rank them through Bedrock when configured, and formats answers and links from existing data. Sample geocoding covers catalogue cities and selected PIN codes.
- `npm test` passed five HTTP and location tests, including Bedrock failure fallback. Live MySQL and AWS checks are pending.

Next, restore the explorer stylesheet and fix Inter resolution, then build and check all routes.

### Explorer and production build

- Added `frontend/src/styles/explore.css` for navigation, filters, search, map and profile cards. Updated the bundled map to derive its colors from the shared palette.
- Fixed the Inter import and added the theme bootstrap asset for production CSP compatibility.
- `npm run build` passed. Next, complete Overleaf and ATS shortlisting guidance and add an illustrative CEO profile.

### Resume and executive roles

- Extended `frontend/src/pages/Resume.jsx` with ATS shortlisting guidance and an Overleaf workflow. Added the downloadable `frontend/public/student-resume.tex` starter.
- Added an illustrative CEO profile to `database/seed.sql`. Company-specific CEO pay and locations remain unspecified.
- Verified the guide topic, LaTeX download, CEO deep link, and PDF text extraction after compiling with pdfLaTeX.

### Integration validation

- Updated MySQL TLS configuration and CI in `.github/workflows/ci.yml`, `backend/src/config/database.js`, `backend/.env.example`, and the AWS guide.
- Passed five API tests in `npm test` and the Vite production build. A disposable MySQL 8.4 instance passed the migration, seed and API checks with a read-only account over TLS.
- Headless Chromium passed production routes, manual PIN lookup, nearby radius, map controls, India salary and experience filters, worldwide country filtering, role and skill links, resume and assistant interactions, dark-theme persistence and mobile navigation.
- The LaTeX starter compiled locally and passed PDF text extraction. The live Overleaf editor and live AWS services were outside this validation.

### Source verification and trustworthy catalogue results

- Added per-office address and coordinate evidence, per-role and office assignment sources, and learning-resource provenance in migration 002. The MySQL read model defaults to verified records and drops unsupported roles and salaries from verified profiles.
- Added the verified Infosys batch with Bengaluru first. It covers eight Indian offices across eight states and three international offices. Display source and review dates on company profiles and attribute OpenStreetMap pins. The office, profile and learning pages retain their Bento layouts.
- Opened and checked publisher links for the MDN JavaScript guide, Pro Git and the PostgreSQL SQL tutorial. Other resource links remain unverified.
- The assistant confines model selections to catalogue candidates, identifies examples, filters office-specific queries and excludes illustrative compensation. Seven API tests passed, including source and salary guards.
- Prior GitHub CI runs passed. The AWS SDK found no credential provider or configured Bedrock model, Location flag, or Secrets Manager ARN. Local AWS fallback checks passed.

### Product, hybrid and career coverage

- Added source-verified Zoho and IBM profiles and three office entries. The verified directory includes product-based, service-based and hybrid companies.
- Added the Infosys Specialist Programmer company-wide career path, ordered progression, source-backed skills and a checked Spring guide. The office filter stays evidence-based and keeps this role unassigned to a specific office.
- Added a source verification filter and a no-store cache header on catalogue API responses. Fixed the Home marquee semantics and Resume download link contrast.
- Nine API tests passed. The revised migration and verified imports passed MySQL 8.4 checks over TLS. Chromium exercised nearby PIN lookup, profile links, assistant behaviour and nine mobile routes. Axe found no WCAG A/AA violations on the nine reviewed desktop routes after the fixes.
- The production build passed. The main JS bundle is about 130 kB gzip, with explorer and guidance routes split into separate chunks. The npm dependency audit reported zero known vulnerabilities at verification time.

### Dark-theme contrast follow-up

- Checked the same nine routes in dark mode. Switched the selected resume topic, assistant messages and send button to the shared indigo surface for readable white text. The desktop axe check passed for all nine routes.
- The cloud proxy denied requests to the 11 remaining demonstration learning-link destinations. They retain their pending verification labels.


### Chandigarh, leadership and compensation evidence

- Verified the Infosys Chandigarh campus at Plot No. 1 against the official office directory and an OpenStreetMap feature with the same plot and PIN. Added an official Infosys CEO and Managing Director role profile without treating the incumbent's résumé as hiring requirements.
- Verified publisher links for React Quick Start and the Node.js HTTP API. Updated the compensation schema, UI and assistant to distinguish employer-published salary ranges from third-party estimates. Verified compensation now requires a dated source, a location-specific role association and an evidence kind. An unclassified band does not enter the verified catalogue.
- Ten API tests, the production build and a disposable MySQL 8.4 import and API check over TLS passed. The existing TCS House and Zoho Tenkasi address sources remain on file pending building-level coordinates.


### TCS, Zoho Tenkasi and priority-region addresses

- Verified TCS as a service-based company and published its Mumbai headquarters address and Zoho’s Tenkasi campus address in regional discovery. Added official Infosys building addresses in Andhra Pradesh, Gujarat and Delhi NCR. Kept coordinates empty on all six addresses until each exact place can be corroborated.
- Added two source-backed TCS careers covering qualifications, experience, work activities and eight employer-published CTC ranges for the closed 2026 programme. National programme pay is separate from office ranges in the API, assistant and UI.
- Tested the expanded catalogue with 12 API tests, the production build and a mobile Chromium check covering address evidence, national CTC, the Andhra Pradesh region filter and the existing LaTeX resume starter. MySQL 8.4 import and production API checks exercise the schema and verified batches with TLS.

### Large-scale expansion, Indian regional batch

- Retried Google Maps, Bing Maps, Mappls and OpenStreetMap. The cloud proxy still denied all four hosts. TCS House, Zoho Tenkasi and the four earlier Infosys addresses still need a building-level match.
- Added 27 distinct published Indian office addresses for Infosys, Zoho and TCS. Matched the Coimbatore office to SVB Tech Park using the building name, survey number and PIN. Nearby discovery now includes that point. The other 26 offices remain address-only.
- This checkpoint contains 48 verified addresses across four companies, with 16 sourced pins. Local validation passed 14 API tests, MySQL import and catalogue checks over TLS, and the production build. Tests check duplicate address keys and the presence of coordinate evidence.


### Employer directories and TCS House map pin

- Added schema migration 006 and updated the company profile to support unknown founding, headquarters and LinkedIn details. Verified directory batch 010 added 58 addresses from Wipro, HCLTech, Capgemini, Tech Mahindra, Oracle, Adobe, Salesforce, Google and NVIDIA. It includes Tiruchirappalli, Salem, Kochi and Vijayawada. This checkpoint meets the 100-address milestone with 106 addresses from 13 companies.
- The newly allowed map domains opened further evidence. A named TCS House map listing aligned with the official address and fell inside OpenStreetMap way 206642314. Batch 011 stores the centroid of that ODbL building outline on the existing office record, bringing the catalogue to 17 pins. The nearby API test checks the Mumbai radius and the separate investor relations office remains address-only.
- Google Maps returned rate limits. The Mappls page did not expose a corroborating building result. For Tenkasi and four Infosys locations, the available map results lacked the exact office identity or conflicted with the published postal address. Kept their coordinates empty.
- The updated API assertions and production build passed. A disposable MySQL 8.4 check covers the migration chain, the demonstration import, duplicate offices and the verified API over TLS.


### Non-technical roles and learning publishers

- Batch 012 adds the Infosys Group CFO and CHRO profiles and the closed TCS MBA HR Talent Acquisition programme. It uses the employer sources for duties and uses the historic programme’s own qualifications and experience criteria. No office, salary or progression was inferred.
- Verified the Microsoft Learn cloud concepts path and the Coursera Google Data Analytics certificate. Added a freeCodeCamp curriculum exercise, the AWS Cloud Development Kit getting-started guide and Oracle’s SQL examples from publisher repositories.
- Updated the assistant to answer named, verified-role questions on duties, education and experience from database records. Its answer cites the corresponding source. The salary scope guard stays in effect.
- Passed 15 API tests and the Vite production build. MySQL 8.4 passed clean-schema and baseline-migration imports and verified browsing, learning links, compensation scoping and source-cited answers over a read-only TLS connection.


### Further Indian and international directory coverage

- Batch 013 adds 61 addresses from Accenture, Amazon, Cisco, Freshworks, SAP and Samsung Electronics, including Accenture’s two Coimbatore offices, Kochi and Gandhinagar, and Freshworks in Chennai and several overseas cities. The total is 167 verified addresses and 19 companies. Cisco’s legal mailing address was excluded from office discovery. Samsung India’s registered office and LinkedIn are labelled with their India scope.
- Tests cover duplicate normalized addresses, source records, the 500 km and 25 km radius paths, regional and worldwide filters, office-scoped compensation and assistant citations for the expanded catalogue. The clean-schema and migration imports passed on MySQL 8.4. The production API passed with the verified catalogue over TLS.
- The 16-test suite and Vite production build passed. The entry JavaScript bundle was 130.16 kB gzip. The production dependency audit found zero known vulnerabilities.
- Mobile Chromium passed navigation, Mumbai PIN lookup, both regional explorers, a new profile, the HR role, learning filters, the assistant and the Overleaf starter link. Updated explorer filter button names to include the visible values. The refreshed mobile explorer, profile and role routes passed automated WCAG A/AA checks.


### Learning-resource milestone

- Batch 014 adds 22 checked resources across Java, Python, C, C++, MySQL, data structures, Git and GitHub, security, cloud, DevOps, testing, machine learning, communication and leadership. The catalogue now contains 33 verified learning resources.
- Added an API check for the resource count and skill coverage. The MySQL 8.4 baseline and clean imports passed, and the build passed.


### Company milestone

- Batch 015 adds Cognizant, Microsoft, Intel, Dell Technologies, Qualcomm and PayPal. Their employer-filed annual reports supply the business descriptions and six principal office addresses. The catalogue now covers 25 companies and 173 addresses.
- Updated the API tests to use an isolated sample company for demonstration compensation after Microsoft moved to the verified catalogue. All 18 tests passed, along with the MySQL 8.4 clean and migrated imports and the production build.


### Office building coordinates

- Batch 016 adds 12 pins from independently matched OpenStreetMap office features and exact street addresses. It includes Chennai, Coimbatore, Bengaluru, Hyderabad, Mumbai and New Delhi, plus four European addresses. Accenture and Tech Mahindra share the same verified TIDEL Park building point. The catalogue has 29 sourced pins.
- The renewed source checks did not resolve the conflicting Tenkasi locality or identify the exact buildings for all four pending Infosys offices. Their published addresses remain searchable. The checkout retains the 500 km default and has a regression check for discovery from the shared Coimbatore building.
- Passed 19 tests, both MySQL 8.4 import paths, verified catalogue API checks and the production build.


### Career evidence and student navigation

- Batch 017 adds 45 employer-backed role records. Google, Microsoft, TCS and employer governance disclosures supply the evidence. The catalogue contains 52 verified roles. They include fresh graduate programmes, engineering, cloud, data, security, HR, finance, sales, marketing and executive leadership.
- Role posting cities and date stamps are separate from address-level office evidence. Company profiles link from offices to applicable career details and from skills to learning and resume guidance. The assistant cites the employer data and identifies general learning recommendations. Posting cities cannot qualify an office for the salary filters.
- Migration 007 records a salary source publication date separately from the date it was checked. The source for TCS’s existing programme bands gives no reliable publication date. The new sources provided no sufficiently scoped India office salary ranges, so the filters retain the previous verified compensation and scope rules.
- Passed 20 tests, the production build and both MySQL 8.4 import paths. Tested the verified-only MySQL API over TLS, including counts, role posting scope and date, nearby results and source citations.
- Mobile Chromium confirmed the office-to-role-to-skill-to-learning-to-resume flow, the downloadable LaTeX starter, publication date labels and nearby discovery at TIDEL Park. Fixed the company role-card hover contrast with an existing design token. The three reviewed mobile routes passed automated WCAG A/AA checks.

### Pre-deployment checklist and salary guidance

- Added the AWS setup checklist as an operator-run staging workflow. Checked runtime variables, the Amplify build, TLS settings, role permissions and the optional service adapters against repository code. AWS staging tests are pending approved credentials and infrastructure.
- Location lookup now has a per-client request limit. Verified salary empty states explain the office evidence requirement and provide educational definitions for LPA, CTC and take-home pay.
- Passed 21 tests and the production build.


### Recovered map batch

- Resumed from commit `2d89129` and the uncommitted SQL. Batch 018 adds 18 corroborated pins, including Pacifica Tech Park in Chennai, Platina in Mumbai and One Horizon Center in Gurugram. The verified list has 47 pins, with 173 addresses.
- Brigade's project page confirms two operating WTC Kochi towers. OpenStreetMap identifies each building separately. The office source lists Accenture's units 603 and 604, and the public tenant searches did not identify their tower. The existing address remains in regional discovery without a pin. Tenkasi district search and the ACE developer page did not provide the precise evidence required for Zoho Tenkasi or the pending Infosys addresses.
- Passed API proximity regression checks, the production build and both MySQL 8.4 import paths. Checked verified-only directory and role access over a read-only TLS connection.


### Recovered employer roles and local AWS integration checks

- Batch 019 adds 23 verified career records, including eight dated Amazon India postings for architecture, engineering, analysis, finance, operations and testing. The catalogue has 75 roles across 15 employers. The Amazon roles retain published experience, qualifications, responsibilities and skills where available. City-level posting evidence and exact office assignments stay separate.
- No new India office-level ranges met the salary evidence requirement. Reused the previous national programme bands and educational guidance. Tests cover Amazon role answers, citations, and suppression of unverified local pay.
- Added loopback tests for the real SDK adapters with fixture responses and local-only test credentials. Bedrock ranking, Places coordinate conversion and Secrets Manager request handling passed. Live IAM, service configuration, hosting, CloudWatch and RDS checks remain pending an approved staging account.
- Both disposable MySQL 8.4 import paths and the verified API over read-only TLS passed. The production build and mobile student journey passed, including all explorer modes, career and learning navigation, the Overleaf download, and desktop dark-mode checks for salary guidance.


### Fifty verified office pins

- Batch 020 matches Freshworks in Boston, Intel's Santa Clara headquarters, and TCS investor relations in Mumbai to three independently identified building footprints. The verified catalogue has 50 pins for 173 official addresses.
- One focused follow-up did not corroborate Accenture's World Trade Center Kochi tower, Zoho's Tenkasi site, or the four pending Infosys locations. Their published addresses remain available in regional discovery.
- Passed 24 tests, the production build, both MySQL 8.4 import paths, and the production catalogue API over a read-only TLS connection.

### Final guidance, browser workflow and security

- Reviewed the 75 verified role records and their sources, including fresher qualifications, published experience, executive descriptions, skill links, and missing progression. All 33 verified learning destinations responded. Added salary terms for CTC, LPA, gross and take-home pay, and a direct résumé recommendation on the role page.
- Fixed stale manual location results. The browser journey now checks granted and denied device permission, stale lookup, nearby radius and map controls, India and worldwide filters, retry and empty states, role and learning navigation, assistant citations, ATS guidance, the Overleaf starter, and theme persistence. The starter compiled and produced selectable PDF text.
- Preserved the Bento layout and palette. Re-encoded the home atlas losslessly, reducing it from 348,217 to 148,660 bytes. Below-fold explorer artwork loads lazily.
- Enabling database hostname verification now requires a CA path. Local MySQL accepted a read-only TLS connection and rejected a certificate whose hostname did not match. The 25-test suite, AWS adapter fixtures, both MySQL import paths, production build and production/development dependency audits passed.

### Owner readiness and deployment handoff

- Added the Windows setup guide to `README.md` and a step-by-step AWS staging runbook to `AWS_SETUP_CHECKLIST.md`. Added `PROJECT_READINESS.md` with catalogue coverage, release checks, remaining limitations and owner approvals.
- A clean archived checkout passed the 25-test suite and production build. Verified the backend ZIP includes the application entry points, built frontend and Overleaf starter while excluding local environment values and installed dependencies.
- Completed 50 desktop, tablet and mobile route captures. The 30 automated WCAG A/AA page checks found no violations. The full Chromium student journey and all verified learning destinations passed.
- Started the private preview with a verified-only MySQL catalogue over TLS. The running health check reported `catalog=mysql`. Live AWS staging requires approved credentials, permissions and budget.

### Student identity and administrator MFA checkpoint

- Resumed the clean `c35686e` checkpoint. Added migration 008 and isolated student and administrator session, challenge and rate-limit tables. Student signup uses adult eligibility and versioned consent, and guests retain public catalogue access.
- Implemented the Cognito passwordless phone challenge and dedicated administrator password and authenticator challenges, with verified tokens, confidential app clients and revocable application sessions. Added the development-only fixture, student profile, bookmarks and deletion workflow.
- Passed 31 backend tests and the production build. The new tests cover guest access, consent, international numbers, cooldown, expiry, replay, account data, deletion and the distinct MFA stage.
- Next in this phase, build the admin catalogue editor, review and publishing workflow on the existing MySQL tables. Then verify the full browser and MySQL workflows and document deployment.

### Administrator catalogue management and readiness

- Added all requested admin routes with role-based controls, actual counts, source references, offices, roles, salaries, skills, learning resources, student session revocation and read-only audit history. Draft, review, approval and publication use migration 009 and the published catalogue's relational tables. Archive is reversible. Publishing increments a shared MySQL revision so the existing explorers and assistant immediately read the new records.
- Added bounded CSV imports with duplicate and relation checks. Preview rolls back its transaction, and an invalid or stale publish leaves existing data unchanged. Database grants separate public reads, student writes and administration. The public reader cannot read account tables, and the admin role cannot read the student's provider username.
- Verified the flow in MySQL 8.4 over TLS with three scoped accounts. Checked draft isolation, published coordinates, office-scoped salary filters, assistant sources, failed batch rollback and company archival. Desktop and mobile Chromium passed the complete student and administrator workflows and 16 automated WCAG A/AA screen checks without findings.
- Passed all 40 automated tests, including local Cognito request fixtures for passwordless signup and mandatory admin MFA. The production build and npm dependency audit passed.
- Checked current AWS documentation for passwordless authentication, authenticator MFA, regional SMS delivery, pricing, sandbox restrictions and DLT. Added `AUTHENTICATION_SETUP.md` and `ADMIN_USER_GUIDE.md`, and updated the staging checklist and local setup documentation. Live Cognito, SMS and deployment remain pending owner approval.

### Pre-deployment security and staging review

- Verified draft PR #1 and the development branch both started at `c06bdf3`. Its two GitHub checks had passed.
- Added a Cognito startup check for admin-only account creation, rejected IP literals in database identity verification, isolated private API routes from public CORS and enabled authenticated retries of partially completed deletion. Signed JWT regression checks cover invalid signature, issuer, client, token use, expiry and absent admin groups.
- Passed 45 automated tests and the production build. The npm dependency audit reported zero known vulnerabilities. MySQL 8.4.13 passed clean-schema and migration imports, TLS and mismatched DNS checks, scoped grant checks and a failed publication that rolled back its source insert. Production-mode Express served the verified catalogue on a read-only TLS connection.
- Desktop and mobile Chromium passed public route checks, fixture signup, bookmark, deletion, administrator MFA and CSV publication. Axe found no WCAG A/AA violations in 16 automated scans. The Cloud preview uses a separate read-only database and serves the verified guest site.
- Documented owner provisioning, Mumbai service checks, backup, restore and rollback, and a four-environment cost estimate. No AWS resources were provisioned and no SMS messages were sent. Final Mumbai SKU selection, sender pricing, carrier delivery and live staging remain owner-gated.
