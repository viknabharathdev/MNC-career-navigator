import { readFile, readdir } from 'node:fs/promises';
import { isIP } from 'node:net';

const dbFile = name => new URL(`../../../database/${name}`, import.meta.url);

export async function validateTiDBCatalogue(db) {
  const [{ version }] = await db.query('SELECT VERSION() AS version');
  const match = version.match(/TiDB-v(\d+)\.(\d+)\.(\d+)(?!\d)(?!-(?:alpha|beta|rc))/i);
  const [major, minor, patch] = match ? match.slice(1).map(Number) : [0, 0, 0];
  if (major < 8 || major === 8 && (minor < 5 || minor === 5 && patch < 3)) {
    throw new Error('TiDB requires v8.5.3 or newer with migration 011.');
  }
  const [setting] = await db.query("SHOW GLOBAL VARIABLES LIKE 'tidb_enable_check_constraint'");
  const [table] = await db.query('SHOW CREATE TABLE company_locations');
  const definition = table['Create Table'].toLowerCase().replace(/[`\s()]/g, '');
  if (setting?.Value !== 'ON' || !definition.includes('checklatbetween-90and90') ||
      !definition.includes('checklngbetween-180and180')) {
    throw new Error('Enable TiDB CHECK constraints before importing the catalogue and verify both coordinate bounds.');
  }
  const [{ enabled }] = await db.query('SELECT @@GLOBAL.foreign_key_checks AS enabled');
  if (Number(enabled) !== 1) throw new Error('TiDB requires foreign key enforcement for session revocation.');
  await db.query('SELECT id,name FROM catalogue_industries LIMIT 0');
}

export async function connectDatabase(mode = process.env.CATALOG_MODE || 'sample', config = process.env) {
  if (mode === 'sample') {
    const { DatabaseSync } = await import('node:sqlite');
    const db = new DatabaseSync(':memory:');
    db.exec('PRAGMA foreign_keys=ON');
    db.exec(await readFile(dbFile('schema.sql'), 'utf8'));
    const verifiedSeeds = (await readdir(dbFile('verified/'))).filter(name => name.endsWith('.sql')).sort();
    for (const filename of ['seed.sql', ...verifiedSeeds.map(name => 'verified/' + name)]) {
      const sql = await readFile(dbFile(filename), 'utf8');
      db.exec(sql.replace('START TRANSACTION;', 'BEGIN TRANSACTION;'));
    }
    const query = async (sql, params = []) => {
      const statement = db.prepare(sql.replace(/^INSERT IGNORE/i, 'INSERT OR IGNORE').replace(/ FOR UPDATE$/i, ''));
      return /^(SELECT|WITH|PRAGMA)\b/i.test(sql) ? statement.all(...params) : { affectedRows: Number(statement.run(...params).changes) };
    };
    let pending = Promise.resolve();
    const exclusive = work => {
      const next = pending.then(work);
      pending = next.catch(() => {});
      return next;
    };
    return {
      mode,
      includeSamples: config.CATALOG_INCLUDE_SAMPLES !== 'false',
      query: (sql, params) => exclusive(() => query(sql, params)),
      transaction: action => exclusive(async () => {
        db.exec('BEGIN');
        try {
          const result = await action({ query });
          db.exec('COMMIT');
          return result;
        } catch (error) {
          db.exec('ROLLBACK');
          throw error;
        }
      }),
      close: async () => db.close()
    };
  }
  if (mode !== 'mysql') throw new Error('CATALOG_MODE must be sample or mysql.');
  const engine = config.DB_ENGINE ?? 'mysql';
  if (!['mysql', 'tidb'].includes(engine)) throw new Error('DB_ENGINE must be mysql or tidb.');
  const tidb = engine === 'tidb';
  const caPath = config.DB_SSL_CA_PATH;
  const verifyIdentity = config.DB_SSL_VERIFY_IDENTITY === 'true';
  if (config.NODE_ENV === 'production' && !verifyIdentity) {
    throw new Error('Production MySQL requires DB_SSL_VERIFY_IDENTITY=true.');
  }
  if (verifyIdentity && !caPath) throw new Error('DB_SSL_CA_PATH is required when DB_SSL_VERIFY_IDENTITY=true.');
  const { default: mysql } = await import('mysql2/promise');
  let secret = {};
  if (config.DB_SECRET_ARN) {
    const { SecretsManagerClient, GetSecretValueCommand } = await import('@aws-sdk/client-secrets-manager');
    const client = new SecretsManagerClient({ region: config.AWS_REGION });
    try {
      const result = await client.send(new GetSecretValueCommand({SecretId: config.DB_SECRET_ARN}));
      try {
        secret = JSON.parse(result.SecretString);
      } catch {
        // JSON parse errors can include excerpts from the secret.
        throw new Error('The database secret must contain valid JSON.');
      }
      if (typeof secret?.username !== 'string' || !secret.username || typeof secret?.password !== 'string' || !secret.password) {
        throw new Error('The database secret must contain a username and password.');
      }
    } finally { client.destroy(); }
  }
  const host = secret.host || config.DB_HOST || 'localhost';
  // mysql2 does not match the certificate identity against IP addresses.
  if (verifyIdentity && isIP(host)) {
    throw new Error('Database hostname verification requires the database DNS hostname.');
  }
  const ssl = caPath
    ? {
      ca: await readFile(caPath, 'utf8'),
      rejectUnauthorized: true,
      verifyIdentity
    }
    : undefined;
  const pool = mysql.createPool({
    host,
    port: Number(secret.port || config.DB_PORT || 3306),
    database: secret.dbname || config.DB_NAME || 'career_navigator',
    user: secret.username || config.DB_USER,
    password: secret.password || config.DB_PASSWORD,
    ssl, connectionLimit: 6, ...(tidb && { maxIdle: 2, idleTimeout: 60_000 }),
    decimalNumbers: true, dateStrings: true, charset: 'utf8mb4'
  });
  return {
    mode,
    engine,
    includeSamples: config.CATALOG_INCLUDE_SAMPLES === 'true',
    query: async (sql, params = []) => (await pool.execute(sql, params))[0],
    async transaction(action, { readOnly = false } = {}) {
      const connection = await pool.getConnection();
      try {
        if (tidb) {
          if (readOnly) await connection.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ');
          await connection.query(readOnly ? 'START TRANSACTION WITH CONSISTENT SNAPSHOT' : 'BEGIN PESSIMISTIC');
        } else {
          await connection.query(readOnly ? 'START TRANSACTION WITH CONSISTENT SNAPSHOT, READ ONLY' : 'START TRANSACTION');
        }
        const result = await action({ query: async (sql, params = []) => {
          // TiDB does not enforce bare READ ONLY. Catalogue SQL also uses the SELECT-only reader.
          if (tidb && readOnly && (!/^\s*SELECT\b/i.test(sql) || /\b(?:INTO|FOR\s+(?:UPDATE|SHARE)|LOCK\s+IN)\b/i.test(sql))) {
            throw new Error('Only non-locking SELECT is allowed in a read-only TiDB transaction.');
          }
          return (await connection.execute(sql, params))[0];
        } });
        await connection.commit();
        return result;
      } catch (error) {
        await connection.rollback();
        throw error;
      } finally {
        connection.release();
      }
    },
    close: () => pool.end()
  };
}
