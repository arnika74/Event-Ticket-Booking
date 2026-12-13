import express from 'express';
import { AppError } from './errors/AppError';
import { errorHandler } from './middleware/errorHandler';
import { authRoutes } from './routes/auth.routes';
import { eventRoutes } from './routes/event.routes';
import { bookingRoutes } from './routes/booking.routes';
import cors from 'cors';

export function createApp() {
  const app = express();
  app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
  app.use(express.json());
  app.use('/api/auth', authRoutes);
  app.use('/api/events', eventRoutes);
  app.use('/api/bookings', bookingRoutes);

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use(() => {
    throw new AppError('Route not found', 404);
  });
  app.use(errorHandler);

  return app;
}