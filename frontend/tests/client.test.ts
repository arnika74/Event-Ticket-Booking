import { api } from '../src/api/client';

// Returns the header that would have been sent, without calling the server
const sentHeader = async () => {
  const response = await api.get('/events', {
    adapter: async (config) => ({
      data: config.headers.Authorization, status: 200, statusText: 'OK', headers: {}, config,
    }),
  });
  return response.data;
};

describe('API client', () => {
  beforeEach(() => localStorage.clear());

  it('sends the saved token', async () => {
    localStorage.setItem('token', 'abc123');
    expect(await sentHeader()).toBe('Bearer abc123');
  });

  it('sends no header when logged out', async () => {
    expect(await sentHeader()).toBeUndefined();
  });
});