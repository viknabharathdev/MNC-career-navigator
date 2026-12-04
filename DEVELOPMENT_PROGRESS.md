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

Local product integration and validation are complete. The next phase is catalogue verification and staging readiness.

## Known errors and limitations

- The recovered Inter import, missing explorer stylesheet, missing API entry point, and empty test suite were fixed.
- MySQL 8.4 initially rejected authentication over an unencrypted connection. The local integration check and CI now use the database CA with TLS.
- The shipped office, role and salary data is illustrative. India filters cover all states and union territories. Actual office coverage and offline PIN-code lookup depend on the sample catalogue.
- Live Bedrock, Amazon Location Service, Secrets Manager, RDS and hosting are unverified. The fallback catalogue, optional cloud adapters and deployment instructions support an operator-led staging check.

## Pending tasks

- Replace sample entries with source-verified office coordinates, company role associations and compensation where public evidence supports them. Expand regional and PIN-code coverage.
- Validate the optional AWS integrations in an approved account with the documented permissions and spending controls.
- Review the checkpoint pull request and CI results before merging.

## Exact next development step

Create a source-backed MySQL seed batch for Bengaluru starting with one verified company office. Record its source URL and verification date, then run the nearby 25 km lookup and confirm that the profile shows its source and only verified role and salary associations.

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
