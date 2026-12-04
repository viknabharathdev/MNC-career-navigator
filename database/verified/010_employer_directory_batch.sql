-- Corporate profiles and addresses reviewed against the linked company sources on 2026-12-04.
-- Published offices without a corroborated redistributable map point retain null coordinates.
START TRANSACTION;
INSERT INTO data_sources (id, label, url, verified_at, data_status) VALUES
  ('wipro-profile-dec26', 'Wipro corporate profile', 'https://www.wipro.com/about-us/', '2026-12-04', 'verified'),
  ('wipro-locations-dec26', 'Wipro official office directory', 'https://www.wipro.com/locations/', '2026-12-04', 'verified'),
  ('hcltech-profile-dec26', 'HCLTech corporate profile', 'https://www.hcltech.com/about-us', '2026-12-04', 'verified'),
  ('hcltech-locations-dec26', 'HCLTech official office directory', 'https://www.hcltech.com/geo-presence/india', '2026-12-04', 'verified'),
  ('capgemini-profile-dec26', 'Capgemini corporate profile', 'https://www.capgemini.com/in-en/about-us/', '2026-12-04', 'verified'),
  ('capgemini-locations-dec26', 'Capgemini official office directory', 'https://www.capgemini.com/in-en/about-us/locations/', '2026-12-04', 'verified'),
  ('tech-mahindra-profile-dec26', 'Tech Mahindra corporate profile', 'https://www.techmahindra.com/about-us/', '2026-12-04', 'verified'),
  ('tech-mahindra-locations-dec26', 'Tech Mahindra official office directory', 'https://www.techmahindra.com/contact-us/', '2026-12-04', 'verified'),
  ('oracle-profile-dec26', 'Oracle corporate profile', 'https://www.oracle.com/in/corporate/', '2026-12-04', 'verified'),
  ('oracle-locations-dec26', 'Oracle official office directory', 'https://www.oracle.com/in/corporate/contact/field-offices/', '2026-12-04', 'verified'),
  ('adobe-profile-dec26', 'Adobe corporate profile', 'https://www.adobe.com/about-adobe.html', '2026-12-04', 'verified'),
  ('adobe-locations-dec26', 'Adobe official office directory', 'https://www.adobe.com/about-adobe/contact/offices.html', '2026-12-04', 'verified'),
  ('adobe-social-dec26', 'Adobe official LinkedIn profile', 'https://www.linkedin.com/company/adobe/', '2026-12-04', 'verified'),
  ('salesforce-profile-dec26', 'Salesforce corporate profile', 'https://www.salesforce.com/company/our-story/', '2026-12-04', 'verified'),
  ('salesforce-locations-dec26', 'Salesforce official office directory', 'https://www.salesforce.com/in/company/locations/?bc=OTH', '2026-12-04', 'verified'),
  ('google-profile-dec26', 'Google corporate profile', 'https://about.google/company-info/our-story/', '2026-12-04', 'verified'),
  ('google-locations-dec26', 'Google official office directory', 'https://about.google/company-info/locations/', '2026-12-04', 'verified'),
  ('nvidia-profile-dec26', 'NVIDIA corporate profile', 'https://www.nvidia.com/en-us/about-nvidia/corporate-timeline/', '2026-12-04', 'verified'),
  ('nvidia-locations-dec26', 'NVIDIA official office directory', 'https://www.nvidia.com/en-us/contact/', '2026-12-04', 'verified');

INSERT INTO industries (id, name) SELECT 'it-services', 'IT services' WHERE NOT EXISTS (SELECT 1 FROM industries WHERE id='it-services');
INSERT INTO industries (id, name) SELECT 'enterprise-software', 'Enterprise software' WHERE NOT EXISTS (SELECT 1 FROM industries WHERE id='enterprise-software');
INSERT INTO industries (id, name) SELECT 'technology', 'Technology' WHERE NOT EXISTS (SELECT 1 FROM industries WHERE id='technology');
INSERT INTO industries (id, name) SELECT 'consulting', 'Consulting' WHERE NOT EXISTS (SELECT 1 FROM industries WHERE id='consulting');

DELETE FROM company_products WHERE company_id='wipro' AND EXISTS
  (SELECT 1 FROM companies WHERE id='wipro' AND data_status='sample');
