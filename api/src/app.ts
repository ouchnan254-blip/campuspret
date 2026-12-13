// Assemblage de l'application Express (sans écoute réseau : testable).
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { authRouter } from './routes/auth.ts';
import { itemsRouter } from './routes/items.ts';
import { loansRouter, meRouter } from './routes/loans.ts';
import { errorHandler, notFoundHandler } from './middleware/error-handler.ts';

export function createApp() {
  const app = express();
  app.use(helmet()); // en-têtes de sécurité (CSP, HSTS, nosniff...)
  app.use(
    cors({
      origin: (process.env.CORS_ORIGINS ?? 'http://localhost:5173').split(','),
      exposedHeaders: ['Location'],
    }),
  );
  app.use(express.json({ limit: '100kb' }));

  const api = express.Router();
  api.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });
  api.use('/auth', authRouter);
  api.use('/items', itemsRouter);
  api.use('/loans', loansRouter);
  api.use('/me', meRouter);
  app.use('/api/v1', api);

  app.use(notFoundHandler); // aucune route n'a répondu : 404
  app.use(errorHandler); // toujours en dernier
  return app;
}
