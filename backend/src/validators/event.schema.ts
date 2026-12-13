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

export type EventInput = z.infer<typeof eventSchema>;