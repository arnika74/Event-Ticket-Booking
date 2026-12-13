import { Schema, model } from 'mongoose';

export const CATEGORIES = ['concert', 'conference', 'sports', 'theatre'] as const;

const eventSchema = new Schema(
  {
    code: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    venue: { type: String, required: true },
    category: { type: String, enum: CATEGORIES, required: true },
    startsAt: { type: Date, required: true },
    priceInPaise: { type: Number, required: true },
    seatsAvailable: { type: Number, required: true },
  },
  { timestamps: true, toJSON: { virtuals: true, versionKey: false } }
);

export const EventModel = model('Event', eventSchema);