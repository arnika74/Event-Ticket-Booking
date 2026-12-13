import { RequestHandler } from 'express';
import { ZodType } from 'zod';
import { AppError } from '../errors/AppError';

export const validate = (schema: ZodType): RequestHandler => (req, _res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) throw new AppError(result.error.issues[0].message, 400);
  req.body = result.data; // unknown fields such as "role" are removed
  next();
};

export const validateQuery = (schema: ZodType): RequestHandler => (req, res, next) => {
  const result = schema.safeParse(req.query);
  if (!result.success) throw new AppError(result.error.issues[0].message, 400);
  res.locals.query = result.data;
  next();
};