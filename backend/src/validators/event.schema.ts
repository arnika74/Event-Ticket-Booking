import { z } from 'zod';
import { CATEGORIES } from '../models/event.model';

const text = z.string().trim().min(1, 'Text fields cannot be empty');

export const eventSchema = z.object({
  code: text.toUpperCase(),
  name: text,
  venue: text,
  category: z.enum(CATEGORIES),
  startsAt: z.iso.datetime({ offset: true }).transform((value) => new Date(value)),
  priceInPaise: z.number().int().min(0),
  seatsAvailable: z.number().int().min(0),
});

export const updateEventSchema = eventSchema.omit({ seatsAvailable: true });

export type EventInput = z.infer<typeof eventSchema>;

const term = z.string().trim().min(1).optional();
const date = z.iso.datetime({ offset: true }).transform((value) => new Date(value)).optional();
const price = z.coerce.number().int().min(0).optional();

export const searchSchema = z
  .object({
    name: term, venue: term, category: z.enum(CATEGORIES).optional(),
    from: date, to: date, minPrice: price, maxPrice: price,
  })
  .refine((q) => q.minPrice === undefined || q.maxPrice === undefined || q.minPrice <= q.maxPrice, {
    message: 'Minimum price cannot exceed maximum price',
  })
  .refine((q) => !q.from || !q.to || q.from <= q.to, {
    message: 'Start date cannot be after end date',
  });

export type SearchInput = z.infer<typeof searchSchema>;

export const addSeatsSchema = z.object({
  seats: z.number().int().min(1, 'Seats must be a whole number of at least 1'),
});