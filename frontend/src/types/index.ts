export interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
}

export interface AppEvent {
  id: string;
  code: string;
  name: string;
  venue: string;
  category: 'concert' | 'conference' | 'sports' | 'theatre';
  startsAt: string;
  priceInPaise: number;
  seatsAvailable: number;
}

export type Filters = Record<string, string>;

export interface Booking {
  id: string;
  event: AppEvent;
  tickets: number;
  totalPriceInPaise: number;
  status: 'confirmed' | 'cancelled';
  bookedAt: string;
}