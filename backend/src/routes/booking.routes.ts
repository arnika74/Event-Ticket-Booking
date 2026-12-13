import { Router } from 'express';
import { cancel, myBookings } from '../controllers/booking.controller';
import { authenticate } from '../middleware/authenticate';

export const bookingRoutes = Router();
bookingRoutes.get('/me', authenticate, myBookings);
bookingRoutes.post('/:id/cancel', authenticate, cancel);