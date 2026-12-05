-- Corporate profiles and addresses reviewed against the linked company sources on 2026-12-04.
-- Published offices without a corroborated redistributable map point retain null coordinates.
START TRANSACTION;
INSERT INTO data_sources (id, label, url, verified_at, data_status) VALUES
  ('freshworks-profile-dec26', 'Freshworks corporate profile', 'https://www.freshworks.com/company/about/', '2026-12-04', 'verified'),
  ('freshworks-locations-dec26', 'Freshworks official office directory', 'https://www.freshworks.com/contact/', '2026-12-04', 'verified'),
  ('cisco-profile-dec26', 'Cisco corporate profile', 'https://www.cisco.com/site/us/en/about/index.html', '2026-12-04', 'verified'),
  ('cisco-locations-dec26', 'Cisco official office directory', 'https://www.cisco.com/site/us/en/about/contact-cisco/global-office-locations.html', '2026-12-04', 'verified'),
  ('samsung-electronics-profile-dec26', 'Samsung Electronics corporate profile', 'https://www.samsung.com/in/about-us/company-info/', '2026-12-04', 'verified'),
  ('samsung-electronics-locations-dec26', 'Samsung India Electronics registered office disclosure', 'https://www.samsung.com/in/info/privacy/', '2026-12-04', 'verified'),
  ('sap-profile-dec26', 'SAP corporate profile', 'https://www.sap.com/about/company.html', '2026-12-04', 'verified'),
  ('sap-locations-dec26', 'SAP official office directory', 'https://www.sap.com/about/company/office-locations/india.html', '2026-12-04', 'verified'),
  ('amazon-profile-dec26', 'Amazon corporate profile', 'https://www.aboutamazon.com/about-us', '2026-12-04', 'verified'),
  ('amazon-locations-dec26', 'Amazon headquarters workspace and reception address', 'https://www.aboutamazon.com/news/workplace/how-to-visit-the-amazon-spheres-in-seattle', '2026-12-04', 'verified'),
  ('accenture-profile-dec26', 'Accenture corporate profile', 'https://www.accenture.com/en/about/company-index?country=IN', '2026-12-04', 'verified'),
  ('accenture-locations-dec26', 'Accenture official office directory', 'https://www.accenture.com/en/about/location', '2026-12-04', 'verified'),
  ('cisco-hq-dec26', 'Cisco corporate headquarters and contact page', 'https://www.cisco.com/site/us/en/about/contact-cisco/index.html', '2026-12-04', 'verified'),
  ('sap-walldorf-dec26', 'SAP SE legal address and business contact', 'https://www.sap.com/about/legal/impressum-se.html', '2026-12-04', 'verified');

INSERT INTO industries (id, name) SELECT 'it-services', 'IT services' WHERE NOT EXISTS (SELECT 1 FROM industries WHERE id='it-services');
INSERT INTO industries (id, name) SELECT 'enterprise-software', 'Enterprise software' WHERE NOT EXISTS (SELECT 1 FROM industries WHERE id='enterprise-software');
INSERT INTO industries (id, name) SELECT 'technology', 'Technology' WHERE NOT EXISTS (SELECT 1 FROM industries WHERE id='technology');
INSERT INTO industries (id, name) SELECT 'consulting', 'Consulting' WHERE NOT EXISTS (SELECT 1 FROM industries WHERE id='consulting');
INSERT INTO industries (id, name) SELECT 'networking', 'Networking' WHERE NOT EXISTS (SELECT 1 FROM industries WHERE id='networking');
INSERT INTO industries (id, name) SELECT 'e-commerce-cloud', 'E-commerce & cloud' WHERE NOT EXISTS (SELECT 1 FROM industries WHERE id='e-commerce-cloud');
INSERT INTO industries (id, name) SELECT 'consumer-electronics', 'Consumer electronics' WHERE NOT EXISTS (SELECT 1 FROM industries WHERE id='consumer-electronics');

