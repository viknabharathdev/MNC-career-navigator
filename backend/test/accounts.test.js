import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import { createApp } from '../src/app.js';
import { connectDatabase } from '../src/config/database.js';
import { configureAccounts } from '../src/account/configuration.js';

const fixture = {
  NODE_ENV: 'test', AUTH_MODE: 'fixture', AUTH_ORIGIN: 'https://review.example',
  STUDENT_AUTH_ENABLED: 'true',
  AUTH_STATE_KEY: '2'.repeat(64), AUTH_SMS_DAILY_LIMIT: '50',
  AUTH_FIXTURE_STUDENT_CODE: '123456', AUTH_FIXTURE_ADMIN_CODE: '654321',
  AUTH_FIXTURE_ADMIN_EMAIL: 'owner@example.test', AUTH_FIXTURE_ADMIN_PASSWORD: 'testing-only-passphrase'
};
const start = { phone: '9876543210', intent: 'signup', adult: true, consent: 'student-privacy-v1' };

async function setup(t, overrides = {}) {
  const db = await connectDatabase('sample');
  const accounts = await configureAccounts(db, { ...fixture, ...overrides });
  let time = 1_800_000_000_000;
  accounts.config.now = () => time;
  const server = createApp({ db, accounts, config: overrides }).listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(async () => {
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
    await accounts.close();
    await db.close();
  });
  const base = `http://127.0.0.1:${server.address().port}/api`;
  async function call(path, method = 'GET', data, cookie, origin = fixture.AUTH_ORIGIN) {
    const headers = cookie ? { cookie: cookie.split(';', 1)[0] } : {};
    if (method !== 'GET') Object.assign(headers, { 'content-type': 'application/json', 'x-career-request': '1', origin });
    const response = await fetch(base + path,
      { method, headers, ...(method !== 'GET' && { body: JSON.stringify(data ?? {}) }) });
    return { status: response.status, value: await response.json(), headers: response.headers,
      cookie: response.headers.getSetCookie().at(-1) ?? null };
  }
  async function signup(phone) {
    const challenge = await call('/account/start', 'POST', { ...start, ...(phone && { phone }) });
    assert.equal(challenge.status, 200);
    return call('/account/verify', 'POST', { challenge: challenge.value.challenge, code: '123456' });
  }
  return { db, base, call, signup, provider: accounts.provider, tick: ms => { time += ms; } };
}

test('accounts are optional, and the production process rejects a fixture', async () => {
  const db = await connectDatabase('sample');
  try {
    assert.equal(await configureAccounts(db, {}), undefined);
    await assert.rejects(configureAccounts(db, { ...fixture, NODE_ENV: 'production' }), /explicit development/);
    await assert.rejects(configureAccounts(db, { ...fixture, NODE_ENV: 'production', STUDENT_AUTH_ENABLED: 'false' }), /explicit development/);
    await assert.rejects(configureAccounts(db, { ...fixture, STUDENT_AUTH_ENABLED: 'yes' }), /must be true or false/);
  } finally { await db.close(); }
});

test('student accounts default to unavailable while guest browsing and admin MFA remain active', async t => {
  const { call, provider } = await setup(t, {
    STUDENT_AUTH_ENABLED: undefined, AUTH_SMS_DAILY_LIMIT: undefined, AUTH_FIXTURE_STUDENT_CODE: undefined
  });
  t.mock.method(provider, 'startStudent', () => assert.fail('Student provider was called'));
  t.mock.method(provider, 'finishStudent', () => assert.fail('Student provider was called'));
  assert.deepEqual((await call('/account/session')).value, { enabled: false, student: null });
  assert.equal((await call('/companies')).status, 200);
  assert.equal((await call('/account/start', 'POST', start)).status, 404);
  assert.equal((await call('/account/start', 'POST', { ...start, intent: 'login' })).status, 404);
  assert.equal((await call('/account/resend', 'POST', { challenge: 'stale' })).status, 404);
  assert.equal((await call('/account/verify', 'POST', { challenge: 'stale', code: '123456' })).status, 404);
  assert.equal((await call('/account/bookmarks')).status, 404);
  assert.equal((await call('/account/profile', 'PUT', { name: 'Test' })).status, 404);
  assert.equal((await call('/admin/dashboard')).status, 401);
  const cookie = await administrator(call);
  assert.deepEqual((await call('/admin/auth/session', 'GET', null, cookie)).value.admin, { role: 'SUPER_ADMIN' });
  assert.equal((await call('/admin/dashboard', 'GET', null, cookie)).status, 200);
});

