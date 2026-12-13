import { RequestHandler } from 'express';
import { AppError } from '../errors/AppError';

export const requireAdmin: RequestHandler = (_req, res, next) => {
  if (res.locals.user?.role !== 'admin') {
    throw new AppError('Admin access required', 403);
  }
  next();
};