-- Infosys corporate and office evidence checked 2026-12-04.
-- Coordinates are approximate OpenStreetMap campus or building points.
-- Postal codes follow the company directory. See docs/catalogue-verification.md.
START TRANSACTION;

INSERT INTO data_sources (id, label, url, verified_at, data_status) VALUES
  ('infosys-profile', 'Infosys corporate profile', 'https://www.infosys.com/about.html', '2026-12-04', 'verified'),
  ('infosys-linkedin', 'Official Infosys LinkedIn profile', 'https://www.linkedin.com/company/infosys/', '2026-12-04', 'verified'),
  ('infosys-india', 'Infosys India office directory', 'https://www.infosys.com/contact/country/asia-pacific-infosys.html#india', '2026-12-04', 'verified'),
  ('infosys-au', 'Infosys Australia office directory', 'https://www.infosys.com/contact/country/asia-pacific-infosys.html#australia', '2026-12-04', 'verified'),
  ('infosys-europe', 'Infosys Europe office directory', 'https://www.infosys.com/contact/country/europe-infosys.html', '2026-12-04', 'verified'),
  ('infosys-contact', 'Infosys contact directory', 'https://www.infosys.com/contact.html', '2026-12-04', 'verified'),
  ('infosys-map-bengaluru', 'Bengaluru map point · © OpenStreetMap contributors (ODbL)', 'https://nominatim.openstreetmap.org/ui/details.html?osmtype=W&osmid=364872809', '2026-12-04', 'verified'),
  ('infosys-map-chennai', 'Chennai map point · © OpenStreetMap contributors (ODbL)', 'https://nominatim.openstreetmap.org/ui/details.html?osmtype=W&osmid=158850084', '2026-12-04', 'verified'),
  ('infosys-map-thiruvananthapuram', 'Thiruvananthapuram map point · © OpenStreetMap contributors (ODbL)', 'https://nominatim.openstreetmap.org/ui/details.html?osmtype=W&osmid=315265632', '2026-12-04', 'verified'),
  ('infosys-map-hyderabad-pocharam', 'Hyderabad map point · © OpenStreetMap contributors (ODbL)', 'https://nominatim.openstreetmap.org/ui/details.html?osmtype=W&osmid=1144793494', '2026-12-04', 'verified'),
  ('infosys-map-pune', 'Pune map point · © OpenStreetMap contributors (ODbL)', 'https://nominatim.openstreetmap.org/ui/details.html?osmtype=W&osmid=53348560', '2026-12-04', 'verified'),
  ('infosys-map-bhubaneswar', 'Bhubaneswar map point · © OpenStreetMap contributors (ODbL)', 'https://nominatim.openstreetmap.org/ui/details.html?osmtype=W&osmid=658512851', '2026-12-04', 'verified'),
  ('infosys-map-jaipur', 'Jaipur map point · © OpenStreetMap contributors (ODbL)', 'https://nominatim.openstreetmap.org/ui/details.html?osmtype=W&osmid=543848276', '2026-12-04', 'verified'),
  ('infosys-map-indore', 'Indore map point · © OpenStreetMap contributors (ODbL)', 'https://nominatim.openstreetmap.org/ui/details.html?osmtype=N&osmid=5426165167', '2026-12-04', 'verified'),
  ('infosys-map-london-canary-wharf', 'London map point · © OpenStreetMap contributors (ODbL)', 'https://nominatim.openstreetmap.org/ui/details.html?osmtype=W&osmid=183241875', '2026-12-04', 'verified'),
  ('infosys-map-frankfurt', 'Frankfurt am Main map point · © OpenStreetMap contributors (ODbL)', 'https://nominatim.openstreetmap.org/ui/details.html?osmtype=W&osmid=117615942', '2026-12-04', 'verified'),
  ('infosys-map-north-sydney', 'North Sydney map point · © OpenStreetMap contributors (ODbL)', 'https://nominatim.openstreetmap.org/ui/details.html?osmtype=W&osmid=499459216', '2026-12-04', 'verified');

INSERT INTO industries (id, name)
SELECT 'it-services', 'IT services' WHERE NOT EXISTS (SELECT 1 FROM industries WHERE id='it-services');

INSERT INTO companies (id, name, description, industry_id, classification, founded, headquarters, website, linkedin, data_status)
SELECT 'infosys', 'Infosys', 'Infosys provides digital services and consulting, including cloud and business technology services.',
  'it-services', 'Service-based', 1981, 'Bengaluru, Karnataka, India', 'https://www.infosys.com/',
  'https://www.linkedin.com/company/infosys/', 'verified'
WHERE NOT EXISTS (SELECT 1 FROM companies WHERE id='infosys');

