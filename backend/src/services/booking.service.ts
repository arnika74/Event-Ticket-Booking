import mongoose from 'mongoose';
import { AppError } from '../errors/AppError';
import { Booking } from '../models/booking.model';
import { EventModel } from '../models/event.model';
import { assertEventNotStarted, calculateTotalPrice, validateTicketCount } from './booking.rules';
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