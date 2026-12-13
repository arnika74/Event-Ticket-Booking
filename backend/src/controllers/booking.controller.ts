import { RequestHandler } from 'express';
import { bookTickets } from '../services/booking.service';

export const book: RequestHandler = async (req, res) => {
  const booking = await bookTickets(res.locals.user.id, String(req.params.id), req.body.tickets);
  res.status(201).json({ booking });
};