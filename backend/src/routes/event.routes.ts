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

export const eventRoutes = Router();
eventRoutes.post('/', authenticate, requireAdmin, validate(eventSchema), create);

eventRoutes.get('/', authenticate, list);
eventRoutes.get('/search', authenticate, validateQuery(searchSchema), search);