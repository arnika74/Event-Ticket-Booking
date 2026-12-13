export function validateTicketCount(tickets: number, seatsAvailable: number): void {
    if (!Number.isInteger(tickets) || tickets < 1) {
    throw new Error('Tickets must be a whole number of at least 1');
  }
  if (tickets > seatsAvailable) {
    throw new Error('Not enough seats available');
  }
}

export function assertEventNotStarted(startsAt: Date, now: Date): void {
    if (startsAt.getTime() <= now.getTime()) {
    throw new Error('Event has already started');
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
    throw new Error('You can only cancel your own booking');
  }
  if (booking.status === 'cancelled') {
    throw new Error('Booking is already cancelled');
  }
  assertEventNotStarted(booking.eventStartsAt, now);
}