import {
  validateTicketCount,
  assertEventNotStarted,
  calculateTotalPrice,
  assertCanCancel,
  CancellableBooking,
} from '../../src/services/booking.rules';

describe('validateTicketCount', () => {
  it.each([0, -1, 1.5, NaN])('rejects %p tickets', (tickets) => {
    expect(() => validateTicketCount(tickets, 10))
      .toThrow('Tickets must be a whole number of at least 1');
  });

  it('rejects more tickets than seats available', () => {
    expect(() => validateTicketCount(11, 10)).toThrow('Not enough seats available');
  });

  it('allows booking all remaining seats', () => {
    expect(() => validateTicketCount(10, 10)).not.toThrow();
  });
});

describe('assertEventNotStarted', () => {
  const now = new Date('2026-06-15T10:00:00Z');

  it('allows an event that starts in the future', () => {
    const startsAt = new Date('2026-06-15T10:00:01Z');
    expect(() => assertEventNotStarted(startsAt, now)).not.toThrow();
  });

  it('rejects an event that started in the past', () => {
    const startsAt = new Date('2026-06-15T09:59:59Z');
    expect(() => assertEventNotStarted(startsAt, now)).toThrow('Event has already started');
  });

  it('rejects an event that starts exactly now', () => {
    expect(() => assertEventNotStarted(now, now)).toThrow('Event has already started');
  });
});

describe('calculateTotalPrice', () => {
  it('multiplies the ticket price by the number of tickets', () => {
    expect(calculateTotalPrice(50000, 3)).toBe(150000);
  });

  it('stays exact for prices that include paise', () => {
    expect(calculateTotalPrice(19999, 3)).toBe(59997);
  });
});

describe('assertCanCancel', () => {
  const now = new Date('2026-06-15T10:00:00Z');
  const booking: CancellableBooking = {
    userId: 'user-1',
    status: 'confirmed',
    eventStartsAt: new Date('2026-06-20T10:00:00Z'),
  };

  it('allows the owner to cancel before the event starts', () => {
    expect(() => assertCanCancel(booking, 'user-1', now)).not.toThrow();
  });

  it('rejects another user', () => {
    expect(() => assertCanCancel(booking, 'user-2', now))
      .toThrow('You can only cancel your own booking');
  });

  it('rejects an already cancelled booking', () => {
    const cancelled: CancellableBooking = { ...booking, status: 'cancelled' };
    expect(() => assertCanCancel(cancelled, 'user-1', now))
      .toThrow('Booking is already cancelled');
  });

  it('rejects cancelling after the event has started', () => {
    const started = { ...booking, eventStartsAt: new Date('2026-06-10T10:00:00Z') };
    expect(() => assertCanCancel(started, 'user-1', now))
      .toThrow('Event has already started');
  });
});