DELETE FROM company_products WHERE company_id='freshworks' AND EXISTS
  (SELECT 1 FROM companies WHERE id='freshworks' AND data_status='sample');
DELETE FROM company_contacts WHERE company_id='freshworks' AND EXISTS
  (SELECT 1 FROM companies WHERE id='freshworks' AND data_status='sample');
INSERT INTO companies (id, name, description, industry_id, classification, founded, headquarters, website, linkedin, data_status)
SELECT 'freshworks', 'Freshworks', 'Freshworks develops software for customer support and IT and employee service teams.', 'enterprise-software', 'Product-based', NULL, 'San Mateo, United States', 'https://www.freshworks.com/', 'https://www.linkedin.com/company/freshworks-inc/', 'verified'
WHERE NOT EXISTS (SELECT 1 FROM companies WHERE id='freshworks');
UPDATE companies SET name='Freshworks', description='Freshworks develops software for customer support and IT and employee service teams.', industry_id='enterprise-software', classification='Product-based', founded=NULL, headquarters='San Mateo, United States', website='https://www.freshworks.com/', linkedin='https://www.linkedin.com/company/freshworks-inc/', data_status='verified'
WHERE id='freshworks' AND data_status='sample';

DELETE FROM company_products WHERE company_id='cisco' AND EXISTS
  (SELECT 1 FROM companies WHERE id='cisco' AND data_status='sample');
DELETE FROM company_contacts WHERE company_id='cisco' AND EXISTS
  (SELECT 1 FROM companies WHERE id='cisco' AND data_status='sample');
INSERT INTO companies (id, name, description, industry_id, classification, founded, headquarters, website, linkedin, data_status)
SELECT 'cisco', 'Cisco', 'Cisco develops networking, security and collaboration products and provides related support services.', 'networking', 'Hybrid', NULL, 'San Jose, United States', 'https://www.cisco.com/', 'https://www.linkedin.com/company/cisco/', 'verified'
WHERE NOT EXISTS (SELECT 1 FROM companies WHERE id='cisco');
UPDATE companies SET name='Cisco', description='Cisco develops networking, security and collaboration products and provides related support services.', industry_id='networking', classification='Hybrid', founded=NULL, headquarters='San Jose, United States', website='https://www.cisco.com/', linkedin='https://www.linkedin.com/company/cisco/', data_status='verified'
WHERE id='cisco' AND data_status='sample';

DELETE FROM company_products WHERE company_id='samsung-electronics' AND EXISTS
  (SELECT 1 FROM companies WHERE id='samsung-electronics' AND data_status='sample');
DELETE FROM company_contacts WHERE company_id='samsung-electronics' AND EXISTS
  (SELECT 1 FROM companies WHERE id='samsung-electronics' AND data_status='sample');
INSERT INTO companies (id, name, description, industry_id, classification, founded, headquarters, website, linkedin, data_status)
SELECT 'samsung-electronics', 'Samsung Electronics', 'Samsung Electronics manufactures consumer electronics and semiconductors. The India contact and LinkedIn links refer to Samsung India Electronics.', 'consumer-electronics', 'Product-based', 1969, NULL, 'https://www.samsung.com/in/', 'https://www.linkedin.com/company/samsung-india/', 'verified'
WHERE NOT EXISTS (SELECT 1 FROM companies WHERE id='samsung-electronics');
UPDATE companies SET name='Samsung Electronics', description='Samsung Electronics manufactures consumer electronics and semiconductors. The India contact and LinkedIn links refer to Samsung India Electronics.', industry_id='consumer-electronics', classification='Product-based', founded=1969, headquarters=NULL, website='https://www.samsung.com/in/', linkedin='https://www.linkedin.com/company/samsung-india/', data_status='verified'
WHERE id='samsung-electronics' AND data_status='sample';

DELETE FROM company_products WHERE company_id='sap' AND EXISTS
  (SELECT 1 FROM companies WHERE id='sap' AND data_status='sample');
