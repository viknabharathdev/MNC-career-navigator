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

export function catalogueRoutes(read, db, cloud) {
  const router = Router();
  router.get('/health', async (_req, res) => {
    await db.query('SELECT 1');
    await read();
    res.json({ status: 'ok', catalog: db.mode });
  });
  router.get('/filters', async (_req, res) => res.json(catalogueFilters(await read())));
  router.get('/companies', async (req, res) => {
    const filters = Object.fromEntries([
      'mode', 'q', 'type', 'industry', 'country', 'state', 'district', 'city', 'role',
      'department', 'skill', 'experience', 'salary', 'status'
    ].map(key => [key, text(req.query[key], key)]));
    if (!['', 'nearby', 'india', 'worldwide', 'global'].includes(filters.mode)) throw new InvalidInput('Invalid exploration mode.');
    if (!['', 'verified', 'sample'].includes(filters.status)) throw new InvalidInput('Invalid source status.');
    if (filters.salary && !salaryBands.includes(filters.salary)) throw new InvalidInput('Invalid salary range.');
    filters.origin = coordinates(req.query);
    filters.radius = req.query.radius === undefined ? 500 : Number(text(req.query.radius, 'radius'));
    if (filters.mode === 'nearby' && !filters.origin) throw new InvalidInput('Select a starting point first.');
    if (!radii.includes(filters.radius)) throw new InvalidInput('Choose a supported search radius.');
    res.json(browseCompanies(await read(), filters));
  });
  router.get('/companies/:id', async (req, res) => {
    const origin = coordinates(req.query);
    matchRecord((await read()).companies, req.params.id, res, company => ({
      ...company, locations: withDistances(company.locations, origin)
    }));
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
