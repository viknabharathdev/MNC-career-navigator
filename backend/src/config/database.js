import { readFile, readdir } from 'node:fs/promises';
import { isIP } from 'node:net';

const dbFile = name => new URL(`../../../database/${name}`, import.meta.url);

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
    ssl, connectionLimit: 6, decimalNumbers: true, dateStrings: true, charset: 'utf8mb4'
  });
  return {
    mode,
    includeSamples: config.CATALOG_INCLUDE_SAMPLES === 'true',
    query: async (sql, params = []) => (await pool.execute(sql, params))[0],
    async transaction(action, { readOnly = false } = {}) {
      const connection = await pool.getConnection();
      try {
        await connection.query(readOnly ? 'START TRANSACTION WITH CONSISTENT SNAPSHOT, READ ONLY' : 'START TRANSACTION');
        const result = await action({ query: async (sql, params = []) => (await connection.execute(sql, params))[0] });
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