test('guest access stays open and signup requires eligibility, consent and a valid number', async t => {
  const { call } = await setup(t);
  assert.equal((await call('/companies')).status, 200);
  assert.deepEqual((await call('/account/session')).value, { enabled: true, fixture: true, student: null });
  assert.equal((await call('/account/bookmarks')).status, 401);
  assert.equal((await call('/account/start', 'POST', { ...start, adult: false })).status, 400);
  assert.equal((await call('/account/start', 'POST', { ...start, consent: undefined })).status, 400);
  assert.equal((await call('/account/start', 'POST', { ...start, phone: '+9990000123' })).status, 400);
  assert.equal((await call('/account/start', 'POST', { ...start, role: 'SUPER_ADMIN' })).status, 400);
  assert.equal((await call('/account/start', 'POST', start, null, 'https://other.example')).status, 403);
});

test('private API misses return uncached JSON', async t => {
  const { call } = await setup(t);
  for (const route of ['/account/missing', '/missing']) {
    const response = await call(route);
    assert.equal(response.status, 404);
    assert.equal(response.headers.get('cache-control'), 'no-store');
  }
  const admin = await call('/admin/auth/missing');
  assert.equal(admin.status, 401);
  assert.equal(admin.headers.get('cache-control'), 'no-store');
});

test('a partially completed deletion can be retried with an existing session', async t => {
  const { signup, call, provider, tick } = await setup(t);
  const { cookie } = await signup();
  const remove = () => call('/account/profile', 'DELETE', { confirmation: 'DELETE' }, cookie);
  t.mock.method(provider, 'deleteStudent', async () => {
    throw Object.assign(new Error('Fixture rejected deletion'), { name: 'TooManyRequestsException' });
  });
  assert.equal((await remove()).status, 429);
  assert.equal((await call('/account/bookmarks', 'GET', undefined, cookie)).status, 409);
  tick(16 * 60_000);
  provider.deleteStudent.mock.restore();
  assert.equal((await remove()).status, 200);
  assert.equal((await call('/account/session', 'GET', undefined, cookie)).value.student, null);
});

test('OTP cooldown, expiry, invalid attempts and destination budget apply across phone formats', async t => {
  const { call, tick } = await setup(t);
  const begin = () => call('/account/start', 'POST', start);
  const first = (await begin()).value;
  const resend = challenge => call('/account/resend', 'POST', { challenge });
  const verify = (challenge, code) => call('/account/verify', 'POST', { challenge, code });
  assert.equal((await resend(first.challenge)).status, 429);
  assert.equal((await verify(first.challenge, '432100')).status, 401);
  tick(60_000);
  const second = await resend(first.challenge);
  assert.equal(second.status, 200);
  assert.equal((await verify(first.challenge, '123456')).status, 400);
  tick(180_001);
  assert.equal((await verify(second.value.challenge, '123456')).status, 400);
  const third = await call('/account/start', 'POST', { ...start, phone: '+91 98765 43210' });
  assert.equal(third.status, 200);
  assert.equal((await begin()).status, 429);
  for (let count = 0; count < 5; count++) {
    assert.equal((await verify(third.value.challenge, '432100')).status, 401);
  }
  assert.equal((await verify(third.value.challenge, '123456')).status, 400);
});

