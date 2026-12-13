import { z } from 'zod';

export const bookingSchema = z.object({
  tickets: z.number({ error: 'Tickets must be a whole number of at least 1' }),
});