DELETE FROM company_contacts WHERE company_id='wipro' AND EXISTS
  (SELECT 1 FROM companies WHERE id='wipro' AND data_status='sample');
INSERT INTO companies (id, name, description, industry_id, classification, founded, headquarters, website, linkedin, data_status)
SELECT 'wipro', 'Wipro', 'Wipro provides technology services and consulting, including digital transformation and technology modernisation.', 'it-services', 'Service-based', NULL, 'Bengaluru, India', 'https://www.wipro.com/', 'https://www.linkedin.com/company/wipro/', 'verified'
WHERE NOT EXISTS (SELECT 1 FROM companies WHERE id='wipro');
UPDATE companies SET name='Wipro', description='Wipro provides technology services and consulting, including digital transformation and technology modernisation.', industry_id='it-services', classification='Service-based', founded=NULL, headquarters='Bengaluru, India', website='https://www.wipro.com/', linkedin='https://www.linkedin.com/company/wipro/', data_status='verified'
WHERE id='wipro' AND data_status='sample';

DELETE FROM company_products WHERE company_id='hcltech' AND EXISTS
  (SELECT 1 FROM companies WHERE id='hcltech' AND data_status='sample');
DELETE FROM company_contacts WHERE company_id='hcltech' AND EXISTS
  (SELECT 1 FROM companies WHERE id='hcltech' AND data_status='sample');
INSERT INTO companies (id, name, description, industry_id, classification, founded, headquarters, website, linkedin, data_status)
SELECT 'hcltech', 'HCLTech', 'HCLTech provides digital, engineering and cloud services and also develops software products.', 'it-services', 'Service-based', NULL, NULL, 'https://www.hcltech.com/', 'https://www.linkedin.com/company/hcl-technologies/', 'verified'
WHERE NOT EXISTS (SELECT 1 FROM companies WHERE id='hcltech');
UPDATE companies SET name='HCLTech', description='HCLTech provides digital, engineering and cloud services and also develops software products.', industry_id='it-services', classification='Service-based', founded=NULL, headquarters=NULL, website='https://www.hcltech.com/', linkedin='https://www.linkedin.com/company/hcl-technologies/', data_status='verified'
WHERE id='hcltech' AND data_status='sample';

DELETE FROM company_products WHERE company_id='capgemini' AND EXISTS
  (SELECT 1 FROM companies WHERE id='capgemini' AND data_status='sample');
DELETE FROM company_contacts WHERE company_id='capgemini' AND EXISTS
  (SELECT 1 FROM companies WHERE id='capgemini' AND data_status='sample');
INSERT INTO companies (id, name, description, industry_id, classification, founded, headquarters, website, linkedin, data_status)
SELECT 'capgemini', 'Capgemini', 'Capgemini is a business and technology services group providing consulting, engineering and managed operations.', 'consulting', 'Service-based', NULL, NULL, 'https://www.capgemini.com/', 'https://www.linkedin.com/company/capgemini/', 'verified'
WHERE NOT EXISTS (SELECT 1 FROM companies WHERE id='capgemini');
UPDATE companies SET name='Capgemini', description='Capgemini is a business and technology services group providing consulting, engineering and managed operations.', industry_id='consulting', classification='Service-based', founded=NULL, headquarters=NULL, website='https://www.capgemini.com/', linkedin='https://www.linkedin.com/company/capgemini/', data_status='verified'
WHERE id='capgemini' AND data_status='sample';

DELETE FROM company_products WHERE company_id='tech-mahindra' AND EXISTS
  (SELECT 1 FROM companies WHERE id='tech-mahindra' AND data_status='sample');
DELETE FROM company_contacts WHERE company_id='tech-mahindra' AND EXISTS
  (SELECT 1 FROM companies WHERE id='tech-mahindra' AND data_status='sample');
INSERT INTO companies (id, name, description, industry_id, classification, founded, headquarters, website, linkedin, data_status)
SELECT 'tech-mahindra', 'Tech Mahindra', 'Tech Mahindra provides technology consulting and digital transformation services. The company traces its origins to the 1986 Mahindra and British Telecom venture.', 'it-services', 'Service-based', 1986, NULL, 'https://www.techmahindra.com/', 'https://www.linkedin.com/company/tech-mahindra/', 'verified'
WHERE NOT EXISTS (SELECT 1 FROM companies WHERE id='tech-mahindra');
UPDATE companies SET name='Tech Mahindra', description='Tech Mahindra provides technology consulting and digital transformation services. The company traces its origins to the 1986 Mahindra and British Telecom venture.', industry_id='it-services', classification='Service-based', founded=1986, headquarters=NULL, website='https://www.techmahindra.com/', linkedin='https://www.linkedin.com/company/tech-mahindra/', data_status='verified'
WHERE id='tech-mahindra' AND data_status='sample';

