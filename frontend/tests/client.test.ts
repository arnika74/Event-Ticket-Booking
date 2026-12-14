import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '../src/api/client';
import { AxiosError } from 'axios';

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

  const failWith401 = (url: string) =>
  api.get(url, {
    adapter: async (config) => {
      throw new AxiosError('Unauthorized', undefined, config, undefined, {
        status: 401, statusText: '', data: {}, headers: {}, config,
      });
    },
  }).catch(() => {});

    it.each([['/events', 1], ['/auth/login', 0]])(
    'reports an expired session for %s: %i times',
    async (url, times) => {
        const listener = vi.fn();
        window.addEventListener('session-expired', listener);
        await failWith401(url);
        expect(listener).toHaveBeenCalledTimes(times);
        window.removeEventListener('session-expired', listener);
    }
    );
});