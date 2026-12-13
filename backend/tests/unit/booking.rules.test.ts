import { validateTicketCount, assertEventNotStarted } from '../../src/services/booking.rules';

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