-- Official office directory addresses reviewed 2026-12-04.
-- Preserve the published addresses until their specific building points are corroborated.
START TRANSACTION;
INSERT INTO company_locations (id, company_id, city, district, state, country, lat, lng,
  street_address, postal_code, address_source_id, coordinate_source_id) VALUES
  ('infosys-verified-visakhapatnam', 'infosys', 'Visakhapatnam', 'Visakhapatnam', 'Andhra Pradesh', 'India', NULL, NULL,
   'Ground, first and second floors, Signitive Towers, Plot B, Survey No. 408/1, IT Park, Hill No. 2, Rushikonda, Madhurawada',
   '530045', 'infosys-india', NULL),
  ('infosys-verified-gift-city', 'infosys', 'Gandhinagar', 'Gandhinagar', 'Gujarat', 'India', NULL, NULL,
   'Floors 14–17, Pragya II, Block 15-C1, Road 11 Zone 1, GIFT City SEZ Unit 1',
   '382355', 'infosys-india', NULL),
  ('infosys-verified-gurugram', 'infosys', 'Gurugram', 'Gurugram', 'Haryana', 'India', NULL, NULL,
   'Uniworld Tower B, Village Tikri, Sector 48',
   '122018', 'infosys-india', NULL),
  ('infosys-verified-noida-132', 'infosys', 'Noida', 'Gautam Buddha Nagar', 'Uttar Pradesh', 'India', NULL, NULL,
   'Floors 9–12, Tower B, Ace Capitol, Plot 37A, Sector 132, Greater Noida Expressway',
   '201304', 'infosys-india', NULL);
COMMIT;
