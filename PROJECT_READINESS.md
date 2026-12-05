# Project readiness

MNC Career Navigator is ready for owner review before staging. The production guest catalogue and development-only account workflows have been exercised against disposable MySQL. Live authentication and AWS deployment require the approved account, spending ceiling and SMS destinations.

## Completed requirements

- Anonymous nearby company discovery defaults to 500 km and measures approximate straight-line distance to sourced office points. India and worldwide explorers support company, role, location, salary and experience filters where the available evidence supports them.
- Company and role profiles show evidence for addresses, responsibilities, qualifications, skills and experience. Published role locations and exact office assignments have separate evidence. The assistant retrieves catalogue records and returns their sources, with optional Bedrock ranking and a local fallback.
- Career and resume guidance includes published fresher and leadership roles, skill-linked learning resources, ATS shortlisting awareness and a downloadable LaTeX starter for Overleaf.
- The existing React and Tailwind interface uses the original palette, Inter typography, rounded Bento cards and responsive layouts. Express, MySQL, source batches, AWS documentation and GitHub CI remain in their existing modules.
- Optional student accounts support phone verification, consent, bookmarks, profiles, sessions and deletion. The separate administrator portal supports source and catalogue maintenance, draft review, publication, CSV preview and import, audit history and student session revocation. Publication reaches the public catalogue and assistant without a redeploy.

## Verified catalogue

| Record type | Verified coverage |
| --- | ---: |
| Companies | 25 |
| Published office addresses | 173 |
| Address- or building-level map pins | 50 |
| Career roles | 75 across 15 employers |
| Learning resources | 33 |

The address catalogue covers 13 countries and 17 Indian states and union territories. Fifty addresses can be used in radius results. Accenture's World Trade Center Kochi address lists Units 603 and 604, and its tower remains unconfirmed. Zoho Tenkasi and the four pending Infosys offices in Visakhapatnam, GIFT City, Gurugram and Noida Sector 132 also remain searchable by address while their exact map points are pending. [Catalogue evidence and import rules](docs/catalogue-verification.md)

Of the 75 role records, 52 contain experience evidence, 46 contain education evidence and 51 contain source-backed skills. One has a sourced progression path. TCS publishes national programme compensation for Prime and Digital. Reliable office-specific salary ranges remain unavailable in the verified catalogue. The site explains missing pay and defines CTC, LPA, gross pay and take-home pay separately from employer figures.

## Validation and visual review

| Check | Result |
| --- | --- |
| Automated tests and production build | 55 tests passed, with zero failures or skips. The production Vite build passed. |
| MySQL 8.4 | Clean-schema and baseline-migration imports passed. Verified discovery, source provenance, role and salary scope, and assistant citations passed through the production API using a read-only TLS account. The connection rejected a mismatched certificate hostname. |
| Browser workflow | Chromium passed device location allow and deny, manual location, stale search and retry, default and alternative radii, maps, India and worldwide filters, role and skill navigation, learning links, assistant citations, ATS, the Overleaf download and theme persistence. |
| Visual and accessibility review | Captured ten routes across desktop and mobile in both themes and tablet in light mode. Reviewed the reference palette, typography, Bento proportions, spacing, navigation and controls. No horizontal overflow was found. Axe found no WCAG A/AA violations in the 30 automated desktop and mobile checks. |
| Learning links and resume | All 33 verified publisher destinations responded. The LaTeX starter compiled locally and its PDF contained extractable text. |
| AWS packages and SDK adapters | An archive of a clean checkout installed, tested and built, and the backend ZIP contained the expected entry points and resume download. Bedrock Converse, Places Geocode and Secrets Manager passed local SDK fixture checks. |
| Student and admin modules | Tests cover eligibility and signup, session isolation, codes and throttling, bookmarks, deletion, MFA, role checks, CSV preview, draft and approval, rollback, and published data and citations. Cognito API request sequences were checked with fixtures. |
| Account and admin browser review | Desktop and mobile Chromium passed both login flows, student bookmarks and deletion, admin access controls, import preview and publication. Axe found no WCAG A/AA violations on 16 reviewed account and admin screens. |
| MySQL account permissions | Applied the grant template to three local MySQL 8.4 TLS accounts. Confirmed public catalogue access, denied access across credential boundaries, atomic publish and rollback, and immediate public search and assistant updates. |

