import type { AppEvent, Filters } from '../types';
import { api } from './client';

export function toParams(filters: Filters) {
  const params: Record<string, string | number> = {};
  for (const [key, raw] of Object.entries(filters)) {
    const value = raw.trim();
    if (!value) continue;
    if (key === 'minPrice' || key === 'maxPrice') params[key] = Math.round(Number(value) * 100);
    else if (key === 'from') params[key] = new Date(`${value}T00:00:00`).toISOString();
    else if (key === 'to') params[key] = new Date(`${value}T23:59:59`).toISOString();
    else params[key] = value;
  }
  return params;
}

export async function getEvents(filters: Filters) {
  const params = toParams(filters);
  const path = Object.keys(params).length ? '/events/search' : '/events';
  const { data } = await api.get<{ events: AppEvent[] }>(path, { params });
  return data.events;
}