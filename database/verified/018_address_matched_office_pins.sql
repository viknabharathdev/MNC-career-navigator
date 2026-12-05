-- ODbL points from manually matched OpenStreetMap features. Shared buildings may serve multiple employers.
START TRANSACTION;

INSERT INTO data_sources (id, label, url, verified_at, data_status) VALUES
  ('osm-way-355088432', 'Pacifica Tech Park, Navalur · © OpenStreetMap contributors (ODbL)', 'https://www.openstreetmap.org/way/355088432', '2026-12-04', 'verified'),
  ('osm-way-267251481', 'One Horizon Center, Sector 43 · © OpenStreetMap contributors (ODbL)', 'https://www.openstreetmap.org/way/267251481', '2026-12-04', 'verified'),
  ('osm-node-3856454183', '2300 Oracle Way · © OpenStreetMap contributors (ODbL)', 'https://www.openstreetmap.org/node/3856454183', '2026-12-04', 'verified'),
  ('osm-way-431972186', 'Salesforce Tower, 415 Mission Street · © OpenStreetMap contributors (ODbL)', 'https://www.openstreetmap.org/way/431972186', '2026-12-04', 'verified'),
  ('osm-way-543998399', 'NVIDIA Endeavor, 2788 San Tomas Expressway · © OpenStreetMap contributors (ODbL)', 'https://www.openstreetmap.org/way/543998399', '2026-12-04', 'verified'),
  ('osm-node-2192620021', '1600 Amphitheatre Parkway address point · © OpenStreetMap contributors (ODbL)', 'https://www.openstreetmap.org/node/2192620021', '2026-12-04', 'verified'),
  ('osm-way-868099742', 'Amazon Spheres footprint · © OpenStreetMap contributors (ODbL)', 'https://www.openstreetmap.org/way/868099742', '2026-12-04', 'verified'),
  ('osm-way-28500684', 'PayPal main lobby, 2211 North First Street · © OpenStreetMap contributors (ODbL)', 'https://www.openstreetmap.org/way/28500684', '2026-12-04', 'verified'),
  ('osm-node-12121209447', 'Cisco at 3098 Olsen Drive · © OpenStreetMap contributors (ODbL)', 'https://www.openstreetmap.org/node/12121209447', '2026-12-04', 'verified'),
  ('osm-way-472395692', '2950 South Delaware Street building · © OpenStreetMap contributors (ODbL)', 'https://www.openstreetmap.org/way/472395692', '2026-12-04', 'verified'),
  ('osm-way-442693329', 'One Tabor Center, 1200 17th Street · © OpenStreetMap contributors (ODbL)', 'https://www.openstreetmap.org/way/442693329', '2026-12-04', 'verified'),
  ('osm-way-33725899', 'Plaza Center, 10900 NE 8th Street · © OpenStreetMap contributors (ODbL)', 'https://www.openstreetmap.org/way/33725899', '2026-12-04', 'verified'),
  ('osm-node-689143449', '32 Avenue de l’Opéra address point · © OpenStreetMap contributors (ODbL)', 'https://www.openstreetmap.org/node/689143449', '2026-12-04', 'verified'),
  ('osm-way-386563642', '135 King Street building in Sydney CBD · © OpenStreetMap contributors (ODbL)', 'https://www.openstreetmap.org/way/386563642', '2026-12-04', 'verified'),
  ('osm-way-133232485', 'Qualcomm N, 5775 Morehouse Drive · © OpenStreetMap contributors (ODbL)', 'https://www.openstreetmap.org/way/133232485', '2026-12-04', 'verified'),
  ('osm-way-99815591', 'Wipro building at 425 National Avenue · © OpenStreetMap contributors (ODbL)', 'https://www.openstreetmap.org/way/99815591', '2026-12-04', 'verified'),
  ('osm-way-353173936', 'Platina office building in G Block, Bandra Kurla Complex · © OpenStreetMap contributors (ODbL)', 'https://www.openstreetmap.org/way/353173936', '2026-12-04', 'verified'),
  ('osm-way-396809778', 'Capital Place office tower, Gatot Subroto · © OpenStreetMap contributors (ODbL)', 'https://www.openstreetmap.org/way/396809778', '2026-12-04', 'verified');

