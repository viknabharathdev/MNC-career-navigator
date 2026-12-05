-- The named Bing Maps result falls within the OpenStreetMap building outline.
-- Store the centroid of the ODbL footprint, not coordinates from the map search result.
START TRANSACTION;

INSERT INTO data_sources (id, label, url, verified_at, data_status) VALUES
  ('tcs-house-building', 'TCS House building footprint · © OpenStreetMap contributors (ODbL)', 'https://www.openstreetmap.org/way/206642314', '2026-12-04', 'verified'),
  ('tcs-house-map-corroboration', 'TCS House named map listing', 'https://www.bing.com/maps?q=TCS+House&ss=ypid.YND808B29F9E05A579', '2026-12-04', 'verified');

INSERT INTO company_sources (company_id, source_id) VALUES ('tcs', 'tcs-house-map-corroboration');
UPDATE company_locations
SET lat=18.937930, lng=72.832308, coordinate_source_id='tcs-house-building'
WHERE id='tcs-verified-house' AND address_source_id='tcs-house-address'
  AND lat IS NULL AND lng IS NULL;
COMMIT;
