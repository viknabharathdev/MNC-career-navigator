-- Verified addresses matched to named ODbL building footprints.
-- Coordinates are polygon centroids from OpenStreetMap, checked 2026-12-05.
START TRANSACTION;

INSERT INTO data_sources (id, label, url, verified_at, data_status) VALUES
  ('osm-way-29611456', 'One Federal, 1 Federal Street, Boston · © OpenStreetMap contributors (ODbL)', 'https://www.openstreetmap.org/way/29611456', '2026-12-05', 'verified'),
  ('osm-way-37947213', 'Robert Noyce Building, 2200 Mission College Boulevard · © OpenStreetMap contributors (ODbL)', 'https://www.openstreetmap.org/way/37947213', '2026-12-05', 'verified'),
  ('osm-way-229154097', 'Nirmal Building, Nariman Point, Mumbai · © OpenStreetMap contributors (ODbL)', 'https://www.openstreetmap.org/way/229154097', '2026-12-05', 'verified');

UPDATE company_locations SET lat=42.356081, lng=-71.056981, coordinate_source_id='osm-way-29611456'
WHERE id='freshworks-verified-boston' AND address_source_id='freshworks-locations-dec26' AND lat IS NULL AND lng IS NULL;
UPDATE company_locations SET lat=37.387680, lng=-121.963560, coordinate_source_id='osm-way-37947213'
WHERE id='intel-verified-hq' AND address_source_id='intel-filing2026' AND lat IS NULL AND lng IS NULL;
UPDATE company_locations SET lat=18.927343, lng=72.822213, coordinate_source_id='osm-way-229154097'
WHERE id='tcs-verified-investor-relations-mumbai' AND address_source_id='tcs-house-address' AND lat IS NULL AND lng IS NULL;

COMMIT;
