import express from 'express';
import { AppError } from './errors/AppError';
import { errorHandler } from './middleware/errorHandler';
import { authRoutes } from './routes/auth.routes';
import { eventRoutes } from './routes/event.routes';

export function createApp() {
  const app = express();
  app.use(express.json());
  app.use('/api/auth', authRoutes);
  app.use('/api/events', eventRoutes);

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use(() => {
    throw new AppError('Route not found', 404);
  });
  app.use(errorHandler);

  return app;
}