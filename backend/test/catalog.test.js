import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { once } from 'node:events';
import { createApp } from '../src/app.js';
import { connectDatabase } from '../src/config/database.js';
import { distanceKm } from '../src/utils/geo.js';

let db, server, base;
before(async () => {
  db = await connectDatabase('sample');
  await db.query(`INSERT INTO companies (id, name, description, industry_id, classification, website)
    VALUES ('example-systems', 'Example Systems', 'Synthetic API test company', 'technology', 'Product-based', 'https://example.test/')`);
  await db.query(`INSERT INTO data_sources (id, label, url)
    VALUES ('example-systems-source', 'Fixture source', 'https://example.test/company')`);
  await db.query("INSERT INTO company_sources VALUES ('example-systems','example-systems-source')");
  await db.query(`INSERT INTO company_locations (id, company_id, city, district, state, country, lat, lng)
    VALUES ('example-bengaluru', 'example-systems', 'Bengaluru', 'Bengaluru Urban', 'Karnataka', 'India', 12.97, 77.59)`);
  await db.query("INSERT INTO company_roles (company_id, role_id) VALUES ('example-systems','software-engineer')");
  await db.query(`INSERT INTO role_locations (company_id, role_id, location_id)
    VALUES ('example-systems','software-engineer','example-bengaluru')`);
  await db.query(`INSERT INTO salary_ranges
    (id, company_id, role_id, location_id, min_amount, max_amount, currency, unit, experience)
    VALUES ('example-pay','example-systems','software-engineer','example-bengaluru',8,10,'INR','LPA','0–2 years')`);
  server = createApp({ db, cloud: { selectMatches: async () => { throw new Error('model unavailable'); } } }).listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = 'http://127.0.0.1:' + server.address().port + '/api/';
});
after(async () => {
  if (server) { server.close(); await once(server, 'close'); }
  await db?.close();
});
async function get(path, status = 200) {
  const response = await fetch(base + path);
  assert.equal(response.status, status, path);
  return response.json();
}
const nearby = 'companies?mode=nearby&lat=12.9716&lng=77.5946';

test('the database-free guest preview can serve only verified records', async t => {
  const previewDb = await connectDatabase('sample', { CATALOG_INCLUDE_SAMPLES: 'false' });
  const preview = createApp({ db: previewDb, config: { NODE_ENV: 'production' } }).listen(0, '127.0.0.1');
  await once(preview, 'listening');
  t.after(async () => {
    await new Promise(resolve => preview.close(resolve));
    await previewDb.close();
  });
  const origin = `http://127.0.0.1:${preview.address().port}/api`;
  const read = async path => {
    const response = await fetch(origin + path);
    assert.equal(response.status, 200, path);
    return response.json();
  };
  assert.deepEqual(await read('/account/session'), { enabled: false, student: null });
  for (const [path, count] of [['/companies', 25], ['/roles', 75], ['/resources', 33]]) {
    const rows = await read(path);
    assert.equal(rows.length, count, path);
    assert.ok(rows.every(row => row.status === 'verified'), path);
  }
  assert.ok((await read('/locations?q=Mumbai')).length > 0);
});

test('health and browse modes respect individual office coordinates', async () => {
  assert.equal((await get('health')).catalog, 'sample');
  assert.ok(distanceKm(0, 0, 0, 1) > 111 && distanceKm(0, 0, 0, 1) < 112);
  const close = await get(nearby + '&radius=25');
  const wide = await get(nearby);
  assert.ok(close.length > 0);
  assert.ok(close.every(company => company.locations.every(office => office.distanceKm <= 25)));
  assert.ok(wide.every(company => company.locations.every(office => office.distanceKm <= 500)));
  assert.ok(wide.flatMap(c => c.locations).length > close.flatMap(c => c.locations).length);
  assert.deepEqual(wide.map(c => c.distanceKm), wide.map(c => c.distanceKm).sort((a,b) => a-b));
  const india = await get('companies?mode=india&state=Maharashtra');
  assert.ok(india.length && india.every(c => c.locations.every(o => o.country === 'India' && o.state === 'Maharashtra')));
  const global = await get('companies?mode=worldwide&country=United%20States');
  assert.ok(global.length && global.every(c => c.locations.every(o => o.country === 'United States')));
});

