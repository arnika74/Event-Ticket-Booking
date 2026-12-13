import mongoose, { isObjectIdOrHexString } from 'mongoose';
import {
  assertCanCancel, assertEventNotStarted, calculateTotalPrice,
  CancellableBooking, validateTicketCount,
} from './booking.rules';import { AppError } from '../errors/AppError';
import { Booking } from '../models/booking.model';
import { EventModel } from '../models/event.model';
import { assertValidId } from './event.service';

export async function bookTickets(userId: string, eventId: string, tickets: number) {
  assertValidId(eventId);
  let booking;

  // Retried automatically if two bookings collide
  await mongoose.connection.transaction(async (session) => {
    const event = await EventModel.findById(eventId).session(session);
    if (!event) throw new AppError('Event not found', 404);
    assertEventNotStarted(event.startsAt, new Date());
    validateTicketCount(tickets, event.seatsAvailable);

    await EventModel.updateOne(
      { _id: eventId }, { $inc: { seatsAvailable: -tickets } }, { session }
    );
    [booking] = await Booking.create(
      [{
        user: userId, event: eventId, tickets,
        totalPriceInPaise: calculateTotalPrice(event.priceInPaise, tickets),
      }],
      { session }
    );
  });

  return booking;
}

export function findUserBookings(userId: string) {
  return Booking.find({ user: userId }).populate('event').sort({ bookedAt: -1 });
}

export async function cancelBooking(userId: string, bookingId: string) {
  if (!isObjectIdOrHexString(bookingId)) throw new AppError('Booking not found', 404);
  let cancelled;

  await mongoose.connection.transaction(async (session) => {
    const booking = await Booking.findById(bookingId).session(session);
    if (!booking) throw new AppError('Booking not found', 404);
    const event = await EventModel.findById(booking.event).session(session);
    if (!event) throw new AppError('Event not found', 404);

    assertCanCancel(
      {
        userId: String(booking.user),
        status: booking.status as CancellableBooking['status'],
        eventStartsAt: event.startsAt,
      },
      userId,
      new Date()
    );

    booking.status = 'cancelled';
    await booking.save({ session });
    await EventModel.updateOne(
      { _id: event._id }, { $inc: { seatsAvailable: booking.tickets } }, { session }
    );
    cancelled = booking;
  });

  return cancelled;
}