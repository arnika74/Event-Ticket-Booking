import jwt from 'jsonwebtoken';
import request from 'supertest';
import { createApp } from '../../src/app';
import { Booking } from '../../src/models/booking.model';
import { EventModel } from '../../src/models/event.model';
import { useTestDatabase } from '../helpers/db';

describe('my bookings and cancellation', () => {
  useTestDatabase();
  const app = createApp();
  const owner = '0123456789abcdef01234567';
  const other = 'abcdefabcdefabcdefabcdef';
  let eventId: string;
  let bookingId: string;

  const auth = (userId: string) =>
    `Bearer ${jwt.sign({ sub: userId, role: 'user' }, process.env.JWT_SECRET!)}`;
  const myBookings = (userId: string) =>
    request(app).get('/api/bookings/me').set('Authorization', auth(userId));
  const cancel = (id = bookingId, userId = owner) =>
    request(app).post(`/api/bookings/${id}/cancel`).set('Authorization', auth(userId));
  const seatsLeft = async () => (await EventModel.findById(eventId))?.seatsAvailable;

  beforeEach(async () => {
    await Booking.deleteMany({});
    await EventModel.deleteMany({});
    const event = await EventModel.create({
      code: 'ROCK01', name: 'Rock Night', venue: 'City Hall', category: 'concert',
      startsAt: new Date('2030-01-01'), priceInPaise: 50000, seatsAvailable: 8,
    });
    eventId = event.id;
    const booking = await Booking.create({
      user: owner, event: eventId, tickets: 2, totalPriceInPaise: 100000,
    });
    bookingId = booking.id;
  });

  it('requires a token to list bookings', async () => {
    const response = await request(app).get('/api/bookings/me');
    expect(response.status).toBe(401);
  });

  it('requires a token to cancel', async () => {
    const response = await request(app).post(`/api/bookings/${bookingId}/cancel`);
    expect(response.status).toBe(401);
  });

  it('lists only my bookings, with event details', async () => {
    await Booking.create({ user: other, event: eventId, tickets: 1, totalPriceInPaise: 50000 });
    const response = await myBookings(owner);
    expect(response.status).toBe(200);
    expect(response.body.bookings).toHaveLength(1);
    expect(response.body.bookings[0].event.name).toBe('Rock Night');
  });

  it('cancels a booking and returns the seats', async () => {
    const response = await cancel();
    expect(response.status).toBe(200);
    expect(response.body.booking.status).toBe('cancelled');
    expect(await seatsLeft()).toBe(10);
  });

  it('does not let another user cancel it', async () => {
    const response = await cancel(bookingId, other);
    expect(response.status).toBe(403);
    expect(await seatsLeft()).toBe(8);
  });

  it('cannot be cancelled twice', async () => {
    await cancel();
    const response = await cancel();
    expect(response.status).toBe(409);
    expect(await seatsLeft()).toBe(10);
  });

  it('cannot be cancelled after the event starts', async () => {
    await EventModel.findByIdAndUpdate(eventId, { startsAt: new Date('2020-01-01') });
    const response = await cancel();
    expect(response.status).toBe(409);
    expect(await seatsLeft()).toBe(8);
  });

  it.each([other, 'abc'])('returns 404 for booking id %s', async (id) => {
    const response = await cancel(id);
    expect(response.body.message).toBe('Booking not found');
  });

  it('returns the seats only once when cancelled twice together', async () => {
    const responses = await Promise.all([cancel(), cancel()]);
    expect(responses.map((r) => r.status).sort()).toEqual([200, 409]);
    expect(await seatsLeft()).toBe(10);
  });
});