-- ODbL points from manually matched OpenStreetMap features. Shared buildings may serve multiple employers.
START TRANSACTION;

INSERT INTO data_sources (id, label, url, verified_at, data_status) VALUES
  ('osm-node-13286910921', 'Freshworks at 40 Dr MGR Main Road · © OpenStreetMap contributors (ODbL)', 'https://www.openstreetmap.org/node/13286910921', '2026-12-04', 'verified'),
  ('osm-way-103176781', 'DLF Centre on Sansad Marg · © OpenStreetMap contributors (ODbL)', 'https://www.openstreetmap.org/way/103176781', '2026-12-04', 'verified'),
  ('osm-way-1125133455', 'TIDEL Park building in Vilankuruchi ELCOT SEZ · © OpenStreetMap contributors (ODbL)', 'https://www.openstreetmap.org/way/1125133455', '2026-12-04', 'verified'),
  ('osm-way-353355376', 'One BKC office building · © OpenStreetMap contributors (ODbL)', 'https://www.openstreetmap.org/way/353355376', '2026-12-04', 'verified'),
  ('osm-node-7132414593', 'iSprout Business Centre at Sohini Tech Park · © OpenStreetMap contributors (ODbL)', 'https://www.openstreetmap.org/node/7132414593', '2026-12-04', 'verified'),
  ('osm-way-133881874', 'Brigade South Parade · © OpenStreetMap contributors (ODbL)', 'https://www.openstreetmap.org/way/133881874', '2026-12-04', 'verified'),
  ('osm-way-164676024', '25 Barakhamba Road office building · © OpenStreetMap contributors (ODbL)', 'https://www.openstreetmap.org/way/164676024', '2026-12-04', 'verified'),
  ('osm-node-13599144409', '32 Stationsplein building address · © OpenStreetMap contributors (ODbL)', 'https://www.openstreetmap.org/node/13599144409', '2026-12-04', 'verified'),
  ('osm-node-1552567240', '17 Neue Grünstraße building address · © OpenStreetMap contributors (ODbL)', 'https://www.openstreetmap.org/node/1552567240', '2026-12-04', 'verified'),
  ('osm-relation-1949536', 'SAP WDF01 at 16 Dietmar-Hopp-Allee · © OpenStreetMap contributors (ODbL)', 'https://www.openstreetmap.org/relation/1949536', '2026-12-04', 'verified'),
  ('osm-way-102694959', '1 Grand Canal Square building · © OpenStreetMap contributors (ODbL)', 'https://www.openstreetmap.org/way/102694959', '2026-12-04', 'verified');

UPDATE company_locations SET lat=12.969539, lng=80.243938, coordinate_source_id='osm-node-13286910921'
WHERE id='freshworks-verified-chennai' AND address_source_id IS NOT NULL AND lat IS NULL AND lng IS NULL;
UPDATE company_locations SET lat=28.628317, lng=77.217154, coordinate_source_id='osm-way-103176781'
WHERE id='samsung-electronics-verified-new-delhi-registered' AND address_source_id IS NOT NULL AND lat IS NULL AND lng IS NULL;
UPDATE company_locations SET lat=11.031463, lng=77.018853, coordinate_source_id='osm-way-1125133455'
WHERE id='accenture-verified-coimbatore-tidel' AND address_source_id IS NOT NULL AND lat IS NULL AND lng IS NULL;
UPDATE company_locations SET lat=11.031463, lng=77.018853, coordinate_source_id='osm-way-1125133455'
WHERE id='tech-mahindra-verified-coimbatore' AND address_source_id IS NOT NULL AND lat IS NULL AND lng IS NULL;
UPDATE company_locations SET lat=19.060611, lng=72.865036, coordinate_source_id='osm-way-353355376'
WHERE id='cisco-verified-mumbai' AND address_source_id IS NOT NULL AND lat IS NULL AND lng IS NULL;
UPDATE company_locations SET lat=17.422777, lng=78.347072, coordinate_source_id='osm-node-7132414593'
WHERE id='adobe-verified-hyderabad' AND address_source_id IS NOT NULL AND lat IS NULL AND lng IS NULL;
UPDATE company_locations SET lat=12.973714, lng=77.617538, coordinate_source_id='osm-way-133881874'
WHERE id='cisco-verified-bengaluru-mg-road' AND address_source_id IS NOT NULL AND lat IS NULL AND lng IS NULL;
UPDATE company_locations SET lat=28.629826, lng=77.223578, coordinate_source_id='osm-way-164676024'
WHERE id='cisco-verified-new-delhi' AND address_source_id IS NOT NULL AND lat IS NULL AND lng IS NULL;
UPDATE company_locations SET lat=52.091147, lng=5.110259, coordinate_source_id='osm-node-13599144409'
WHERE id='freshworks-verified-utrecht' AND address_source_id IS NOT NULL AND lat IS NULL AND lng IS NULL;
UPDATE company_locations SET lat=52.510138, lng=13.406071, coordinate_source_id='osm-node-1552567240'
WHERE id='freshworks-verified-berlin' AND address_source_id IS NOT NULL AND lat IS NULL AND lng IS NULL;
UPDATE company_locations SET lat=49.293679, lng=8.642053, coordinate_source_id='osm-relation-1949536'
WHERE id='sap-verified-walldorf' AND address_source_id IS NOT NULL AND lat IS NULL AND lng IS NULL;
UPDATE company_locations SET lat=53.343382, lng=-6.239251, coordinate_source_id='osm-way-102694959'
WHERE id='accenture-verified-dublin-grand-canal' AND address_source_id IS NOT NULL AND lat IS NULL AND lng IS NULL;

COMMIT;
