# MNC Career Navigator

MNC Career Navigator helps students discover companies, learn what people do in different roles, and find resources for the skills that interest them. Explore anonymously by distance, across India, or around the world. The sample catalogue includes illustrative office, role and pay information. Company profiles link to sources for further research.

## Run locally on Windows

### 1. Install the tools

Install Git for Windows, Node.js 24 LTS, and Visual Studio Code. Node.js includes npm. Install MySQL Community Server 8.4 and the command-line client if you want to run the verified MySQL catalogue. Start the MySQL Windows service and add the client’s `bin` directory to your user PATH. Reopen PowerShell after installing these tools.

```powershell
git --version
node --version
npm.cmd --version
git clone https://github.com/viknabharathdev/MNC-career-navigator.git
cd MNC-career-navigator
code .
npm.cmd ci
```

If the owner has given you the draft branch to review, run `git switch development/resume-checkpoint` before installing dependencies. If `code` is unavailable, open VS Code and use **File → Open Folder**.

### 2. Start the app

```powershell
npm.cmd run dev
```

Open the URL printed by Vite, usually `http://localhost:5173`. Express runs at `http://localhost:4000`, with a health endpoint at `/api/health`. The sample mode starts with no database server or AWS account. It includes source-verified records and labelled examples.

Guest browsing is available without authentication. To test student signup, bookmarks, or the separate administrator portal at `/admin/login`, enable the local fixture and use synthetic records. The fixture sends no SMS. [Authentication setup](AUTHENTICATION_SETUP.md) · [Admin user guide](ADMIN_USER_GUIDE.md)

To run each process in a separate PowerShell terminal, run these from the repository root.

| Process | Command |
| --- | --- |
| Backend | `npm.cmd run dev --workspace backend` |
| Frontend | `npm.cmd run dev --workspace frontend` |

### 3. Optional verified MySQL catalogue

Check that `mysql --version` works. Open the MySQL client with `mysql --user=root --password`. Create a fresh database and a read-only account for the application. Replace the password placeholder with a password you choose for this local account.

```sql
CREATE DATABASE career_navigator CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
CREATE USER 'career_reader'@'127.0.0.1' IDENTIFIED BY 'REPLACE_WITH_A_LOCAL_PASSWORD';
GRANT SELECT ON career_navigator.* TO 'career_reader'@'127.0.0.1';
EXIT;
```

From the repository root, import the schema and verified batches in order. The client prompts for the administrator password once. Use these commands for a fresh database.