test('signup, session rotation, international signup and existing student login work', async t => {
  const { call, signup } = await setup(t);
  const login = { phone: start.phone, intent: 'login' };
  const unknown = await call('/account/start', 'POST', login);
  assert.equal((await call('/account/verify', 'POST', { challenge: unknown.value.challenge, code: '123456' })).status, 403);
  const created = await signup();
  assert.equal(created.status, 200);
  assert.match(created.cookie, /^__Host-career-student=.*Secure.*SameSite=Strict/);
  assert.equal((await call('/account/session', 'GET', null, created.cookie)).value.student.id, created.value.id);
  const returning = await call('/account/start', 'POST', login);
  const loggedIn = await call('/account/verify', 'POST', { challenge: returning.value.challenge, code: '123456' }, created.cookie);
  assert.equal(loggedIn.value.id, created.value.id);
  assert.equal((await call('/account/session', 'GET', null, created.cookie)).value.student, null);
  assert.equal((await signup('+44 7911 123456')).status, 200);
  assert.equal((await call('/account/logout', 'POST', {}, loggedIn.cookie)).status, 200);
  assert.equal((await call('/account/session', 'GET', null, loggedIn.cookie)).value.student, null);
});

test('bookmarks are scoped to the student and account deletion cascades', async t => {
  const { call, signup, db } = await setup(t);
  const student = await signup();
  const other = await signup('+44 7911 123456');
  assert.equal((await call('/account/profile', 'PUT', { name: 'Student' }, student.cookie)).value.displayName, 'Student');
  for (const [category, id] of [['companies', 'infosys'], ['roles', 'infosys-ceo'], ['resources', 'react-quick-start']]) {
    assert.equal((await call(`/account/bookmarks/${category}/${id}`, 'PUT', { saved: true }, student.cookie)).status, 200);
  }
  assert.equal((await call('/account/bookmarks', 'GET', null, student.cookie)).value.length, 3);
  assert.deepEqual((await call('/account/bookmarks', 'GET', null, other.cookie)).value, []);
  assert.equal((await call('/account/profile', 'DELETE', { confirmation: 'DELETE' }, student.cookie)).status, 200);
  assert.equal((await db.query('SELECT COUNT(*) AS count FROM student_bookmarks'))[0].count, 0);
  assert.equal((await db.query('SELECT subject FROM student_session_subjects WHERE subject=?', [student.value.id])).length, 0);
  assert.equal((await call('/account/bookmarks', 'GET', null, student.cookie)).status, 401);
  assert.equal((await call('/account/session', 'GET', null, other.cookie)).value.student.id, other.value.id);
});

test('administrator authentication requires the separate MFA challenge', async t => {
  const { call, signup, tick } = await setup(t);
  const student = await signup();
  assert.equal((await call('/admin/auth/session', 'GET', null, student.cookie)).value.admin, null);
  const credentials = {
    email: fixture.AUTH_FIXTURE_ADMIN_EMAIL, password: fixture.AUTH_FIXTURE_ADMIN_PASSWORD
  };
  const login = await call('/admin/auth/login', 'POST', credentials);
  assert.equal(login.value.stage, 'SOFTWARE_TOKEN_MFA');
  assert.equal(login.cookie, null);
  assert.equal((await call('/admin/auth/verify', 'POST', { challenge: login.value.challenge, answer: '123456' })).status, 401);
  const admin = await call('/admin/auth/verify', 'POST', { challenge: login.value.challenge, answer: '654321' });
  assert.equal(admin.value.admin.role, 'SUPER_ADMIN');
  assert.equal((await call('/admin/auth/verify', 'POST', { challenge: login.value.challenge, answer: '654321' })).status, 400);
  assert.equal((await call('/admin/auth/session', 'GET', null, admin.cookie)).value.admin.role, 'SUPER_ADMIN');
  assert.equal((await call('/account/session', 'GET', null, admin.cookie)).value.student, null);
  assert.equal((await call('/admin/auth/logout', 'POST', {}, admin.cookie)).status, 200);
  assert.equal((await call('/admin/auth/session', 'GET', null, admin.cookie)).value.admin, null);
  const expired = await call('/admin/auth/login', 'POST', credentials);
  assert.equal(expired.status, 200);
  tick(180_000);
  assert.equal((await call('/admin/auth/verify', 'POST', { challenge: expired.value.challenge, answer: '654321' })).status, 400);
});

