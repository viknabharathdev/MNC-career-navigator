import assert from 'node:assert/strict';
import test from 'node:test';
import { validateTiDBCatalogue } from '../src/config/database.js';

const coordinateChecks = 'CHECK ((`lat` between -90 and 90)), CHECK ((`lng` between -180 and 180))';
function catalogue({ version = '8.0.11-TiDB-v8.5.3-serverless', setting = 'ON', definition = coordinateChecks, foreignKeys = 1 } = {}) {
  return {
    async query(sql) {
      if (sql.startsWith('SELECT VERSION')) return [{ version }];
      if (sql.startsWith('SHOW GLOBAL VARIABLES')) return [{ Value: setting }];
      if (sql.startsWith('SELECT @@GLOBAL.foreign_key_checks')) return [{ enabled: foreignKeys }];
      if (sql === 'SELECT id,name FROM catalogue_industries LIMIT 0') return [];
      assert.equal(sql, 'SHOW CREATE TABLE company_locations');
      return [{ 'Create Table': definition }];
    }
  };
}

test('TiDB startup accepts 8.5.3 Starter and later supported releases', async () => {
  for (const version of ['8.0.11-TiDB-v8.5.2', '8.0.11-TiDB-v8.5.3-rc', '8.4.13']) {
    await assert.rejects(validateTiDBCatalogue(catalogue({ version })), /v8\.5\.3 or newer/);
  }
  await validateTiDBCatalogue(catalogue());
  await validateTiDBCatalogue(catalogue({ version: '8.0.11-TiDB-v8.5.6' }));
});

test('TiDB startup requires enabled, installed coordinate checks', async () => {
  await assert.rejects(validateTiDBCatalogue(catalogue({ setting: 'OFF' })), /coordinate bounds/);
  await assert.rejects(validateTiDBCatalogue(catalogue({ definition: 'CHECK (lat between -90 and 90)' })), /coordinate bounds/);
  await assert.rejects(validateTiDBCatalogue(catalogue({ foreignKeys: 0 })), /foreign key enforcement/);
});
