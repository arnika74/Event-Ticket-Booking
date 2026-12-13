import { validateTicketCount } from '../../src/services/booking.rules';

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