DELETE FROM company_products WHERE company_id='oracle' AND EXISTS
  (SELECT 1 FROM companies WHERE id='oracle' AND data_status='sample');
DELETE FROM company_contacts WHERE company_id='oracle' AND EXISTS
  (SELECT 1 FROM companies WHERE id='oracle' AND data_status='sample');
INSERT INTO companies (id, name, description, industry_id, classification, founded, headquarters, website, linkedin, data_status)
SELECT 'oracle', 'Oracle', 'Oracle develops databases, cloud infrastructure and enterprise applications.', 'enterprise-software', 'Product-based', 1977, 'Austin, Texas, United States', 'https://www.oracle.com/', 'https://www.linkedin.com/company/oracle/', 'verified'
WHERE NOT EXISTS (SELECT 1 FROM companies WHERE id='oracle');
UPDATE companies SET name='Oracle', description='Oracle develops databases, cloud infrastructure and enterprise applications.', industry_id='enterprise-software', classification='Product-based', founded=1977, headquarters='Austin, Texas, United States', website='https://www.oracle.com/', linkedin='https://www.linkedin.com/company/oracle/', data_status='verified'
WHERE id='oracle' AND data_status='sample';

DELETE FROM company_products WHERE company_id='adobe' AND EXISTS
  (SELECT 1 FROM companies WHERE id='adobe' AND data_status='sample');
DELETE FROM company_contacts WHERE company_id='adobe' AND EXISTS
  (SELECT 1 FROM companies WHERE id='adobe' AND data_status='sample');
INSERT INTO companies (id, name, description, industry_id, classification, founded, headquarters, website, linkedin, data_status)
SELECT 'adobe', 'Adobe', 'Adobe develops software and online products for creative work, documents and digital experiences.', 'enterprise-software', 'Product-based', 1982, 'San Jose, California, United States', 'https://www.adobe.com/', 'https://www.linkedin.com/company/adobe/', 'verified'
WHERE NOT EXISTS (SELECT 1 FROM companies WHERE id='adobe');
UPDATE companies SET name='Adobe', description='Adobe develops software and online products for creative work, documents and digital experiences.', industry_id='enterprise-software', classification='Product-based', founded=1982, headquarters='San Jose, California, United States', website='https://www.adobe.com/', linkedin='https://www.linkedin.com/company/adobe/', data_status='verified'
WHERE id='adobe' AND data_status='sample';

DELETE FROM company_products WHERE company_id='salesforce' AND EXISTS
  (SELECT 1 FROM companies WHERE id='salesforce' AND data_status='sample');
DELETE FROM company_contacts WHERE company_id='salesforce' AND EXISTS
  (SELECT 1 FROM companies WHERE id='salesforce' AND data_status='sample');
INSERT INTO companies (id, name, description, industry_id, classification, founded, headquarters, website, linkedin, data_status)
SELECT 'salesforce', 'Salesforce', 'Salesforce develops cloud-based customer relationship management software.', 'enterprise-software', 'Product-based', 1999, 'San Francisco, California, United States', 'https://www.salesforce.com/', NULL, 'verified'
WHERE NOT EXISTS (SELECT 1 FROM companies WHERE id='salesforce');
UPDATE companies SET name='Salesforce', description='Salesforce develops cloud-based customer relationship management software.', industry_id='enterprise-software', classification='Product-based', founded=1999, headquarters='San Francisco, California, United States', website='https://www.salesforce.com/', linkedin=NULL, data_status='verified'
WHERE id='salesforce' AND data_status='sample';

DELETE FROM company_products WHERE company_id='google' AND EXISTS
  (SELECT 1 FROM companies WHERE id='google' AND data_status='sample');
DELETE FROM company_contacts WHERE company_id='google' AND EXISTS
  (SELECT 1 FROM companies WHERE id='google' AND data_status='sample');
