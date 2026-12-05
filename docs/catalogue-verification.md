# Catalogue verification

Verified batches in `database/verified/` can be loaded into a fresh MySQL catalogue or a demonstration database. Apply each file once, in filename order. Load `database/schema.sql` for a fresh database. On a database initialized with baseline 001, apply migrations 002 through 007 first. Apply `database/seed.sql` only when demonstration records are wanted and before the verified batches. The development server combines them locally. MySQL reads only verified data by default.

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
- TCS's corporate profile, LinkedIn profile and official Mumbai mailing addresses were reachable. The mapped Mumbai result identified a different site. The explorer lists the published address and withholds the map pin.

## Chandigarh and executive roles

The official India office directory lists the Chandigarh campus at Plot No. 1 in Kishangarh, PIN 160101. The [mapped Infosys campus](https://nominatim.openstreetmap.org/ui/details.html?osmtype=W&osmid=1155187155) matches the plot and PIN. Infosys also publishes the [Chief Executive Officer and Managing Director profile](https://www.infosys.com/about/management-profiles/salil-parekh.html). The profile supports the role and its responsibilities. The incumbent's degrees and career history are biographical details rather than stated requirements for the position. No office-specific assignment or role salary range is asserted.


## Published addresses and programme compensation

TCS House appears in the [TCS investor relations directory](https://www.tcs.com/investor-relations/ir-contact-us) and [official LinkedIn profile](https://www.linkedin.com/company/tata-consultancy-services/). The Zoho [office directory](https://www.zoho.com/contactus.html) gives the Tenkasi campus address in Silaraipuravu Village, Mathalamparai. The mapped Zoho feature has a different postal locality. TCS House uses the centroid of the OpenStreetMap building outline. The Zoho office remains address-only. These records appear in regional and company results. Nearby distance and PIN-based origin selection require verified coordinates.

The [TCS All India NQT 2026 programme](https://www.tcs.com/careers/india/tcs-all-india-nqt-hiring) gives the Prime and Digital qualification and experience criteria and separate undergraduate and postgraduate annual CTC ranges. The site marks the programme closed and notes that actual compensation depends on experience and job location. Its ranges are stored at programme scope. They cannot enter an office salary filter or answer an office-specific pay question.

## Andhra Pradesh, Gujarat and Delhi NCR

The Infosys [India office directory](https://www.infosys.com/contact/country/asia-pacific-infosys.html#india) provides building or tower addresses for Visakhapatnam, Gandhinagar, Gurugram and Noida. These verified addresses appear in the India explorer. The candidate Vizag map record mentions a different hill, the GIFT City map record is labelled Pragya Phase 1, and the Gurugram result covers a larger complex. The catalogue leaves all four pins empty until the exact buildings can be matched.

## Additional Indian offices

The [Infosys India directory](https://www.infosys.com/contact/country/asia-pacific-infosys.html#india), [Zoho office directory](https://www.zoho.com/contactus.html), and [TCS investor contact page](https://www.tcs.com/investor-relations/ir-contact-us) support the regional batch. Its new coverage includes Coimbatore, Mysuru, Mangaluru, Hubballi, Guwahati, Mohali, Nagpur and Renigunta. The Coimbatore map feature matches the SF No. 60/2B plot and PIN for SVB Tech Park, so only that new office has coordinates. The other addresses are useful to regional discovery without asserting a nearby distance.


A named [TCS House map listing](https://www.bing.com/maps?q=TCS+House&ss=ypid.YND808B29F9E05A579) corroborates the office identity and aligns with [OpenStreetMap way 206642314](https://www.openstreetmap.org/way/206642314). The stored point comes from the ODbL building outline. The Zoho Tenkasi candidate has a different postal locality. The Infosys map results for Visakhapatnam and GIFT City pointed to a different hill or phase, and the Gurugram and Noida results did not identify the published tower. These addresses retain null coordinates.


## Additional employer directories

The later directory batches source Indian and international offices from the employer’s public pages. The Cisco legal mailing address stays out of explorer results, and the Amazon workspace entry specifies the published reception address. Records with only an official address display in the India and worldwide explorers. Nearby results require a separately corroborated point.

The Infosys CFO and CHRO profiles establish responsibilities. The closed TCS Talent Acquisition programme establishes qualifications and experience for the published cohorts. These role sources give no office assignment or compensation band. The learning catalogue uses official Oracle and AWS code repositories when the consumer training pages cannot be content-checked.


## Career postings and compensation dates

Employer postings are reviewed examples of responsibilities and qualifications. A named city describes the employer’s stated work location and cannot establish a particular office assignment. Use an independently sourced office association when the source identifies the exact office. Save compensation publication dates when supplied by the source. The verification date records when the catalogue checked that source.


## World Trade Center Kochi

Accenture publishes units 603 and 604 in the complex without identifying a tower. The property developer confirms the two operating towers, and the two OpenStreetMap footprints identify them individually. The Infopark search did not corroborate a tenant-to-tower assignment. [Accenture office directory](https://www.accenture.com/en/about/location) · [Brigade project](https://www.brigadegroup.com/commercial/projects/kochi/world-trade-center) · [Tower A footprint](https://www.openstreetmap.org/way/1095581944) · [Tower B footprint](https://www.openstreetmap.org/way/1095581943) · [Infopark directory](https://infopark.in/companies?search=Accenture)


## Fifty-pin milestone

The Boston Freshworks address matches One Federal at 1 Federal Street. Intel's 2200 Mission College Boulevard filing address matches the Intel Museum address point inside the Robert Noyce Building. TCS investor relations publishes the Nirmal Building address, where a second mapped tenant confirms the building name and postcode. All three stored coordinates are named OpenStreetMap polygon centroids. [Freshworks locations](https://www.freshworks.com/contact/) · [Boston building](https://www.openstreetmap.org/way/29611456) · [Intel Museum](https://www.intel.com/content/www/us/en/company-overview/intel-museum.html) · [Santa Clara building](https://www.openstreetmap.org/way/37947213) · [TCS investor contacts](https://www.tcs.com/investor-relations/ir-contact-us) · [Mumbai building](https://www.openstreetmap.org/way/229154097)
