import express from 'express';
import { AppError } from './errors/AppError';
import { errorHandler } from './middleware/errorHandler';

export function createApp() {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use(() => {
    throw new AppError('Route not found', 404);
  });
  app.use(errorHandler);

  return app;
}