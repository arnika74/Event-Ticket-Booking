import jwt from 'jsonwebtoken';
import request from 'supertest';
import { createApp } from '../../src/app';
import { EventModel } from '../../src/models/event.model';
import { useTestDatabase } from '../helpers/db';
import { Booking } from '../../src/models/booking.model';

describe('managing events', () => {
  useTestDatabase();
  const app = createApp();
  const input = {
    code: 'ROCK01', name: 'Rock Night', venue: 'City Hall', category: 'concert' as const,
    startsAt: '2030-01-01T18:00:00Z', priceInPaise: 50000, seatsAvailable: 100,
  };
  const unknownId = '0123456789abcdef01234567';
  let id: string;

  const send = (method: 'put' | 'delete' | 'post', path: string, body?: object, role = 'admin') => {
    const token = jwt.sign({ sub: 'user-1', role }, process.env.JWT_SECRET!);
    return request(app)[method](`/api/events/${path}`)
      .set('Authorization', `Bearer ${token}`)
      .send(body);
  };

  beforeEach(async () => {
    await EventModel.deleteMany({});
    id = (await EventModel.create({ ...input, startsAt: new Date(input.startsAt) })).id;
  });

  it.each([
    ['put', ''], ['delete', ''], ['post', '/add-seats'],
  ] as const)('blocks normal users: %s %s', async (method, suffix) => {
    const response = await send(method, id + suffix, input, 'user');
    expect(response.status).toBe(403);
  });

  it('updates an event', async () => {
    const response = await send('put', id, { ...input, name: 'Jazz Night' });
    expect(response.status).toBe(200);
    expect(response.body.event.name).toBe('Jazz Night');
  });

  it('rejects an update that reuses another event code', async () => {
    await EventModel.create({ ...input, code: 'JAZZ01', startsAt: new Date(input.startsAt) });
    const response = await send('put', id, { ...input, code: 'jazz01' });
    expect(response.status).toBe(409);
  });

  it('rejects invalid update data', async () => {
    const response = await send('put', id, { ...input, priceInPaise: -1 });
    expect(response.status).toBe(400);
  });

  it('deletes an event', async () => {
    const response = await send('delete', id);
    expect(response.status).toBe(204);
    expect(await EventModel.findById(id)).toBeNull();
  });

  it('adds seats', async () => {
    const response = await send('post', `${id}/add-seats`, { seats: 50 });
    expect(response.status).toBe(200);
    expect(response.body.event.seatsAvailable).toBe(150);
  });

  it.each([{ seats: 0 }, { seats: -5 }, { seats: 1.5 }, {}])(
    'rejects adding %p',
    async (body) => {
      const response = await send('post', `${id}/add-seats`, body);
      expect(response.status).toBe(400);
    }
  );

  it.each([
    ['put', ''], ['delete', ''], ['post', '/add-seats'],
  ] as const)('returns 404 for an unknown event: %s %s', async (method, suffix) => {
    const response = await send(method, unknownId + suffix, { ...input, seats: 5 });
    expect(response.body.message).toBe('Event not found');
  });

  it('returns 404 for a malformed id', async () => {
    const response = await send('delete', 'abc');
    expect(response.body.message).toBe('Event not found');
  });

  it('does not delete an event that has bookings', async () => {
    await Booking.create({ user: unknownId, event: id, tickets: 1, totalPriceInPaise: 50000 });
    const response = await send('delete', id);
    expect(response.status).toBe(409);
    expect(await EventModel.findById(id)).not.toBeNull();
  });

  it('does not change seats on update', async () => {
    const response = await send('put', id, { ...input, seatsAvailable: 5 });
    expect(response.body.event.seatsAvailable).toBe(100);
  });
});