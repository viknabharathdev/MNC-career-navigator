import { randomUUID } from 'node:crypto';
import { Router, json } from 'express';
import { parse as parseCsv } from 'csv-parse/sync';
import { z } from 'zod';
import { parse, recordId } from '../account/routes.js';
import { protectWrites, RequestError } from '../account/security.js';
import { recordAudit } from './audit.js';
import { applyEntry, entities, entityName, fingerprint, getRecord, parseEntry } from './records.js';

const changeId = z.uuid();
const label = z.string().trim().min(1).max(160);
const entriesLimit = 100;
const draftInput = z.strictObject({ label, entries: z.array(z.unknown()).min(1).max(entriesLimit) });
const csvInput = z.strictObject({ entity: entityName, csv: z.string().min(1).max(100_000) });
const approveInput = z.strictObject({ note: z.string().trim().max(500).default('') });

const conflict = message => new RequestError(409, message);
const missing = message => new RequestError(404, message);
const forbidden = () => new RequestError(403, 'A SUPER_ADMIN must perform this action.');
function operator(req) { return req.admin.role_name === 'SUPER_ADMIN'; }
function assertOperator(req) { if (!operator(req)) throw forbidden(); }
function editable(row, req) {
  return ['draft', 'rejected'].includes(row.status_name) && (row.created_by === req.admin.subject || operator(req));
}
function cleanChange(row) {
  const { entries_json: json, created_by: creator, reviewed_by: reviewer, ...detail } = row;
  return { ...detail, created_by: creator, reviewed_by: reviewer,
    ...(json && { entries: JSON.parse(json).map(({ base, ...entry }) => entry) }) };
}

function mapDatabaseError(error) {
  const code = error.code || '';
  if (code === 'ER_DUP_ENTRY' || /UNIQUE constraint failed/.test(error.message)) {
    return conflict('A record with this ID or unique name already exists.');
  }
  if (['ER_NO_REFERENCED_ROW_2','ER_ROW_IS_REFERENCED_2'].includes(code) || /FOREIGN KEY constraint failed/.test(error.message)) {
    return conflict('A required catalogue record is missing or the change would remove a linked record.');
  }
  if (code === 'ER_CHECK_CONSTRAINT_VIOLATED' || /CHECK constraint failed/.test(error.message)) {
    return conflict('A catalogue value violates a database constraint.');
  }
  return error;
}

async function prepare(db, input, { createOnly = false } = {}) {
  const seen = new Set();
  const result = [];
  for (const raw of input) {
    const entry = parseEntry(raw);
    const name = entry.entity + ':' + entry.record.id;
    if (seen.has(name)) throw conflict(`Duplicate input record ${name}.`);
    seen.add(name);
    const existing = await getRecord(db, entry.entity, entry.record.id);
    if (createOnly && existing) throw conflict(`Record ${name} already exists. Edit it in the catalogue instead.`);
    result.push({ ...entry, base: fingerprint(existing) });
  }
  return result;
}

const numeric = new Set(['founded','lat','lng','min_amount','max_amount']);
function parseImport(input) {
  const { entity, csv } = parse(csvInput, input);
  const model = entities[entity];
  const fields = new Set(['id', ...model.physical, ...(model.relations || [])]);
  try {
    const rows = parseCsv(csv, {
      bom: true, skip_empty_lines: true, trim: true, max_record_size: 20_000, to: entriesLimit + 1,
      columns(headers) {
        if (!headers.includes('id') || new Set(headers).size !== headers.length || headers.some(key => !fields.has(key))) {
          throw new RequestError(400, 'CSV headings must be distinct editable fields and include id.');
        }
        return headers;
      }
    });
    if (!rows.length || rows.length > entriesLimit) throw new RequestError(400, 'Import between 1 and 100 records at a time.');
    return rows.map((row, index) => {
      try {
        const record = Object.fromEntries(Object.entries(row).filter(([, value]) => value !== '').map(([key, value]) =>
          [key, model.relations?.includes(key) ? JSON.parse(value) : numeric.has(key) ? Number(value) : value]));
        return parseEntry({ entity, operation: 'save', record });
      } catch (error) {
        throw new RequestError(400, `CSV record ${index + 1}. ${error instanceof RequestError ? error.message : 'Use JSON arrays for linked records.'}`);
      }
    });
  } catch (error) {
    if (error instanceof RequestError) throw error;
    throw new RequestError(400, 'The CSV could not be read. Check headings, quoted cells and column counts.');
  }
}

