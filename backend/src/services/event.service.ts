import { AppError } from '../errors/AppError';
import { EventModel } from '../models/event.model';
import { EventInput } from '../validators/event.schema';

export async function createEvent(input: EventInput) {
  try {
    return await EventModel.create(input);
  } catch (error) {
    // 11000 is MongoDB's duplicate key error
    if ((error as { code?: number }).code === 11000) {
      throw new AppError('Event code already exists', 409);
    }
    throw error;
  }
}