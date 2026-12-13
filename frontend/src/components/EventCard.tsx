import type { AppEvent } from '../types';

export default function EventCard({ event, onBook }: {
  event: AppEvent;
  onBook?: (event: AppEvent) => void;
}) {
  const started = new Date(event.startsAt) <= new Date();
  const soldOut = event.seatsAvailable === 0;

  return (
    <article className="flex flex-col rounded-2xl bg-white p-5 shadow transition hover:-translate-y-1 hover:shadow-lg">
      <span className="text-xs font-semibold uppercase text-indigo-500">{event.category}</span>
      <h2 className="text-xl font-bold">{event.name}</h2>
      <p className="text-slate-600">{event.venue}</p>
      <p className="text-slate-600">
        {new Date(event.startsAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
      </p>
      <p className="mt-2 text-lg font-semibold">₹{(event.priceInPaise / 100).toLocaleString('en-IN')}</p>
      <p className="mb-4 text-sm text-slate-500">{event.seatsAvailable} seats left</p>
      <button
        disabled={started || soldOut}
        onClick={() => onBook?.(event)}
        className="mt-auto rounded-lg bg-indigo-600 p-2 text-white disabled:bg-slate-300"
      >
        {started ? 'Started' : soldOut ? 'Sold out' : 'Book'}
      </button>
    </article>
  );
}