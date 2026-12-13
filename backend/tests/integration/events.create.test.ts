import jwt from 'jsonwebtoken';
import request from 'supertest';
import { createApp } from '../../src/app';
import { EventModel } from '../../src/models/event.model';
import { useTestDatabase } from '../helpers/db';

describe('POST /api/events', () => {
  useTestDatabase();
  const app = createApp();
  const input = {
    code: 'ROCK01', name: 'Rock Night', venue: 'City Hall', category: 'concert',
    startsAt: '2030-01-01T18:00:00+05:30', priceInPaise: 50000, seatsAvailable: 100,
  };
  const tokenFor = (role: string) => jwt.sign({ sub: 'user-1', role }, process.env.JWT_SECRET!);
  const create = (body: object, role = 'admin') =>
    request(app).post('/api/events').set('Authorization', `Bearer ${tokenFor(role)}`).send(body);

  beforeEach(async () => {
    await EventModel.deleteMany({});
  });

  it('lets an admin create an event', async () => {
    const response = await create(input);
    expect(response.status).toBe(201);
    expect(response.body.event).toMatchObject({ id: expect.any(String), code: 'ROCK01' });
  });

  it('requires a token', async () => {
    const response = await request(app).post('/api/events').send(input);
    expect(response.status).toBe(401);
  });

  it('blocks normal users', async () => {
    const response = await create(input, 'user');
    expect(response.status).toBe(403);
  });

  it('rejects a duplicate code in any letter case', async () => {
    await create(input);
    const response = await create({ ...input, code: 'rock01' });
    expect(response.status).toBe(409);
    expect(response.body.message).toBe('Event code already exists');
  });

  it.each([
    { name: '' }, { category: 'party' }, { startsAt: 'tomorrow' },
    { priceInPaise: -1 }, { seatsAvailable: 1.5 },
  ])('rejects invalid data %p', async (change) => {
    const response = await create({ ...input, ...change });
    expect(response.status).toBe(400);
  });
});