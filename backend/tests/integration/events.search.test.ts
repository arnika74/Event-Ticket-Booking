import jwt from 'jsonwebtoken';
import request from 'supertest';
import { createApp } from '../../src/app';
import { EventModel } from '../../src/models/event.model';
import { useTestDatabase } from '../helpers/db';

const event = (
  code: string, name: string, venue: string,
  category: 'concert' | 'conference', date: string, priceInPaise: number
) => ({ code, name, venue, category, startsAt: new Date(date), priceInPaise, seatsAvailable: 10 });

describe('viewing events', () => {
  useTestDatabase();
  const app = createApp();
  const get = (path: string, query = {}) => {
    const token = jwt.sign({ sub: 'user-1', role: 'user' }, process.env.JWT_SECRET!);
    return request(app).get(path).query(query).set('Authorization', `Bearer ${token}`);
  };
  const names = (body: any) => body.events?.map((item: any) => item.name);

  beforeEach(async () => {
    await EventModel.deleteMany({});
    await EventModel.create([
      event('B', 'Tech Summit', 'Expo Centre', 'conference', '2030-03-01', 200000),
      event('A', 'Rock Night', 'City Hall', 'concert', '2030-01-01', 50000),
      event('C', 'Old Show', 'City Hall', 'concert', '2020-01-01', 50000),
    ]);
  });

  it.each(['/api/events', '/api/events/search'])('%s requires a token', async (path) => {
    const response = await request(app).get(path);
    expect(response.status).toBe(401);
  });

  it('lists only upcoming events, soonest first', async () => {
    const response = await get('/api/events');
    expect(names(response.body)).toEqual(['Rock Night', 'Tech Summit']);
  });

  it.each([
    [{ name: 'rock' }, ['Rock Night']],
    [{ venue: 'expo' }, ['Tech Summit']],
    [{ category: 'concert' }, ['Rock Night']],
    [{ from: '2030-02-01T00:00:00Z', to: '2030-04-01T00:00:00Z' }, ['Tech Summit']],
    [{ minPrice: 100000, maxPrice: 300000 }, ['Tech Summit']],
    [{ category: 'concert', minPrice: 100000 }, []],
    [{ name: '.*' }, []],
  ])('searches with %p', async (query, expected) => {
    const response = await get('/api/events/search', query);
    expect(names(response.body)).toEqual(expected);
  });

  it.each([
    { category: 'party' },
    { from: 'tomorrow' },
    { minPrice: -1 },
    { minPrice: 500, maxPrice: 100 },
  ])('rejects invalid filters %p', async (query) => {
    const response = await get('/api/events/search', query);
    expect(response.status).toBe(400);
  });
});