test('private requests require authorization and write protection before JSON parsing', async t => {
  const { base, call } = await setup(t, { ALLOWED_ORIGINS: 'https://public.example' });
  const cookie = await administrator(call);
  async function post(path, overrides = {}, body = '{') {
    return fetch(base + path, { method: 'POST', body,
      headers: { 'content-type': 'application/json', origin: fixture.AUTH_ORIGIN, 'x-career-request': '1', ...overrides } });
  }
  assert.equal((await post('/admin/changes')).status, 401);
  assert.equal((await post('/admin/changes', { cookie, 'x-career-request': '0' })).status, 403);
  assert.equal((await post('/admin/changes', { cookie, origin: 'https://public.example' })).status, 403);
  assert.equal((await post('/admin/changes', { cookie, 'content-type': 'text/plain' })).status, 403);
  assert.equal((await post('/admin/auth/login', { origin: 'https://public.example' })).status, 403);
  assert.equal((await post('/account/start', { origin: 'https://public.example' })).status, 403);
  const malformed = await post('/admin/changes', { cookie });
  assert.equal(malformed.status, 400);
  assert.deepEqual(await malformed.json(), { error: 'Invalid JSON.' });
  const approvedOrigin = { origin: 'https://public.example' };
  const publicResponse = await fetch(base + '/companies', { headers: approvedOrigin });
  assert.equal(publicResponse.headers.get('access-control-allow-origin'), approvedOrigin.origin);
  const privateResponse = await fetch(base + '/admin/auth/session', { headers: approvedOrigin });
  assert.equal(privateResponse.headers.get('access-control-allow-origin'), null);
  assert.equal(privateResponse.headers.get('cache-control'), 'no-store');
});

test('HTTPS administrator cookies and fixed expiration work behind a trusted proxy', async t => {
  const { base, call, tick } = await setup(t, { TRUST_PROXY_HOPS: '1' });
  const headers = {
    'x-forwarded-for': '192.0.2.10', 'x-forwarded-proto': 'https',
    'content-type': 'application/json', 'x-career-request': '1', origin: fixture.AUTH_ORIGIN
  };
  async function post(path, data) {
    const response = await fetch(base + path, { method: 'POST', headers, body: JSON.stringify(data) });
    assert.equal(response.status, 200);
    return response;
  }
  const login = await post('/admin/auth/login', { email: fixture.AUTH_FIXTURE_ADMIN_EMAIL, password: fixture.AUTH_FIXTURE_ADMIN_PASSWORD });
  const verified = await post('/admin/auth/verify', { challenge: (await login.json()).challenge, answer: fixture.AUTH_FIXTURE_ADMIN_CODE });
  const cookie = verified.headers.getSetCookie()[0];
  assert.match(cookie, /^__Host-career-admin=/);
  for (const attribute of ['Path=/', 'Max-Age=1800', 'HttpOnly', 'Secure', 'SameSite=Strict']) {
    assert.ok(cookie.split('; ').includes(attribute), attribute);
  }
  assert.doesNotMatch(cookie, /(?:^|; )Domain=/i);
  tick(1_799_999);
  assert.equal((await call('/admin/dashboard', 'GET', null, cookie)).status, 200);
  tick(1);
  assert.equal((await call('/admin/dashboard', 'GET', null, cookie)).status, 401);
});

