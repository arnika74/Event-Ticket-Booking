import express from 'express';
import request from 'supertest';
import { AppError } from '../../src/errors/AppError';
import { errorHandler } from '../../src/middleware/errorHandler';

function appThatThrows(error: Error) {
  const app = express();
  app.get('/', () => {
    throw error;
  });
  app.use(errorHandler);
  return app;
}

describe('errorHandler', () => {
  it('sends the status and message of an AppError', async () => {
    const response = await request(appThatThrows(new AppError('Sold out', 409))).get('/');
    expect(response.status).toBe(409);
    expect(response.body).toEqual({ message: 'Sold out' });
  });

  it('hides the details of unexpected errors', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    const response = await request(appThatThrows(new Error('db password wrong'))).get('/');
    expect(response.status).toBe(500);
    expect(response.body).toEqual({ message: 'Something went wrong' });
  });
});