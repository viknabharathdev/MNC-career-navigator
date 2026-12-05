import { createApp } from './app.js';
import { connectDatabase } from './config/database.js';
import { cloudServices } from './services/cloud.js';
import { configureAccounts } from './account/configuration.js';

const db = await connectDatabase();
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
    await db.close();
    await accounts?.close();
    cloud.close();
  });
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
