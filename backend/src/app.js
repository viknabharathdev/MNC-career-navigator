import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';
import { catalogueRoutes } from './routes/catalogue.js';
import { catalogReader } from './models/catalog.js';
import { studentRoutes, adminAuthentication } from './account/routes.js';
import { managementRoutes } from './management/routes.js';

const frontend = fileURLToPath(new URL('../../frontend/dist/', import.meta.url));

export function createApp({ db, cloud = {}, accounts, config = process.env }) {
  const app = express();
  app.disable('x-powered-by');
  if (config.TRUST_PROXY_HOPS) app.set('trust proxy', Number(config.TRUST_PROXY_HOPS));
  app.use(helmet({ contentSecurityPolicy: { directives: {
    upgradeInsecureRequests: null
  }}}));
  const allowed = (config.ALLOWED_ORIGINS || 'http://localhost:5173,http://localhost:3000').split(',').map(origin => origin.trim());
  app.use('/api', (_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });
  app.use('/api', rateLimit({ windowMs: 60_000, limit: 120, standardHeaders: 'draft-8',
    legacyHeaders: false, message: { error: 'Too many requests. Please try again shortly.' } }));
  const readCatalog = catalogReader(db, { trackRevision: Boolean(accounts) });
  if (accounts?.studentDb) {
    const { studentDb, provider, config: identityConfig } = accounts;
    app.use('/api/account', express.json({ limit: '8kb' }), studentRoutes({ db: studentDb, provider, config: identityConfig, readCatalog }));
  } else {
    app.get('/api/account/session', (_req, res) => res.json({ enabled: false, student: null }));
  }
  if (accounts) {
    const { adminDb, provider, config: identityConfig } = accounts;
    const admin = adminAuthentication({ db: adminDb, provider, config: identityConfig });
    app.use('/api/admin/auth', express.json({ limit: '8kb' }), admin.router);
    app.use('/api/admin', express.json({ limit: '128kb' }), managementRoutes({ db: adminDb,
      origin: identityConfig.origin, requireAdmin: admin.requireAdmin, readCatalog }));
  } else {
    app.get('/api/admin/auth/session', (_req, res) => res.json({ enabled: false, admin: null }));
  }
  app.use('/api', (req, res, next) => {
    // Keep private routes same-origin even when account handling is disabled.
    if (/^\/(account|admin)(?:\/|$)/i.test(req.path)) {
      return res.status(404).json({ error: 'API route not found.' });
    }
    next();
  });
  app.use('/api', cors({ origin: (origin, callback) => callback(null, !origin || allowed.includes(origin)), methods: ['GET', 'POST'] }),
    express.json({ limit: '8kb' }), catalogueRoutes(readCatalog, db.mode, cloud));
  app.use('/api', (_req, res) => res.status(404).json({ error: 'API route not found.' }));

  if (existsSync(frontend + 'index.html')) {
    app.use(express.static(frontend, { index: false }));
    app.get('/{*path}', (req, res, next) => {
      if (!req.accepts('html') || req.path.includes('.')) return next();
      res.sendFile(frontend + 'index.html');
    });
  }
  app.use((error, _req, res, next) => {
    if (res.headersSent) return next(error);
    if (error.status >= 400 && error.status < 500) return res.status(error.status).json({
      error: error.type === 'entity.parse.failed' ? 'Invalid JSON.' : error.status === 413 ? 'Request is too large.' : error.message
    });
    if (error.status === 503) return res.status(503).json({ error: 'Authentication is temporarily unavailable.' });
    console.error('Catalogue request failed:', error.code || error.name);
    res.status(500).json({ error: 'The catalogue is temporarily unavailable.' });
  });
  return app;
}
