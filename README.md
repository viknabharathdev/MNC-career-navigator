# MNC Career Navigator

MNC Career Navigator helps students discover companies, learn what people do in different roles, and find resources for the skills that interest them. Explore anonymously by distance, across India, or around the world. The sample catalogue includes illustrative office, role and pay information. Company profiles link to sources for further research.

## Run locally

Use Node.js 24 and npm 11. From the root of this repository, run the following commands.

```sh
npm ci
npm run dev
```

Open the frontend address printed by Vite. The web app calls the Express API through the development proxy. The API also serves a health check at `/api/health`. The default sample catalogue works locally with no cloud account. Choose a nearby location manually or grant device location permission. Device location requires localhost or HTTPS.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Run the React development server and Express API together. |
| `npm test` | Run the repository test suite. |
| `npm run build` | Produce the production web bundle in `frontend/dist`. |
| `npm start` | Start the production server after building. |

## Project layout

| Directory | Responsibility |
| --- | --- |
| `frontend/` | React Router pages, shared Bento components and theme tokens, accessibility and client-side interaction. |
| `backend/` | Express REST endpoints, catalogue queries, geographic calculations and optional AWS adapter calls. |
| `database/` | MySQL schema, migrations and sample data. |
| `infrastructure/aws/` | Hosting build specification, deployment instructions, access boundaries and cost controls. |
| `docs/` | Development phases, validation and architecture notes. |
| `.github/workflows/` | Dependency installation, automated checks and production build on pushes and pull requests. |

## Architecture

React renders the same component system in light and dark themes. The browser sends search terms, filters and the visitor's selected location to the API. Distance is the approximate great-circle distance from that point to an individual office. The India and worldwide explorers can be used independently of the visitor's location.

The backend owns the catalogue and its links between offices, roles, salary estimates, skills, learning resources and sources. The assistant retrieves matching records before returning recommendations. It can also return catalogue search results when optional AI integration is unavailable. Treat example salary ranges as role and office illustrations. Confirm current details using each profile's source links.

Use the local catalogue to work on the UI and API, and a MySQL database to exercise persistence. Deployments can connect the frontend on Amplify Hosting to an Express service on Elastic Beanstalk, with RDS for MySQL and an instance role for supported AWS operations. Review costs and permissions before creating cloud resources. [AWS deployment guide](infrastructure/aws/README.md)

## Development workflow

Install dependencies from the root so both npm workspaces share one lockfile. Run the app while developing, then run the tests and the production build. For an explorer change, exercise an empty result, a populated query, a deep link and mobile navigation. For a catalogue change, check the sample and MySQL representations, links, source status and any role/office-specific salary entries. Record only dates on which information was actually verified. [Implementation and verification](docs/development.md)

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

### Use MySQL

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

See [catalogue verification](docs/catalogue-verification.md) for the evidence and import rules.