DELETE FROM company_contacts WHERE company_id='sap' AND EXISTS
  (SELECT 1 FROM companies WHERE id='sap' AND data_status='sample');
INSERT INTO companies (id, name, description, industry_id, classification, founded, headquarters, website, linkedin, data_status)
SELECT 'sap', 'SAP', 'SAP develops enterprise software for finance, procurement, human resources, supply chain and customer experience.', 'enterprise-software', 'Product-based', 1972, 'Walldorf, Germany', 'https://www.sap.com/', 'https://www.linkedin.com/company/sap/', 'verified'
WHERE NOT EXISTS (SELECT 1 FROM companies WHERE id='sap');
UPDATE companies SET name='SAP', description='SAP develops enterprise software for finance, procurement, human resources, supply chain and customer experience.', industry_id='enterprise-software', classification='Product-based', founded=1972, headquarters='Walldorf, Germany', website='https://www.sap.com/', linkedin='https://www.linkedin.com/company/sap/', data_status='verified'
WHERE id='sap' AND data_status='sample';

DELETE FROM company_products WHERE company_id='amazon' AND EXISTS
  (SELECT 1 FROM companies WHERE id='amazon' AND data_status='sample');
DELETE FROM company_contacts WHERE company_id='amazon' AND EXISTS
  (SELECT 1 FROM companies WHERE id='amazon' AND data_status='sample');
INSERT INTO companies (id, name, description, industry_id, classification, founded, headquarters, website, linkedin, data_status)
SELECT 'amazon', 'Amazon', 'Amazon operates online retail and cloud computing services and develops digital entertainment and consumer devices.', 'e-commerce-cloud', 'Hybrid', NULL, 'Seattle, United States', 'https://www.aboutamazon.com/', 'https://www.linkedin.com/company/amazon/', 'verified'
WHERE NOT EXISTS (SELECT 1 FROM companies WHERE id='amazon');
UPDATE companies SET name='Amazon', description='Amazon operates online retail and cloud computing services and develops digital entertainment and consumer devices.', industry_id='e-commerce-cloud', classification='Hybrid', founded=NULL, headquarters='Seattle, United States', website='https://www.aboutamazon.com/', linkedin='https://www.linkedin.com/company/amazon/', data_status='verified'
WHERE id='amazon' AND data_status='sample';

DELETE FROM company_products WHERE company_id='accenture' AND EXISTS
  (SELECT 1 FROM companies WHERE id='accenture' AND data_status='sample');
DELETE FROM company_contacts WHERE company_id='accenture' AND EXISTS
  (SELECT 1 FROM companies WHERE id='accenture' AND data_status='sample');
INSERT INTO companies (id, name, description, industry_id, classification, founded, headquarters, website, linkedin, data_status)
SELECT 'accenture', 'Accenture', 'Accenture provides professional services across strategy, digital technology and business operations.', 'consulting', 'Service-based', NULL, NULL, 'https://www.accenture.com/', 'https://www.linkedin.com/company/accenture/', 'verified'
WHERE NOT EXISTS (SELECT 1 FROM companies WHERE id='accenture');
UPDATE companies SET name='Accenture', description='Accenture provides professional services across strategy, digital technology and business operations.', industry_id='consulting', classification='Service-based', founded=NULL, headquarters=NULL, website='https://www.accenture.com/', linkedin='https://www.linkedin.com/company/accenture/', data_status='verified'
WHERE id='accenture' AND data_status='sample';

INSERT INTO company_sources (company_id, source_id) VALUES
  ('freshworks', 'freshworks-profile-dec26'),
  ('freshworks', 'freshworks-locations-dec26'),
  ('cisco', 'cisco-profile-dec26'),
  ('cisco', 'cisco-locations-dec26'),
  ('samsung-electronics', 'samsung-electronics-profile-dec26'),
  ('samsung-electronics', 'samsung-electronics-locations-dec26'),
  ('sap', 'sap-profile-dec26'),
  ('sap', 'sap-locations-dec26'),
  ('amazon', 'amazon-profile-dec26'),
  ('amazon', 'amazon-locations-dec26'),
  ('accenture', 'accenture-profile-dec26'),
  ('accenture', 'accenture-locations-dec26'),
  ('cisco', 'cisco-hq-dec26'),
  ('sap', 'sap-walldorf-dec26');

