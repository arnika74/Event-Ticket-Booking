import { Router } from 'express';
import { register } from '../controllers/auth.controller';
import { validate } from '../middleware/validate';
import { registerSchema } from '../validators/auth.schema';
import { loginSchema } from '../validators/auth.schema';
import { login } from '../controllers/auth.controller';

export const authRoutes = Router();
authRoutes.post('/register', validate(registerSchema), register);
authRoutes.post('/login', validate(loginSchema), login);