test('authentication rate limits use only the configured trusted proxy hop', async t => {
  const { base } = await setup(t, { TRUST_PROXY_HOPS: '1' });
  async function attempt(index, clientIp) {
    return fetch(base + '/admin/auth/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-career-request': '1', origin: fixture.AUTH_ORIGIN,
        'x-forwarded-for': `198.51.100.${index}, ${clientIp}` },
      body: JSON.stringify({ email: `reader-${index}@example.test`, password: 'invalid' })
    });
  }
  for (let index = 1; index <= 12; index++) {
    assert.equal((await attempt(index, '192.0.2.10')).status, 401);
  }
  assert.equal((await attempt(13, '192.0.2.10')).status, 429);
  assert.equal((await attempt(13, '192.0.2.11')).status, 401);
});

async function administrator(call) {
  const login = await call('/admin/auth/login', 'POST', { email: fixture.AUTH_FIXTURE_ADMIN_EMAIL, password: fixture.AUTH_FIXTURE_ADMIN_PASSWORD });
  const verified = await call('/admin/auth/verify', 'POST', { challenge: login.value.challenge, answer: fixture.AUTH_FIXTURE_ADMIN_CODE });
  assert.equal(verified.status, 200);
  return verified.cookie;
}
const sourceEntry = { entity: 'sources', operation: 'save', record: {
  id:'fixture-official', label:'Fixture catalogue evidence', url:'https://example.org/evidence', verified_at:'2026-01-01'
} };
const companyEntry = { entity:'companies', operation:'save', record:{
  id:'fixture-bento', name:'Fixture Bento Systems', description:'Fixture company for catalogue workflow testing.',
  industry_id:'technology', classification:'Product-based', website:'https://example.org', sources:['fixture-official']
} };
const officeEntry = { entity:'offices', operation:'save', record:{
  id:'fixture-bento-blr', company_id:'fixture-bento', city:'Bengaluru', district:'Bengaluru Urban', state:'Karnataka',
  country:'India', street_address:'1 Fixture Road', address_source_id:'fixture-official',
  lat:12.971599, lng:77.594563, coordinate_source_id:'fixture-official'
} };
const roleEntry = { entity:'roles', operation:'save', record:{
  id:'fixture-bento-dev', name:'Fixture Engineer', department_id:'software-development', description:'Fixture engineering role.',
  experience:'0–2 years', level_name:'Fresher', education:'Degree in engineering', source_id:'fixture-official',
  companies:[{company_id:'fixture-bento',source_id:'fixture-official'}],
  offices:[{company_id:'fixture-bento',location_id:'fixture-bento-blr',source_id:'fixture-official'}],
  details:[{detail_type:'responsibilities',position_no:0,detail:'Maintain documented fixtures.'}]
} };

async function createDraft(call, cookie, entries, label = 'Verified catalogue fixture') {
  const response = await call('/admin/changes', 'POST', { label, entries }, cookie);
  assert.equal(response.status, 201, JSON.stringify(response.value));
  return response.value.id;
}

async function transition(call, cookie, id, action) {
  return call('/admin/changes/' + id + '/' + action, 'POST', {}, cookie);
}

async function publish(call, cookie, id) {
  for (const action of ['submit','approve']) {
    const result = await transition(call, cookie, id, action);
    assert.equal(result.status, 200, JSON.stringify(result.value));
  }
  return transition(call, cookie, id, 'publish');
}

