import type { Booking } from '../types';
import { api } from './client';

export async function bookTickets(eventId: string, tickets: number) {
  await api.post(`/events/${eventId}/book`, { tickets });
}

export async function getMyBookings() {
  const { data } = await api.get<{ bookings: Booking[] }>('/bookings/me');
  return data.bookings;
}

export async function cancelBooking(id: string) {
  await api.post(`/bookings/${id}/cancel`);
}