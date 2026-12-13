import jwt from 'jsonwebtoken';
import request from 'supertest';
import { createApp } from '../../src/app';
import { Booking } from '../../src/models/booking.model';
import { EventModel } from '../../src/models/event.model';
import { useTestDatabase } from '../helpers/db';

describe('POST /api/events/:id/book', () => {
  useTestDatabase();
  const app = createApp();
  const userId = '0123456789abcdef01234567';
  let eventId: string;

  const book = (body: object, id = eventId) => {
    const token = jwt.sign({ sub: userId, role: 'user' }, process.env.JWT_SECRET!);
    return request(app).post(`/api/events/${id}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send(body);
  };
  const seatsLeft = async () => (await EventModel.findById(eventId))?.seatsAvailable;

  beforeEach(async () => {
    await Booking.deleteMany({});
    await EventModel.deleteMany({});
    const event = await EventModel.create({
      code: 'ROCK01', name: 'Rock Night', venue: 'City Hall', category: 'concert',
      startsAt: new Date('2030-01-01'), priceInPaise: 50000, seatsAvailable: 10,
    });
    eventId = event.id;
  });

  it('requires a token', async () => {
    const response = await request(app).post(`/api/events/${eventId}/book`).send({ tickets: 1 });
    expect(response.status).toBe(401);
  });

  it('stores the booking and reduces the seats', async () => {
    const response = await book({ tickets: 2 });
    expect(response.status).toBe(201);
    expect(response.body.booking).toMatchObject({
      user: userId, event: eventId, tickets: 2,
      totalPriceInPaise: 100000, status: 'confirmed', bookedAt: expect.any(String),
    });
    expect(await seatsLeft()).toBe(8);
  });

  it.each([{ tickets: 0 }, { tickets: 1.5 }, { tickets: '2' }, {}])(
    'rejects %p without changing seats',
    async (body) => {
      const response = await book(body);
      expect(response.status).toBe(400);
      expect(await seatsLeft()).toBe(10);
    }
  );

  it('rejects more tickets than are left', async () => {
    const response = await book({ tickets: 11 });
    expect(response.status).toBe(409);
    expect(await seatsLeft()).toBe(10);
  });

  it('rejects an event that has started', async () => {
    await EventModel.findByIdAndUpdate(eventId, { startsAt: new Date('2020-01-01') });
    const response = await book({ tickets: 1 });
    expect(response.status).toBe(409);
  });

  it('returns 404 for an unknown event', async () => {
    const response = await book({ tickets: 1 }, 'abcdefabcdefabcdefabcdef');
    expect(response.body.message).toBe('Event not found');
  });

  it('never oversells when requests arrive together', async () => {
    await EventModel.findByIdAndUpdate(eventId, { seatsAvailable: 1 });
    const responses = await Promise.all([1, 2, 3, 4, 5].map(() => book({ tickets: 1 })));
    expect(responses.map((r) => r.status).sort()).toEqual([201, 409, 409, 409, 409]);
    expect(await seatsLeft()).toBe(0);
    expect(await Booking.countDocuments()).toBe(1);
  });
});