test('admin writes reject guests and students, and regular admins cannot approve or publish', async t => {
  const { call, provider, signup } = await setup(t, { AUTH_FIXTURE_ADMIN_ROLE: 'ADMIN' });
  assert.equal((await call('/admin/dashboard')).status, 401);
  const student = await signup();
  assert.equal((await call('/admin/dashboard', 'GET', null, student.cookie)).status, 401);
  const syntheticId = 'bce66966-babe-4420-8187-fd6cb0c8405e';
  for (const session of [null, student.cookie]) {
    assert.equal((await call('/admin/auth/signup', 'POST', {}, session)).status, 401);
    for (const path of ['/admin/changes', '/admin/import/preview', '/admin/import/draft',
      ...['submit', 'approve', 'reject', 'publish'].map(action => `/admin/changes/${syntheticId}/${action}`),
      '/admin/users/student-fixture/revoke']) {
      assert.equal((await call(path, 'POST', {}, session)).status, 401, path);
    }
    assert.equal((await call(`/admin/changes/${syntheticId}`, 'PUT', {}, session)).status, 401);
  }
  const cookie = await administrator(call);
  assert.equal((await call('/admin/users', 'GET', null, cookie)).status, 403);
  assert.equal((await call('/admin/audit-logs', 'GET', null, cookie)).status, 403);
  assert.equal((await call('/admin/changes', 'POST', { label: 'Bad role', entries: [sourceEntry], role: 'SUPER_ADMIN' }, cookie)).status, 400);
  assert.equal((await call('/admin/changes', 'POST', { label: 'Cross origin', entries: [sourceEntry] }, cookie, 'https://other.example')).status, 403);
  const id = await createDraft(call, cookie, [sourceEntry]);
  const edit = { label: 'Updated fixture', entries: [sourceEntry] };
  assert.equal((await call(`/admin/changes/${id}`, 'PUT', edit, cookie)).status, 200);
  t.mock.method(provider, 'finishAdmin', async () => ({ identity: { sub: 'other-fixture-admin', role: 'ADMIN' } }));
  const otherCookie = await administrator(call);
  assert.equal((await call(`/admin/changes/${id}`, 'PUT', edit, otherCookie)).status, 409);
  assert.equal((await transition(call, otherCookie, id, 'submit')).status, 409);
  assert.equal((await transition(call, cookie, id, 'submit')).status, 200);
  assert.equal((await transition(call, cookie, id, 'approve')).status, 403);
  assert.equal((await transition(call, cookie, id, 'reject')).status, 403);
  assert.equal((await transition(call, cookie, id, 'publish')).status, 403);
  assert.equal((await call('/admin/users/student-fixture/revoke', 'POST', {}, cookie)).status, 403);
});

