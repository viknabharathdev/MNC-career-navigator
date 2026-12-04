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

The latest batch expands the verified catalogue and records published TCS programme compensation. The next phase is to verify building-level pins for the newly published addresses and add more companies.

## Known errors and limitations

- The recovered font, stylesheet, server entry point and empty test suite issues are fixed.
- The verified catalogue covers Infosys, Zoho, IBM and TCS with 21 official office addresses. Seventeen are in India, across 13 states and union territories. Fifteen offices have sourced map points. Remaining demonstration data stays out of the default MySQL catalogue.
- TCS House, Zoho Tenkasi, and four new Infosys offices have verified published addresses. Their building-level coordinates remain unverified. They appear in regional and company results. Map pins, distance sorting, and location selection require a corroborated point.
- The verified Infosys career path has no published office assignment, numeric experience requirement or compensation range. TCS provides 2026 national programme ranges for Prime and Digital, without an office-level breakdown. Other roles and ranges still need dated evidence.
- Six learning resources have reviewed publisher links. The remaining demonstration links are labelled pending verification.
- Bedrock, Amazon Location Service, Secrets Manager and RDS still require a staging credential binding and approved service configuration. The AWS SDK could not obtain credentials in the current environment.

## Pending tasks

- Expand coverage across the remaining Indian states and union territories, especially where source-backed offices are available, and across additional countries.
- Match published office addresses to precise map features before adding pins. Source role requirements and compensation at the role, company and office scope.
- Validate the optional AWS integrations in an approved account following the deployment guide.

## Exact next development step

Confirm whether the additional map domains are active. Match TCS House at 21 D. S. Marg, Fort, Mumbai to a building-level map source and update the existing tcs-verified-house row with its map citation and point. Confirm it appears in a 25 km Mumbai search. Then match the published Zoho Tenkasi office in Silaraipuravu Village, Mathalamparai, to its specific campus.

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
