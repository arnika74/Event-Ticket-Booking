import { describe, expect, it } from 'vitest';
import { toParams } from '../src/api/events.api';

describe('toParams', () => {
  it('drops empty filters', () => {
    expect(toParams({ name: '', minPrice: '', from: '' })).toEqual({});
  });

  it('converts rupees to paise and dates to whole days', () => {
    const params = toParams({ name: ' rock ', minPrice: '500', from: '2030-01-01', to: '2030-01-01' });
    expect(params).toEqual({
      name: 'rock',
      minPrice: 50000,
      from: new Date('2030-01-01T00:00:00').toISOString(),
      to: new Date('2030-01-01T23:59:59').toISOString(),
    });
  });
});