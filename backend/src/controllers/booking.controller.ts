import { RequestHandler } from 'express';
import { bookTickets, cancelBooking, findUserBookings } from '../services/booking.service'

export const book: RequestHandler = async (req, res) => {
  const booking = await bookTickets(res.locals.user.id, String(req.params.id), req.body.tickets);
  res.status(201).json({ booking });
};

export const myBookings: RequestHandler = async (_req, res) => {
  res.json({ bookings: await findUserBookings(res.locals.user.id) });
};

export const cancel: RequestHandler = async (req, res) => {
  res.json({ booking: await cancelBooking(res.locals.user.id, String(req.params.id)) });
};