UPDATE companies SET description='Infosys provides digital services and consulting, including cloud and business technology services.',
  industry_id='it-services', classification='Service-based', founded=1981, headquarters='Bengaluru, Karnataka, India',
  website='https://www.infosys.com/', linkedin='https://www.linkedin.com/company/infosys/', data_status='verified'
WHERE id='infosys' AND data_status='sample';

INSERT INTO company_sources (company_id, source_id) VALUES
  ('infosys', 'infosys-profile'),
  ('infosys', 'infosys-linkedin'),
  ('infosys', 'infosys-india'),
  ('infosys', 'infosys-au'),
  ('infosys', 'infosys-europe'),
  ('infosys', 'infosys-contact');

DELETE FROM company_products WHERE company_id='infosys' AND product IN
  ('Digital consulting', 'Application development', 'Business process services');
INSERT INTO company_products (company_id, product) VALUES
  ('infosys', 'Digital services and consulting'),
  ('infosys', 'Infosys Cobalt'),
  ('infosys', 'Infosys Topaz');

INSERT INTO company_contacts (company_id, label, url)
SELECT 'infosys', 'Business enquiries', 'https://www.infosys.com/contact.html'
WHERE NOT EXISTS (SELECT 1 FROM company_contacts WHERE company_id='infosys' AND label='Business enquiries');

INSERT INTO company_locations (id, company_id, city, district, state, country, lat, lng,
  street_address, postal_code, address_source_id, coordinate_source_id) VALUES
  ('infosys-verified-bengaluru', 'infosys', 'Bengaluru', 'Bengaluru Urban', 'Karnataka', 'India', 12.848944, 77.66668, 'Electronics City, Hosur Road', '560100', 'infosys-india', 'infosys-map-bengaluru'),
  ('infosys-verified-chennai', 'infosys', 'Chennai', 'Chennai', 'Tamil Nadu', 'India', 12.890333, 80.227979, '138 Old Mahabalipuram Road, Sholinganallur', '600119', 'infosys-india', 'infosys-map-chennai'),
  ('infosys-verified-thiruvananthapuram', 'infosys', 'Thiruvananthapuram', 'Thiruvananthapuram', 'Kerala', 'India', 8.535245, 76.884738, 'Plot 1, Technopark Campus II, Attipra Village', '695583', 'infosys-india', 'infosys-map-thiruvananthapuram'),
  ('infosys-verified-hyderabad-pocharam', 'infosys', 'Hyderabad', 'Medchal–Malkajgiri', 'Telangana', 'India', 17.440892, 78.627666, 'Survey Nos. 41 (part) and 50 (part), Pocharam Village, Singapore Township PO, Ghatkesar', '500088', 'infosys-india', 'infosys-map-hyderabad-pocharam'),
  ('infosys-verified-pune', 'infosys', 'Pune', 'Pune', 'Maharashtra', 'India', 18.588008, 73.735213, 'Plot 1, Rajiv Gandhi Infotech Park, Hinjawadi Phase I', '411057', 'infosys-india', 'infosys-map-pune'),
  ('infosys-verified-bhubaneswar', 'infosys', 'Bhubaneswar', 'Khordha', 'Odisha', 'India', 20.340923, 85.80309, 'STPI, Plot E/4, Info City', '751024', 'infosys-india', 'infosys-map-bhubaneswar'),
  ('infosys-verified-jaipur', 'infosys', 'Jaipur', 'Jaipur', 'Rajasthan', 'India', 26.808303, 75.649018, 'Plot IT-A-001-A-1, Mahindra World City SEZ, Village Kalwara, Sanganer', '302037', 'infosys-india', 'infosys-map-jaipur'),
  ('infosys-verified-indore', 'infosys', 'Indore', 'Indore', 'Madhya Pradesh', 'India', 22.760883, 75.810639, 'Scheme 151 and 169 B, Bada Bangarda and Tigariya Badshah, Super Corridor', '453112', 'infosys-india', 'infosys-map-indore'),
  ('infosys-verified-london-canary-wharf', 'infosys', 'London', 'Tower Hamlets', 'England', 'United Kingdom', 51.502561, -0.016946, 'Floors 14 and 15, 10 Upper Bank Street, Canary Wharf', 'E14 5NP', 'infosys-europe', 'infosys-map-london-canary-wharf'),
  ('infosys-verified-frankfurt', 'infosys', 'Frankfurt am Main', 'Frankfurt am Main', 'Hesse', 'Germany', 50.116132, 8.670134, 'OpernTurm, Bockenheimer Landstraße 2–4', '60306', 'infosys-europe', 'infosys-map-frankfurt'),
  ('infosys-verified-north-sydney', 'infosys', 'North Sydney', 'North Sydney', 'New South Wales', 'Australia', -33.839843, 151.209557, 'Level 3, 100 Arthur Street', '2060', 'infosys-au', 'infosys-map-north-sydney');

COMMIT;
