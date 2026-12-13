import { RequestHandler } from 'express';

export const requireAdmin: RequestHandler = (_req, _res, next) => next();