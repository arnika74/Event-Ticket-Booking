import { AppError } from '../../src/errors/AppError';
import {
  validateTicketCount,
  assertEventNotStarted,
  assertCanCancel,
} from '../../src/services/booking.rules';

const past = new Date('2026-06-10T10:00:00Z');
const now = new Date('2026-06-15T10:00:00Z');
const future = new Date('2026-06-20T10:00:00Z');
const booking = { userId: 'user-1', status: 'confirmed' as const, eventStartsAt: future };

function statusOf(action: () => void): number | undefined {
  try {
    action();
  } catch (error) {
    return (error as AppError).statusCode;
  }
  return undefined;
}

describe('booking rule status codes', () => {
  it.each([
    ['invalid ticket count', 400, () => validateTicketCount(0, 10)],
    ['not enough seats', 409, () => validateTicketCount(11, 10)],
    ['started event', 409, () => assertEventNotStarted(past, now)],
    ['another user', 403, () => assertCanCancel(booking, 'user-2', now)],
    ['already cancelled', 409, () => assertCanCancel({ ...booking, status: 'cancelled' }, 'user-1', now)],
  ])('%s returns %i', (_name, status, action) => {
    expect(statusOf(action)).toBe(status);
  });
});