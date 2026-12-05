import assert from 'node:assert/strict';
import test from 'node:test';
import { validateTiDBCatalogue } from '../src/config/database.js';

const coordinateChecks = 'CHECK ((`lat` between -90 and 90)), CHECK ((`lng` between -180 and 180))';
function catalogue({ version = '8.0.11-TiDB-v8.5.6', setting = 'ON', definition = coordinateChecks } = {}) {
  return {
    async query(sql) {
      if (sql.startsWith('SELECT VERSION')) return [{ version }];
      if (sql.startsWith('SHOW GLOBAL VARIABLES')) return [{ Value: setting }];
      assert.equal(sql, 'SHOW CREATE TABLE company_locations');
      return [{ 'Create Table': definition }];
    }
  };
}

test('TiDB startup rejects versions without native scoped column grants', async () => {
  for (const version of ['8.0.11-TiDB-v8.5.3', '8.0.11-TiDB-v8.5.6-rc', '8.4.13']) {
    await assert.rejects(validateTiDBCatalogue(catalogue({ version })), /v8\.5\.6 or newer/);
  }
  await validateTiDBCatalogue(catalogue());
});

test('TiDB startup requires enabled, installed coordinate checks', async () => {
  await assert.rejects(validateTiDBCatalogue(catalogue({ setting: 'OFF' })), /coordinate bounds/);
  await assert.rejects(validateTiDBCatalogue(catalogue({ definition: 'CHECK (lat between -90 and 90)' })), /coordinate bounds/);
});
