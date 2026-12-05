-- Product-based and hybrid records reviewed on 2026-12-04.
START TRANSACTION;

INSERT INTO data_sources (id, label, url, verified_at, data_status) VALUES
  ('zoho-profile', 'Zoho company history and products', 'https://www.zoho.com/aboutus.html', '2026-12-04', 'verified'),
  ('zoho-linked', 'Official Zoho LinkedIn profile', 'https://www.linkedin.com/company/zoho/', '2026-12-04', 'verified'),
  ('zoho-offices', 'Zoho office directory', 'https://www.zoho.com/contactus.html', '2026-12-04', 'verified'),
  ('zoho-map-estancia', 'Estancia office pin · © OpenStreetMap contributors (ODbL)', 'https://nominatim.openstreetmap.org/ui/details.html?osmtype=N&osmid=3237483126', '2026-12-04', 'verified'),
  ('ibm-profile', 'IBM corporate profile and history', 'https://www.ibm.com/about', '2026-12-04', 'verified'),
  ('ibm-linked', 'Official IBM LinkedIn profile', 'https://www.linkedin.com/company/ibm/', '2026-12-04', 'verified'),
  ('ibm-offices', 'IBM corporate contact directory', 'https://www.ibm.com/contact/global', '2026-12-04', 'verified'),
  ('ibm-offices-india', 'IBM India contact directory', 'https://www.ibm.com/in-en/contact', '2026-12-04', 'verified'),
  ('ibm-map-bengaluru', 'Subramanya Arcade pin · © OpenStreetMap contributors (ODbL)', 'https://nominatim.openstreetmap.org/ui/details.html?osmtype=N&osmid=10703325705', '2026-12-04', 'verified'),
  ('ibm-map-armonk', 'New Orchard Road pin · © OpenStreetMap contributors (ODbL)', 'https://nominatim.openstreetmap.org/ui/details.html?osmtype=N&osmid=8805965809', '2026-12-04', 'verified');

INSERT INTO industries (id, name) SELECT 'enterprise-software','Enterprise software'
WHERE NOT EXISTS (SELECT 1 FROM industries WHERE id='enterprise-software');
INSERT INTO industries (id, name) SELECT 'technology','Technology'
WHERE NOT EXISTS (SELECT 1 FROM industries WHERE id='technology');

INSERT INTO companies (id, name, description, industry_id, classification, founded, headquarters, website, linkedin, data_status) VALUES
  ('zoho', 'Zoho', 'Zoho develops business software for sales, marketing, finance and workplace collaboration.', 'enterprise-software', 'Product-based', 1996, 'Chennai, Tamil Nadu, India', 'https://www.zoho.com/', 'https://www.linkedin.com/company/zoho/', 'verified');

INSERT INTO companies (id, name, description, industry_id, classification, founded, headquarters, website, linkedin, data_status)
SELECT 'ibm', 'IBM', 'IBM develops enterprise products and provides consulting services focused on hybrid cloud, AI and other technologies.',
  'technology', 'Hybrid', 1911, 'Armonk, New York, United States', 'https://www.ibm.com/', 'https://www.linkedin.com/company/ibm/', 'verified'
WHERE NOT EXISTS (SELECT 1 FROM companies WHERE id='ibm');

UPDATE companies SET description='IBM develops enterprise products and provides consulting services focused on hybrid cloud, AI and other technologies.',
  industry_id='technology', classification='Hybrid', founded=1911, headquarters='Armonk, New York, United States',
  website='https://www.ibm.com/', linkedin='https://www.linkedin.com/company/ibm/', data_status='verified'
WHERE id='ibm' AND data_status='sample';

INSERT INTO company_sources (company_id, source_id) VALUES
  ('zoho', 'zoho-profile'), ('zoho', 'zoho-offices'), ('zoho', 'zoho-linked'),
  ('ibm', 'ibm-profile'), ('ibm', 'ibm-offices'), ('ibm', 'ibm-offices-india'), ('ibm', 'ibm-linked');

DELETE FROM company_products WHERE company_id='ibm' AND product IN ('Hybrid cloud', 'Consulting', 'Enterprise infrastructure');
INSERT INTO company_products (company_id, product) VALUES
  ('zoho', 'Zoho CRM'), ('zoho', 'Zoho Books'), ('zoho', 'Zoho Workplace'),
  ('ibm', 'Hybrid cloud platforms'), ('ibm', 'IBM Consulting'), ('ibm', 'Enterprise AI');

UPDATE company_contacts SET url='https://www.ibm.com/contact/global' WHERE company_id='ibm' AND label='Business enquiries';
INSERT INTO company_contacts (company_id, label, url)
SELECT 'ibm', 'Business enquiries', 'https://www.ibm.com/contact/global'
WHERE NOT EXISTS (SELECT 1 FROM company_contacts WHERE company_id='ibm' AND label='Business enquiries');
INSERT INTO company_contacts (company_id, label, url) VALUES
  ('zoho', 'Business enquiries', 'https://www.zoho.com/contactus.html');

INSERT INTO company_locations (id, company_id, city, district, state, country, lat, lng,
  street_address, postal_code, address_source_id, coordinate_source_id) VALUES
  ('zoho-verified-estancia', 'zoho', 'Chennai', 'Chengalpattu', 'Tamil Nadu', 'India', 12.830792, 80.049372,
    'Estancia IT Park, plots 140 and 151, GST Road, Vallancheri', '603202', 'zoho-offices', 'zoho-map-estancia'),
  ('ibm-verified-armonk', 'ibm', 'Armonk', 'Westchester County', 'New York', 'United States', 41.113402, -73.720356,
    '1 New Orchard Road', '10504-1722', 'ibm-offices', 'ibm-map-armonk'),
  ('ibm-verified-subramanya', 'ibm', 'Bengaluru', 'Bengaluru Urban', 'Karnataka', 'India', 12.924992, 77.600742,
    'No. 12, Subramanya Arcade, Bannerghatta Main Road', '560029', 'ibm-offices-india', 'ibm-map-bengaluru');
COMMIT;
