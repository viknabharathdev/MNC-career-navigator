# Render Free pilot

## Repair the existing services

Use the existing **MNC-career-navigator** Node Web Service in Oregon for both the site and API. Its public URL will be **https://mnc-career-navigator.onrender.com**. Follow the manual settings below for the database-free preview. The [Blueprint](../../render.yaml) is for the later hosted MySQL deployment.

The current Static Site at **https://mnc-career-navigator-1.onrender.com** serves files only. The session client always requests `/api/account/session` on the page's own origin. The catalogue client also defaults to that origin unless `VITE_API_BASE_URL` was set at build time. The current Web Service installs dependencies without building React. Express registers the site and SPA routes only when `frontend/dist/index.html` exists. Local reproduction confirmed a 404 at the API-only service's root and a valid disabled-session response at its API path. The workspace proxy denied direct access to both Render hosts, so their live responses and configured values still need an owner check.

### Settings for the existing Web Service

1. In the Render dashboard, select **MNC-career-navigator**, the **Web Service**. Open **Settings** and enter the following values. Keep the linked repository and existing Free instance.

   | Setting | Value |
   | --- | --- |
   | Branch | `development/resume-checkpoint` |
   | Root Directory | Leave blank so commands run at the repository root |
   | Runtime | Node |
   | Build Command | `npm ci --include=dev && npm run build` |
   | Start Command | `npm start` |
   | Health Check Path | `/api/health` |
   | Instance Type | Free |
   | Redirects and rewrites | Leave unset. Express serves SPA routes and keeps unknown API paths as JSON 404s. |

2. Open **Environment** for that Web Service. Set these non-secret values. If an environment group supplies conflicting values, remove the group from this preview or update the service's effective values. Keep hosted credentials in their original secure store.

   | Environment variable | Value or action |
   | --- | --- |
   | `NODE_VERSION` | `24.22.3` |
   | `NODE_ENV` | `production` |
   | `VITE_API_BASE_URL` | `/api` (public build-time value) |
   | `CATALOG_MODE` | `sample` (in-memory catalogue loaded from repository SQL) |
   | `CATALOG_INCLUDE_SAMPLES` | `false` (serve source-verified records only) |
   | `FREE_PILOT` | `true` |
   | `AUTH_MODE` | `disabled` |
   | `STUDENT_AUTH_ENABLED` | `false` |
   | `LOCATION_ENABLED` | `false` |
   | `PORT`, `ALLOWED_ORIGINS`, `TRUST_PROXY_HOPS` | Remove service overrides. Render supplies the port. Same-origin requests need no CORS allowlist. Verify proxy hop count before configuring it. |
   | `BEDROCK_MODEL_ID`, `DB_SECRET_ARN`, `ADMIN_DB_SECRET_ARN`, `STUDENT_DB_SECRET_ARN` | Unset. The free-pilot startup guard rejects these when set. |
   | Other MySQL, Cognito, SMS and fixture settings | Leave unset for this preview. DB passwords, AWS credentials, app client secrets and auth state keys are private and belong only in backend settings when those services are enabled. Never put them in `VITE_` variables. |

