-- Employer-filed annual report disclosures checked on 2026-12-04.
START TRANSACTION;

INSERT INTO data_sources (id, label, url, verified_at, data_status) VALUES
  ('cognizant-filing2026', 'Cognizant Form 10-K and principal executive office', 'https://www.sec.gov/Archives/edgar/data/0001058290/000105829026000008/ctsh-20251231.htm', '2026-12-04', 'verified'),
  ('microsoft-filing2026', 'Microsoft Form 10-K and principal executive office', 'https://www.sec.gov/Archives/edgar/data/0000789019/000119312526323660/msft-20260630.htm', '2026-12-04', 'verified'),
  ('intel-filing2026', 'Intel Form 10-K and principal executive office', 'https://www.sec.gov/Archives/edgar/data/0000050863/000005086326000011/intc-20251227.htm', '2026-12-04', 'verified'),
  ('dell-technologies-filing2026', 'Dell Technologies Form 10-K and principal executive office', 'https://www.sec.gov/Archives/edgar/data/0001571996/000157199626000008/dell-20260130.htm', '2026-12-04', 'verified'),
  ('qualcomm-filing2026', 'Qualcomm Form 10-K and principal executive office', 'https://www.sec.gov/Archives/edgar/data/0000804328/000080432826000128/qcom-20260927.htm', '2026-12-04', 'verified'),
  ('paypal-filing2026', 'PayPal Form 10-K and principal executive office', 'https://www.sec.gov/Archives/edgar/data/0001633917/000163391726000024/pypl-20251231.htm', '2026-12-04', 'verified');

INSERT INTO industries (id, name) SELECT 'semiconductors', 'Semiconductors' WHERE NOT EXISTS (SELECT 1 FROM industries WHERE id='semiconductors');
INSERT INTO industries (id, name) SELECT 'financial-technology', 'Financial technology' WHERE NOT EXISTS (SELECT 1 FROM industries WHERE id='financial-technology');

DELETE FROM company_products WHERE company_id='microsoft' AND EXISTS
  (SELECT 1 FROM companies WHERE id='microsoft' AND data_status='sample');
DELETE FROM company_contacts WHERE company_id='microsoft' AND EXISTS
  (SELECT 1 FROM companies WHERE id='microsoft' AND data_status='sample');

INSERT INTO companies (id, name, description, industry_id, classification, founded, headquarters, website, linkedin, data_status)
SELECT 'cognizant', 'Cognizant', 'Cognizant provides consulting, software engineering, systems integration, quality assurance and business process services.', 'it-services', 'Service-based', NULL, 'Teaneck, United States', 'https://www.cognizant.com/', 'https://www.linkedin.com/company/cognizant/', 'verified'
WHERE NOT EXISTS (SELECT 1 FROM companies WHERE id='cognizant');

INSERT INTO companies (id, name, description, industry_id, classification, founded, headquarters, website, linkedin, data_status)
SELECT 'microsoft', 'Microsoft', 'Microsoft develops productivity software, developer platforms, cloud infrastructure and devices.', 'technology', 'Product-based', NULL, 'Redmond, United States', 'https://www.microsoft.com/', 'https://www.linkedin.com/company/microsoft/', 'verified'
WHERE NOT EXISTS (SELECT 1 FROM companies WHERE id='microsoft');
UPDATE companies SET name='Microsoft', description='Microsoft develops productivity software, developer platforms, cloud infrastructure and devices.', industry_id='technology', classification='Product-based', founded=NULL, headquarters='Redmond, United States', website='https://www.microsoft.com/', linkedin='https://www.linkedin.com/company/microsoft/', data_status='verified'
WHERE id='microsoft' AND data_status='sample';

INSERT INTO companies (id, name, description, industry_id, classification, founded, headquarters, website, linkedin, data_status)
SELECT 'intel', 'Intel', 'Intel designs processors and other semiconductor products and offers semiconductor foundry manufacturing services.', 'semiconductors', 'Hybrid', NULL, 'Santa Clara, United States', 'https://www.intel.com/', 'https://www.linkedin.com/company/intel-corporation/', 'verified'
WHERE NOT EXISTS (SELECT 1 FROM companies WHERE id='intel');

