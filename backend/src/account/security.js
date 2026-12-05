import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes } from 'node:crypto';

export class RequestError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const token = () => randomBytes(32).toString('base64url');
const validToken = /^[\w-]{43}$/;
const digest = value => createHash('sha256').update(value).digest('hex');
export const consentVersion = 'student-privacy-v1';
const attemptLimit = 5;

function readCookie(req, name) {
  return (req.headers.cookie || '').split(';').map(item => item.trim()).find(item => item.startsWith(name + '='))?.slice(name.length + 1);
}

export function protectWrites(origin) {
  return (req, _res, next) => {
    if (['GET', 'HEAD'].includes(req.method)) return next();
    if (req.get('origin') !== origin || req.get('x-career-request') !== '1' || !req.is('application/json')) {
      return next(new RequestError(403, 'Request origin or format is invalid.'));
    }
    return next();
  };
}

export function accountSecurity(db, realm, { key, origin, now = Date.now }) {
  const secure = origin.startsWith('https://');
  const cookieName = (secure ? '__Host-' : '') + 'career-' + realm;
  const sessions = realm + '_sessions';
  const challenges = realm + '_challenges';
  const limits = realm + '_auth_limits';
  const sessionLifetime = realm === 'student' ? 28_800_000 : 1_800_000;

  function seal(state) {
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', key, iv);
    cipher.setAAD(Buffer.from(realm));
    const payload = Buffer.concat([cipher.update(JSON.stringify(state)), cipher.final()]);
    return Buffer.concat([iv, cipher.getAuthTag(), payload]).toString('base64url');
  }

  function unseal(value) {
    const packed = Buffer.from(value, 'base64url');
    const decipher = createDecipheriv('aes-256-gcm', key, packed.subarray(0, 12));
    decipher.setAAD(Buffer.from(realm));
    decipher.setAuthTag(packed.subarray(12, 28));
    return JSON.parse(Buffer.concat([decipher.update(packed.subarray(28)), decipher.final()]));
  }

  async function budget(values, period, maximum) {
    const slot = Math.floor(now() / period);
    const bucket = createHmac('sha256', key).update(JSON.stringify([realm, slot, ...values])).digest('hex');
    await db.query(`INSERT IGNORE INTO ${limits} (bucket,used,expires_at) VALUES (?,0,?)`, [bucket, (slot + 1) * period]);
    const { affectedRows } = await db.query(`UPDATE ${limits} SET used=used+1 WHERE bucket=? AND used<?`, [bucket, maximum]);
    if (!affectedRows) throw new RequestError(429, 'Too many attempts. Please try again later.');
  }

  async function newChallenge(state, lifetime = 180_000, cooldown = 60_000) {
    const handle = token();
    const time = now();
    await db.query(`INSERT INTO ${challenges} (digest,sealed_state,expires_at,resend_at) VALUES (?,?,?,?)`,
      [digest(handle), seal(state), time + lifetime, time + cooldown]);
    return { challenge: handle, expiresIn: lifetime / 1000, resendAfter: cooldown / 1000 };
  }

  // Reserve the challenge during the provider request so parallel requests cannot replay it.
  async function useChallenge(handle, resend, action) {
    if (typeof handle !== 'string' || !validToken.test(handle)) throw new RequestError(400, 'Start a new verification request.');
    const id = digest(handle);
    const time = now();
    const { affectedRows } = await db.query(`UPDATE ${challenges} SET busy=1,attempts=attempts+?
      WHERE digest=? AND expires_at>? AND busy=0 AND attempts<? AND resend_at<=?`,
    [resend ? 0 : 1, id, time, attemptLimit, resend ? time : Number.MAX_SAFE_INTEGER]);
    if (!affectedRows) {
      const [row] = await db.query(`SELECT expires_at,resend_at,attempts FROM ${challenges} WHERE digest=?`, [id]);
      if (resend && row?.expires_at > time && row.attempts < attemptLimit && row.resend_at > time) {
        throw new RequestError(429, 'Wait for the resend timer before requesting another code.');
      }
      throw new RequestError(400, 'This verification has expired or reached its attempt limit. Start again.');
    }
    try {
      const [row] = await db.query(`SELECT sealed_state FROM ${challenges} WHERE digest=?`, [id]);
      const result = await action(unseal(row.sealed_state));
      await db.query(`DELETE FROM ${challenges} WHERE digest=?`, [id]);
      return result;
    } finally {
      await db.query(`UPDATE ${challenges} SET busy=0 WHERE digest=?`, [id]);
    }
  }

  const cookie = { httpOnly: true, secure, sameSite: 'strict', path: '/' };
  const sessionDigest = req => {
    const value = readCookie(req, cookieName);
    return value && validToken.test(value) ? digest(value) : null;
  };
  async function revoke(req, store = db) {
    const value = sessionDigest(req);
    if (value) await store.query(`DELETE FROM ${sessions} WHERE digest=?`, [value]);
  }
  async function logout(req, res) {
    await revoke(req);
    res.clearCookie(cookieName, cookie);
  }
  async function login(req, res, identity) {
    const value = token();
    const save = async store => {
      await revoke(req, store);
      await store.query(`INSERT INTO ${sessions} (digest,subject,role_name,expires_at) VALUES (?,?,?,?)`,
        [digest(value), identity.sub, identity.role, now() + sessionLifetime]);
    };
    if (realm === 'student') {
      await db.transaction(async store => {
        const [account] = await store.query('SELECT deleting FROM student_accounts WHERE id=? FOR UPDATE', [identity.sub]);
        if (!account || account.deleting) throw new RequestError(401, 'Student account is unavailable.');
        await store.query('INSERT IGNORE INTO student_session_subjects (subject) VALUES (?)', [identity.sub]);
        await save(store);
      });
    } else {
      await save(db);
    }
    res.cookie(cookieName, value, { ...cookie, maxAge: sessionLifetime });
  }
  async function session(req) {
    const value = sessionDigest(req);
    if (!value) return null;
    const [row] = await db.query(`SELECT subject,role_name,expires_at FROM ${sessions} WHERE digest=? AND expires_at>?`, [value, now()]);
    return row || null;
  }
  return { db, now, budget, newChallenge, useChallenge, login, logout, session };
}
