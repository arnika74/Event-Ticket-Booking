import { AppError } from '../errors/AppError';
import { EventModel } from '../models/event.model';
import { EventInput, SearchInput } from '../validators/event.schema';
import mongoose, { isObjectIdOrHexString } from 'mongoose';
import { Booking } from '../models/booking.model';

async function rejectDuplicateCode<T>(action: () => Promise<T>): Promise<T> {
  try {
    return await action();
  } catch (error) {
    // 11000 is MongoDB's duplicate key error
    if ((error as { code?: number }).code === 11000) {
      throw new AppError('Event code already exists', 409);
    }
    throw error;
  }
}

export function assertValidId(id: string) {
  if (!isObjectIdOrHexString(id)) throw new AppError('Event not found', 404);
}

function found<T>(event: T | null): T {
  if (!event) throw new AppError('Event not found', 404);
  return event;
}

export function createEvent(input: EventInput) {
  return rejectDuplicateCode(() => EventModel.create(input));
}

export async function updateEvent(id: string, input: Omit<EventInput, 'seatsAvailable'>) {
  assertValidId(id);
  return found(await rejectDuplicateCode(async () =>
    EventModel.findByIdAndUpdate(id, input, { returnDocument: 'after', runValidators: true })
  ));
}

export async function deleteEvent(id: string) {
  assertValidId(id);
  await mongoose.connection.transaction(async (session) => {
    found(await EventModel.findByIdAndDelete(id, { session }));
    // Throwing here rolls the deletion back, so booking history is kept
    if (await Booking.exists({ event: id }).session(session)) {
      throw new AppError('Cannot delete an event that has bookings', 409);
    }
  });
}

export async function addSeats(id: string, seats: number) {
  assertValidId(id);
  return found(await EventModel.findByIdAndUpdate(
    id, { $inc: { seatsAvailable: seats } }, { returnDocument: 'after' }
  ));
}

// Treat the search text literally, not as a regular expression
const contains = (text: string) =>
  new RegExp(text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');

export async function searchEvents(filters: SearchInput) {
  const { name, venue, category, from, to, minPrice, maxPrice } = filters;
  const query = EventModel.find({ startsAt: { $gt: new Date() } });

  if (name) query.where('name', contains(name));
  if (venue) query.where('venue', contains(venue));
  if (category) query.where('category', category);
  if (from) query.where('startsAt').gte(from.getTime());
  if (to) query.where('startsAt').lte(to.getTime());
  if (minPrice !== undefined) query.where('priceInPaise').gte(minPrice);
  if (maxPrice !== undefined) query.where('priceInPaise').lte(maxPrice);

  return query.sort({ startsAt: 1 });
}