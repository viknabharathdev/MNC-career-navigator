import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';
import { catalogueRoutes } from './routes/catalogue.js';
import { catalogReader } from './models/catalog.js';

const frontend = fileURLToPath(new URL('../../frontend/dist/', import.meta.url));

export function createApp({ db, cloud = {}, config = process.env }) {
  const app = express();
  app.disable('x-powered-by');
  if (config.TRUST_PROXY_HOPS) app.set('trust proxy', Number(config.TRUST_PROXY_HOPS));
  app.use(helmet({ contentSecurityPolicy: { directives: {
    upgradeInsecureRequests: null
  }}}));
  const allowed = (config.ALLOWED_ORIGINS || 'http://localhost:5173,http://localhost:3000').split(',').map(origin => origin.trim());
  app.use('/api', cors({ origin: (origin, callback) => callback(null, !origin || allowed.includes(origin)), methods: ['GET', 'POST'] }));
  app.use('/api', rateLimit({ windowMs: 60_000, limit: 120, standardHeaders: 'draft-8',
    legacyHeaders: false, message: { error: 'Too many requests. Please try again shortly.' } }));
  app.use('/api', (_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });
  app.use('/api', express.json({ limit: '8kb' }), catalogueRoutes(catalogReader(db), db.mode, cloud));

  if (existsSync(frontend + 'index.html')) {
    app.use(express.static(frontend, { index: false }));
    app.get('/{*path}', (req, res, next) => {
      if (!req.accepts('html') || req.path.includes('.')) return next();
      res.sendFile(frontend + 'index.html');
    });
  }
  app.use((error, _req, res, next) => {
    if (res.headersSent) return next(error);
    if (error.status === 400) return res.status(400).json({ error: error.type === 'entity.parse.failed' ? 'Invalid JSON.' : error.message });
    if (error.status === 413) return res.status(413).json({ error: 'Request is too large.' });
    console.error('Catalogue request failed:', error.code || error.name);
    res.status(500).json({ error: 'The catalogue is temporarily unavailable.' });
  });
  return app;
}