test('health fails when the database is unavailable even with a warm catalogue', async t => {
  assert.equal((await get('health')).status, 'ok');
  const originalQuery = db.query;
  const connection = t.mock.method(db, 'query', async () => {
    throw new Error('Test database unavailable');
  });
  assert.ok((await get('companies')).length > 0);
  assert.equal((await get('health', 500)).error, 'The catalogue is temporarily unavailable.');
  connection.mock.mockImplementation(originalQuery);
  assert.equal((await get('health')).status, 'ok');
});

test('roles and salary filters stay linked to the same company office', async () => {
  const matches = await get('companies?mode=india&salary=8-12&experience=Entry-level');
  assert.ok(matches.length > 0);
  for (const company of matches) for (const office of company.locations) {
    assert.ok(company.roles.some(role => role.level === 'Entry-level' && role.salaries.some(s =>
      s.locationId === office.id && s.currency === 'INR' && s.max >= 8 && s.min < 12)));
  }
  assert.deepEqual(await get('companies?mode=india&city=unknown'), []);
  const metadata = await get('filters?country=India&state=Karnataka');
  const companies = await get('companies?country=India&state=Karnataka');
  assert.deepEqual(new Set(metadata.cities), new Set(companies.flatMap(company => company.locations.map(office => office.city))));
  assert.ok(metadata.salaries.includes('8-12'));
});

test('company pages preserve totals and map responses include only mapped offices', async t => {
  const pagedServer = createApp({ db }).listen(0, '127.0.0.1');
  await once(pagedServer, 'listening');
  t.after(() => new Promise(resolve => pagedServer.close(resolve)));
  const get = async (path, status = 200) => {
    const response = await fetch(`http://127.0.0.1:${pagedServer.address().port}/api/${path}`);
    assert.equal(response.status, status, path);
    return response.json();
  };
  const all = await get('companies');
  const first = await get('companies?page=1');
  const last = await get('companies?page=999');
  assert.equal(first.total, all.length);
  assert.equal(first.companies.length, 24);
  assert.equal(last.page, Math.ceil(all.length / 24));
  assert.ok(last.companies.every(company => !first.companies.some(row => row.id === company.id)));
  assert.equal((await get('companies?page=0', 400)).error, 'Invalid page.');
  const map = await get('companies?view=map');
  assert.equal(map.total, all.length);
  assert.equal(map.offices.length, all.flatMap(company => company.locations).filter(office => office.lat != null).length);
  assert.ok(map.offices.every(office => office.companyId && !('roles' in office)));
});

test('company and role records, learning links, and sample location lookup', async () => {
  const company = await get('companies/example-systems?lat=12.9716&lng=77.5946');
  assert.ok(company.roles.length && company.sources.length && company.locations[0].distanceKm < 25);
  const role = await get('roles/software-engineer');
  const resources = await get('resources');
  assert.ok(role.skills.length && role.resources.every(r => resources.some(item => item.id === r.id)));
  assert.equal((await get('locations?q=560001'))[0].city, 'Bengaluru');
  assert.equal((await get('locations?q=Bengaluru%20Urban'))[0].city, 'Bengaluru');
});

test('assistant returns only known records after Bedrock failure', async () => {
  const response = await fetch(base + 'assistant', { method: 'POST', headers: {'Content-Type':'application/json'},
    body: JSON.stringify({message:'What skills does a Software Engineer need?'}) });
  assert.equal(response.status, 200);
  const result = await response.json();
  assert.equal(result.mode, 'search');
  assert.equal(result.roles[0].id, 'software-engineer');
  assert.match(result.answer, /Software Engineer/);
  for (const role of result.roles) await get('roles/' + role.id);
});

test('invalid queries and unknown records get client errors', async () => {
  await get('companies?mode=nearby', 400);
  await get(nearby + '&radius=1000', 400);
  await get('companies?lat=2&lng=181', 400);
  await get('companies?q=x&q=y', 400);
  await get('companies/unknown', 404);
  await get('unknown', 404);
});

test('sample salaries are never quoted by the assistant', async () => {
  const response = await fetch(base + 'assistant', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({message:'What is the Software Engineer salary at Example Systems in Bengaluru?'}) });
  assert.equal(response.status, 200);
  const result = await response.json();
  assert.match(result.answer, /not publicly available/i);
  assert.doesNotMatch(result.answer, /LPA|INR|USD/i);
  assert.ok(result.companies.every(company => company.id === 'example-systems' && company.status === 'sample'));
});

