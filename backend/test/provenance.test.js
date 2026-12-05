import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { DatabaseSync } from 'node:sqlite';
import { catalogReader } from '../src/models/catalog.js';
import { recommend } from '../src/services/assistant.js';
import { browseCompanies, findLocations } from '../src/services/discovery.js';

test('verified projections keep office, role and salary evidence scoped to each record', async () => {
  const schema = await readFile(new URL('../../database/schema.sql', import.meta.url), 'utf8');
  const sample = await readFile(new URL('../../database/seed.sql', import.meta.url), 'utf8');
  using sqlite = new DatabaseSync(':memory:');
  sqlite.exec('PRAGMA foreign_keys=ON');
  sqlite.exec(schema);
  sqlite.exec(sample.replace('START TRANSACTION;', 'BEGIN TRANSACTION;'));

  // Synthetic sources stay in this in-memory fixture. They exercise proof requirements
  // against the existing seed shape without promoting any shipped records.
  sqlite.exec(`
    INSERT INTO data_sources VALUES
    ('test-company-source', 'Test company evidence', 'https://example.test/company', '2026-01-01', 'verified'),
    ('test-address-source', 'Test address evidence', 'https://example.test/address', '2026-01-01', 'verified'),
    ('test-coordinate-source', 'Test coordinate evidence', 'https://example.test/map', '2026-01-01', 'verified'),
    ('test-role-source', 'Test role evidence', 'https://example.test/role', '2026-01-01', 'verified'),
    ('test-salary-source', 'Test salary evidence', 'https://example.test/salary', '2026-01-01', 'verified');
    UPDATE companies SET data_status='verified' WHERE id IN ('microsoft', 'amazon');
    INSERT INTO company_sources VALUES ('microsoft', 'test-company-source');
    UPDATE company_locations SET street_address='Fixture office', postal_code='560103',
      address_source_id='test-address-source', coordinate_source_id='test-coordinate-source'
      WHERE id='microsoft-bengaluru';
    UPDATE company_locations SET street_address='Unverified coordinates',
      address_source_id='test-address-source' WHERE id='microsoft-hyderabad';
    UPDATE roles SET source_id='test-role-source' WHERE id='software-engineer';
  `);
  const data = {mode:'mysql', query: async (sql, params = []) => sqlite.prepare(sql).all(...params)};
  let catalog = await catalogReader(data)();
  assert.deepEqual(catalog.companies.map(company => company.id), ['microsoft']);
  assert.deepEqual(catalog.companies[0].locations.map(place => place.id), ['microsoft-bengaluru', 'microsoft-hyderabad']);
  assert.equal(catalog.companies[0].locations[1].lat, null);
  assert.equal(catalog.companies[0].locations[0].addressSource.url, 'https://example.test/address');
  assert.equal(catalog.companies[0].locations[0].coordinateSource.url, 'https://example.test/map');
  assert.equal(catalog.companies[0].roles.length, 0);
  assert.equal(catalog.roles[0].salaries.length, 0);
  assert.equal((await findLocations(catalog, '560103'))[0].city, 'Bengaluru');
  assert.deepEqual(await findLocations(catalog, '560001'), []);
  const nearby = browseCompanies(catalog, { mode:'nearby', origin:{lat:12.9716,lng:77.5946}, radius:25 });
  assert.deepEqual(nearby.map(company => company.id), ['microsoft']);
  assert.ok(nearby.every(company => company.locations.every(office => office.distanceKm != null)));

  sqlite.exec(`
    UPDATE role_locations SET source_id='test-role-source' WHERE location_id='microsoft-bengaluru'
      AND role_id='software-engineer';
    UPDATE salary_ranges SET data_status='verified', source_id='test-salary-source', evidence_kind='employer-published', published_at='2025-12-15'
      WHERE location_id='microsoft-bengaluru' AND role_id='software-engineer';
  `);
  catalog = await catalogReader(data)();
  assert.equal(catalog.companies[0].roles[0].locations[0].roleSource.url, 'https://example.test/role');
  const answer = await recommend(catalog, 'Software Engineer salary at Microsoft Bengaluru', null,
    async (_query, sent) => ['roles:unknown', ...sent.map(item => item.key)]);
  assert.equal(answer.mode, 'bedrock');
  assert.match(answer.answer, /employer-published range/);
  assert.match(answer.answer, /published 2025-12-15/);
  assert.ok(answer.sources.some(source => source.url === 'https://example.test/salary'));
  sqlite.exec("UPDATE salary_ranges SET evidence_kind='third-party-estimate' WHERE source_id='test-salary-source'");
  const estimated = await recommend(await catalogReader(data)(), 'Software Engineer salary at Microsoft Bengaluru', null);
  assert.match(estimated.answer, /third-party estimate/);
  sqlite.exec("UPDATE salary_ranges SET evidence_kind=NULL WHERE source_id='test-salary-source'");
  const unclassified = await recommend(await catalogReader(data)(), 'Software Engineer salary at Microsoft Bengaluru', null);
  assert.match(unclassified.answer, /not publicly available/);
  assert.ok(!answer.roles.some(role => role.id === 'unknown'));
});
