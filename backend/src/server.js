import { createApp } from './app.js';
import { connectDatabase } from './config/database.js';
import { cloudServices } from './services/cloud.js';

const db = await connectDatabase();
const cloud = cloudServices();
const port = Number(process.env.PORT || 4000);
const server = createApp({ db, cloud }).listen(port, '0.0.0.0', () => {
  console.log('MNC Career Navigator listening on port %d (%s catalogue)', port, db.mode);
});
let closing = false;
async function shutdown() {
  if (closing) return;
  closing = true;
  server.close(async () => {
    await db.close();
    cloud.close();
  });
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
