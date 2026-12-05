import { Router, json } from 'express';
import { ipKeyGenerator } from 'express-rate-limit';
import { parsePhoneNumberFromString } from 'libphonenumber-js';
import { z } from 'zod';
import { providerRequest } from './provider.js';
import { accountSecurity, consentVersion, protectWrites, RequestError } from './security.js';
import { recordAudit } from '../management/audit.js';

const minute = 60_000;
const day = 24 * 60 * minute;
export const recordId = z.string().regex(/^[a-z0-9][a-z0-9-]{0,89}$/);
const code = z.string().regex(/^\d{6}$/);
const string = z.string().trim();
export const parse = (schema, value) => {
  const result = schema.safeParse(value);
  if (!result.success) {
    const issue = result.error.issues[0];
    const field = issue.path.join('.');
    throw new RequestError(400, field ? `Invalid ${field}.` : 'Invalid request.');
  }
  return result.data;
};
const challengeInput = z.strictObject({ challenge: z.string().max(43), code });
const categories = ['companies', 'roles', 'resources'];
const missingSession = () => new RequestError(401, 'Please sign in to continue.');
const badPhone = () => new RequestError(400, 'Enter a valid mobile number with its country code.');
const profileFields = 'id,display_name,consent_version,consent_at,deleting';

function phoneNumber(value, allowedCountries) {
  const phone = parsePhoneNumberFromString(value, { defaultCountry: 'IN', extract: false });
  if (!phone?.isValid() || phone.ext) throw badPhone();
  if (allowedCountries && !allowedCountries.has(phone.country)) {
    throw new RequestError(400, 'SMS verification is unavailable for this destination. Guest browsing is still available.');
  }
  return phone.number;
}

function publicProfile(profile) {
  return { id: profile.id, displayName: profile.display_name, consentVersion: profile.consent_version,
    consentAt: Number(profile.consent_at), deleting: Boolean(profile.deleting) };
}

export function studentRoutes({ db, provider, config, readCatalog }) {
  const security = accountSecurity(db, 'student', config);
  const router = Router();
  router.use(protectWrites(config.origin), json({ limit: '8kb' }));
  async function account(req) {
    const session = await security.session(req);
    if (!session || session.role_name !== 'STUDENT') throw missingSession();
    const [profile] = await db.query(`SELECT ${profileFields} FROM student_accounts WHERE id=?`, [session.subject]);
    if (!profile) throw missingSession();
    return { profile, session };
  }
  async function begin(phone, intent, ip) {
    await security.budget(['start-ip', ip], 15 * minute, 10);
    await security.budget(['start-phone', phone], 15 * minute, 3);
    await security.budget(['sms-total'], day, config.smsDailyLimit);
    // A fake opaque challenge keeps the response consistent for an unknown sign-in number.
    let state;
    try {
      state = await providerRequest(() => provider.startStudent(phone, intent === 'signup'));
    } catch (error) {
      if (error.status !== 401) throw error;
      state = { unavailable: true };
    }
    return security.newChallenge({ providerState: state, phone, intent });
  }
  router.get('/session', async (req, res) => {
    try {
      const { profile } = await account(req);
      res.json({ enabled: true, fixture: config.fixture, student: publicProfile(profile) });
    } catch (error) {
      if (error.status !== 401) throw error;
      res.json({ enabled: true, fixture: config.fixture, student: null });
    }
  });
  router.post('/start', async (req, res) => {
    const input = parse(z.strictObject({ phone: string.min(6).max(32), intent: z.enum(['login', 'signup']),
      consent: z.literal(consentVersion).optional(), adult: z.literal(true).optional() }), req.body);
    if (input.intent === 'signup' && (!input.consent || !input.adult)) {
      throw new RequestError(400, 'Adult eligibility and the current privacy notice must be confirmed.');
    }
    res.json(await begin(phoneNumber(input.phone, config.allowedCountries), input.intent, ipKeyGenerator(req.ip)));
  });
  router.post('/resend', async (req, res) => {
    const { challenge } = parse(z.strictObject({ challenge: z.string().max(43) }), req.body);
    await security.budget(['resend-ip', ipKeyGenerator(req.ip)], 15 * minute, 10);
    res.json(await security.useChallenge(challenge, true, ({ phone, intent }) => begin(phone, intent, ipKeyGenerator(req.ip))));
  });
  router.post('/verify', async (req, res) => {
    const input = parse(challengeInput, req.body);
    await security.budget(['verify-ip', ipKeyGenerator(req.ip)], 15 * minute, 30);
    const student = await security.useChallenge(input.challenge, false, async state => {
      if (state.providerState.unavailable) throw new RequestError(401, 'The supplied credentials or code could not be verified.');
      const identity = await providerRequest(() => provider.finishStudent(state.providerState, input.code));
      if (state.intent === 'signup') {
        await db.query('INSERT IGNORE INTO student_accounts (id,provider_name,consent_version,consent_at) VALUES (?,?,?,?)',
          [identity.sub, identity.providerName, consentVersion, security.now()]);
        await db.query('UPDATE student_accounts SET consent_version=?,consent_at=? WHERE id=? AND deleting=0 AND consent_version<>?',
          [consentVersion, security.now(), identity.sub, consentVersion]);
      }
      const [profile] = await db.query(`SELECT ${profileFields} FROM student_accounts WHERE id=?`, [identity.sub]);
      if (!profile || profile.consent_version !== consentVersion) {
        throw new RequestError(403, 'Complete student signup and consent before signing in.');
      }
      await security.login(req, res, identity);
      return publicProfile(profile);
    });
    res.json(student);
  });
  router.post('/logout', async (req, res) => {
    await security.logout(req, res);
    res.json({ ok: true });
  });
  router.put('/profile', async (req, res) => {
    const { profile } = await account(req);
    const { name } = parse(z.strictObject({ name: string.max(80) }), req.body);
    if (profile.deleting) throw new RequestError(409, 'Account deletion is pending.');
    if (/[\u0000-\u001f\u007f]/u.test(name)) throw new RequestError(400, 'Invalid display name.');
    await db.query('UPDATE student_accounts SET display_name=? WHERE id=? AND deleting=0', [name || null, profile.id]);
    res.json(publicProfile({ ...profile, display_name: name || null }));
  });
  router.get('/bookmarks', async (req, res) => {
    const { profile } = await account(req);
    if (profile.deleting) throw new RequestError(409, 'Account deletion is pending.');
    const catalog = await readCatalog();
    const rows = await db.query('SELECT category,record_id FROM student_bookmarks WHERE student_id=? ORDER BY saved_at DESC', [profile.id]);
    res.json(rows.flatMap(row => {
      const entry = catalog[row.category]?.find(record => record.id === row.record_id);
      return entry ? [{ category: row.category, id: row.record_id, label: entry.name || entry.title }] : [];
    }));
  });
  router.put('/bookmarks/:category/:id', async (req, res) => {
    const { profile } = await account(req);
    const category = parse(z.enum(categories), req.params.category);
    const id = parse(recordId, req.params.id);
    const { saved } = parse(z.strictObject({ saved: z.boolean() }), req.body);
    if (profile.deleting) throw new RequestError(409, 'Account deletion is pending.');
    if (saved) {
      if (!(await readCatalog())[category].some(record => record.id === id)) {
        throw new RequestError(404, 'Catalogue record not found.');
      }
      await db.transaction(async tx => {
        const [row] = await tx.query('SELECT deleting FROM student_accounts WHERE id=? FOR UPDATE', [profile.id]);
        if (!row || row.deleting) throw new RequestError(409, 'Account deletion is pending.');
        const [count] = await tx.query('SELECT COUNT(*) AS total FROM student_bookmarks WHERE student_id=?', [profile.id]);
        if (Number(count.total) >= 300) throw new RequestError(409, 'Remove a saved item before adding more.');
        await tx.query('INSERT IGNORE INTO student_bookmarks (student_id,category,record_id,saved_at) VALUES (?,?,?,?)',
          [profile.id, category, id, security.now()]);
      });
    } else {
      await db.query('DELETE FROM student_bookmarks WHERE student_id=? AND category=? AND record_id=?', [profile.id, category, id]);
    }
    res.json({ saved });
  });
  router.delete('/profile', async (req, res) => {
    parse(z.strictObject({ confirmation: z.literal('DELETE') }), req.body);
    const { profile, session } = await account(req);
    if (!profile.deleting && session.expires_at - security.now() < 28_800_000 - 15 * minute) {
      throw new RequestError(403, 'Sign in again before deleting your account.');
    }
    const [identity] = await db.query('SELECT provider_name FROM student_accounts WHERE id=?', [profile.id]);
    await db.query('UPDATE student_accounts SET deleting=1 WHERE id=?', [profile.id]);
    await providerRequest(() => provider.deleteStudent(identity.provider_name));
    await db.query('DELETE FROM student_accounts WHERE id=?', [profile.id]);
    await security.logout(req, res);
    res.json({ ok: true });
  });
  return router;
}