const rollbackPreview = Symbol('rollback-preview');
async function lockVersion(tx) {
  await tx.query('SELECT version_no FROM catalogue_revision WHERE id=1 FOR UPDATE');
}

async function previewChanges(db, entries) {
  try {
    await db.transaction(async tx => {
      await lockVersion(tx);
      for (const entry of entries) {
        try { await applyEntry(tx, entry); }
        catch (error) {
          const problem = mapDatabaseError(error);
          if (problem instanceof RequestError) throw new RequestError(problem.status, `${entry.record.id}. ${problem.message}`);
          throw error;
        }
      }
      throw rollbackPreview;
    });
  } catch (error) {
    if (error !== rollbackPreview) throw error;
  }
}

export function managementRoutes({ db, origin, requireAdmin, readCatalog }) {
  const router = Router();
  router.use(requireAdmin, protectWrites(origin), json({ limit: '128kb' }));
  router.get('/dashboard', async (_req, res) => {
    const [catalog, changes, students] = await Promise.all([
      readCatalog(), db.query('SELECT status_name,COUNT(*) AS total FROM catalogue_changes GROUP BY status_name'),
      db.query('SELECT COUNT(id) AS total FROM student_admin_roster WHERE deleting=0')
    ]);
    const companies = catalog.companies.filter(row => row.status === 'verified');
    const offices = companies.flatMap(row => row.locations).filter(row => row.status === 'verified');
    res.json({ companies: companies.length, offices: offices.length, pins: offices.filter(row => row.lat != null && row.lng != null).length,
      roles: catalog.roles.filter(row => row.status === 'verified').length,
      resources: catalog.resources.filter(row => row.status === 'verified').length, students: Number(students[0].total),
      changes: Object.fromEntries(changes.map(row => [row.status_name, Number(row.total)])) });
  });
  router.get('/references', async (_req, res) => {
    const refs = await Promise.all(['catalogue_industries','departments'].map(table => db.query(`SELECT id,name FROM ${table} ORDER BY name`)));
    res.json({ industries: refs[0], departments: refs[1] });
  });
  router.get('/records/:entity', async (req, res) => {
    const entity = parse(entityName, req.params.entity);
    const query = parse(z.string().max(100).optional().default(''), req.query.q);
    const offset = parse(z.coerce.number().int().min(0).max(100_000), req.query.offset ?? '0');
    const model = entities[entity];
    const choice = model.label;
    const status = model.verified ? ',data_status' : '';
    const rows = await db.query(`SELECT id,${choice} AS label${status} FROM ${model.table}
      WHERE LOWER(id) LIKE LOWER(?) OR LOWER(${choice}) LIKE LOWER(?) ORDER BY ${choice},id LIMIT 101 OFFSET ?`,
    ['%' + query + '%', '%' + query + '%', offset]);
    res.json({ records: rows.slice(0, 100), more: rows.length > 100 });
  });
  router.get('/records/:entity/:id', async (req, res) => {
    const entity = parse(entityName, req.params.entity);
    const id = parse(recordId, req.params.id);
    const row = await getRecord(db, entity, id);
    if (!row) throw missing('Catalogue record not found.');
    res.json(row);
  });
  router.get('/changes', async (_req, res) => {
    const rows = await db.query(`SELECT id,label,status_name,created_by,reviewed_by,created_at,updated_at,review_note
      FROM catalogue_changes ORDER BY updated_at DESC,id LIMIT 100`);
    res.json(rows.map(cleanChange));
  });
  router.get('/changes/:id', async (req, res) => {
    const id = parse(changeId, req.params.id);
    const [row] = await db.query('SELECT * FROM catalogue_changes WHERE id=?', [id]);
    if (!row) throw missing('Catalogue change not found.');
    res.json({ ...cleanChange(row), editable: editable(row, req) });
  });
  async function draft(req, title, entries) {
    const id = randomUUID();
    const time = Date.now();
    await db.transaction(async tx => {
      await tx.query(`INSERT INTO catalogue_changes (id,label,entries_json,status_name,created_by,created_at,updated_at)
        VALUES (?,?,?,'draft',?,?,?)`, [id,title,JSON.stringify(entries),req.admin.subject,time,time]);
      await recordAudit(tx, req.admin, 'draft_created', id);
    });
    return { id, label: title, status_name: 'draft' };
  }
  router.post('/changes', async (req, res) => {
    const input = parse(draftInput, req.body);
    const entries = await prepare(db, input.entries);
    res.status(201).json(await draft(req, input.label, entries));
  });
  router.put('/changes/:id', async (req, res) => {
    const id = parse(changeId, req.params.id);
    const input = parse(draftInput, req.body);
    await db.transaction(async tx => {
      const [row] = await tx.query('SELECT * FROM catalogue_changes WHERE id=? FOR UPDATE', [id]);
      if (!row) throw missing('Catalogue change not found.');
      if (!editable(row, req)) throw conflict('This change cannot be edited in its current state.');
      const entries = await prepare(tx, input.entries);
      await tx.query(`UPDATE catalogue_changes SET label=?,entries_json=?,status_name='draft',updated_at=?,
        reviewed_by=NULL,review_note=NULL WHERE id=?`, [input.label, JSON.stringify(entries), Date.now(), id]);
      await recordAudit(tx, req.admin, 'draft_updated', id);
    });
    res.json({ id, status_name: 'draft' });
  });

  router.post('/import/preview', async (req, res) => {
    const entries = await prepare(db, parseImport(req.body), { createOnly: true });
    await previewChanges(db, entries);
    res.json({ count: entries.length, preview: entries.map(({ entity, record }) => ({ id: record.id, label: record[entities[entity].label] })) });
  });
  router.post('/import/draft', async (req, res) => {
    const input = parse(csvInput.extend({ label }), req.body);
    const entries = await prepare(db, parseImport({ entity: input.entity, csv: input.csv }), { createOnly: true });
    await previewChanges(db, entries);
    res.status(201).json(await draft(req, input.label, entries));
  });

  const transitions = {
    submit: ['draft', 'review'], approve: ['review', 'approved'], reject: ['review', 'rejected'], publish: ['approved', 'published']
  };
  router.post('/changes/:id/:action', async (req, res) => {
    const id = parse(changeId, req.params.id);
    const action = parse(z.enum(Object.keys(transitions)), req.params.action);
    const { note } = parse(approveInput, req.body);
    const [from, to] = transitions[action];
    if (action !== 'submit') assertOperator(req);
    try {
      await db.transaction(async tx => {
        if (action === 'publish') await lockVersion(tx);
        const [row] = await tx.query('SELECT * FROM catalogue_changes WHERE id=? FOR UPDATE', [id]);
        if (!row) throw missing('Catalogue change not found.');
        if (row.status_name !== from || action === 'submit' && !editable(row, req)) {
          throw conflict('This action is unavailable in the current review state.');
        }
        if (action === 'publish') {
          for (const entry of JSON.parse(row.entries_json)) await applyEntry(tx, entry);
          await tx.query('UPDATE catalogue_revision SET version_no=version_no+1 WHERE id=1');
        }
        if (action === 'approve' || action === 'reject') {
          await tx.query('UPDATE catalogue_changes SET status_name=?,reviewed_by=?,review_note=?,updated_at=? WHERE id=?',
            [to, req.admin.subject, note || null, Date.now(), id]);
        } else {
          await tx.query('UPDATE catalogue_changes SET status_name=?,updated_at=? WHERE id=?', [to, Date.now(), id]);
        }
        await recordAudit(tx, req.admin, action, id);
      });
    } catch (error) { throw mapDatabaseError(error); }
    res.json({ id, status_name: to });
  });

  router.get('/users', async (req, res) => {
    assertOperator(req);
    const rows = await db.query('SELECT id,consent_at,deleting FROM student_admin_roster ORDER BY consent_at DESC LIMIT 100');
    res.json(rows);
  });
  router.post('/users/:id/revoke', async (req, res) => {
    assertOperator(req);
    const id = parse(z.string().regex(/^[\w-]{1,100}$/), req.params.id);
    await db.transaction(async tx => {
      const [row] = await tx.query('SELECT id FROM student_admin_roster WHERE id=?', [id]);
      if (!row) throw missing('Student account not found.');
      await tx.query('DELETE FROM student_session_subjects WHERE subject=?', [id]);
      await recordAudit(tx, req.admin, 'student_sessions_revoked', id);
    });
    res.json({ ok: true });
  });
  router.get('/audit-logs', async (req, res) => {
    assertOperator(req);
    res.json(await db.query(`SELECT id,actor_id,actor_role,action_name,target_id,occurred_at
      FROM admin_audit_log ORDER BY occurred_at DESC,id LIMIT 100`));
  });
  return router;
}
