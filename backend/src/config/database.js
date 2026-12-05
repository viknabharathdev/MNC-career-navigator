import { readFile, readdir } from 'node:fs/promises';

const dbFile = name => new URL(`../../../database/${name}`, import.meta.url);

export async function connectDatabase(mode = process.env.CATALOG_MODE || 'sample') {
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
    return {
      mode,
      query: async (sql, params = []) => db.prepare(sql).all(...params),
      close: async () => db.close()
    };
  }
  if (mode !== 'mysql') throw new Error('CATALOG_MODE must be sample or mysql.');
  const caPath = process.env.DB_SSL_CA_PATH;
  const verifyIdentity = process.env.DB_SSL_VERIFY_IDENTITY === 'true';
  if (verifyIdentity && !caPath) throw new Error('DB_SSL_CA_PATH is required when DB_SSL_VERIFY_IDENTITY=true.');
  const { default: mysql } = await import('mysql2/promise');
  let secret = {};
  if (process.env.DB_SECRET_ARN) {
    const { SecretsManagerClient, GetSecretValueCommand } = await import('@aws-sdk/client-secrets-manager');
    const client = new SecretsManagerClient({});
    try {
      const result = await client.send(new GetSecretValueCommand({SecretId: process.env.DB_SECRET_ARN}));
      secret = JSON.parse(result.SecretString);
    } finally { client.destroy(); }
  }
  const ssl = caPath
    ? {
      ca: await readFile(caPath, 'utf8'),
      rejectUnauthorized: true,
      verifyIdentity
    }
    : undefined;
  const pool = mysql.createPool({
    host: secret.host || process.env.DB_HOST || 'localhost',
    port: Number(secret.port || process.env.DB_PORT || 3306),
    database: secret.dbname || process.env.DB_NAME || 'career_navigator',
    user: secret.username || process.env.DB_USER,
    password: secret.password || process.env.DB_PASSWORD,
    ssl, connectionLimit: 6, decimalNumbers: true, dateStrings: true, charset: 'utf8mb4'
  });
  return {
    mode,
    includeSamples: process.env.CATALOG_INCLUDE_SAMPLES === 'true',
    query: async (sql, params = []) => (await pool.execute(sql, params))[0],
    close: () => pool.end()
  };
}
