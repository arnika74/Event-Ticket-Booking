import jwt from 'jsonwebtoken';
import request from 'supertest';
import { createApp } from '../../src/app';
import { User } from '../../src/models/user.model';
import { useTestDatabase } from '../helpers/db';

describe('POST /api/auth/login', () => {
  useTestDatabase();
  const app = createApp();
  const credentials = { email: 'asha@example.com', password: 'secret123' };
  const login = (body: object) => request(app).post('/api/auth/login').send(body);

  beforeEach(async () => {
    await User.deleteMany({});
    await request(app).post('/api/auth/register').send({ name: 'Asha', ...credentials });
  });

  it('returns a token and the user', async () => {
    const response = await login(credentials);
    expect(response.status).toBe(200);
    expect(response.body.token).toEqual(expect.any(String));
    expect(response.body.user.email).toBe(credentials.email);
    expect(response.body.user.passwordHash).toBeUndefined();
  });

  it('puts the user id and role in the token', async () => {
    const { body } = await login(credentials);
    const payload = jwt.verify(body.token, process.env.JWT_SECRET!);
    expect(payload).toMatchObject({ sub: body.user.id, role: 'user' });
  });

  it.each([
    { ...credentials, password: 'wrongpass' },
    { ...credentials, email: 'nobody@example.com' },
  ])('gives the same 401 for bad credentials %p', async (body) => {
    const response = await login(body);
    expect(response.status).toBe(401);
    expect(response.body.message).toBe('Invalid email or password');
  });

  it.each([{ email: credentials.email }, { password: credentials.password }])(
    'rejects missing fields %p',
    async (body) => {
      const response = await login(body);
      expect(response.status).toBe(400);
    }
  );
});