INSERT INTO company_contacts (company_id, label, url) VALUES
  ('freshworks', 'Official sales contacts and locations', 'https://www.freshworks.com/contact/'),
  ('cisco', 'Official location source', 'https://www.cisco.com/site/us/en/about/contact-cisco/global-office-locations.html'),
  ('samsung-electronics', 'Official location source', 'https://www.samsung.com/in/info/privacy/'),
  ('sap', 'Official location source', 'https://www.sap.com/about/company/office-locations/india.html'),
  ('amazon', 'Official location source', 'https://www.aboutamazon.com/news/workplace/how-to-visit-the-amazon-spheres-in-seattle'),
  ('accenture', 'Official location source', 'https://www.accenture.com/en/about/location'),
  ('cisco', 'Corporate headquarters and contact', 'https://www.cisco.com/site/us/en/about/contact-cisco/index.html'),
  ('sap', 'Head office and general contact', 'https://www.sap.com/about/legal/impressum-se.html');

INSERT INTO company_locations (id, company_id, city, district, state, country, lat, lng,
  street_address, postal_code, address_source_id, coordinate_source_id) VALUES
  ('freshworks-verified-hq-san-mateo', 'freshworks', 'San Mateo', 'San Mateo County', 'California', 'United States', NULL, NULL, '2950 S. Delaware Street, Suite 201', '94403', 'freshworks-locations-dec26', NULL),
  ('freshworks-verified-denver', 'freshworks', 'Denver', 'Denver County', 'Colorado', 'United States', NULL, NULL, '1200 17th Street, Suite 25-00', '80202', 'freshworks-locations-dec26', NULL),
  ('freshworks-verified-bellevue', 'freshworks', 'Bellevue', 'King County', 'Washington', 'United States', NULL, NULL, '10900 NE 8th Street, Suite 600', '98004', 'freshworks-locations-dec26', NULL),
  ('freshworks-verified-boston', 'freshworks', 'Boston', 'Suffolk County', 'Massachusetts', 'United States', NULL, NULL, '1 Federal Street, Floor 22, Suite C', '02110', 'freshworks-locations-dec26', NULL),
  ('freshworks-verified-chennai', 'freshworks', 'Chennai', 'Chennai', 'Tamil Nadu', 'India', NULL, NULL, 'Global Infocity, Block B, 40 MGR Road', '600096', 'freshworks-locations-dec26', NULL),
  ('freshworks-verified-bengaluru', 'freshworks', 'Bengaluru', 'Bengaluru Urban', 'Karnataka', 'India', NULL, NULL, 'Campus 32, 5th floor, RMZ EcoWorld, Sarjapur, Marathahalli Outer Ring Road, Bhoganahalli Village, Varthur Hobli', '560103', 'freshworks-locations-dec26', NULL),
  ('freshworks-verified-hyderabad', 'freshworks', 'Hyderabad', 'Ranga Reddy', 'Telangana', 'India', NULL, NULL, 'Sky Two, Wing A, 13th floor, Prestige Sky Tech, ISB Road, Nanakramguda', '500032', 'freshworks-locations-dec26', NULL),
  ('freshworks-verified-paris', 'freshworks', 'Paris', 'Paris', 'Île-de-France', 'France', NULL, NULL, 'Freshworks SAS, 32 Avenue de l''Opéra, 2nd floor', '75002', 'freshworks-locations-dec26', NULL),
  ('freshworks-verified-utrecht', 'freshworks', 'Utrecht', 'Utrecht', 'Utrecht', 'Netherlands', NULL, NULL, 'Stationsplein 32', '3511 ED', 'freshworks-locations-dec26', NULL),
  ('freshworks-verified-london', 'freshworks', 'London', 'Camden', 'England', 'United Kingdom', NULL, NULL, '79 Hatton Garden', 'EC1N 8JS', 'freshworks-locations-dec26', NULL),
  ('freshworks-verified-berlin', 'freshworks', 'Berlin', 'Berlin', 'Berlin', 'Germany', NULL, NULL, 'Neue Grünstraße 17', '10179', 'freshworks-locations-dec26', NULL),
  ('freshworks-verified-sydney', 'freshworks', 'Sydney', 'Sydney', 'New South Wales', 'Australia', NULL, NULL, '135 King Street, Suite 2126', '2000', 'freshworks-locations-dec26', NULL),
  ('cisco-verified-san-jose-hq', 'cisco', 'San Jose', 'Santa Clara County', 'California', 'United States', NULL, NULL, '3098 Olsen Drive', '95128', 'cisco-hq-dec26', NULL),
  ('cisco-verified-new-delhi', 'cisco', 'New Delhi', 'New Delhi', 'Delhi', 'India', NULL, NULL, 'East Tower, 7th floor, 25 Barakhamba Road', '110001', 'cisco-locations-dec26', NULL),
  ('cisco-verified-gurugram', 'cisco', 'Gurugram', 'Gurugram', 'Haryana', 'India', NULL, NULL, 'RMZ Infinity, Plot 15, Phase IV, Udyog Vihar', '122015', 'cisco-locations-dec26', NULL),
  ('cisco-verified-bengaluru-mg-road', 'cisco', 'Bengaluru', 'Bengaluru Urban', 'Karnataka', 'India', NULL, NULL, 'Brigade South Parade, No. 10 Mahatma Gandhi Road', '560001', 'cisco-locations-dec26', NULL),
  ('cisco-verified-bengaluru-embassy', 'cisco', 'Bengaluru', 'Bengaluru Urban', 'Karnataka', 'India', NULL, NULL, 'SEZ, Embassy Tech Village, Panathur, Devarabeesanahalli', '560103', 'cisco-locations-dec26', NULL),
  ('cisco-verified-bengaluru-bagmane', 'cisco', 'Bengaluru', 'Bengaluru Urban', 'Karnataka', 'India', NULL, NULL, 'Bagmane Commerz 1, CV Raman Nagar', '560093', 'cisco-locations-dec26', NULL),
  ('cisco-verified-mumbai', 'cisco', 'Mumbai', 'Mumbai Suburban', 'Maharashtra', 'India', NULL, NULL, 'One BKC, Plot 66-C, G Block, Bandra Kurla Complex, Bandra East', '400051', 'cisco-locations-dec26', NULL),
  ('cisco-verified-pune-hinjewadi', 'cisco', 'Pune', 'Pune', 'Maharashtra', 'India', NULL, NULL, 'P-17, Phase I, Rajiv Gandhi Infotech Park, Hinjewadi', '411057', 'cisco-locations-dec26', NULL),
  ('cisco-verified-pune-silicon-plaza', 'cisco', 'Pune', 'Pune', 'Maharashtra', 'India', NULL, NULL, 'No. 3, Ground Floor, Pride Silicon Plaza, Senapati Bapat Road', '411016', 'cisco-locations-dec26', NULL),
  ('cisco-verified-chennai-neville', 'cisco', 'Chennai', 'Chennai', 'Tamil Nadu', 'India', NULL, NULL, 'Neville Block, TRIL Infopark SEZ, Ramanujan IT City, Old Mahabalipuram Road, Taramani', '600113', 'cisco-locations-dec26', NULL),
  ('cisco-verified-chennai-harmony', 'cisco', 'Chennai', 'Chennai', 'Tamil Nadu', 'India', NULL, NULL, 'SKCL Harmony Square, 8th floor, North Wing, No. 48 and 50 Prakasam Street, T. Nagar', '600017', 'cisco-locations-dec26', NULL),
  ('cisco-verified-jakarta', 'cisco', 'Jakarta', 'South Jakarta', 'Jakarta', 'Indonesia', NULL, NULL, 'Level 46, Capital Place, Jalan Jend Gatot Subroto Kav 18, Kuningan Barat', '12710', 'cisco-locations-dec26', NULL),
  ('cisco-verified-milan', 'cisco', 'Milan', 'Milan', 'Lombardy', 'Italy', NULL, NULL, 'Via San Vittore 21', '20123', 'cisco-locations-dec26', NULL),
  ('cisco-verified-budapest', 'cisco', 'Budapest', 'Budapest', 'Budapest', 'Hungary', NULL, NULL, 'Csörsz utca 45', '1123', 'cisco-locations-dec26', NULL),
  ('samsung-electronics-verified-new-delhi-registered', 'samsung-electronics', 'New Delhi', 'New Delhi', 'Delhi', 'India', NULL, NULL, 'Samsung India Electronics registered office, 6th Floor, DLF Centre, Sansad Marg', '110001', 'samsung-electronics-locations-dec26', NULL),
  ('sap-verified-walldorf', 'sap', 'Walldorf', 'Rhein-Neckar-Kreis', 'Baden-Württemberg', 'Germany', NULL, NULL, 'Dietmar-Hopp-Allee 16', '69190', 'sap-walldorf-dec26', NULL),
  ('sap-verified-bengaluru-ecoworld', 'sap', 'Bengaluru', 'Bengaluru Urban', 'Karnataka', 'India', NULL, NULL, '6th Floor, RMZ Ecoworld, 8A Campus, Sarjapur-Marathahalli Outer Ring Road, Devarabeesanahalli', '560103', 'sap-locations-dec26', NULL),
  ('sap-verified-kolkata', 'sap', 'Kolkata', 'Kolkata', 'West Bengal', 'India', NULL, NULL, 'PS Arcadia, 9th floor, 4A Abanindra Nath Thakur Sarani, care of Regus Grandeur Offices', '700016', 'sap-locations-dec26', NULL),
  ('sap-verified-mumbai-bkc', 'sap', 'Mumbai', 'Mumbai Suburban', 'Maharashtra', 'India', NULL, NULL, '5th Floor, G-Block, C-59, Bandra Kurla Complex, Bandra East', '400051', 'sap-locations-dec26', NULL),
  ('sap-verified-new-delhi', 'sap', 'New Delhi', 'New Delhi', 'Delhi', 'India', NULL, NULL, 'Wing A, 3rd Floor, Prius Platinum, D-3+P3B, District Centre, Saket', '110017', 'sap-locations-dec26', NULL),
  ('sap-verified-bengaluru-labs', 'sap', 'Bengaluru', 'Bengaluru Urban', 'Karnataka', 'India', NULL, NULL, 'SAP Labs, No. 138, EPIP Zone, Whitefield', '560066', 'sap-locations-dec26', NULL),
  ('sap-verified-bengaluru-concur', 'sap', 'Bengaluru', 'Bengaluru Urban', 'Karnataka', 'India', NULL, NULL, 'Concur Technologies India, Level 3, A Block, Lakeview Building, Bagmane Tech Park, CV Raman Nagar', '560093', 'sap-locations-dec26', NULL),
  ('sap-verified-bengaluru-rmz-nxt', 'sap', 'Bengaluru', 'Bengaluru Urban', 'Karnataka', 'India', NULL, NULL, 'RMZ NXT, 2A/2B, Sonnenahalli Village, Mahadevapura', '560066', 'sap-locations-dec26', NULL),
  ('sap-verified-hyderabad', 'sap', 'Hyderabad', 'Ranga Reddy', 'Telangana', 'India', NULL, NULL, 'CallidusCloud India, Unit 601, 6th Floor, Building 12B, Mindspace Madhapur', '500081', 'sap-locations-dec26', NULL),
  ('sap-verified-gurugram', 'sap', 'Gurugram', 'Gurugram', 'Haryana', 'India', NULL, NULL, 'Ground, first and third floors, Vatika Towers, Block A, Sector 54, Golf Course Road', '122002', 'sap-locations-dec26', NULL),
  ('sap-verified-mumbai-platina', 'sap', 'Mumbai', 'Mumbai Suburban', 'Maharashtra', 'India', NULL, NULL, 'Unit 402B, 4th Floor, Platina, Plot C-59, G Block, Bandra Kurla Complex, Bandra East', '400051', 'sap-locations-dec26', NULL),
  ('sap-verified-pune', 'sap', 'Pune', 'Pune', 'Maharashtra', 'India', NULL, NULL, 'International Tech Park Pune, Wing 2 of Block 1, 3rd Floor, Grant Road, Kharadi', '411014', 'sap-locations-dec26', NULL),
  ('amazon-verified-seattle-spheres', 'amazon', 'Seattle', 'King County', 'Washington', 'United States', NULL, NULL, 'The Spheres workspace reception, 2111 7th Avenue', NULL, 'amazon-locations-dec26', NULL),
  ('accenture-verified-bengaluru-bagmane', 'accenture', 'Bengaluru', 'Bengaluru Urban', 'Karnataka', 'India', NULL, NULL, 'Bagmane Developers SEZ-II, Doddanekundi Village, KR Puram Hobli', '560048', 'accenture-locations-dec26', NULL),
  ('accenture-verified-bengaluru-divyasree', 'accenture', 'Bengaluru', 'Bengaluru Urban', 'Karnataka', 'India', NULL, NULL, 'Divyasree Technopark SEZ, 36/2, Kundalahalli Village, KR Puram Hobli, Whitefield', '560037', 'accenture-locations-dec26', NULL),
  ('accenture-verified-bengaluru-ecospace', 'accenture', 'Bengaluru', 'Bengaluru Urban', 'Karnataka', 'India', NULL, NULL, 'Eco Space, Pritech Annexe, Block 15, Outer Ring Road, Bellandur Village', '560103', 'accenture-locations-dec26', NULL),
  ('accenture-verified-bhubaneswar', 'accenture', 'Bhubaneswar', 'Khordha', 'Odisha', 'India', NULL, NULL, 'Shakti Bhawan, Tower A ground and 4th floors and Tower B 3rd floor, Level 3 C-5/4, Sachivalaya Marg, OPTCL Colony, Anand Bazar, Bhoi Nagar', '751022', 'accenture-locations-dec26', NULL),
  ('accenture-verified-chennai-divyasree', 'accenture', 'Chennai', 'Chennai', 'Tamil Nadu', 'India', NULL, NULL, 'Divyasree Point, No. 7 Rajiv Gandhi Road, Old Mahabalipuram Road, Sholinganallur', '600119', 'accenture-locations-dec26', NULL),
  ('accenture-verified-chennai-shriram', 'accenture', 'Chennai', 'Chengalpattu', 'Tamil Nadu', 'India', NULL, NULL, 'CDC2 SEZ, Gateway Office Parks, No. 16 GST Road, New Perungalathur', '600063', 'accenture-locations-dec26', NULL),
  ('accenture-verified-coimbatore-saravanampatti', 'accenture', 'Coimbatore', 'Coimbatore', 'Tamil Nadu', 'India', NULL, NULL, 'KGISL SEZ, Towers C and D, India Land Tech Park, Keeranatham Road, Saravanampatti', '641035', 'accenture-locations-dec26', NULL),
  ('accenture-verified-coimbatore-tidel', 'accenture', 'Coimbatore', 'Coimbatore', 'Tamil Nadu', 'India', NULL, NULL, 'Module 402, Tidel Park Coimbatore, ELCOT SEZ, Vilankurichi Village, Aerodrome Post', '641014', 'accenture-locations-dec26', NULL),
  ('accenture-verified-gandhinagar', 'accenture', 'Gandhinagar', 'Gandhinagar', 'Gujarat', 'India', NULL, NULL, 'Fintech One, Gujarat International Finance Tec City, Plot 53C, Road 5D, Zone 5', '382355', 'accenture-locations-dec26', NULL),
  ('accenture-verified-gurugram-dlf', 'accenture', 'Gurugram', 'Gurugram', 'Haryana', 'India', NULL, NULL, 'DLF Cyber City, Building No. 8, Tower C, Phase II', '122002', 'accenture-locations-dec26', NULL),
  ('accenture-verified-hyderabad-orion', 'accenture', 'Hyderabad', 'Ranga Reddy', 'Telangana', 'India', NULL, NULL, 'Divyasree NSL Infrastructure IT/ITES SEZ, Raidurga Village, Serilingampally Mandal', '500032', 'accenture-locations-dec26', NULL),
  ('accenture-verified-jaipur-epip', 'accenture', 'Jaipur', 'Jaipur', 'Rajasthan', 'India', NULL, NULL, 'Plots F219 and F226, EPIP Industrial Area, Sitapura, Sanganer', '302022', 'accenture-locations-dec26', NULL),
  ('accenture-verified-kochi', 'accenture', 'Kochi', 'Ernakulam', 'Kerala', 'India', NULL, NULL, 'Units 603 and 604, 6th Floor, World Trade Center, Infopark SEZ Phase I, Kakkanad', '682042', 'accenture-locations-dec26', NULL),
  ('accenture-verified-kolkata', 'accenture', 'Kolkata', 'North 24 Parganas', 'West Bengal', 'India', NULL, NULL, 'Candor Hi-Tech Structures IT/ITES SEZ, Towers B3, C1 and C2, Plot DH-1, Block DH, Action Area 1, New Town, Rajarhat', '700156', 'accenture-locations-dec26', NULL),
  ('accenture-verified-mumbai-vikhroli', 'accenture', 'Mumbai', 'Mumbai Suburban', 'Maharashtra', 'India', NULL, NULL, 'Plant 3, Godrej & Boyce Complex, LBS Marg, Vikhroli West', '400079', 'accenture-locations-dec26', NULL),
  ('accenture-verified-navi-mumbai', 'accenture', 'Navi Mumbai', 'Thane', 'Maharashtra', 'India', NULL, NULL, 'Buildings 4 and 6, Gigaplex Estate SEZ, Gigaplex IT/ITES Park, Plot IT-5, Airoli Knowledge Park, TTC Industrial Area, Airoli', '400708', 'accenture-locations-dec26', NULL),
  ('accenture-verified-new-delhi', 'accenture', 'New Delhi', 'New Delhi', 'Delhi', 'India', NULL, NULL, 'Worldmark 3, Aerocity, 5th Floor, Offices 1 and 2, Hospitality District', '110037', 'accenture-locations-dec26', NULL),
  ('accenture-verified-noida-candor', 'accenture', 'Noida', 'Gautam Buddha Nagar', 'Uttar Pradesh', 'India', NULL, NULL, 'Building 3, Infospace Plot 20 and 21, Seaview Developer, Sector 135', '201301', 'accenture-locations-dec26', NULL),
  ('accenture-verified-dublin-grand-canal', 'accenture', 'Dublin', 'Dublin', 'Leinster', 'Ireland', NULL, NULL, '1 Grand Canal Square', 'D02 P820', 'accenture-locations-dec26', NULL),
  ('accenture-verified-sydney', 'accenture', 'Sydney', 'Sydney', 'New South Wales', 'Australia', NULL, NULL, 'International House, 3 Sussex Street, Barangaroo', '2000', 'accenture-locations-dec26', NULL),
  ('accenture-verified-cape-town', 'accenture', 'Cape Town', 'City of Cape Town', 'Western Cape', 'South Africa', NULL, NULL, 'Riverlands Office Park, 4th Floor, Summit Place East, 51 Gogosoa Street, Observatory', '7925', 'accenture-locations-dec26', NULL);

COMMIT;