INSERT INTO companies (id, name, description, industry_id, classification, founded, headquarters, website, linkedin, data_status)
SELECT 'dell-technologies', 'Dell Technologies', 'Dell Technologies sells computers, servers, storage and networking products and provides related support and professional services.', 'technology', 'Hybrid', NULL, 'Round Rock, United States', 'https://www.dell.com/', 'https://www.linkedin.com/company/delltechnologies/', 'verified'
WHERE NOT EXISTS (SELECT 1 FROM companies WHERE id='dell-technologies');

INSERT INTO companies (id, name, description, industry_id, classification, founded, headquarters, website, linkedin, data_status)
SELECT 'qualcomm', 'Qualcomm', 'Qualcomm develops chips and system platforms for wireless connectivity and computing and licenses its patented technology.', 'semiconductors', 'Product-based', NULL, 'San Diego, United States', 'https://www.qualcomm.com/', 'https://www.linkedin.com/company/qualcomm/', 'verified'
WHERE NOT EXISTS (SELECT 1 FROM companies WHERE id='qualcomm');

INSERT INTO companies (id, name, description, industry_id, classification, founded, headquarters, website, linkedin, data_status)
SELECT 'paypal', 'PayPal', 'PayPal operates digital payment platforms for consumers and merchants, including PayPal and Venmo.', 'financial-technology', 'Product-based', NULL, 'San Jose, United States', 'https://www.paypal.com/', NULL, 'verified'
WHERE NOT EXISTS (SELECT 1 FROM companies WHERE id='paypal');

INSERT INTO company_sources (company_id, source_id) VALUES
  ('cognizant', 'cognizant-filing2026'),
  ('microsoft', 'microsoft-filing2026'),
  ('intel', 'intel-filing2026'),
  ('dell-technologies', 'dell-technologies-filing2026'),
  ('qualcomm', 'qualcomm-filing2026'),
  ('paypal', 'paypal-filing2026');

INSERT INTO company_contacts (company_id, label, url) VALUES
  ('cognizant', 'Principal office and public telephone', 'https://www.sec.gov/Archives/edgar/data/0001058290/000105829026000008/ctsh-20251231.htm'),
  ('microsoft', 'Principal office and public telephone', 'https://www.sec.gov/Archives/edgar/data/0000789019/000119312526323660/msft-20260630.htm'),
  ('intel', 'Principal office and public telephone', 'https://www.sec.gov/Archives/edgar/data/0000050863/000005086326000011/intc-20251227.htm'),
  ('dell-technologies', 'Principal office and public telephone', 'https://www.sec.gov/Archives/edgar/data/0001571996/000157199626000008/dell-20260130.htm'),
  ('qualcomm', 'Principal office and public telephone', 'https://www.sec.gov/Archives/edgar/data/0000804328/000080432826000128/qcom-20260927.htm'),
  ('paypal', 'Principal office and public telephone', 'https://www.sec.gov/Archives/edgar/data/0001633917/000163391726000024/pypl-20251231.htm');

INSERT INTO company_locations (id, company_id, city, district, state, country, lat, lng,
  street_address, postal_code, address_source_id, coordinate_source_id) VALUES
  ('cognizant-verified-hq', 'cognizant', 'Teaneck', 'Bergen County', 'New Jersey', 'United States', NULL, NULL, '300 Frank W. Burr Boulevard, Suite 36, 6th Floor', '07666', 'cognizant-filing2026', NULL),
  ('microsoft-verified-hq', 'microsoft', 'Redmond', 'King County', 'Washington', 'United States', NULL, NULL, 'One Microsoft Way', '98052-6399', 'microsoft-filing2026', NULL),
  ('intel-verified-hq', 'intel', 'Santa Clara', 'Santa Clara County', 'California', 'United States', NULL, NULL, '2200 Mission College Boulevard', '95054', 'intel-filing2026', NULL),
  ('dell-technologies-verified-hq', 'dell-technologies', 'Round Rock', 'Williamson County', 'Texas', 'United States', NULL, NULL, 'One Dell Way', '78682', 'dell-technologies-filing2026', NULL),
  ('qualcomm-verified-hq', 'qualcomm', 'San Diego', 'San Diego County', 'California', 'United States', NULL, NULL, '5775 Morehouse Drive', '92121', 'qualcomm-filing2026', NULL),
  ('paypal-verified-hq', 'paypal', 'San Jose', 'Santa Clara County', 'California', 'United States', NULL, NULL, '2211 North First Street', '95131', 'paypal-filing2026', NULL);

COMMIT;