test('reviewed writes reach company, nearby, role and assistant APIs with citations immediately', async t => {
  const { call, base } = await setup(t);
  const cookie = await administrator(call);
  const baseline = await call('/admin/dashboard', 'GET', null, cookie);
  assert.equal(baseline.value.companies, 25);
  assert.equal(baseline.value.pins, 50);
  const industry = { entity:'industries', operation:'save', record:{ id:'fixture-industry', name:'Fixture Industry' } };
  const logo = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aXD4AAAAASUVORK5CYII=';
  const company = { ...companyEntry, record:{ ...companyEntry.record, industry_id:'fixture-industry', classification:'Fixture Category', logo_png:logo } };
  const office = { ...officeEntry, record:{ ...officeEntry.record, city:'Fixture City' } };
  const skill = { entity:'skills', operation:'save', record:{ id:'fixture-skill', name:'Fixture Skill' } };
  const role = { ...roleEntry, record:{ ...roleEntry.record, skills:['fixture-skill'], experience:'Fixture experience' } };
  const resource = { entity:'resources', operation:'save', record:{ id:'fixture-resource', title:'Fixture Course',
    provider:'Fixture Publisher', url:'https://example.org/course', level_name:'Beginner', cost:'Free',
    certification:'Fixture certificate', source_id:'fixture-official', skills:['fixture-skill'] } };
  const salary = { entity:'salaries', operation:'save', record:{ id:'fixture-bento-pay', company_id:'fixture-bento',
    role_id:'fixture-bento-dev', location_id:'fixture-bento-blr', min_amount:9, max_amount:11, currency:'INR',
    unit:'LPA', experience:'Fixture experience', source_id:'fixture-official', evidence_kind:'employer-published' } };
  const summary = (await call('/catalogue-summary')).value;
  const malformed = { ...company, record:{ ...company.record, logo_png:'PHN2Zy8+' } };
  assert.equal((await call('/admin/changes', 'POST', { label:'Invalid logo', entries:[malformed] }, cookie)).status, 400);
  const id = await createDraft(call, cookie, [sourceEntry, industry, company, office, skill, role, resource, salary]);
  assert.equal((await call('/companies/fixture-bento')).status, 404);
  assert.equal((await call('/companies/fixture-bento/logo')).status, 404);
  assert.equal((await call('/catalogue-summary')).value.companies, summary.companies);
  const published = await publish(call, cookie, id);
  assert.equal(published.status, 200, JSON.stringify(published.value));
  const nextSummary = (await call('/catalogue-summary')).value;
  for (const key of ['companies', 'offices', 'roles']) assert.equal(nextSummary[key], summary[key] + 1);
  const filters = (await call('/filters?country=India&state=Karnataka')).value;
  assert.ok(filters.cities.includes('Fixture City'));
  assert.ok(filters.industries.includes('Fixture Industry'));
  assert.ok(filters.types.includes('Fixture Category'));
  const qualification = filters.qualifications.find(item => item.label === 'Degree in engineering');
  assert.ok(qualification?.value);
  assert.ok(filters.experiences.includes('Fixture experience'));
  assert.ok(!(await call('/filters?country=United%20States')).value.cities.includes('Fixture City'));
  const matches = await call('/companies?mode=india&q=Fixture&industry=Fixture%20Industry&skill=Fixture%20Skill&qualification=' + qualification.value + '&salary=8-12&page=1');
  assert.deepEqual(matches.value.companies.map(row => row.id), ['fixture-bento']);
  assert.equal(matches.value.companies[0].hasLogo, true);
  const image = await fetch(base + '/companies/fixture-bento/logo');
  assert.equal(image.headers.get('content-type'), 'image/png');
  assert.deepEqual(Buffer.from(await image.arrayBuffer()), Buffer.from(logo, 'base64'));
  assert.equal((await call('/companies?mode=worldwide&city=Fixture%20City&view=map')).value.offices[0].id, 'fixture-bento-blr');
  const nearby = await call('/companies?mode=nearby&lat=12.971599&lng=77.594563&radius=25&status=verified');
  assert.ok(nearby.value.some(company => company.id === 'fixture-bento'));
  const publicRole = (await call('/roles/fixture-bento-dev')).value;
  assert.equal(publicRole.locations[0].id, 'fixture-bento-blr');
  assert.ok(publicRole.resources.some(item => item.id === 'fixture-resource'));
  const answer = await call('/assistant', 'POST', { message:'What skills and experience do I need for Fixture Engineer?' });
  assert.match(JSON.stringify(answer.value), /https:\/\/example\.org\/evidence/);
  const duplicate = { ...company, record:{ ...company.record, id:'fixture-duplicate', name:'fixture bento systems' } };
  assert.equal((await publish(call, cookie, await createDraft(call, cookie, [duplicate]))).status, 409);
  const duplicateRole = { ...role, record:{ ...role.record, id:'fixture-duplicate-role' } };
  assert.equal((await publish(call, cookie, await createDraft(call, cookie, [duplicateRole]))).status, 409);
  const revised = { ...company, record: { ...company.record, description: 'Edited and published.' } };
  const renameIndustry = { ...industry, record: { ...industry.record, name: 'Renamed Fixture Industry' } };
  const reuseLabel = { ...industry, record: { ...industry.record, id: 'fixture-other-industry' } };
  const firstEdit = await createDraft(call, cookie, [revised, renameIndustry, reuseLabel], 'First edit');
  const staleEdit = await createDraft(call, cookie, [revised], 'Stale edit');
  assert.equal((await publish(call, cookie, firstEdit)).status, 200);
  assert.equal((await call('/companies/fixture-bento')).value.description, 'Edited and published.');
  assert.equal((await call('/companies/fixture-bento')).value.industry, 'Renamed Fixture Industry');
  assert.ok((await call('/filters?country=India')).value.industries.includes('Renamed Fixture Industry'));
  assert.equal((await publish(call, cookie, staleEdit)).status, 409);
  const archived = await createDraft(call, cookie, [{ entity:'companies',operation:'archive',record:{id:'fixture-bento'} }]);
  assert.equal((await publish(call, cookie, archived)).status, 200);
  assert.equal((await call('/companies/fixture-bento')).status, 404);
  assert.equal((await call('/companies/fixture-bento/logo')).status, 404);
  assert.equal((await call('/roles/fixture-bento-dev')).status, 404);
  assert.equal((await call('/catalogue-summary')).value.companies, summary.companies);
  assert.ok(!(await call('/filters?country=India')).value.cities.includes('Fixture City'));
  assert.ok(!(await call('/filters')).value.types.includes('Fixture Category'));
  assert.equal((await call('/companies?city=Fixture%20City&view=map')).value.offices.length, 0);
  const logs = await call('/admin/audit-logs', 'GET', null, cookie);
  assert.ok(logs.value.some(row => row.action_name === 'publish' && row.target_id === archived));
  assert.doesNotMatch(JSON.stringify(logs.value), /testing-only|123456|654321|career-admin/);
});

