import { Router } from 'express';
import { create } from '../controllers/event.controller';
import { authenticate } from '../middleware/authenticate';
import { requireAdmin } from '../middleware/requireAdmin';
import { validate } from '../middleware/validate';
import { eventSchema } from '../validators/event.schema';
import { list } from '../controllers/event.controller';
import { search } from '../controllers/event.controller';
import { validateQuery } from '../middleware/validate';
import { searchSchema } from '../validators/event.schema';
import { update } from '../controllers/event.controller';
import { remove } from '../controllers/event.controller';
import { increaseSeats } from '../controllers/event.controller';
import { addSeatsSchema } from '../validators/event.schema';
import { book } from '../controllers/booking.controller';
import { bookingSchema } from '../validators/booking.schema';
import { updateEventSchema } from '../validators/event.schema';

export const eventRoutes = Router();
eventRoutes.post('/', authenticate, requireAdmin, validate(eventSchema), create);

eventRoutes.get('/', authenticate, list);
eventRoutes.get('/search', authenticate, validateQuery(searchSchema), search);
eventRoutes.put('/:id', authenticate, requireAdmin, validate(updateEventSchema), update);
eventRoutes.delete('/:id', authenticate, requireAdmin, remove);
eventRoutes.post('/:id/add-seats', authenticate, requireAdmin, validate(addSeatsSchema), increaseSeats);
eventRoutes.post('/:id/book', authenticate, validate(bookingSchema), book);
