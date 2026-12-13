import { RequestHandler } from 'express';
import { createEvent } from '../services/event.service';

export const create: RequestHandler = async (req, res) => {
  res.status(201).json({ event: await createEvent(req.body) });
};