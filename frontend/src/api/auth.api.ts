import type { User } from '../types';
import { api } from './client';

export async function login(email: string, password: string) {
  const { data } = await api.post<{ token: string; user: User }>('/auth/login', { email, password });
  return data;
}

export async function register(name: string, email: string, password: string) {
  await api.post('/auth/register', { name, email, password });
}