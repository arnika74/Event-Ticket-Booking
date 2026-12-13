import { RequestHandler } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { AppError } from '../errors/AppError';

export const authenticate: RequestHandler = (req, res, next) => {
  const [scheme, token] = req.headers.authorization?.split(' ') ?? [];
  if (scheme !== 'Bearer' || !token) {
    throw new AppError('Authentication required', 401);
  }
  try {
    const { sub, role } = jwt.verify(token, process.env.JWT_SECRET!) as JwtPayload;
    res.locals.user = { id: sub, role };
  } catch {
    throw new AppError('Invalid or expired token', 401);
  }
  next();
};