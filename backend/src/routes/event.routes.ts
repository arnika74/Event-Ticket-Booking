import { Router } from 'express';
import { create } from '../controllers/event.controller';
import { authenticate } from '../middleware/authenticate';
import { requireAdmin } from '../middleware/requireAdmin';
import { validate } from '../middleware/validate';
import { eventSchema } from '../validators/event.schema';

export const eventRoutes = Router();
eventRoutes.post('/', authenticate, requireAdmin, validate(eventSchema), create);