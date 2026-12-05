-- Official addresses and published hiring programme evidence reviewed 2026-12-04.
START TRANSACTION;

INSERT INTO data_sources (id, label, url, verified_at, data_status) VALUES
  ('tcs-corporate-profile', 'TCS corporate profile', 'https://www.tcs.com/who-we-are', '2026-12-04', 'verified'),
  ('tcs-linkedin-profile', 'Official TCS LinkedIn profile', 'https://www.linkedin.com/company/tata-consultancy-services/', '2026-12-04', 'verified'),
  ('tcs-house-address', 'TCS investor relations and TCS House address', 'https://www.tcs.com/investor-relations/ir-contact-us', '2026-12-04', 'verified'),
  ('tcs-all-india-nqt', 'TCS All India NQT hiring programme for 2024–2026 graduate batches', 'https://www.tcs.com/careers/india/tcs-all-india-nqt-hiring', '2026-12-04', 'verified');

INSERT INTO companies (id, name, description, industry_id, classification, founded, headquarters, website, linkedin, data_status)
SELECT 'tcs', 'Tata Consultancy Services', 'TCS provides IT services, consulting and business solutions for organisations across industries.',
  'it-services', 'Service-based', 1968, 'Mumbai, Maharashtra, India', 'https://www.tcs.com/',
  'https://www.linkedin.com/company/tata-consultancy-services/', 'verified'
WHERE NOT EXISTS (SELECT 1 FROM companies WHERE id='tcs');

UPDATE companies SET description='TCS provides IT services, consulting and business solutions for organisations across industries.',
  industry_id='it-services', classification='Service-based', founded=1968, headquarters='Mumbai, Maharashtra, India',
  website='https://www.tcs.com/', linkedin='https://www.linkedin.com/company/tata-consultancy-services/', data_status='verified'
WHERE id='tcs' AND data_status='sample';

INSERT INTO company_sources (company_id, source_id) VALUES
  ('tcs', 'tcs-corporate-profile'), ('tcs', 'tcs-linkedin-profile'), ('tcs', 'tcs-house-address');

INSERT INTO company_contacts (company_id, label, url)
SELECT 'tcs', 'Business enquiries', 'https://www.tcs.com/contact-us'
WHERE NOT EXISTS (SELECT 1 FROM company_contacts WHERE company_id='tcs' AND label='Business enquiries');

DELETE FROM company_products WHERE company_id='tcs' AND product IN ('Technology consulting', 'Managed services', 'Enterprise software');
INSERT INTO company_products (company_id, product) VALUES
  ('tcs','IT services'), ('tcs','Consulting'), ('tcs','Business solutions');

INSERT INTO company_locations (id, company_id, city, district, state, country, lat, lng,
  street_address, postal_code, address_source_id, coordinate_source_id) VALUES
  ('tcs-verified-house', 'tcs', 'Mumbai', 'Mumbai City', 'Maharashtra', 'India', NULL, NULL,
   'TCS House, Raveline Street, 21 D. S. Marg, Fort', '400001', 'tcs-house-address', NULL),
  ('zoho-verified-tenkasi', 'zoho', 'Tenkasi', 'Tenkasi', 'Tamil Nadu', 'India', NULL, NULL,
   'Silaraipuravu Village, Mathalamparai', '627814', 'zoho-offices', NULL);

INSERT INTO roles (id, name, department_id, description, experience, level_name, education, source_id) VALUES
  ('tcs-prime-cadre', 'Prime Cadre', 'software-development',
   'An early-career track in the published TCS All India NQT 2026 programme. The reviewed programme is closed.',
   'Up to 2 years of work experience for this programme.', 'Entry-level',
   'Full-time B.Tech., B.E., M.Tech., M.E., MCA, M.Sc. or M.S. from an AICTE or UGC recognised institution, subject to the 2024–2026 cohort and programme criteria.', 'tcs-all-india-nqt'),
  ('tcs-digital-cadre', 'Digital Cadre', 'software-development',
   'An early-career track in the published TCS All India NQT 2026 programme. The reviewed programme is closed.',
   'Up to 2 years of work experience for this programme.', 'Entry-level',
   'Full-time B.Tech., B.E., M.Tech., M.E., MCA, M.Sc. or M.S. from an AICTE or UGC recognised institution, subject to the 2024–2026 cohort and programme criteria.', 'tcs-all-india-nqt');

INSERT INTO company_roles (company_id, role_id, source_id) VALUES
  ('tcs', 'tcs-prime-cadre', 'tcs-all-india-nqt'), ('tcs', 'tcs-digital-cadre', 'tcs-all-india-nqt');
INSERT INTO role_details (role_id, detail_type, position_no, detail) VALUES
  ('tcs-prime-cadre', 'responsibilities', 0, 'Build systems on advanced technology projects using algorithms, automation and secure design practices.'),
  ('tcs-digital-cadre', 'responsibilities', 0, 'Develop and integrate solutions and contribute to internal technology initiatives and new products.');

INSERT INTO skills (id, name) SELECT 'algorithms', 'Algorithms' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='algorithms');
INSERT INTO skills (id, name) SELECT 'systems-integration', 'Systems integration' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='systems-integration');
INSERT INTO role_skills (role_id, skill_id) VALUES
  ('tcs-prime-cadre','algorithms'), ('tcs-prime-cadre','systems-integration'), ('tcs-digital-cadre','systems-integration');

INSERT INTO programme_compensation (id, company_id, role_id, country, qualification, experience,
  min_amount, max_amount, currency, unit, source_id) VALUES
  ('tcs-prime-01-ug', 'tcs', 'tcs-prime-cadre', 'India', 'Undergraduate', '0–1 year', 9.09, 9.30, 'INR', 'LPA CTC', 'tcs-all-india-nqt'),
  ('tcs-prime-01-pg', 'tcs', 'tcs-prime-cadre', 'India', 'Postgraduate', '0–1 year', 11.59, 11.80, 'INR', 'LPA CTC', 'tcs-all-india-nqt'),
  ('tcs-prime-12-ug', 'tcs', 'tcs-prime-cadre', 'India', 'Undergraduate', '1–2 years', 9.45, 9.66, 'INR', 'LPA CTC', 'tcs-all-india-nqt'),
  ('tcs-prime-12-pg', 'tcs', 'tcs-prime-cadre', 'India', 'Postgraduate', '1–2 years', 12.05, 12.26, 'INR', 'LPA CTC', 'tcs-all-india-nqt'),
  ('tcs-digital-01-ug', 'tcs', 'tcs-digital-cadre', 'India', 'Undergraduate', '0–1 year', 7.09, 7.30, 'INR', 'LPA CTC', 'tcs-all-india-nqt'),
  ('tcs-digital-01-pg', 'tcs', 'tcs-digital-cadre', 'India', 'Postgraduate', '0–1 year', 7.39, 7.60, 'INR', 'LPA CTC', 'tcs-all-india-nqt'),
  ('tcs-digital-12-ug', 'tcs', 'tcs-digital-cadre', 'India', 'Undergraduate', '1–2 years', 7.50, 7.72, 'INR', 'LPA CTC', 'tcs-all-india-nqt'),
  ('tcs-digital-12-pg', 'tcs', 'tcs-digital-cadre', 'India', 'Postgraduate', '1–2 years', 7.82, 8.04, 'INR', 'LPA CTC', 'tcs-all-india-nqt');
COMMIT;