```powershell
$files = @('database/schema.sql') + @(Get-ChildItem database/verified/*.sql |
    Sort-Object Name | Select-Object -ExpandProperty FullName)
$importFile = [IO.Path]::GetTempFileName()
$sql = $files | ForEach-Object { Get-Content -LiteralPath $_ -Raw -Encoding UTF8 }
[IO.File]::WriteAllText($importFile, ($sql -join "`n"), [Text.UTF8Encoding]::new($false))
try {
    $command = "mysql --user=root --password --default-character-set=utf8mb4 --database=career_navigator < `"$importFile`""
    cmd.exe /d /c $command
    if ($LASTEXITCODE -ne 0) { throw 'MySQL import failed. Check the first error above.' }
} finally {
    Remove-Item -LiteralPath $importFile
}
```

Copy the example environment file once with `Copy-Item backend/.env.example backend/.env`. If you already have a local file, edit it in place. Set these entries, keeping the password in that ignored file.

```dotenv
CATALOG_MODE=mysql
CATALOG_INCLUDE_SAMPLES=false
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=career_navigator
DB_USER=career_reader
DB_PASSWORD="REPLACE_WITH_A_LOCAL_PASSWORD"
```

Restart the API and open `http://localhost:4000/api/health`. The response should report `"catalog":"mysql"`. Upgrading an existing catalogue requires only its pending migrations and evidence batches. [Catalogue verification and imports](docs/catalogue-verification.md)

### 4. Test and build

```powershell
npm.cmd test
npm.cmd run build
npm.cmd start
```

Stop the development API before starting the production process on the same port. After the build, Express serves both the website and API at `http://localhost:4000`. Use a separate terminal to run `Invoke-RestMethod http://localhost:4000/api/health`.

### Troubleshooting

- If PowerShell blocks `npm.ps1`, use `npm.cmd` as shown above.
- If `mysql` is missing, check the MySQL client installation and PATH. If access fails, confirm the Windows service is running and that the runtime account, password and host match `backend/.env`.
- If MySQL reports duplicate tables or records on import, check that you selected the fresh database. Import each batch once.
- If port 4000 or 5173 is busy, stop the older local process. The development proxy expects the API on port 4000.
- Use `localhost` or HTTPS for device location. You can also choose a location by city or PIN without granting permission.

## Project layout

| Directory | Responsibility |
| --- | --- |
| `frontend/` | React Router pages, shared Bento components and theme tokens, accessibility and client-side interaction. |
| `backend/` | Express REST endpoints, catalogue queries, geographic calculations and optional AWS adapter calls. |
| `database/` | MySQL schema, migrations, verified batches, sample data and SQL account grants. |
| `infrastructure/aws/` | Hosting build specification, deployment instructions, access boundaries and cost controls. |
| `docs/` | Development phases, validation and architecture notes. |
| `.github/workflows/` | Dependency installation, automated checks and production build on pushes and pull requests. |

## Architecture

React renders the same component system in light and dark themes. The browser sends search terms, filters and the visitor's selected location to the API. Distance is the approximate great-circle distance from that point to an individual office. The India and worldwide explorers can be used independently of the visitor's location.

The backend owns the catalogue and its links between offices, roles, salary estimates, skills, learning resources and sources. The assistant retrieves matching records before returning recommendations. It can also return catalogue search results when optional AI integration is unavailable. Treat example salary ranges as role and office illustrations. Confirm current details using each profile's source links.

Use the local catalogue to work on the UI and API, and a MySQL database to exercise persistence. Deployments can connect the frontend on Amplify Hosting to an Express service on Elastic Beanstalk, with RDS for MySQL and an instance role for supported AWS operations. Review costs and permissions before creating cloud resources. [AWS deployment guide](infrastructure/aws/README.md)

Authenticated deployments serve the account APIs on the application's HTTPS origin. Student sign-in uses Cognito SMS OTP. A separate Cognito pool requires authenticator MFA for administrators. Published reviews update the public catalogue and assistant through MySQL. Use table-specific MySQL grants for authenticated deployments. [Authentication setup](AUTHENTICATION_SETUP.md) · [MySQL grant template](database/account-grants.sql)

## Development workflow

Install dependencies from the root so both npm workspaces share one lockfile. Run the app while developing, then run the tests and the production build. For an explorer change, exercise an empty result, a populated query, a deep link and mobile navigation. For a catalogue change, check the sample and MySQL representations, links, source status and any role/office-specific salary entries. Record only dates on which information was actually verified. [Implementation and verification](docs/development.md)

The college pilot uses one Render Free web service with the built UI and API on the same origin. See the [Render deployment guide](infrastructure/render/README.md) for the Blueprint, environment settings and database TLS.

## Configuration

The defaults serve the UI on port 5173 during development and the API on port 4000. Keep local overrides in the relevant workspace's ignored `.env` file. Configuration beginning with `VITE_` becomes public in the compiled JavaScript.

| Setting | Use |
| --- | --- |
| `VITE_API_BASE_URL` | API base including `/api` when the web app and API use separate origins. Set this before building the frontend. |
| `PORT`, `ALLOWED_ORIGINS` | API listener port and comma-separated approved frontend origins, including scheme. |
| `CATALOG_MODE` | Use `sample` for local exploration and `mysql` to read the verified catalogue. |
| `CATALOG_INCLUDE_SAMPLES` | Include example records in MySQL demos and CI only. Defaults to false in MySQL mode. |
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | MySQL connection settings. For production use a dedicated catalogue reader. |
| `DB_SSL_CA_PATH`, `DB_SSL_VERIFY_IDENTITY` | Path to the database CA bundle. Enable identity verification for a named production endpoint. |
| `DB_SECRET_ARN` | Optional Secrets Manager secret containing the database connection credentials. |
| `AWS_REGION`, `BEDROCK_MODEL_ID` | Select the service region and the permitted Amazon Bedrock model or inference profile. |
| `LOCATION_ENABLED` | Set to `true` to enable server-side Amazon Location geocoding. |

### Use MySQL from Bash

Start with an empty MySQL 8 database and an account allowed to create the schema and load example data. For a database named `mnc_career`, the following commands prompt for the database owner's password.

```sh
mysql -u database_owner -p mnc_career < database/schema.sql
# Optional demonstration rows. Load before the verified batches.
mysql -u database_owner -p mnc_career < database/seed.sql
for batch in database/verified/*.sql; do
  mysql -u database_owner -p mnc_career < "$batch"
done
```

Set `CATALOG_MODE=mysql` and configure the runtime database connection in `backend/.env`, then restart the API. Use separate credentials for migrations and runtime reads. Review migration history in `database/migrations/` before upgrading an existing database.

See the [AWS setup checklist](AWS_SETUP_CHECKLIST.md) and [production readiness report](PROJECT_READINESS.md) for release requirements.
