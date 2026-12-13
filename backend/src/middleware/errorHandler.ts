import { ErrorRequestHandler } from 'express';
import { AppError } from '../errors/AppError';

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof AppError) {
    res.status(error.statusCode).json({ message: error.message });
    return;
  }
  if (error.type === 'entity.parse.failed') {
    res.status(400).json({ message: 'Invalid JSON' });
    return;
  }
  console.error(error);
  res.status(500).json({ message: 'Something went wrong' });
};