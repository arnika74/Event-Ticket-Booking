import { RequestHandler } from 'express';
import { createEvent } from '../services/event.service';
import { searchEvents } from '../services/event.service';

export const create: RequestHandler = async (req, res) => {
  res.status(201).json({ event: await createEvent(req.body) });
};

export const list: RequestHandler = async (_req, res) => {
  res.json({ events: await searchEvents({}) });
};

export const search: RequestHandler = async (_req, res) => {
  res.json({ events: await searchEvents(res.locals.query) });
};