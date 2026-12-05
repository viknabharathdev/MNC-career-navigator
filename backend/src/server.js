import { createApp } from './app.js';
import { connectDatabase, validateTiDBCatalogue } from './config/database.js';
import { cloudServices, validateFreePilot } from './services/cloud.js';
import { configureAccounts } from './account/configuration.js';

validateFreePilot(process.env);
const db = await connectDatabase();
if (db.engine === 'tidb') {
  try {
    await validateTiDBCatalogue(db);
  } catch (error) {
    await db.close();
    throw error;
  }
}
const cloud = cloudServices();
const accounts = await configureAccounts(db);
const port = Number(process.env.PORT || 4000);
const server = createApp({ db, cloud, accounts }).listen(port, '0.0.0.0', () => {
  console.log('MNC Career Navigator listening on port %d (%s catalogue)', port, db.mode);
});
let closing = false;
async function shutdown() {
  if (closing) return;
  closing = true;
  server.close(async () => {
    await accounts?.close();
    await db.close();
    cloud.close();
  });
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
