import express from 'express';
import cors from 'cors';
import clothingRouter from './routes/clothing.js';
import outfitsRouter from './routes/outfits.js';
import plansRouter from './routes/plans.js';
import usageRouter from './routes/usage.js';
import { HttpError } from './lib/http.js';
import { currentUser, requireDatabase } from './lib/currentUser.js';

export function createApp() {
  const app = express();
  app.disable('x-powered-by');

  app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
  app.use((req, res, next) => {
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('Cache-Control', 'no-store');
    next();
  });
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'closetmatch-api' });
  });

  const api = express.Router();
  api.use(requireDatabase, currentUser);
  api.get('/me', (req, res) => res.json(req.user));
  api.use('/clothing', clothingRouter);
  api.use('/outfits', outfitsRouter);
  api.use('/plans', plansRouter);
  api.use('/usage', usageRouter);
  app.use('/api', api);

  app.use((req, res) => {
    res.status(404).json({ error: 'Not found' });
  });

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Request body must be valid JSON' });
    if (err.type === 'entity.too.large') return res.status(413).json({ error: 'Request body is too large' });
    if (err instanceof HttpError) {
      if (err.status >= 500) console.error(err.message, err.cause?.message ?? '');
      return res.status(err.status).json(err.details ? { error: err.message, details: err.details } : { error: err.message });
    }
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  });

  return app;
}