UPDATE company_locations SET lat=12.843555, lng=80.225067, coordinate_source_id='osm-way-355088432'
WHERE id='infosys-verified-navalur' AND address_source_id IS NOT NULL AND lat IS NULL AND lng IS NULL;
UPDATE company_locations SET lat=28.451621, lng=77.097142, coordinate_source_id='osm-way-267251481'
WHERE id='oracle-verified-gurugram' AND address_source_id IS NOT NULL AND lat IS NULL AND lng IS NULL;
UPDATE company_locations SET lat=30.243505, lng=-97.721831, coordinate_source_id='osm-node-3856454183'
WHERE id='oracle-verified-austin' AND address_source_id IS NOT NULL AND lat IS NULL AND lng IS NULL;
UPDATE company_locations SET lat=37.789774, lng=-122.396932, coordinate_source_id='osm-way-431972186'
WHERE id='salesforce-verified-san-francisco' AND address_source_id IS NOT NULL AND lat IS NULL AND lng IS NULL;
UPDATE company_locations SET lat=37.370544, lng=-121.967081, coordinate_source_id='osm-way-543998399'
WHERE id='nvidia-verified-santa-clara' AND address_source_id IS NOT NULL AND lat IS NULL AND lng IS NULL;
UPDATE company_locations SET lat=37.421764, lng=-122.084614, coordinate_source_id='osm-node-2192620021'
WHERE id='google-verified-googleplex' AND address_source_id IS NOT NULL AND lat IS NULL AND lng IS NULL;
UPDATE company_locations SET lat=47.615653, lng=-122.339482, coordinate_source_id='osm-way-868099742'
WHERE id='amazon-verified-seattle-spheres' AND address_source_id IS NOT NULL AND lat IS NULL AND lng IS NULL;
UPDATE company_locations SET lat=37.376871, lng=-121.922806, coordinate_source_id='osm-way-28500684'
WHERE id='paypal-verified-hq' AND address_source_id IS NOT NULL AND lat IS NULL AND lng IS NULL;
UPDATE company_locations SET lat=37.318772, lng=-121.949378, coordinate_source_id='osm-node-12121209447'
WHERE id='cisco-verified-san-jose-hq' AND address_source_id IS NOT NULL AND lat IS NULL AND lng IS NULL;
UPDATE company_locations SET lat=37.541371, lng=-122.299510, coordinate_source_id='osm-way-472395692'
WHERE id='freshworks-verified-hq-san-mateo' AND address_source_id IS NOT NULL AND lat IS NULL AND lng IS NULL;
UPDATE company_locations SET lat=39.749315, lng=-104.996511, coordinate_source_id='osm-way-442693329'
WHERE id='freshworks-verified-denver' AND address_source_id IS NOT NULL AND lat IS NULL AND lng IS NULL;
UPDATE company_locations SET lat=47.617883, lng=-122.194039, coordinate_source_id='osm-way-33725899'
WHERE id='freshworks-verified-bellevue' AND address_source_id IS NOT NULL AND lat IS NULL AND lng IS NULL;
UPDATE company_locations SET lat=48.868325, lng=2.333515, coordinate_source_id='osm-node-689143449'
WHERE id='freshworks-verified-paris' AND address_source_id IS NOT NULL AND lat IS NULL AND lng IS NULL;
UPDATE company_locations SET lat=-33.869292, lng=151.208804, coordinate_source_id='osm-way-386563642'
WHERE id='freshworks-verified-sydney' AND address_source_id IS NOT NULL AND lat IS NULL AND lng IS NULL;
UPDATE company_locations SET lat=32.895941, lng=-117.195820, coordinate_source_id='osm-way-133232485'
WHERE id='qualcomm-verified-hq' AND address_source_id IS NOT NULL AND lat IS NULL AND lng IS NULL;
UPDATE company_locations SET lat=37.400907, lng=-122.053925, coordinate_source_id='osm-way-99815591'
WHERE id='wipro-verified-mountain-view' AND address_source_id IS NOT NULL AND lat IS NULL AND lng IS NULL;
UPDATE company_locations SET lat=19.068385, lng=72.868345, coordinate_source_id='osm-way-353173936'
WHERE id='sap-verified-mumbai-platina' AND address_source_id IS NOT NULL AND lat IS NULL AND lng IS NULL;
UPDATE company_locations SET lat=-6.232470, lng=106.820293, coordinate_source_id='osm-way-396809778'
WHERE id='cisco-verified-jakarta' AND address_source_id IS NOT NULL AND lat IS NULL AND lng IS NULL;

COMMIT;
