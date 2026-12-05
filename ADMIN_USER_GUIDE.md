# Admin user guide

The admin portal is separate from the student experience. Open `/admin/login` on the deployment's HTTPS origin and sign in with your organisation's administrator email, password and authenticator code. Use the owner provisioning procedure for the initial account. Only Cognito operators can grant group membership. [Authentication setup](AUTHENTICATION_SETUP.md)

Treat a temporary password as enrollment access. Deliver it through an approved channel to the named administrator and confirm with them when they finish TOTP enrollment. If an administrator leaves or loses access to their device, the operator should disable the provider account or remove its group and revoke its existing application sessions. [Administrator enrollment and revocation](AUTHENTICATION_SETUP.md#3-create-the-administrator-pool-and-your-first-super_admin)

| Role | Access |
| --- | --- |
| STUDENT | Optional private profile and bookmarks. Public browsing remains available to guests. |
| ADMIN | Review catalogue statistics and published records, create and edit own drafts, preview CSV imports and submit changes for review. |
| SUPER_ADMIN | Administrator access plus approval, rejection, publishing, account-session revocation and audit history. |

## Add or change catalogue data

1. Open **Sources** if the record needs new evidence. Add a stable ID, label, HTTPS source URL and verification date. Save a draft, submit it, then have a SUPER_ADMIN review and publish it. Use the published source ID on related records.
2. Publish a new industry under **Industries** before selecting it on a company. Open **Companies → New record** and enter a unique, stable URL slug, verified name, industry, category, official website and description. A new category becomes available in public filters when a company using it is published. Link at least one dated verified source. Include official LinkedIn, headquarters and founding year when supported. Optionally upload an official PNG logo up to 256 × 256 pixels and 16 KiB and cite its source. Use **Remove current logo** to remove it in the next publication.
3. Save the draft and inspect the submitted values from the dashboard. Choose **Submit for review**. As SUPER_ADMIN, check sources and values, then choose **Approve evidence** or **Return for revision** with a note. After approval choose **Publish to public catalogue**. Publishing updates the verified MySQL catalogue for public browsing and the assistant immediately. A concurrent edit may invalidate an approved draft. Reload the published record and submit a new draft if that happens.
4. Add offices with a published address and a verified address source. Add latitude and longitude together and cite an address- or building-level coordinate source. Career roles can attach companies, source-backed office assignments, skills, qualifications, responsibilities, experience and progression. Put general recommendations in educational content.
5. Use **Compensation → Office salary ranges** only when company, role, office, evidence type and currency scope are documented. Use **National programmes** for published country-level programmes. An office band requires a verified office association on the role. Keep employer figures and third-party estimates labelled and leave missing values out.
6. Select a company and choose **Draft archive** to soft-archive it. A published archive removes it from discovery and hides career roles associated solely with that company. Original records and audit history remain in MySQL. To restore it, edit and publish it again with its verified sources.

Company links, logos, counts and filters refresh on the next public request after publication. Company archives retain their previous records and audit history. Shared roles with other published employers and independently published learning resources can remain visible. One owner can serve as the first reviewer and publisher. When another reviewer is available, ask them to check the evidence first.

## Bulk import

Choose **CSV import**, select one record type, then upload a UTF-8 file or paste rows. The tool offers the field headings for that record type. Import up to 100 records per batch. New record IDs and unique names must not duplicate existing records or other rows. Quote fields that contain commas. Encode linked arrays as JSON inside a quoted CSV field.

For example, this is a skills-format example for a disposable fixture only.

```csv
id,name
fixture-first,Fixture Skill
fixture-second,Fixture Second Skill
```

Choose **Preview import** to run field, duplicate and relationship checks. The preview transaction rolls back. After correcting any issues, enter a draft title and choose **Create import draft**. Submit, approve and publish it through the same queue. Publication is transactional. A failed record leaves all published data unchanged. For linked batches, publish sources and industries, then companies and offices, then career roles and compensation. Editors can update existing records through the individual forms.

## Student privacy and audit

The student screen shows recent account references, consent dates and deletion state to SUPER_ADMIN. It can revoke application sessions without exposing the student's phone, identity-provider username or bookmarks. Students can manage and delete their own account after re-verification. The audit log records administrative IDs, actions, timestamps and targets. Keep private student details, passwords, MFA setup keys, OTPs and tokens out of review notes and source content.
