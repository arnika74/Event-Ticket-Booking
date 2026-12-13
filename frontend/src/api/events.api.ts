import type { AppEvent, Filters } from '../types';

export function toParams(_filters: Filters): Record<string, string | number> {
  return {};
}

export async function getEvents(_filters: Filters): Promise<AppEvent[]> {
  return [];
}