test('verified discovery returns published offices and preserves company-wide role scope', async () => {
  const nearbyCompanies = await get(nearby + '&radius=25&status=verified');
  assert.ok(nearbyCompanies.some(company => company.id === 'infosys' &&
    company.locations.some(office => office.postalCode === '560100' && office.coordinateSource.verifiedAt)));
  const filters = new URLSearchParams({ mode:'india', status:'verified', country:'India', state:'Tamil Nadu',
    district:'Chengalpattu', city:'Chennai', type:'Product-based', industry:'Enterprise software', q:'Zoho' });
  const india = await get('companies?' + filters);
  assert.deepEqual(india.map(company => company.id), ['zoho']);
  const worldwide = await get('companies?mode=worldwide&country=United%20States&type=Hybrid&status=verified');
  assert.ok(worldwide.some(company => company.id === 'ibm' && company.locations.some(office => office.city === 'Armonk')));
  const role = await get('roles/infosys-specialist-programmer');
  assert.equal(role.status, 'verified');
  assert.equal(role.companies[0].id, 'infosys');
  assert.deepEqual(role.locations, []);
  assert.deepEqual(role.salaries, []);
  assert.deepEqual(role.progression, ['Senior Technologist', 'Principal Technologist', 'Distinguished Technologist']);
  assert.deepEqual(await get('companies?mode=india&status=verified&role=Specialist%20Programmer'), []);
  for (const [key, value] of [['department','Software development'], ['role','Software Engineer'],
    ['skill','JavaScript'], ['experience','Entry-level'], ['salary','8-12']]) {
    const query = new URLSearchParams({ mode:'india', [key]:value });
    const matches = await get('companies?' + query);
    assert.ok(matches.length, key);
    assert.ok(matches.every(company => company.locations.every(office => office.country === 'India')), key);
  }
});

test('API security headers protect coordinate-bearing requests and enforce CORS', async () => {
  const allowed = await fetch(base + nearby, { headers: { Origin:'http://localhost:5173' } });
  assert.equal(allowed.status, 200);
  assert.equal(allowed.headers.get('access-control-allow-origin'), 'http://localhost:5173');
  assert.equal(allowed.headers.get('cache-control'), 'no-store');
  assert.ok(allowed.headers.get('content-security-policy')?.includes("object-src 'none'"));
  const denied = await fetch(base + 'health', { headers: { Origin:'https://unlisted.example' } });
  assert.equal(denied.headers.get('access-control-allow-origin'), null);
  const invalid = await fetch(base + 'assistant', { method:'POST', headers: {'Content-Type':'application/json'}, body:'{' });
  assert.equal(invalid.status, 400);
});

test('production public CORS has no implicit development origins', async t => {
  const production = createApp({ db, config: { NODE_ENV: 'production' } }).listen(0, '127.0.0.1');
  await once(production, 'listening');
  t.after(() => new Promise(resolve => production.close(resolve)));
  const response = await fetch(`http://127.0.0.1:${production.address().port}/api/health`, {
    headers: { origin: 'http://localhost:5173' }
  });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('access-control-allow-origin'), null);
});

test('proxy hop configuration rejects ambiguous and unrestricted counts', () => {
  for (const value of ['Infinity', 'true', '-1', '1.5', '1e2', '9007199254740992']) {
    assert.throws(() => createApp({ db, config: { TRUST_PROXY_HOPS: value } }), /must be a nonnegative integer/, value);
  }
});

test('verified Chandigarh office and CEO biography keep office and career scope separate', async () => {
  const entries = await get('companies?mode=nearby&lat=28.6139&lng=77.2090&radius=500&state=Chandigarh&status=verified');
  assert.deepEqual(entries.map(item => item.id), ['infosys']);
  const [office] = entries[0].locations;
  assert.equal(office.postalCode, '160101');
  assert.match(office.address, /Plot No. 1/);
  assert.ok(office.distanceKm > 200 && office.distanceKm < 275);
  assert.equal((await get('locations?q=160101'))[0].city, 'Chandigarh');
  const ceo = await get('roles/infosys-ceo');
  assert.equal(ceo.status, 'verified');
  assert.equal(ceo.level, 'Executive');
  assert.equal(ceo.experience, 'Not publicly available');
  assert.deepEqual(ceo.locations, []);
  assert.deepEqual(ceo.salaries, []);
  assert.ok(ceo.source.url.endsWith('salil-parekh.html'));
  assert.equal((await get('resources')).filter(item => item.status === 'verified').length >= 6, true);
});