test('bulk import detects duplicates and relationship failures do not partially write a batch', async t => {
  const { call } = await setup(t);
  const cookie = await administrator(call);
  const csv = 'id,name\nfixture-first,Fixture First\nfixture-second,Fixture Second\n';
  const imported = await call('/admin/import/preview', 'POST', { entity:'skills', csv }, cookie);
  assert.equal(imported.status, 200, JSON.stringify(imported.value));
  assert.equal(imported.value.count, 2);
  assert.equal((await call('/admin/records/skills/fixture-first', 'GET', null, cookie)).status, 404);
  assert.equal((await call('/admin/import/preview', 'POST', { entity:'skills', csv:csv + 'fixture-first,Duplicate' }, cookie)).status, 409);
  const draft = await call('/admin/import/draft', 'POST', { entity:'skills', csv, label:'Fixture skills' }, cookie);
  assert.equal(draft.status, 201);
  assert.equal((await publish(call, cookie, draft.value.id)).status, 200);
  assert.equal((await call('/admin/import/preview', 'POST', { entity:'skills', csv }, cookie)).status, 409);
  const impossible = { ...officeEntry, record: { ...officeEntry.record, company_id:'missing-company' } };
  const id = await createDraft(call, cookie, [sourceEntry, companyEntry, impossible]);
  assert.equal((await publish(call, cookie, id)).status, 409);
  assert.equal((await call('/admin/records/sources/fixture-official', 'GET', null, cookie)).status, 404);
  assert.equal((await call('/companies/fixture-bento')).status, 404);
});

test('salaries require verified office role evidence, and super administrators can revoke student sessions', async t => {
  const { call, signup } = await setup(t);
  const cookie = await administrator(call);
  const student = await signup();
  const login = await call('/account/start', 'POST', { phone: start.phone, intent: 'login' });
  const secondSession = await call('/account/verify', 'POST', { challenge: login.value.challenge, code: '123456' });
  assert.equal(secondSession.value.id, student.value.id);
  assert.equal((await call('/account/session', 'GET', null, student.cookie)).value.student.id, student.value.id);
  const rows = await call('/admin/users', 'GET', null, cookie);
  assert.equal(rows.value[0].id, student.value.id);
  assert.equal(rows.value[0].provider_name, undefined);
  assert.equal((await call('/admin/users/' + student.value.id + '/revoke', 'POST', {}, cookie)).status, 200);
  assert.equal((await call('/account/session', 'GET', null, student.cookie)).value.student, null);
  assert.equal((await call('/account/session', 'GET', null, secondSession.cookie)).value.student, null);
  const salary = { entity:'salaries', operation:'save', record:{ id:'fixture-salary', company_id:'infosys',
    role_id:'infosys-ceo', location_id:'infosys-bengaluru-hq', min_amount:10, max_amount:12, currency:'INR',
    unit:'LPA', experience:'20 years', source_id:'fixture-official', evidence_kind:'employer-published' } };
  const id = await createDraft(call, cookie, [sourceEntry, salary]);
  assert.equal((await publish(call, cookie, id)).status, 409);
});
