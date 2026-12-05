import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { browseCompanies, catalogueFilters, findLocations, radii, salaryBands, withDistances } from '../services/discovery.js';
import { recommend } from '../services/assistant.js';

class InvalidInput extends Error { status = 400; }
function text(value, key, limit = 120) {
  if (value === undefined) return '';
  if (typeof value !== 'string' || value.length > limit) throw new InvalidInput('Invalid ' + key + '.');
  return value.trim();
}
function coordinates(input) {
  if (input.lat === undefined && input.lng === undefined) return undefined;
  const value = (key, limit) => {
    const raw = input[key];
    const number = Number(raw);
    if ((typeof raw !== 'number' && (typeof raw !== 'string' || !raw.trim())) ||
       !Number.isFinite(number) || Math.abs(number) > limit) throw new InvalidInput('Invalid coordinates.');
    return number;
  };
  return { lat: value('lat', 90), lng: value('lng', 180) };
}
function matchRecord(rows, id, res, format = value => value) {
  const record = rows.find(row => row.id === id);
  if (record) res.json(format(record));
  else res.status(404).json({error:'Catalogue record not found.'});
}

function companyCard({ id, name, description, industry, type, status, headquarters, locations, distanceKm, hasLogo }) {
  return { id, name, description, industry, type, status, headquarters, distanceKm, hasLogo,
    locations: locations.map(({ city }) => ({ city })) };
}

export function catalogueRoutes(read, db, cloud) {
  const router = Router();
  router.get('/health', async (_req, res) => {
    await db.query('SELECT 1');
    await read();
    res.json({ status: 'ok', catalog: db.mode });
  });
  router.get('/filters', async (req, res) => {
    const scope = Object.fromEntries(['mode', 'country', 'state', 'district'].map(key => [key, text(req.query[key], key, 160)]));
    res.json(catalogueFilters(await read(), scope));
  });
  router.get('/catalogue-summary', async (_req, res) => {
    const catalog = await read();
    const companies = catalog.companies.filter(company => company.status === 'verified');
    res.json({
      companies: companies.length,
      offices: companies.reduce((sum, company) => sum + company.locations.length, 0),
      roles: catalog.roles.filter(role => role.status === 'verified').length,
      featured: companies.slice(0, 6).map(({ id, name }) => ({ id, name }))
    });
  });
  router.get('/companies', async (req, res) => {
    const filters = Object.fromEntries([
      'mode', 'q', 'type', 'industry', 'country', 'state', 'district', 'city', 'role',
      'department', 'skill', 'experience', 'qualification', 'salary', 'status'
    ].map(key => [key, text(req.query[key], key, key === 'experience' ? 200 : 160)]));
    if (!['', 'nearby', 'india', 'worldwide', 'global'].includes(filters.mode)) throw new InvalidInput('Invalid exploration mode.');
    if (!['', 'verified', 'sample'].includes(filters.status)) throw new InvalidInput('Invalid source status.');
    if (filters.salary && !salaryBands.includes(filters.salary)) throw new InvalidInput('Invalid salary range.');
    filters.origin = coordinates(req.query);
    filters.radius = req.query.radius === undefined ? 500 : Number(text(req.query.radius, 'radius'));
    if (filters.mode === 'nearby' && !filters.origin) throw new InvalidInput('Select a starting point first.');
    if (!radii.includes(filters.radius)) throw new InvalidInput('Choose a supported search radius.');
    const companies = browseCompanies(await read(), filters);
    const hasSamples = companies.some(company => company.status === 'sample');
    if (req.query.view === 'map') {
      const offices = companies.flatMap(company => company.locations.filter(office => office.lat != null && office.lng != null)
        .map(({ id, city, country, lat, lng, distanceKm, coordinateSource }) => ({
          id, key: company.id + '-' + id, companyId: company.id, companyName: company.name,
          city, country, lat, lng, distanceKm,
          coordinateSource: coordinateSource && { label: coordinateSource.label }
        })));
      return res.json({ total: companies.length, offices, hasSamples });
    }
    if (req.query.page === undefined) return res.json(companies);
    const pageValue = text(req.query.page, 'page', 8);
    if (!/^[1-9]\d*$/.test(pageValue)) throw new InvalidInput('Invalid page.');
    const pageSize = 24;
    const page = Math.min(Number(pageValue), Math.max(1, Math.ceil(companies.length / pageSize)));
    res.json({ total: companies.length, page, pageSize, hasSamples,
      companies: companies.slice((page - 1) * pageSize, page * pageSize).map(companyCard) });
  });
  router.get('/companies/:id', async (req, res) => {
    const origin = coordinates(req.query);
    matchRecord((await read()).companies, req.params.id, res, company => ({
      ...company, locations: withDistances(company.locations, origin)
    }));
  });
  router.get('/companies/:id/logo', async (req, res) => {
    const company = (await read()).companies.find(row => row.id === req.params.id && row.hasLogo && row.status === 'verified');
    if (company) {
      const [row] = await db.query("SELECT logo_png FROM companies WHERE id=? AND data_status='verified'", [company.id]);
      if (row?.logo_png) return res.type('image/png').send(Buffer.from(row.logo_png, 'base64'));
    }
    res.status(404).json({ error:'Company logo not found.' });
  });
  router.get('/roles', async (_req, res) => res.json((await read()).roles));
  router.get('/roles/:id', async (req, res) => matchRecord((await read()).roles, req.params.id, res));
  router.get('/resources', async (_req, res) => res.json((await read()).resources));
  router.get('/locations', rateLimit({ windowMs: 60_000, limit: 30, standardHeaders: 'draft-8',
    legacyHeaders: false, message: { error: 'Try another location search in a minute.' } }), async (req, res) => {
    const query = text(req.query.q, 'location');
    res.json(query.length >= 2 ? await findLocations(await read(), query, cloud.lookupPlace) : []);
  });
  router.post('/assistant', rateLimit({ windowMs: 60_000, limit: 15, standardHeaders: 'draft-8',
    legacyHeaders: false, message: { error: 'Try asking again in a minute.' } }), async (req, res) => {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) throw new InvalidInput('A JSON request is required.');
    const message = text(req.body.message, 'question', 500);
    if (!message) throw new InvalidInput('Enter a career question.');
    res.json(await recommend(await read(), message, coordinates(req.body), cloud.selectMatches));
  });
  router.use((_req, res) => res.status(404).json({error:'API route not found.'}));
  return router;
}