test('published addresses and national compensation never become map pins or office offers', async () => {
  const tcs = await get('companies/tcs');
  assert.equal(tcs.status, 'verified');
  const tcsHouse = tcs.locations.find(office => office.id === 'tcs-verified-house');
  assert.equal(tcsHouse.postalCode, '400001');
  assert.ok(tcsHouse.addressSource.url.includes('ir-contact-us'));
  assert.deepEqual([tcsHouse.lat, tcsHouse.lng], [18.93793, 72.832308]);
  assert.match(tcsHouse.coordinateSource.url, /206642314$/);
  const zoho = await get('companies/zoho');
  const tenkasi = zoho.locations.find(office => office.city === 'Tenkasi');
  assert.equal(tenkasi.postalCode, '627814');
  assert.equal(tenkasi.lat, null);

  const india = await get('companies?mode=india&state=Maharashtra&status=verified');
  assert.ok(india.some(company => company.id === 'tcs'));
  const nearbyMumbai = await get('companies?mode=nearby&lat=18.9318&lng=72.8331&radius=25&status=verified');
  const pinnedTcs = nearbyMumbai.find(company => company.id === 'tcs');
  assert.deepEqual(new Set(pinnedTcs.locations.map(office => office.id)),
    new Set(['tcs-verified-house', 'tcs-verified-investor-relations-mumbai']));
  const houseDistance = pinnedTcs.locations.find(office => office.id === tcsHouse.id).distanceKm;
  assert.ok(houseDistance > 0.6 && houseDistance < 0.8);
  const salaryFilter = await get('companies?mode=india&salary=8-12&city=Mumbai&status=verified');
  assert.ok(!salaryFilter.some(company => company.id === 'tcs'));

  const prime = await get('roles/tcs-prime-cadre');
  assert.equal(prime.programmeCompensation.length, 4);
  assert.ok(prime.programmeCompensation.some(band => band.min === 9.09 && band.max === 9.3 && band.experience === '0–1 year'));
  assert.deepEqual(prime.salaries, []);
  assert.deepEqual(prime.locations, []);
  const ask = async message => {
    const response = await fetch(base + 'assistant', { method:'POST', headers: { 'Content-Type':'application/json' },
      body: JSON.stringify({message}) });
    assert.equal(response.status, 200);
    return response.json();
  };
  const national = await ask('TCS Prime Cadre All India salary');
  assert.match(national.answer, /India-wide programme ranges/);
  assert.match(national.answer, /9\.09–9\.30/);
  assert.ok(national.sources.some(item => item.url.endsWith('tcs-all-india-nqt-hiring')));
  const local = await ask('TCS Prime Cadre salary in Mumbai');
  assert.match(local.answer, /not publicly available/i);
  assert.doesNotMatch(local.answer, /9\.09|programme ranges/);
});

test('source-verified regional addresses are discoverable without city-centroid pins', async () => {
  for (const [state, postalCode] of [
    ['Andhra Pradesh', '530045'], ['Gujarat', '382355'], ['Haryana', '122018'], ['Uttar Pradesh', '201304']
  ]) {
    const params = new URLSearchParams({ mode:'india', status:'verified', state });
    const companies = await get('companies?' + params);
    const office = companies.find(company => company.id === 'infosys')?.locations.find(place => place.postalCode === postalCode);
    assert.ok(office?.addressSource, state);
    assert.equal(office.lat, null, state);
    assert.equal(office.lng, null, state);
  }
});

test('the Coimbatore building pin drives nearby discovery without pinning address-only offices', async () => {
  const results = await get('companies?mode=nearby&lat=11.093673&lng=77.032519&radius=25&status=verified');
  const { locations } = results.find(company => company.id === 'infosys');
  assert.ok(locations.some(office => office.postalCode === '641048' && office.distanceKm < 0.001 &&
    office.coordinateSource.url.includes('1220480518')));
  assert.ok(locations.every(office => Number.isFinite(office.distanceKm)));
  for (const state of ['Assam', 'Punjab']) {
    const companies = await get('companies?' + new URLSearchParams({ mode: 'india', status: 'verified', state }));
    assert.ok(companies.some(company => company.id === 'infosys'));
  }
});

