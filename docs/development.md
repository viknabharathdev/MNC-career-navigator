# Development and validation

The repository is a single npm workspace project. Work from its existing checkout. Changes to the UI, API and relational data can be reviewed together.

## Design system and navigation

Use the shared theme tokens for component colors, typography, spacing, corners, shadows and motion. Maintain readable text contrast in both themes and a visible keyboard focus state on interactive elements. Build related tasks into cards with a shared grid rhythm. Give a primary action or illustration more space when it introduces the page, and use smaller cards for independent destinations or supporting details.

| Token family | Design role |
| --- | --- |
| Indigo `#4F46E5`, violet `#8B5CF6` | Primary actions, discovery artwork and the main gradient. |
| Navy `#0F172A`, slate `#64748B` | Main type, secondary text and dark-theme foundations. |
| Off-white `#F8FAFC`, white `#FFFFFF`, soft border `#E2E8F0` | Page background, card surfaces and boundaries. |
| Emerald `#10B981`, cyan `#06B6D4` | Supporting accents, geographic cues and status. |

The sample discovery path runs from the landing page to a geographic explorer, a company profile, a role, and a skill-linked learning resource. The assistant offers another entry point. Resume guidance is a separate destination for students who want to turn a role's skills and projects into evidence for a resume.

## Development phases

| Phase | Primary files and outcome | How to exercise it | Dependencies |
| --- | --- | --- | --- |
| 1. Shared interface | `frontend/src/styles/`, shared components, landing page and navigation | Launch with `npm run dev`. Follow a landing-page card, switch theme, navigate by keyboard and open the menu on mobile. | Node.js and npm workspaces. |
| 2. Geographic exploration | Explorer and profile pages, location controls and geographic API utilities | Search near a city, change radius, inspect an office and compare India and worldwide results. Deny browser location and enter an address manually. | Sample geographic records locally, or a populated database. Browser location uses HTTPS or localhost. |
| 3. Role and skill discovery | Roles, resources, assistant and resume pages | Follow a role, inspect its skills, open a provider link and query the assistant. Test an empty query result and a direct URL refresh. | Running API and catalogue. |
| 4. Persistence and integrations | `backend/`, `database/schema.sql`, `database/seed.sql`, `database/migrations/` | Run `npm test` and exercise the API with `CATALOG_MODE=mysql`. Compare location, salary and role associations between data modes. | MySQL for the persistent mode. Optional managed service integrations require their IAM permissions. |
| 5. Build and delivery | Root scripts, `.github/workflows/ci.yml` and `infrastructure/aws/` | Run `npm ci`, `npm test`, `npm run build`, then `npm start`. Check static assets and API endpoints. | Node.js 24. Deployment requires an operator, budget and account setup. |

## Catalogue maintenance

Represent each office as a geographic point. Associate role and salary examples with the relevant office and experience level. A company can span multiple departments and countries. Store compensation units alongside the actual range. For source-backed records, record the public source URL, its scope and the date checked. Use explicit sample status for demonstration data; a link to an official corporate homepage alone does not verify a particular pay range or opening.

For changes to the relational model, use a migration and update the fresh-install schema. Exercise the migration on a disposable copy before applying it to an existing database. CI loads the schema and seed into MySQL 8.4 and exercises company, role and resource reads with a dedicated read-only account.

## HTTP smoke checks

Start the app and API before running these commands in another terminal.

```sh
curl --fail --silent --show-error http://localhost:4000/api/health
curl --fail --silent --show-error 'http://localhost:4000/api/companies?mode=india'
curl --fail --silent --show-error 'http://localhost:4000/api/companies?mode=nearby&lat=12.9716&lng=77.5946&radius=25'
curl --fail --silent --show-error http://localhost:4000/api/roles
curl --fail --silent --show-error http://localhost:4000/api/resources
curl --fail --silent --show-error -H 'Content-Type: application/json' \
  -d '{"message":"Which companies have software roles?"}' http://localhost:4000/api/assistant
```

Review a populated response and an empty filtered result. Test the production build through the server and open a nested route directly. To verify real AWS calls, use a dedicated deployment with explicit permission and the cost controls in the [AWS guide](../infrastructure/aws/README.md).
