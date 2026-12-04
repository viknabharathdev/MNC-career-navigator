# Catalogue verification

Verified batches in `database/verified/` can be loaded into a fresh MySQL catalogue or a demonstration database. Apply each file once, in filename order. Load `database/schema.sql` for a fresh database. On a database initialized with baseline 001, apply migrations 002 through 004 first. Apply `database/seed.sql` only when demonstration records are wanted and before the verified batches. The development server combines them locally. MySQL reads only verified data by default.

## Evidence rules

- Verify company identity, founding date, sector, website and official social links from company publications. Classifications describe the company's business model.
- Verify an office against the company's published directory. Cross-check a specific campus or building location and store its coordinate source separately. Label straight-line distances and mapped positions as approximate.
- Preserve the company's published postal address. A map's building pin may use a different postcode, especially for a shared building. The official address applies to the occupier and the map pin applies to the building or campus.
- Verify a specific role and its published experience and skills from a dated hiring or occupational source. An office-level association needs its own evidence. Treat job descriptions as historical career examples. Blank pay, education and experience fields mean the source did not publish sufficient detail.
- Store compensation only if a dated source supports the role, location, currency, range, and level. Mark each band with its evidence kind, employer-published or third-party estimate. The assistant excludes illustrative and unclassified compensation from answers.
- Use publisher-maintained learning links. `verified_at` records when the linked material was opened and reviewed for the stated skill. Unchecked links appear only in demo mode.

## Infosys batch

The official company profile and its linked LinkedIn profile establish the company identity, date and Bengaluru headquarters. The office addresses come from the official [Asia-Pacific directory](https://www.infosys.com/contact/country/asia-pacific-infosys.html) and [Europe directory](https://www.infosys.com/contact/country/europe-infosys.html). Each record links to its specific map feature. OpenStreetMap coordinates are © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under ODbL. India includes the Bengaluru, Chennai, Thiruvananthapuram, Hyderabad, Pune, Bhubaneswar, Jaipur, and Indore sites. The international batch includes building pins for Canary Wharf, Frankfurt and North Sydney. The directory's postal codes are retained for Pocharam, Thiruvananthapuram and Canary Wharf, where the map lists different postcodes.

The import adds distinct office IDs. Old example roles and salary bands cannot attach to the source-verified offices. Historical sample records remain available on demo-only profiles until further verified batches replace them.

## Product, hybrid and career records

- Zoho's [office directory](https://www.zoho.com/contactus.html), corporate history and LinkedIn profile confirm the Chennai-area Estancia office and business model. Its map pin matches the published plot numbers. The Tenkasi address is published, but the mapped candidate had a different locality and postcode. It is pending a matching pin.
- IBM's [worldwide contact directory](https://www.ibm.com/contact/global) and [India contact page](https://www.ibm.com/in-en/contact) give the Armonk and Bengaluru corporate addresses. Both have matching OpenStreetMap points.
- The [Infosys Power Programmers career page](https://www.infosys.com/careers/power-programmers.html) describes the Specialist Programmer path, relevant technical areas, graduate and experienced routes, and progression. It does not assign the path to a specific office or publish a numeric experience requirement or salary. The record keeps those scopes separate.
- TCS's corporate profile, LinkedIn profile and official Mumbai mailing addresses were reachable. The mapped Mumbai result identified a different site, so the verified batch does not include a TCS point.

## Chandigarh and executive roles

The official India office directory lists the Chandigarh campus at Plot No. 1 in Kishangarh, PIN 160101. The [mapped Infosys campus](https://nominatim.openstreetmap.org/ui/details.html?osmtype=W&osmid=1155187155) matches the plot and PIN. Infosys also publishes the [Chief Executive Officer and Managing Director profile](https://www.infosys.com/about/management-profiles/salil-parekh.html). The profile supports the role and its responsibilities. The incumbent's degrees and career history are biographical details rather than stated requirements for the position. No office-specific assignment or role salary range is asserted.