3. Save the settings and environment. Choose **Manual Deploy → Deploy latest commit**. Use **Clear build cache & deploy** if the deploy logs omit the frontend build or serve an earlier bundle. Wait for the deploy to become live. The logs should show the Vite build, then Express listening with the sample catalogue.
4. Open the following URLs. Allow the initial request time to wake the Free instance. Reload the company profile directly, then check DevTools **Network** and **Console**. The catalogue and session requests should use the Web Service origin without duplicate `/api` prefixes or failed requests.
   - [Home](https://mnc-career-navigator.onrender.com/) and [company deep link](https://mnc-career-navigator.onrender.com/companies/infosys) should return HTML with HTTP 200.
   - [Health](https://mnc-career-navigator.onrender.com/api/health) should return JSON with `status: "ok"` and `catalog: "sample"`.
   - [Student session](https://mnc-career-navigator.onrender.com/api/account/session) and [admin session](https://mnc-career-navigator.onrender.com/api/admin/auth/session) should return HTTP 200 JSON with `enabled: false` and a null account. [Company API](https://mnc-career-navigator.onrender.com/api/companies/infosys) should return HTTP 200 JSON for Infosys. A POST to student signup/start remains disabled.
5. Leave **MNC-career-navigator-1** in place. Share only the Web Service URL after the checks pass. The independent Static Site can be retired later with owner approval.

### Why the split setup is unsuitable for accounts

For a split guest catalogue, the Static Site would need `VITE_API_BASE_URL=https://mnc-career-navigator.onrender.com/api` at build time, a redeploy, and a `/*` to `/index.html` SPA rewrite. The Web Service would need `ALLOWED_ORIGINS=https://mnc-career-navigator-1.onrender.com`. That only routes the public catalogue. Private APIs deliberately use same-origin credentials, host-only HTTPS cookies and exact-origin write checks. A static SPA rewrite serves HTML and cannot replace the session API. The single service preserves these protections without a frontend code or proxy change.

## Later deployment with external MySQL

Deploy one Node web service from `development/resume-checkpoint` using the repository-root [Blueprint](../../render.yaml). For manual setup, choose **Web Service**, name it `mnc-career-navigator`, leave **Root Directory** empty and select **Free**. Use Node 24.22.3, build with `npm ci && npm run build`, start with `npm start` and set **Health Check Path** to `/api/health`. Set `NPM_CONFIG_INCLUDE=dev` so Vite is installed when `NODE_ENV=production`.

## Runtime settings and database

1. Import `database/schema.sql` and the ordered `database/verified/*.sql` batches into an approved external MySQL database using a migration identity. Supply a scoped reader from [the grant template](../../database/account-grants.sql). Keep the database external. Render's service filesystem is suitable for the built frontend and read-only certificate files. Application records and sessions live in MySQL.
2. Set the required values from [environment.example](environment.example) in Render's **Environment** settings. Leave Render's assigned `PORT` in place. Express listens on `0.0.0.0` and serves `frontend/dist`, SPA deep links and `/api` from the same HTTPS origin. Keep `VITE_API_BASE_URL=/api` and put only public values in `VITE_` variables. Enter database and Cognito credentials as backend environment variables.
3. Supply the database's DNS hostname and keep `DB_SSL_VERIFY_IDENTITY=true`. If the provider's issuing CA is in the runtime's system bundle, use its readable absolute path, such as `/etc/ssl/certs/ca-certificates.crt`. Otherwise provide the official public CA bundle as `mysql-ca.pem` in Render **Secret Files** and set `DB_SSL_CA_PATH=/etc/secrets/mysql-ca.pem`. If Secret Files is unavailable, include the provider's public CA certificate in the source at `infrastructure/render/certs/mysql-ca.pem` and set `DB_SSL_CA_PATH=../infrastructure/render/certs/mysql-ca.pem`. The relative path is resolved from `backend/` when starting with `npm start`. This route uses an ordinary read-only deployment file and requires no persistent disk. Keep private keys and credentials out of Git. Check the file is readable and that DB access fails for a mismatched DNS name. Direct Render documentation was blocked in the review workspace, so Free-plan Secret Files availability remains unverified. [Render environment variables and secret files](https://render.com/docs/configure-environment-variables) · [Render Free limitations](https://render.com/docs/free)
4. Start with `AUTH_MODE=disabled` and `FREE_PILOT=true`. For approved administrator access, configure `AUTH_MODE=cognito`, the exact Render HTTPS `AUTH_ORIGIN`, the admin pool and its scoped SQL user. Keep `STUDENT_AUTH_ENABLED=false` and paid adapters disabled. Set `TRUST_PROXY_HOPS` only after verifying the forwarding chain with the chosen HTTPS endpoint. Confirm the workspace and database cost limits before launch. [Free pilot costs and controls](../../FREE_DEPLOYMENT_GUIDE.md) · [Cognito pilot setup](../../AUTHENTICATION_SETUP.md#college-pilot-without-sms)

## Deployment checks

- Check `/api/health` for `{"status":"ok","catalog":"mysql"}`. Refresh `/companies/infosys` and `/admin/login`, fetch a verified catalogue API response and download `/student-resume.tex`.
- After the Free service wakes, allow time for startup and repeat the health and deep-link checks. Verify MySQL reconnects after an idle connection closes and catalogue data survives a service restart. Health probes check database connectivity even when catalogue results are cached.
- For approved administrator access, verify TOTP and the `__Host-career-admin` cookie with `Secure`, `HttpOnly`, `SameSite=Strict`, `Path=/` and no Domain. Confirm student OTP routes are unavailable. Verify the edge supplies the client address used by throttling.
- Local checks do not establish Free plan quotas, public HTTPS behavior, managed database egress or Cognito settings. Confirm those on the selected service before launch. The [AWS deployment runbook](../../AWS_SETUP_CHECKLIST.md) covers the separate AWS architecture.
