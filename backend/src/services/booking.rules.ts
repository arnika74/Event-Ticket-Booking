import { AppError } from '../errors/AppError';

export function validateTicketCount(tickets: number, seatsAvailable: number): void {
    if (!Number.isInteger(tickets) || tickets < 1) {
    throw new AppError('Tickets must be a whole number of at least 1', 400);
  }
  if (tickets > seatsAvailable) {
    throw new AppError('Not enough seats available', 409);
  }
}

export function assertEventNotStarted(startsAt: Date, now: Date): void {
    if (startsAt.getTime() <= now.getTime()) {
    throw new AppError('Event has already started', 409);
  }
}

export function calculateTotalPrice(priceInPaise: number, tickets: number): number {
  return priceInPaise * tickets;
}

export interface CancellableBooking {
  userId: string;
  status: 'confirmed' | 'cancelled';
  eventStartsAt: Date;
}

export function assertCanCancel(booking: CancellableBooking, userId: string, now: Date): void {
  if (booking.userId !== userId) {
    throw new AppError('You can only cancel your own booking', 403);
  }
  if (booking.status === 'cancelled') {
    throw new AppError('Booking is already cancelled', 409);
  }
  assertEventNotStarted(booking.eventStartsAt, now);
}