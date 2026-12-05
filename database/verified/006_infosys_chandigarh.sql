-- Plot number and PIN in the map match the official Infosys office directory.
START TRANSACTION;

INSERT INTO data_sources (id, label, url, verified_at, data_status) VALUES
  ('infosys-map-chandigarh', 'Chandigarh Plot 1 map point · © OpenStreetMap contributors (ODbL)', 'https://nominatim.openstreetmap.org/ui/details.html?osmtype=W&osmid=1155187155', '2026-12-04', 'verified');

INSERT INTO company_locations (id, company_id, city, district, state, country, lat, lng,
  street_address, postal_code, address_source_id, coordinate_source_id) VALUES
  ('infosys-verified-chandigarh', 'infosys', 'Chandigarh', 'Chandigarh', 'Chandigarh', 'India', 30.727317, 76.843523,
  'Plot No. 1, Rajiv Gandhi Technology Park, Kishangarh', '160101', 'infosys-india', 'infosys-map-chandigarh');
COMMIT;