test('verified catalogue records have distinct office addresses and complete coordinate evidence', async () => {
  const all = await get('companies?mode=worldwide&status=verified');
  const normalize = value => String(value ?? '').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  const seen = new Set();
  for (const company of all) for (const office of company.locations) {
    const key = [company.id, office.country, office.streetAddress || office.address, office.postalCode].map(normalize).join('|');
    assert.ok(!seen.has(key), 'Duplicate verified address: ' + office.id);
    seen.add(key);
    assert.ok(office.addressSource?.verifiedAt);
    assert.equal(office.lat === null, office.lng === null);
    assert.equal(Boolean(office.coordinateSource), office.lat !== null);
    if (office.coordinateSource) assert.ok(office.coordinateSource.verifiedAt);
  }
  assert.ok(seen.size > 21);
});

test('verified executive and graduate HR information stays scoped and cites publisher evidence', async () => {
  const [cfo, chro, talent] = await Promise.all([
    get('roles/infosys-group-cfo'), get('roles/infosys-chro'), get('roles/tcs-talent-acquisition')
  ]);
  for (const role of [cfo, chro, talent]) {
    assert.equal(role.status, 'verified');
    assert.ok(role.source.verifiedAt);
    assert.deepEqual(role.locations, []);
    assert.deepEqual(role.salaries, []);
  }
  assert.equal(cfo.education, 'Not publicly available');
  assert.equal(chro.experience, 'Not publicly available');
  assert.match(talent.description, /closed 2026/i);
  const resources = await get('resources');
  for (const id of ['ms-azure', 'coursera-analysis', 'fcc-rpg-step', 'aws-cdk-guide', 'oracle-sql-examples']) {
    const resource = resources.find(item => item.id === id);
    assert.equal(resource.status, 'verified');
    assert.equal(resource.url, resource.source.url);
  }
  const response = await fetch(base + 'assistant', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: 'What experience and qualifications were needed for TCS Talent Acquisition?' })
  });
  assert.equal(response.status, 200);
  const result = await response.json();
  assert.match(result.answer, /up to two years/i);
  assert.match(result.answer, /full-time HR MBA/i);
  assert.ok(result.sources.some(item => item.url.endsWith('tcs-mba-hr-off-campus-hiring')));
});

test('new employer directories feed geographic results and assistant citations', async () => {
  const coimbatore = await get('companies?mode=india&state=Tamil%20Nadu&city=Coimbatore&status=verified');
  const accenture = coimbatore.find(item => item.id === 'accenture');
  assert.equal(accenture.locations.length, 2);
  assert.ok(accenture.locations.every(place => place.addressSource.url.endsWith('/about/location')));
  assert.equal(accenture.locations.filter(place => place.coordinateSource).length, 1);
  const berlin = await get('companies?mode=worldwide&country=Germany&status=verified');
  assert.ok(berlin.some(item => item.id === 'freshworks' && item.locations.some(place => place.city === 'Berlin')));
  const verified = await get('companies?mode=worldwide&status=verified');
  assert.ok(verified.length >= 19);
  assert.ok(verified.flatMap(company => company.locations).length >= 167);
  const response = await fetch(base + 'assistant', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: 'Find Accenture in Coimbatore' })
  });
  assert.equal(response.status, 200);
  const result = await response.json();
  assert.deepEqual(result.companies.map(company => company.id), ['accenture']);
  assert.ok(result.sources.some(item => item.url.endsWith('/about/location')));
});

test('publisher learning resources cover the expanded skill areas', async () => {
  const verified = (await get('resources')).filter(item => item.status === 'verified');
  assert.ok(verified.length >= 30);
  const skills = new Set(verified.flatMap(resource => resource.skills));
  for (const skill of [
    'Java', 'Python', 'C', 'C++', 'MySQL', 'Data structures', 'GitHub', 'Kubernetes',
    'Software testing', 'Machine learning', 'Cybersecurity', 'Communication', 'Leadership'
  ]) assert.ok(skills.has(skill), skill);
});