INSERT INTO companies (id, name, description, industry_id, classification, founded, headquarters, website, linkedin, data_status)
SELECT 'google', 'Google', 'Google develops search, advertising, cloud and other technology products.', 'technology', 'Product-based', 1998, 'Mountain View, California, United States', 'https://about.google/', NULL, 'verified'
WHERE NOT EXISTS (SELECT 1 FROM companies WHERE id='google');
UPDATE companies SET name='Google', description='Google develops search, advertising, cloud and other technology products.', industry_id='technology', classification='Product-based', founded=1998, headquarters='Mountain View, California, United States', website='https://about.google/', linkedin=NULL, data_status='verified'
WHERE id='google' AND data_status='sample';

DELETE FROM company_products WHERE company_id='nvidia' AND EXISTS
  (SELECT 1 FROM companies WHERE id='nvidia' AND data_status='sample');
DELETE FROM company_contacts WHERE company_id='nvidia' AND EXISTS
  (SELECT 1 FROM companies WHERE id='nvidia' AND data_status='sample');
INSERT INTO companies (id, name, description, industry_id, classification, founded, headquarters, website, linkedin, data_status)
SELECT 'nvidia', 'NVIDIA', 'NVIDIA develops GPUs and accelerated computing platforms for graphics, data centers and AI.', 'technology', 'Product-based', 1993, 'Santa Clara, California, United States', 'https://www.nvidia.com/', 'https://www.linkedin.com/company/nvidia/', 'verified'
WHERE NOT EXISTS (SELECT 1 FROM companies WHERE id='nvidia');
UPDATE companies SET name='NVIDIA', description='NVIDIA develops GPUs and accelerated computing platforms for graphics, data centers and AI.', industry_id='technology', classification='Product-based', founded=1993, headquarters='Santa Clara, California, United States', website='https://www.nvidia.com/', linkedin='https://www.linkedin.com/company/nvidia/', data_status='verified'
WHERE id='nvidia' AND data_status='sample';

INSERT INTO company_sources (company_id, source_id) VALUES
  ('wipro', 'wipro-profile-dec26'),
  ('wipro', 'wipro-locations-dec26'),
  ('hcltech', 'hcltech-profile-dec26'),
  ('hcltech', 'hcltech-locations-dec26'),
  ('capgemini', 'capgemini-profile-dec26'),
  ('capgemini', 'capgemini-locations-dec26'),
  ('tech-mahindra', 'tech-mahindra-profile-dec26'),
  ('tech-mahindra', 'tech-mahindra-locations-dec26'),
  ('oracle', 'oracle-profile-dec26'),
  ('oracle', 'oracle-locations-dec26'),
  ('adobe', 'adobe-profile-dec26'),
  ('adobe', 'adobe-locations-dec26'),
  ('adobe', 'adobe-social-dec26'),
  ('salesforce', 'salesforce-profile-dec26'),
  ('salesforce', 'salesforce-locations-dec26'),
  ('google', 'google-profile-dec26'),
  ('google', 'google-locations-dec26'),
  ('nvidia', 'nvidia-profile-dec26'),
  ('nvidia', 'nvidia-locations-dec26');

INSERT INTO company_contacts (company_id, label, url) VALUES
  ('wipro', 'Official office directory', 'https://www.wipro.com/locations/'),
  ('hcltech', 'Official office directory', 'https://www.hcltech.com/geo-presence/india'),
  ('capgemini', 'Official office directory', 'https://www.capgemini.com/in-en/about-us/locations/'),
  ('tech-mahindra', 'Official office directory', 'https://www.techmahindra.com/contact-us/'),
  ('oracle', 'Official office directory', 'https://www.oracle.com/in/corporate/contact/field-offices/'),
  ('adobe', 'Official office directory', 'https://www.adobe.com/about-adobe/contact/offices.html'),
  ('salesforce', 'Official office directory', 'https://www.salesforce.com/in/company/locations/?bc=OTH'),
  ('google', 'Official office directory', 'https://about.google/company-info/locations/'),
  ('nvidia', 'Official office directory', 'https://www.nvidia.com/en-us/contact/');

