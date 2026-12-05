import { createHash } from 'node:crypto';
import { z } from 'zod';
import { parse, recordId } from '../account/routes.js';
import { RequestError } from '../account/security.js';

const word = max => z.string().trim().min(1).max(max);
const optionalText = max => word(max).nullish().transform(value => value ?? null);
const maybeId = recordId.nullish().transform(value => value ?? null);
const number = (min, max) => z.number().finite().min(min).max(max);
const optionalNumber = (min, max) => number(min, max).nullish().transform(value => value ?? null);
const position = z.number().int().min(0).max(1500);
const isoDate = z.iso.date().refine(date => date <= new Date().toISOString().slice(0, 10), 'Date cannot be in the future');
const optionalDate = isoDate.nullish().transform(value => value ?? null);
const https = word(500).refine(value => {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.hostname.includes('.') && !url.username && !url.password;
  } catch { return false; }
}, 'Use an HTTPS source URL');
const balance = value => value.max_amount >= value.min_amount;
const amounts = {
  min_amount: number(0, 9_999_999_999.99), max_amount: number(0, 9_999_999_999.99),
  currency: z.string().regex(/^[A-Z]{3}$/), unit: word(30), experience: word(200),
  source_id: recordId, published_at: optionalDate
};
const ids = z.array(recordId).max(60).default([]);
const namedReference = z.strictObject({ company_id: recordId, source_id: recordId });
const officeReference = namedReference.extend({ location_id: recordId });
const detailType = z.enum(['responsibilities', 'softSkills', 'certifications', 'postingPlace', 'publishedAt']);
const logoPng = z.string().max(21848).refine(encoded => {
  const bytes = Buffer.from(encoded, 'base64');
  return bytes.length >= 45 && bytes.length <= 16384 && bytes.toString('base64') === encoded &&
    bytes.subarray(0, 16).equals(Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex')) &&
    [bytes.readUInt32BE(16), bytes.readUInt32BE(20)].every(dimension => dimension >= 1 && dimension <= 256) &&
    bytes.subarray(-12).equals(Buffer.from('0000000049454e44ae426082', 'hex'));
}, 'Use a PNG logo up to 256 × 256 pixels and 16 KiB.').nullish();

export const entities = {
  industries: {
    table: 'catalogue_industries', label: 'name',
    input: z.strictObject({ id: recordId, name: word(160) }), physical: ['name']
  },
  sources: {
    table: 'data_sources', label: 'label',
    input: z.strictObject({ id: recordId, label: word(200), url: https, verified_at: isoDate }),
    physical: ['label','url','verified_at'], verified: true
  },
  companies: {
    table: 'companies', label: 'name',
    input: z.strictObject({ id: recordId, name: word(160), description: word(12000), industry_id: recordId,
      classification: word(40), founded: optionalNumber(1, new Date().getFullYear()),
      headquarters: optionalText(200), website: https, linkedin: https.nullish().transform(value => value ?? null),
      logo_png: logoPng,
      sources: z.array(recordId).min(1).max(30) }),
    physical: ['name','description','industry_id','classification','founded','headquarters','website','linkedin','logo_png'],
    verified: true, relations: ['sources']
  },
  offices: {
    table: 'company_locations', label: 'city',
    input: z.strictObject({ id: recordId, company_id: recordId, city: word(160), district: word(160), state: word(160), country: word(100),
      lat: optionalNumber(-90, 90), lng: optionalNumber(-180, 180), street_address: word(350), postal_code: optionalText(24),
      address_source_id: recordId, coordinate_source_id: maybeId }).refine(value =>
      (value.lat === null && value.lng === null && value.coordinate_source_id === null) ||
      (value.lat !== null && value.lng !== null && value.coordinate_source_id !== null),
    { message: 'Coordinates require latitude, longitude and a verified source', path: ['coordinate_source_id'] }),
    physical: ['company_id','city','district','state','country','lat','lng','street_address','postal_code','address_source_id','coordinate_source_id']
  },
  roles: {
    table: 'roles', label: 'name',
    input: z.strictObject({ id: recordId, name: word(160), department_id: recordId, description: word(12000),
      experience: word(200), level_name: word(80), education: word(5000), source_id: recordId, skills: ids,
      companies: z.array(namedReference).max(35).default([]), offices: z.array(officeReference).max(100).default([]),
      details: z.array(z.strictObject({ detail_type: detailType, position_no: position, detail: word(4500) })).max(100).default([]),
      progression: z.array(z.strictObject({ next_role: word(150), position_no: position.nullish().transform(value => value ?? null) })).max(35).default([]) }),
    physical: ['name','department_id','description','experience','level_name','education','source_id'],
    relations: ['skills','companies','offices','details','progression']
  },
  salaries: {
    table: 'salary_ranges', label: 'experience',
    input: z.strictObject({ id: recordId, company_id: recordId, role_id: recordId, location_id: recordId,
      ...amounts, evidence_kind: z.enum(['employer-published','third-party-estimate']) })
      .refine(balance, { path: ['max_amount'] }),
    physical: ['company_id','role_id','location_id','min_amount','max_amount','currency','unit','experience','source_id','evidence_kind','published_at'],
    verified: true
  },
  programmes: {
    table: 'programme_compensation', label: 'qualification',
    input: z.strictObject({ id: recordId, company_id: recordId, role_id: recordId, country: word(100),
      qualification: word(90), ...amounts }).refine(balance, { path: ['max_amount'] }),
    physical: ['company_id','role_id','country','qualification','experience','min_amount','max_amount','currency','unit','source_id','published_at']
  },
  skills: {
    table: 'skills', label: 'name', input: z.strictObject({ id: recordId, name: word(120) }), physical: ['name']
  },
  resources: {
    table: 'learning_resources', label: 'title',
    input: z.strictObject({ id: recordId, title: word(250), provider: word(130), url: https, level_name: word(80),
      cost: word(100), certification: word(160), source_id: recordId, skills: ids }),
    physical: ['title','provider','url','level_name','cost','certification','source_id'], relations: ['skills']
  }
};

export const entityName = z.enum(Object.keys(entities));
export const draftEntry = z.strictObject({ entity: entityName, operation: z.enum(['save', 'archive']), record: z.unknown() });

const relations = {
  companySources: ['company_sources', 'company_id', ['source_id'], ['source_id']],
  resourceSkills: ['resource_skills', 'resource_id', ['skill_id'], ['skill_id']],
  roleSkills: ['role_skills', 'role_id', ['skill_id'], ['skill_id']],
  roleCompanies: ['company_roles', 'role_id', ['company_id','source_id'], ['company_id']],
  roleOffices: ['role_locations', 'role_id', ['company_id','location_id','source_id'], ['company_id','location_id']],
  roleDetails: ['role_details', 'role_id', ['detail_type','position_no','detail'], ['detail_type','position_no']],
  careerPaths: ['career_paths', 'role_id', ['next_role','position_no'], ['next_role']]
};
const relationKey = (entity, key) => ({
  companies: { sources: 'companySources' },
  resources: { skills: 'resourceSkills' },
  roles: { skills: 'roleSkills', companies: 'roleCompanies', offices: 'roleOffices', details: 'roleDetails', progression: 'careerPaths' }
}[entity][key]);
const scalarKey = { sources: 'source_id', skills: 'skill_id' };

async function linked(db, relation, id) {
  const [table, owner, fields, keys] = relations[relation];
  return db.query(`SELECT ${fields.join(',')} FROM ${table} WHERE ${owner}=? ORDER BY ${keys.join(',')}`, [id]);
}

export async function getRecord(db, entity, id) {
  const model = entities[entity];
  const [row] = await db.query(`SELECT * FROM ${model.table} WHERE id=?`, [id]);
  if (!row) return null;
  for (const key of model.relations || []) {
    const items = await linked(db, relationKey(entity, key), id);
    row[key] = scalarKey[key] ? items.map(item => item[scalarKey[key]]) : items;
  }
  return row;
}

export function fingerprint(row) {
  function ordered(item) {
    if (Array.isArray(item)) return item.map(ordered);
    if (item && typeof item === 'object') return Object.fromEntries(Object.keys(item).sort().map(key => [key, ordered(item[key])]));
    return item;
  }
  return row ? createHash('sha256').update(JSON.stringify(ordered(row))).digest('hex') : null;
}

const conflict = message => new RequestError(409, message);
function keyOf(keys, row) { return JSON.stringify(keys.map(key => row[key])); }

async function sync(db, relation, id, desired, { removeOnly = false } = {}) {
  const [table, owner, columns, keys] = relations[relation];
  const before = new Map((await linked(db, relation, id)).map(row => [keyOf(keys, row), row]));
  const after = new Map(desired.map(row => [keyOf(keys, row), row]));
  if (after.size !== desired.length) throw conflict('Remove duplicate linked records.');
  for (const [key, row] of before) {
    if (!after.has(key)) {
      await db.query(`DELETE FROM ${table} WHERE ${owner}=? AND ${keys.map(field => field + '=?').join(' AND ')}`, [id, ...keys.map(field => row[field])]);
    }
  }
  if (removeOnly) return;
  for (const [key, row] of after) {
    if (!before.has(key)) {
      await db.query(`INSERT INTO ${table} (${[owner, ...columns].join(',')}) VALUES (${Array(columns.length + 1).fill('?').join(',')})`,
        [id, ...columns.map(field => row[field])]);
    } else {
      const changes = columns.filter(field => !keys.includes(field) && before.get(key)[field] !== row[field]);
      if (changes.length) await db.query(`UPDATE ${table} SET ${changes.map(field => field + '=?').join(',')} WHERE ${owner}=? AND ${keys.map(field => field + '=?').join(' AND ')}`,
        [...changes.map(field => row[field]), id, ...keys.map(field => row[field])]);
    }
  }
}

async function verifyReference(db, id) {
  const [source] = await db.query("SELECT id FROM data_sources WHERE id=? AND data_status='verified' AND verified_at IS NOT NULL AND url LIKE 'https://%'", [id]);
  if (!source) throw conflict(`Use a dated, verified source for ${id}.`);
}

async function verifiedCompany(db, id) {
  const [company] = await db.query("SELECT id FROM companies WHERE id=? AND data_status='verified'", [id]);
  if (!company) throw conflict(`The company ${id} needs a verified published record.`);
}

async function verifyOfficeRole(db, company, role, office) {
  const [row] = await db.query(`SELECT r.id FROM roles r
    JOIN data_sources role_evidence ON role_evidence.id=r.source_id AND role_evidence.data_status='verified' AND role_evidence.verified_at IS NOT NULL
    JOIN role_locations link ON link.role_id=r.id AND link.company_id=? AND link.location_id=?
    JOIN data_sources link_evidence ON link_evidence.id=link.source_id AND link_evidence.data_status='verified' AND link_evidence.verified_at IS NOT NULL
    JOIN company_locations office ON office.id=link.location_id AND office.street_address IS NOT NULL
    JOIN data_sources address_evidence ON office.address_source_id=address_evidence.id AND address_evidence.data_status='verified' AND address_evidence.verified_at IS NOT NULL
    WHERE r.id=?`, [company, office, role]);
  if (!row) throw conflict('Verified salary evidence requires a verified role and address-level office assignment.');
}

async function confirmEvidence(db, entity, record) {
  const sources = [record.source_id, record.address_source_id, record.coordinate_source_id, ...(record.sources || []),
    ...[...(record.companies || []), ...(record.offices || [])].map(item => item.source_id)].filter(Boolean);
  for (const source of new Set(sources)) await verifyReference(db, source);
  const companies = [record.company_id, ...(record.companies || []).map(item => item.company_id)].filter(Boolean);
  for (const company of new Set(companies)) await verifiedCompany(db, company);
  if (entity === 'salaries') await verifyOfficeRole(db, record.company_id, record.role_id, record.location_id);
  if (entity === 'programmes') {
    const [association] = await db.query(`SELECT cr.role_id FROM company_roles cr
      JOIN data_sources cs ON cs.id=cr.source_id AND cs.data_status='verified' AND cs.verified_at IS NOT NULL
      JOIN roles r ON r.id=cr.role_id JOIN data_sources rs ON rs.id=r.source_id AND rs.data_status='verified' AND rs.verified_at IS NOT NULL
      WHERE cr.role_id=? AND cr.company_id=?`, [record.role_id, record.company_id]);
    if (!association) throw conflict('A national programme requires a verified company-role association.');
  }
  if (entity === 'offices') {
    const [duplicate] = await db.query(`SELECT id FROM company_locations WHERE company_id=? AND id<>?
      AND LOWER(TRIM(street_address))=LOWER(TRIM(?)) AND LOWER(TRIM(country))=LOWER(TRIM(?))
      AND LOWER(TRIM(city))=LOWER(TRIM(?)) LIMIT 1`, [record.company_id, record.id, record.street_address, record.country, record.city]);
    if (duplicate) throw conflict(`Office address already exists as ${duplicate.id}.`);
  }
  if (entity === 'companies') {
    const [duplicate] = await db.query('SELECT id FROM companies WHERE id<>? AND LOWER(TRIM(name))=LOWER(TRIM(?))',
      [record.id, record.name]);
    if (duplicate) throw conflict(`Company name already exists as ${duplicate.id}.`);
  }
  if (entity === 'roles') {
    const [duplicate] = await db.query(`SELECT id FROM roles WHERE id<>? AND department_id=? AND source_id=?
      AND LOWER(TRIM(name))=LOWER(TRIM(?)) AND LOWER(TRIM(level_name))=LOWER(TRIM(?)) LIMIT 1`,
    [record.id, record.department_id, record.source_id, record.name, record.level_name]);
    if (duplicate) throw conflict(`The same role and level already exist for this source as ${duplicate.id}.`);
  }
}

export function parseEntry(input) {
  const entry = parse(draftEntry, input);
  if (entry.operation === 'archive' && entry.entity !== 'companies') throw new RequestError(400, 'Archive is available for company records.');
  const model = entities[entry.entity];
  return { ...entry, record: parse(entry.operation === 'archive' ? z.strictObject({ id: recordId }) : model.input, entry.record) };
}

// Column and table names come exclusively from the fixed catalogue model above.
export async function applyEntry(db, entry) {
  const { entity, operation, record, base } = entry;
  const existing = await getRecord(db, entity, record.id);
  if (fingerprint(existing) !== base) throw conflict(`Record ${record.id} changed since the draft was saved. Start a new draft.`);
  if (operation === 'archive') {
    if (!existing || existing.data_status === 'archived') throw conflict('Select an active company to archive.');
    await db.query("UPDATE companies SET data_status='archived' WHERE id=?", [record.id]);
    return;
  }
  if (entity === 'industries') {
    const [duplicate] = await db.query('SELECT id FROM catalogue_industries WHERE LOWER(name)=LOWER(?) AND id<>?', [record.name, record.id]);
    if (duplicate) throw conflict('An industry with this name already exists.');
    if (!existing) await db.query('INSERT INTO industries (id) VALUES (?)', [record.id]);
    await db.query(`INSERT INTO industry_label_revisions (industry_id,version_no,name)
      SELECT ?,version_no+1,? FROM catalogue_revision WHERE id=1`, [record.id, record.name]);
    return;
  }
  const model = entities[entity];
  if (entity === 'offices' && existing && existing.company_id !== record.company_id) {
    throw conflict('An existing office cannot be moved to a different company.');
  }
  await confirmEvidence(db, entity, record);
  const writable = model.physical.filter(key => record[key] !== undefined);
  const fields = [...writable, ...(model.verified ? ['data_status'] : [])];
  const values = [...writable.map(key => record[key]), ...(model.verified ? ['verified'] : [])];
  if (existing) {
    await db.query(`UPDATE ${model.table} SET ${fields.map(key => key + '=?').join(',')} WHERE id=?`, [...values, record.id]);
  } else {
    await db.query(`INSERT INTO ${model.table} (id,${fields.join(',')}) VALUES (${Array(fields.length + 1).fill('?').join(',')})`, [record.id, ...values]);
  }
  if (entity === 'roles') await sync(db, 'roleOffices', record.id, record.offices, { removeOnly: true });
  for (const key of model.relations || []) {
    const desired = scalarKey[key] ? record[key].map(value => ({ [scalarKey[key]]: value })) : record[key];
    await sync(db, relationKey(entity, key), record.id, desired);
  }
}
