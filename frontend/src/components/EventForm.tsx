import type { FormEvent } from 'react';
import type { EventData } from '../api/events.api';
import type { AppEvent } from '../types';

const input = 'mt-1 w-full rounded-lg border border-slate-300 bg-white p-2';

// datetime-local inputs need local time without a timezone
const toLocal = (iso: string) => {
  const date = new Date(iso);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

export default function EventForm({ event, onSave }: {
  event: AppEvent | null; onSave: (data: EventData) => void;
}) {
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const text = (key: string) => String(form.get(key));
    onSave({
      code: text('code'), name: text('name'), venue: text('venue'),
      category: text('category') as AppEvent['category'],
      startsAt: new Date(text('startsAt')).toISOString(),
      priceInPaise: Math.round(Number(text('price')) * 100),
      ...(!event && { seatsAvailable: Number(text('seats')) }),
    });
  }

  const field = (label: string, name: string, type: string, value?: string | number) => (
    <label className="text-sm">{label}
      <input name={name} type={type} defaultValue={value} required className={input}
        min={type === 'number' ? 0 : undefined} step={name === 'price' ? '0.01' : undefined} />
    </label>
  );

  return (
    <form onSubmit={submit} className="my-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {field('Code', 'code', 'text', event?.code)}
      {field('Name', 'name', 'text', event?.name)}
      {field('Venue', 'venue', 'text', event?.venue)}
      <label className="text-sm">Category
        <select name="category" defaultValue={event?.category} className={input}>
          {['concert', 'conference', 'sports', 'theatre'].map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      {field('Date and time', 'startsAt', 'datetime-local', event ? toLocal(event.startsAt) : undefined)}
      {field('Price (₹)', 'price', 'number', event ? event.priceInPaise / 100 : undefined)}
      {!event && field('Seats', 'seats', 'number')}
      <button className="self-end rounded-lg bg-indigo-600 p-2 text-white">
        {event ? 'Save changes' : 'Add event'}
      </button>
    </form>
  );
}