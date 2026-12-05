# MNC Career Navigator

Work in this checkout and read DEVELOPMENT_PROGRESS.md before editing. Resume at the documented next step, reuse existing components, run targeted tests, and update the progress log after each feature. Save reviewable development phases as Git commits.

- Run `npm ci`, `npm run dev`, `npm test`, and `npm run build` from the repository root with Node.js 24.
- Preserve the shared visual system in `frontend/src/styles/tokens.css`. Use the original reference palette, Inter typography, rounded Bento surfaces, light and dark themes, and responsive grids.
- Keep discovery usable without registration. Preserve 500 km nearby discovery, India and worldwide exploration, sample and verified data labels, and office-specific distance and salary associations.
- Derive public counts and filters from published catalogue records. Keep card responses paginated and map responses limited to marker fields. Validate publishing on disposable data before changing the deployed Render configuration.
- Student accounts are optional, passwordless and restricted to adults until an owner-approved eligibility and parental-consent workflow has been implemented. Keep student and administrator Cognito pools, sessions and SQL permissions separate. Never enable the authentication fixture in production.
- Require authenticator MFA for administrators. Review dated evidence before publishing catalogue changes. Only the owner-managed SUPER_ADMIN role may approve and publish changes or revoke student sessions.
- Keep roles, skills, learning resources, resumes, ATS and Overleaf guidance informational. Do not add applications, examinations, tracking, placement or assessment workflows.
- Keep data access in the backend with parameterized queries. Keep MySQL and AWS credentials server-side. Use the sample catalogue for local checks and obtain explicit approval before provisioning paid resources.
- Keep secrets and generated output out of Git. See docs/development.md and infrastructure/aws/README.md for architecture and deployment.
- Use the Express HTTPS origin for private APIs. Require the RDS DNS hostname for verified TLS and check both Cognito pools against the scoped IAM configuration in AUTHENTICATION_SETUP.md.
- Follow the staging gates and recovery drill in AWS_SETUP_CHECKLIST.md. Obtain separate approval for paid resources, live SMS destinations and merging draft PR #1.
