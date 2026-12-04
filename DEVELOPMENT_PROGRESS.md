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

Wire the recovered interfaces to the Express catalogue and verify local discovery end to end.

## Known errors at recovery

- Vite could not resolve the Inter `latin.css` entry. Both explorer pages also imported a missing stylesheet.
- `npm start` stopped because the Express server entry was absent.
- `npm test` ran zero tests. Application behavior was unverified.

## Pending tasks

- Complete API routes, location lookup, salary and experience filtering, optional Bedrock and Location Service with a local search fallback.
- Complete explorer styling using the shared tokens.
- Extend the recovered resume guidance with ATS shortlisting awareness and an Overleaf workflow. Complete executive-level catalogue coverage.
- Verify build, API, desktop and mobile flows, and document any live service checks still pending.

## Exact next step

Implement the Express entry point and browse endpoints over the existing read model, then run the nearby and India queries against the sample database.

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
