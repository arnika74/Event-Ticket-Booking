import { RequestHandler } from 'express';
import { createEvent } from '../services/event.service';
import { searchEvents } from '../services/event.service';
import { updateEvent } from '../services/event.service';
import { deleteEvent } from '../services/event.service';
import { addSeats } from '../services/event.service';

export const create: RequestHandler = async (req, res) => {
  res.status(201).json({ event: await createEvent(req.body) });
};

export const list: RequestHandler = async (_req, res) => {
  res.json({ events: await searchEvents({}) });
};

export const search: RequestHandler = async (_req, res) => {
  res.json({ events: await searchEvents(res.locals.query) });
};

export const update: RequestHandler = async (req, res) => {
  res.json({ event: await updateEvent(String(req.params.id), req.body) });
};

export const remove: RequestHandler = async (req, res) => {
  await deleteEvent(String(req.params.id));
  res.status(204).send();
};

export const increaseSeats: RequestHandler = async (req, res) => {
  res.json({ event: await addSeats(String(req.params.id), req.body.seats) });
};