INSERT INTO company_locations (id, company_id, city, district, state, country, lat, lng,
  street_address, postal_code, address_source_id, coordinate_source_id) VALUES
  ('wipro-verified-sarjapur', 'wipro', 'Bengaluru', 'Bengaluru Urban', 'Karnataka', 'India', NULL, NULL, 'Corporate Office SJP1, Doddakannelli, Sarjapur Road', '560035', 'wipro-locations-dec26', NULL),
  ('wipro-verified-electronics-city-ec4', 'wipro', 'Bengaluru', 'Bengaluru Urban', 'Karnataka', 'India', NULL, NULL, 'Electronics City Development Center EC4, Electronics City Phase 1', '560100', 'wipro-locations-dec26', NULL),
  ('wipro-verified-chennai-cdc2', 'wipro', 'Chennai', '', 'Tamil Nadu', 'India', NULL, NULL, '475 A, Old Mahabalipuram Road, Sholinganallur', '600119', 'wipro-locations-dec26', NULL),
  ('wipro-verified-coimbatore', 'wipro', 'Coimbatore', 'Coimbatore', 'Tamil Nadu', 'India', NULL, NULL, 'Survey Nos. 426/1, 426/2 and 427/1, ELCOT SEZ, Vilankurichi Village', '641004', 'wipro-locations-dec26', NULL),
  ('wipro-verified-kochi', 'wipro', 'Kochi', 'Ernakulam', 'Kerala', 'India', NULL, NULL, 'Infopark Special Economic Zone, Kusumagiri PO, Kakkanad', '682030', 'wipro-locations-dec26', NULL),
  ('wipro-verified-pune-phase1', 'wipro', 'Pune', 'Pune', 'Maharashtra', 'India', NULL, NULL, 'Plot No. 2, Phase I, Rajiv Gandhi Infotech Park, Hinjawadi', '411057', 'wipro-locations-dec26', NULL),
  ('wipro-verified-noida-127', 'wipro', 'Noida', 'Gautam Buddha Nagar', 'Uttar Pradesh', 'India', NULL, NULL, 'Tower A, lower ground to third floor, Tech Boulevard, Plot No. 6, Sector 127', '201301', 'wipro-locations-dec26', NULL),
  ('wipro-verified-gurugram', 'wipro', 'Gurugram', 'Gurugram', 'Haryana', 'India', NULL, NULL, 'Building 2, Candor Tech Space, Tikri, Sector 48', '122018', 'wipro-locations-dec26', NULL),
  ('wipro-verified-mountain-view', 'wipro', 'Mountain View', 'Santa Clara County', 'California', 'United States', NULL, NULL, '425 National Avenue', '94043', 'wipro-locations-dec26', NULL),
  ('hcltech-verified-chennai-tidel', 'hcltech', 'Chennai', '', 'Tamil Nadu', 'India', NULL, NULL, 'Tidel Park No. 4, Rajiv Gandhi Salai, Taramani, Modules 403, 506–508 and 901–908', '600113', 'hcltech-locations-dec26', NULL),
  ('hcltech-verified-chennai-radial', 'hcltech', 'Chennai', '', 'Tamil Nadu', 'India', NULL, NULL, 'Part of fifth floor, Tower 1, International Tech Park Chennai, Radial Road', '600117', 'hcltech-locations-dec26', NULL),
  ('hcltech-verified-gurugram', 'hcltech', 'Gurugram', 'Gurugram', 'Haryana', 'India', NULL, NULL, 'SEZ Unit, floors 7–9, Tower 1, Candor, Sector 48', '122018', 'hcltech-locations-dec26', NULL),
  ('hcltech-verified-thiruvananthapuram', 'hcltech', 'Thiruvananthapuram', 'Thiruvananthapuram', 'Kerala', 'India', NULL, NULL, 'Ground floor, Keystone Block, Embassy Taurus Techzone, SEZ-3, Block 17, Attipra Village, Technopark Phase III', '695581', 'hcltech-locations-dec26', NULL),
  ('hcltech-verified-chandigarh', 'hcltech', 'Chandigarh', 'Chandigarh', 'Chandigarh', 'India', NULL, NULL, 'Blocks B, C and D, second floor, Tower D, DLF IT Park, Plot No. 2', '160101', 'hcltech-locations-dec26', NULL),
  ('hcltech-verified-navi-mumbai', 'hcltech', 'Navi Mumbai', 'Thane', 'Maharashtra', 'India', NULL, NULL, 'CBD Belapur Station Complex, Tower 7, Sector 11, Platform Floor, Office J1/2/3/4', '400614', 'hcltech-locations-dec26', NULL),
  ('capgemini-verified-whitefield', 'capgemini', 'Bengaluru', 'Bengaluru Urban', 'Karnataka', 'India', NULL, NULL, 'EPIP Campus, Nos. 155–156 (part), 158–162 (part) and 164–170 (part), EPIP Phase II, Whitefield', '560066', 'capgemini-locations-dec26', NULL),
  ('capgemini-verified-siruseri', 'capgemini', 'Chennai', '', 'Tamil Nadu', 'India', NULL, NULL, 'Plot H-6, SIPCOT IT Park, Rajiv Gandhi Salai, Siruseri', '603103', 'capgemini-locations-dec26', NULL),
  ('capgemini-verified-coimbatore', 'capgemini', 'Coimbatore', 'Coimbatore', 'Tamil Nadu', 'India', NULL, NULL, 'C Block, Survey No. 558/2, Hanudev Info Park, Udaiyampalayam Road, Nava India', '641028', 'capgemini-locations-dec26', NULL),
  ('capgemini-verified-salem', 'capgemini', 'Salem', 'Salem', 'Tamil Nadu', 'India', NULL, NULL, '41/52, PT Towers, Suramangalam Main Road, 3 Roads', '636009', 'capgemini-locations-dec26', NULL),
  ('capgemini-verified-tiruchirappalli-puthur', 'capgemini', 'Tiruchirappalli', 'Tiruchirappalli', 'Tamil Nadu', 'India', NULL, NULL, 'VRN Center, No. 37 Bishop Road, Puthur', '620017', 'capgemini-locations-dec26', NULL),
  ('capgemini-verified-tiruchirappalli-cantonment', 'capgemini', 'Tiruchirappalli', 'Tiruchirappalli', 'Tamil Nadu', 'India', NULL, NULL, 'Muthiah Towers Phase 2, 26/2 Williams Road, Cantonment', '620001', 'capgemini-locations-dec26', NULL),
  ('capgemini-verified-gandhinagar', 'capgemini', 'Gandhinagar', 'Gandhinagar', 'Gujarat', 'India', NULL, NULL, 'Floors 12–13, Fintech One, Block 53, Roads 5D and 52, Zone 5, Ratanpur, Palaj, GIFT City', '382355', 'capgemini-locations-dec26', NULL),
  ('capgemini-verified-bhubaneswar', 'capgemini', 'Bhubaneswar', 'Khordha', 'Odisha', 'India', NULL, NULL, 'Tower II, JSS STP, IDCO Plots E-11/1 and E-11/2, Infocity, Chandrasekharpur', '751024', 'capgemini-locations-dec26', NULL),
  ('capgemini-verified-pune-hinjawadi', 'capgemini', 'Pune', 'Pune', 'Maharashtra', 'India', NULL, NULL, 'Plot No. 14, Rajiv Gandhi Infotech Park, Phase III MIDC SEZ, Village Man, Hinjawadi', '411057', 'capgemini-locations-dec26', NULL),
  ('tech-mahindra-verified-ahmedabad', 'tech-mahindra', 'Ahmedabad', 'Ahmedabad', 'Gujarat', 'India', NULL, NULL, '15th floor, Stratum at Venus Grounds, Surendra Mangaldas Road, Nehru Nagar', '380015', 'tech-mahindra-locations-dec26', NULL),
  ('tech-mahindra-verified-electronic-city', 'tech-mahindra', 'Bengaluru', 'Bengaluru Urban', 'Karnataka', 'India', NULL, NULL, 'Plots 45–47, KIADB Industrial Area, Electronic City Phase II', '560100', 'tech-mahindra-locations-dec26', NULL),
  ('tech-mahindra-verified-coimbatore', 'tech-mahindra', 'Coimbatore', 'Coimbatore', 'Tamil Nadu', 'India', NULL, NULL, 'DC 29–34, fourth floor, TIDEL Park Coimbatore, ELCOSEZ, Aerodrome Post', '641014', 'tech-mahindra-locations-dec26', NULL),
  ('tech-mahindra-verified-chennai-ambattur', 'tech-mahindra', 'Chennai', '', 'Tamil Nadu', 'India', NULL, NULL, 'SBC Tech Park, No. 90/B1 MTH Road, Ambattur Industrial Estate', '600058', 'tech-mahindra-locations-dec26', NULL),
  ('tech-mahindra-verified-gurugram', 'tech-mahindra', 'Gurugram', 'Gurugram', 'Haryana', 'India', NULL, NULL, 'Eighth floor, Capital Cyberscape, Golf Course Extension Road, Sector 59', '122102', 'tech-mahindra-locations-dec26', NULL),
  ('tech-mahindra-verified-hyderabad', 'tech-mahindra', 'Hyderabad', '', 'Telangana', 'India', NULL, NULL, 'Infocity Unit 12, Plots 35 and 36, Hitech City Layout, Survey No. 64, Madhapur', '500081', 'tech-mahindra-locations-dec26', NULL),
  ('tech-mahindra-verified-vijayawada', 'tech-mahindra', 'Vijayawada', 'Krishna', 'Andhra Pradesh', 'India', NULL, NULL, 'Survey No. 53/1, IT Tower Medha, Ace Urban Hitech City, Kesarapalli, Gannavaram Mandal', '521102', 'tech-mahindra-locations-dec26', NULL),
  ('tech-mahindra-verified-nagpur', 'tech-mahindra', 'Nagpur', 'Nagpur', 'Maharashtra', 'India', NULL, NULL, 'SEZ Unit, MIHAN SEZ, Telhara Village', '441108', 'tech-mahindra-locations-dec26', NULL),
  ('tech-mahindra-verified-san-jose', 'tech-mahindra', 'San Jose', 'Santa Clara County', 'California', 'United States', NULL, NULL, '1735 Technology Drive, Suite 575', '95110', 'tech-mahindra-locations-dec26', NULL),
  ('oracle-verified-hyderabad-cyber-park', 'oracle', 'Hyderabad', '', 'Telangana', 'India', NULL, NULL, 'Cyber Park, Salarpuria, Plot 67, Hitec City, Madhapur', '500081', 'oracle-locations-dec26', NULL),
  ('oracle-verified-thiruvananthapuram-phase2', 'oracle', 'Thiruvananthapuram', 'Thiruvananthapuram', 'Kerala', 'India', NULL, NULL, 'Tenth floor, Carnival Technopark Phase II, Plot 2, Technopark Campus, Kariavattom PO', '695581', 'oracle-locations-dec26', NULL),
  ('oracle-verified-new-delhi', 'oracle', 'New Delhi', '', 'Delhi', 'India', NULL, NULL, 'F-01/02, first floor, Salcon Rasvillas, D-1 District Centre, Saket', '110017', 'oracle-locations-dec26', NULL),
  ('oracle-verified-gandhinagar', 'oracle', 'Gandhinagar', 'Gandhinagar', 'Gujarat', 'India', NULL, NULL, 'Level 23, GIFT One, 56A, Block 500, GIFT City', '382355', 'oracle-locations-dec26', NULL),
  ('oracle-verified-gurugram', 'oracle', 'Gurugram', 'Gurugram', 'Haryana', 'India', NULL, NULL, 'Levels 8 and 9, One Horizon Center, Sector 43, DLF Phase V, Golf Course Road', '122003', 'oracle-locations-dec26', NULL),
  ('oracle-verified-austin', 'oracle', 'Austin', '', 'Texas', 'United States', NULL, NULL, '2300 Oracle Way', '78741', 'oracle-locations-dec26', NULL),
  ('adobe-verified-noida-132', 'adobe', 'Noida', 'Gautam Buddha Nagar', 'Uttar Pradesh', 'India', NULL, NULL, 'Plot No. 05, Block A, Sector 132', '201304', 'adobe-locations-dec26', NULL),
  ('adobe-verified-noida-25a', 'adobe', 'Noida', 'Gautam Buddha Nagar', 'Uttar Pradesh', 'India', NULL, NULL, 'I-1A, Sector 25A', '201301', 'adobe-locations-dec26', NULL),
  ('adobe-verified-bengaluru', 'adobe', 'Bengaluru', 'Bengaluru Urban', 'Karnataka', 'India', NULL, NULL, 'Building 1, Block A, Prestige Platina Technology Park', '560103', 'adobe-locations-dec26', NULL),
  ('adobe-verified-hyderabad', 'adobe', 'Hyderabad', '', 'Telangana', 'India', NULL, NULL, 'iSprout, eighth floor, Sohini Tech Park, Nanakramguda Road, Financial District', '500032', 'adobe-locations-dec26', NULL),
  ('adobe-verified-mumbai', 'adobe', 'Mumbai', '', 'Maharashtra', 'India', NULL, NULL, 'TEC, Level 7, Parinee Crescenzo, Plot C-38/39, G Block', '400051', 'adobe-locations-dec26', NULL),
  ('adobe-verified-san-jose', 'adobe', 'San Jose', 'Santa Clara County', 'California', 'United States', NULL, NULL, '345 Park Avenue', '95110-2704', 'adobe-locations-dec26', NULL),
  ('salesforce-verified-bengaluru', 'salesforce', 'Bengaluru', 'Bengaluru Urban', 'Karnataka', 'India', NULL, NULL, 'Third floor, Torrey Pines, Embassy Golf Links Business Park, Varthur Hobli, Challaghatta Village', '560071', 'salesforce-locations-dec26', NULL),
  ('salesforce-verified-hyderabad', 'salesforce', 'Hyderabad', 'Ranga Reddy', 'Telangana', 'India', NULL, NULL, 'Block 5, DivyaSree Orion IT/ITES SEZ, Survey 66/1 Panmakhta, Raidurg Village, Serilingampally Mandal', '500032', 'salesforce-locations-dec26', NULL),
  ('salesforce-verified-chennai', 'salesforce', 'Chennai', '', 'Tamil Nadu', 'India', NULL, NULL, 'Unit 202, second floor, RMZ Millenia Business Park II, Campus 3B, Perungudi Village', '600096', 'salesforce-locations-dec26', NULL),
  ('salesforce-verified-san-francisco', 'salesforce', 'San Francisco', '', 'California', 'United States', NULL, NULL, 'Third floor, Salesforce Tower, 415 Mission Street', '94105', 'salesforce-locations-dec26', NULL),
  ('salesforce-verified-tokyo', 'salesforce', 'Tokyo', 'Chiyoda', 'Tokyo', 'Japan', NULL, NULL, 'Nippon Life Marunouchi Garden Tower, 1-1-3 Marunouchi', '100-0005', 'salesforce-locations-dec26', NULL),
  ('google-verified-ananta', 'google', 'Bengaluru', 'Bengaluru Urban', 'Karnataka', 'India', NULL, NULL, 'Ananta, Rio Business Park, Mahadevapura Village, Krishnarajapuram Hobli', '560037', 'google-locations-dec26', NULL),
  ('google-verified-old-madras-road', 'google', 'Bengaluru', 'Bengaluru Urban', 'Karnataka', 'India', NULL, NULL, 'No. 3 Old Madras Road, Sadanandanagar, Bennigana Halli', '560016', 'google-locations-dec26', NULL),
  ('google-verified-gurugram', 'google', 'Gurugram', 'Gurugram', 'Haryana', 'India', NULL, NULL, 'Signature Towers III, Tower B, Silokhera, Sector 15 Part 2', '122002', 'google-locations-dec26', NULL),
  ('google-verified-hyderabad', 'google', 'Hyderabad', '', 'Telangana', 'India', NULL, NULL, 'Block 1, DivyaSree Omega, Survey No. 13, Kothaguda', '500084', 'google-locations-dec26', NULL),
  ('google-verified-mumbai', 'google', 'Mumbai', '', 'Maharashtra', 'India', NULL, NULL, 'Level 7, FIFC Building, Plot C, 54 and 55 G Block, Bandra Kurla Complex, Bandra East', '400051', 'google-locations-dec26', NULL),
  ('google-verified-pune', 'google', 'Pune', 'Pune', 'Maharashtra', 'India', NULL, NULL, 'Survey Nos. AP81 and 83, North Main Road, Koregaon Park Annexe, Mundhwa', '411036', 'google-locations-dec26', NULL),
  ('google-verified-googleplex', 'google', 'Mountain View', 'Santa Clara County', 'California', 'United States', NULL, NULL, '1600 Amphitheatre Parkway', '94043', 'google-locations-dec26', NULL),
  ('nvidia-verified-santa-clara', 'nvidia', 'Santa Clara', 'Santa Clara County', 'California', 'United States', NULL, NULL, '2788 San Tomas Expressway', '95051', 'nvidia-locations-dec26', NULL);

COMMIT;