test('all six milestone employers use their filed principal office evidence', async () => {
  const verified = await get('companies?mode=worldwide&status=verified');
  assert.ok(verified.length >= 25);
  for (const id of ['cognizant', 'microsoft', 'intel', 'dell-technologies', 'qualcomm', 'paypal']) {
    const company = await get('companies/' + id);
    assert.equal(company.status, 'verified', id);
    assert.ok(company.locations.some(office => office.id === id + '-verified-hq' &&
      office.addressSource.url.startsWith('https://www.sec.gov/Archives/')));
  }
});

test('new building pins drive nearby discovery and attribute shared office buildings', async () => {
  const nearby = await get('companies?mode=nearby&lat=11.031463&lng=77.018853&radius=25&status=verified');
  for (const id of ['accenture-verified-coimbatore-tidel', 'tech-mahindra-verified-coimbatore']) {
    const point = nearby.flatMap(company => company.locations).find(place => place.id === id);
    assert.ok(point.distanceKm < 0.001, id);
    assert.ok(point.coordinateSource.url.endsWith('/way/1125133455'), id);
  }
  const all = await get('companies?mode=worldwide&status=verified');
  assert.ok(all.flatMap(company => company.locations).filter(place => place.coordinateSource).length >= 50);
});

test('verified career examples distinguish posting cities from office and salary evidence', async () => {
  const all = await get('roles');
  assert.ok(all.filter(role => role.status === 'verified').length >= 50);
  const path = 'roles/google-search-ai-infra-engineer';
  const role = await get(path);
  assert.deepEqual(role.postingPlaces, ['Bengaluru, Karnataka, India']);
  assert.deepEqual(role.locations, []);
  assert.deepEqual(role.salaries, []);
  assert.ok(role.resources.some(resource => resource.id === 'cpython-tutorial'));
  const ms = await get('roles/ms-fabric-senior-software-engineer');
  assert.equal(ms.publishedAt, '2026-12-04');
  const response = await fetch(base + 'assistant', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: 'What experience and salary does Google Senior Software Engineer, Search AI Infrastructure have in Bengaluru?' })
  });
  const result = await response.json();
  assert.equal(response.status, 200);
  assert.match(result.answer, /Five years in software development/);
  assert.match(result.answer, /not publicly available/);
  assert.ok(result.sources.some(source => source.url === role.source.url));
  assert.deepEqual(await get('companies?mode=india&status=verified&role=' + encodeURIComponent(role.name)), []);
});

test('location search throttles repeat requests and leaves directory browsing available', async () => {
  let response;
  for (let request = 0; request <= 30; request++) {
    response = await fetch(base + 'locations?q=400001');
    if (response.status === 429) break;
    assert.equal(response.status, 200);
  }
  assert.equal(response.status, 429);
  assert.ok(response.headers.has('ratelimit'));
  assert.equal((await get('health')).status, 'ok');
});

test('address-matched office points preserve proximity and the unassigned Kochi record', async () => {
  const nearby = await get('companies?mode=nearby&lat=28.451621&lng=77.097142&radius=25&status=verified');
  const office = nearby.flatMap(company => company.locations).find(item => item.id === 'oracle-verified-gurugram');
  assert.ok(office.distanceKm < 0.001);
  assert.match(office.coordinateSource.url, /267251481$/);
  const { locations } = await get('companies/accenture');
  const kochi = locations.find(item => item.id === 'accenture-verified-kochi');
  assert.match(kochi.address, /Units 603 and 604/);
  assert.equal(kochi.lat, null);
  assert.equal(kochi.coordinateSource, undefined);
});

test('Amazon role citations preserve published posting scope and exclude unverified pay', async () => {
  const role = await get('roles/amazon-payments-business-analyst');
  assert.equal(role.status, 'verified');
  assert.equal(role.publishedAt, '2026-10-30');
  assert.deepEqual(role.postingPlaces, ['Bengaluru, Karnataka, India']);
  assert.ok(role.skills.includes('SQL'));
  assert.deepEqual(role.locations, []);
  assert.deepEqual(role.salaries, []);
  const response = await fetch(base + 'assistant', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: 'What experience and salary does Amazon Business Analyst, Payments require in Bengaluru?' })
  });
  const result = await response.json();
  assert.equal(response.status, 200);
  assert.match(result.answer, /one or more years/i);
  assert.match(result.answer, /not publicly available/i);
  assert.ok(result.sources.some(source => source.url === role.source.url));
});
