# Catalogue verification

Verified batches in `database/verified/` can be loaded into a fresh MySQL catalogue or a demonstration database. Apply each file once, in filename order. Load `database/schema.sql` for a fresh database. On a database initialized with baseline 001, apply migration 002 first. Apply `database/seed.sql` only when demonstration records are wanted and before the verified batches. The development server combines them locally. MySQL reads only verified data by default.

## Evidence rules

- Verify company identity, founding date, sector, website and official social links from company publications. Classifications describe the company's business model.
- Verify an office against the company's published directory. Cross-check a specific campus or building location and store its coordinate source separately. Label straight-line distances and mapped positions as approximate.
- Preserve the company's published postal address. A map's building pin may use a different postcode, especially for a shared building. The official address applies to the occupier and the map pin applies to the building or campus.
- Verify a specific role and its published experience and skills from a dated hiring or occupational source. An office-level association needs its own evidence. Treat job descriptions as historical career examples. Blank pay, education and experience fields mean the source did not publish sufficient detail.
- Store compensation only if a dated source supports the role, location, currency, range, and level. The assistant excludes illustrative compensation from answers.
- Use publisher-maintained learning links. `verified_at` records when the linked material was opened and reviewed for the stated skill. Unchecked links appear only in demo mode.

## Infosys batch

The official company profile and its linked LinkedIn profile establish the company identity, date and Bengaluru headquarters. The office addresses come from the official [Asia-Pacific directory](https://www.infosys.com/contact/country/asia-pacific-infosys.html) and [Europe directory](https://www.infosys.com/contact/country/europe-infosys.html). Each record links to its specific map feature. OpenStreetMap coordinates are © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under ODbL. India includes the Bengaluru, Chennai, Thiruvananthapuram, Hyderabad, Pune, Bhubaneswar, Jaipur, and Indore sites. The international batch includes building pins for Canary Wharf, Frankfurt and North Sydney. The directory's postal codes are retained for Pocharam, Thiruvananthapuram and Canary Wharf, where the map lists different postcodes.

The import adds distinct office IDs. Old example roles and salary bands cannot attach to the source-verified offices. Historical sample records remain available on demo-only profiles until further verified batches replace them.
