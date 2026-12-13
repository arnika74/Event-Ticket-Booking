import request from 'supertest';
import { createApp } from '../../src/app';
import { User } from '../../src/models/user.model';
import { useTestDatabase } from '../helpers/db';

describe('POST /api/auth/register', () => {
  useTestDatabase();
  const app = createApp();
  const input = { name: 'Asha', email: 'asha@example.com', password: 'secret123' };
  const register = (body: object) => request(app).post('/api/auth/register').send(body);

  beforeEach(async () => {
    await User.deleteMany({});
  });

  it('creates a user without returning the password', async () => {
    const response = await register(input);
    expect(response.status).toBe(201);
    expect(response.body.user).toEqual({
      id: expect.any(String), name: 'Asha', email: 'asha@example.com', role: 'user',
    });
  });

  it('stores the password as a hash', async () => {
    await register(input);
    const user = await User.findOne({ email: input.email });
    expect(user?.passwordHash).toBeDefined();
    expect(user?.passwordHash).not.toBe(input.password);
  });

  it('does not let a user make themselves admin', async () => {
    const response = await register({ ...input, role: 'admin' });
    expect(response.body.user?.role).toBe('user');
  });

  it('rejects a duplicate email in any letter case', async () => {
    await register(input);
    const response = await register({ ...input, email: 'ASHA@example.com' });
    expect(response.status).toBe(409);
  });

  it.each([{ name: '' }, { email: 'wrong' }, { password: '123' }])(
    'rejects invalid input %p',
    async (change) => {
      const response = await register({ ...input, ...change });
      expect(response.status).toBe(400);
    }
  );

  it('handles two registrations with the same email at once', async () => {
    const responses = await Promise.all([register(input), register(input)]);
    expect(responses.map((r) => r.status).sort()).toEqual([201, 409]);
  });
});