The landing atlas uses lossless WebP with the same pixels, reducing that asset from 348,217 to 148,660 bytes. Below-fold explorer artwork loads lazily. Browser layout and compatibility checks used Chromium. Firefox, Safari and real mobile devices remain outside this validation.

The staging review rechecked the production guest API, both MySQL 8.4.13 import paths, role grants, failed-publication rollback, desktop and mobile public routes, mobile fixture student flows and desktop fixture admin publishing. Its 16 Axe scans covered six public routes and two account entry routes at each viewport and found no violations. [Development progress](DEVELOPMENT_PROGRESS.md#pre-deployment-security-and-staging-review)

### Final pre-deployment checks · 5 December 2026

| Area | Result |
| --- | --- |
| Build and backend | Clean dependency install, backend syntax, production build, production-mode guest API and health check passed. |
| Catalogue and database | Fresh-schema and migrations 001–009 imports on disposable MySQL 8.4.13 each contained exactly 25 companies, 173 addresses, 50 map pins, 75 roles and 33 learning resources. TLS hostname verification, pooled connections, scoped account and column permissions, foreign keys and coordinate checks passed. |
| Authentication and publishing | Disabled student routes and guest access passed in pilot mode. Administrator password/TOTP and secure session behavior passed with mocked Cognito. Fixture tests covered student signup, bookmarks and deletion, admin role boundaries, CSV publishing and audit records. A failed MySQL publish rolled back its source insert and left the revision and publish audit unchanged. |
| Desktop, mobile and accessibility | Chromium passed guest browsing, search, state filtering, map switching and disabled-account deep links at desktop and mobile sizes. The mobile student fixture and desktop admin publishing journeys passed. Axe reported zero WCAG A/AA violations across 28 page scans. |
| Secret exposure | Synthetic backend secrets were absent from the generated frontend, tracked files returned no known credential-pattern matches in the targeted scan, and the production dependency audit reported zero known vulnerabilities. |

No local check failed or was skipped. Hosted Render, production MySQL and live Cognito checks remain blocked pending approved deployment resources. Paid SMS and other paid integration calls were intentionally excluded. Firefox, Safari and physical devices were outside the Chromium validation. [GitHub CI and draft PR](https://github.com/viknabharathdev/MNC-career-navigator/pull/1)

## Security review

- Reviewed bound MySQL queries, request validation, per-client limits, CORS and proxy settings, external link handling, and the separation between public Vite settings and server credentials.
- Database identity verification requires a CA path, and the verified preview uses a read-only account over TLS. Production should use the regional RDS CA and the endpoint's DNS hostname.
- The full and production-only npm audits reported zero known vulnerabilities at review time. A targeted Git-history check found no matching common credential or private-key patterns.
- Cognito access tokens are verified server-side. Signed fixtures check issuer, client, expiry, token use and signature. Startup verifies owner-only enrollment in the administrator pool and required authenticator MFA. Separate HttpOnly cookie sessions use hashed tokens and expire on a fixed schedule. Provider challenge state is encrypted. Exact-origin protection, per-IP and per-number quotas and an approved country allowlist cover private requests and SMS starts. Administrator permissions come from the dedicated pool's groups.

### Production security findings · 5 December 2026

| Severity | Findings and status |
| --- | --- |
| Critical | None confirmed in source review or local validation. |
| High | None confirmed. No public administrator registration route exists. Guest and student sessions were denied at every catalogue and administration write checked. Production refused the development fixture. |
| Medium | **Fixed.** Guest-only production MySQL could start without TLS hostname verification. Production MySQL now requires certificate and hostname verification in all auth modes. |
| Medium | **Fixed.** Unvalidated proxy-hop values could undermine IP-based throttling. Startup now rejects malformed and non-finite counts. The actual Render hop count and forwarded-address behavior remain deployment checks. |
| Medium | **Fixed.** A malformed Secrets Manager payload could surface secret text in a startup parse error. Startup now reports a generic error and rejects incomplete credential payloads. |
| Medium | **Operational control.** Cognito role changes do not rewrite active application sessions. Demotions and offboarding require immediate MySQL session revocation by Cognito subject. Without revocation, the original role expires within 30 minutes. [Revocation procedure](AUTHENTICATION_SETUP.md#3-create-the-administrator-pool-and-your-first-super_admin) |
| Low | **Fixed.** Private requests now pass origin and applicable session checks before JSON decoding. Production public CORS has no implicit development origins. Cognito roles now require an exact group name in an array-valued claim. |

Local checks verified admin MFA challenge replay and expiration, ADMIN draft ownership and SUPER_ADMIN-only transitions, secure host-only cookies on a simulated trusted proxy path, per-client authentication throttles and disabled student SMS endpoints. MySQL 8.4 over TLS rejected an incorrect DNS hostname and enforced reader, student, administrator column and append-only audit grants. Administrative values are SQL parameters and dynamic table or column names come from server-owned definitions. Audit rows contain actor and target references, roles, actions and timestamps. They exclude credentials, OTPs, tokens and request bodies. The production dependency audit reported zero known vulnerabilities at review time.

Chromium exercised the production configuration with mocked Cognito and local MySQL. Live Render HTTPS, edge IP handling and logging, live Cognito enrollment and production SQL grants remain release checks. Keep optional paid adapters off for the pilot. Public API quotas are per process and authentication attempt quotas are database-backed. [Pilot checks](AUTHENTICATION_SETUP.md#college-pilot-without-sms)

## Local setup and AWS staging

The Windows guide covers Git, VS Code, Node 24, separate React and Express processes, a fresh verified MySQL import, environment settings and troubleshooting. The dependency install, production build and equivalent MySQL import were exercised on Linux. The Windows PowerShell commands await a native Windows run. [Local setup](README.md)

The AWS checklist specifies Amplify Hosting, Node backend hosting, private RDS for MySQL, IAM, Secrets Manager, CloudWatch and the optional Bedrock and Location integrations. It includes console settings, scope, deployment commands, cost inputs and cleanup. Live AWS identity, service endpoints, hosting, dashboard delivery and alarms require staging credentials and successful smoke tests. [AWS setup checklist](AWS_SETUP_CHECKLIST.md)

The monthly AWS planning estimates before tax are ₹0 for local development, ₹6,962 for staging, ₹18,177 for small production and ₹70,285 for growing production. Reprice the chosen Mumbai resources and SMS route before approval. [Usage and pricing assumptions](docs/aws-cost-estimate.md)

Accounts require the two Cognito pools, confidential clients, an HTTPS same-origin API, scoped SQL credentials and Cognito's approved SMS delivery configuration. No real OTPs were sent in local testing. Approve carrier registration and destination coverage before enabling public SMS. Younger students can use guest access while accounts are restricted to self-attested adults. [Authentication setup](AUTHENTICATION_SETUP.md) · [Admin user guide](ADMIN_USER_GUIDE.md)

## ₹0 college pilot database

The owner confirmed the existing Render Free Web Service was deployed and all pages they tested returned HTTP 200. Independent probes of public routes and session APIs were blocked by the workspace proxy before reaching Render. Live interactive checks remain unverified. The previous local single-origin preview passed all 56 automated tests. [Public preview](https://mnc-career-navigator.onrender.com) · [Render runbook](infrastructure/render/README.md)

The next phase will validate the free persistent MySQL candidate separately from the working preview. Require verified TLS, scoped SQL grants, publication rollback and restart persistence before switching. Then verify live administrator password and TOTP sign-in and role permissions with the dedicated Cognito pool while student accounts and SMS stay disabled. [Next checkpoint](DEVELOPMENT_PROGRESS.md#exact-next-development-step)

MySQL 8.4.13 passed local imports, scoped account and column grants, TLS hostname verification, pooled connections, restart persistence and admin publication with rollback and audit. TiDB v8.5.3 passed local guest reads, catalogue imports, TLS, pooling, restart persistence and individually tested publish transactions. The account-enabled application is incompatible with TiDB at this checkpoint. TiDB accepted the column grant statements but denied the required admin queries, rejected the app's read-only snapshot syntax and omitted coordinate checks under default settings.

PingCAP documents v8.5.3 as the default for new Starter instances. The local self-managed test does not establish the version or settings of a hosted instance. Oracle HeatWave Always Free is the leading managed MySQL candidate. Its actual engine, free-tier eligibility, networking and effective privileges remain unverified. The pilot database decision is pending. [Compatibility results and provider research](DEVELOPMENT_PROGRESS.md#free-database-compatibility--5-december-2026)

The pilot can run Cognito administrator password and required TOTP with student accounts disabled. Chromium passed the guest and disabled-account flows, direct SMS endpoint rejection, fixture-credential rejection and admin sign-in against MySQL over TLS with mocked Cognito. Hosted database eligibility and live Cognito enrollment still need validation. [Pilot authentication setup](AUTHENTICATION_SETUP.md#college-pilot-without-sms)

## Dynamic catalogue checkpoint

| Area | Result |
| --- | --- |
| Publication | Disposable MySQL 8.4.13 with scoped TLS accounts passed draft privacy, reviewed publication, dynamic counts, filter options, profiles, nearby search, map markers, role and resource associations, assistant citations, editor updates, archival and failed-batch rollback. The original 25 companies, 173 addresses, 50 pins, 75 roles and 33 resources were retained. |
| Persistence | A fresh application process used MySQL after its restart. The archived record, its logo and three publication audit events survived. A logical dump restored the same records to a second disposable database. |
| Discovery scale | The synthetic 25, 100, 500, 1,000 and 5,000 company catalogues passed local API checks. Cards send up to 24 compact rows. Maps cluster locally and still fetch the matching pins. The 5,000-company result included a roughly 1.52 MB uncompressed map response. Host latency, CPU and memory under concurrent load remain unmeasured. |
| Authentication | Local tests retain guest browsing, disabled student OTP endpoints, passwordless fixture signup, international numbers, profiles, bookmarks and deletion. Administrator roles, TOTP and session controls are present. Administrator creation, status changes and password recovery use the Cognito operator process. Live Cognito and SMS eligibility remain pending. |
| Release | The 57-test suite and production build passed locally, along with desktop and mobile Chromium and 28 Axe scans with zero violations. Live Render checks and hosted database checks remain blocked. The owner needs to approve a reachable, eligible database and confirm platform quotas before the ₹0 persistent pilot can proceed. |

The dashboard now publishes additional industries and company categories and accepts sourced PNG logos. Offices define the geography available to public discovery. Company IDs remain stable after publication. Company archives can be published from the dashboard. Independent career and learning records use their existing review and edit workflows. [Admin user guide](ADMIN_USER_GUIDE.md)

## Owner approvals and exact next step

1. Review the private preview and draft PR. Approve the staging account, region, spending ceiling, AWS configuration and short-lived operator role before incurring costs.
2. With staging approval, confirm the AWS identity, apply the account migrations and scoped grants, create the separate Cognito pools and complete the approved SMS registration. Validate real signup, administrator enrollment, deletion, publication, RDS TLS, same-origin hosting and CloudWatch. Enable and smoke-test Bedrock and Location separately if approved.
3. Review the staging results and approve the merge separately. Continue adding office coordinates and compensation when evidence meets the catalogue rules. [Draft PR #1](https://github.com/viknabharathdev/MNC-career-navigator/pull/1)