export function adminAuthentication({ db, provider, config }) {
  const security = accountSecurity(db, 'admin', config);
  const router = Router();
  router.use(protectWrites(config.origin), json({ limit: '8kb' }));
  router.get('/session', async (req, res) => {
    const session = await security.session(req);
    res.json({ enabled: true, fixture: config.fixture, admin: session ? { role: session.role_name } : null });
  });
  function nextStep(state) {
    // The authenticator setup key is shown once and is never stored as plaintext.
    const { setupKey, ...providerState } = state;
    return security.newChallenge(providerState, 180_000, 0).then(challenge => ({
      ...challenge, stage: state.stage, ...(setupKey && { setupKey })
    }));
  }
  router.post('/login', async (req, res) => {
    const { email, password } = parse(z.strictObject({ email: string.email().max(254), password: z.string().min(1).max(128) }), req.body);
    const user = email.toLowerCase();
    await security.budget(['password-ip', ipKeyGenerator(req.ip)], 15 * minute, 12);
    await security.budget(['password-user', user], 15 * minute, 6);
    const state = await providerRequest(() => provider.startAdmin(user, password));
    res.json(await nextStep(state));
  });
  router.post('/verify', async (req, res) => {
    const input = parse(z.strictObject({ challenge: z.string().max(43), answer: z.string().min(1).max(128) }), req.body);
    await security.budget(['mfa-ip', ipKeyGenerator(req.ip)], 15 * minute, 24);
    res.json(await security.useChallenge(input.challenge, false, async state => {
      if (state.stage !== 'NEW_PASSWORD_REQUIRED') parse(code, input.answer);
      const result = await providerRequest(() => provider.finishAdmin(state, input.answer));
      if (result.state) return nextStep(result.state);
      await recordAudit(db, { subject: result.identity.sub, role_name: result.identity.role }, 'admin_mfa_verified');
      await security.login(req, res, result.identity);
      return { admin: { role: result.identity.role } };
    }));
  });
  router.post('/logout', async (req, res) => {
    const session = await security.session(req);
    await security.logout(req, res);
    if (session) await recordAudit(db, session, 'admin_signed_out');
    res.json({ ok: true });
  });
  async function requireAdmin(req, _res, next) {
    const session = await security.session(req);
    if (!session || !['ADMIN', 'SUPER_ADMIN'].includes(session.role_name)) throw missingSession();
    req.admin = session;
    next();
  }
  return { router, requireAdmin };
}
