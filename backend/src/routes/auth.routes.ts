import { Router } from 'express';
import { register } from '../controllers/auth.controller';
import { validate } from '../middleware/validate';
import { registerSchema } from '../validators/auth.schema';

export const authRoutes = Router();
authRoutes.post('/register', validate(registerSchema), register);