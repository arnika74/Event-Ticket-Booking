import { useEffect, useState, type FormEvent } from 'react';
import { addSeats, deleteEvent, getEvents, saveEvent } from '../api/events.api';
import EventForm from '../components/EventForm';
import type { AppEvent } from '../types';
import { errorMessage } from '../utils/format';

export default function AdminPage() {
  const [events, setEvents] = useState<AppEvent[]>([]);
  const [editing, setEditing] = useState<AppEvent | null>(null);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0); // reloads the list and clears the form

  useEffect(() => {
    getEvents({}).then(setEvents).catch((err) => setError(errorMessage(err)));
  }, [version]);

  async function run(action: () => Promise<void>) {
    setError('');
    try {
      await action();
      setEditing(null);
      setVersion((v) => v + 1);
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  function submitSeats(e: FormEvent<HTMLFormElement>, id: string) {
    e.preventDefault();
    const seats = Number(new FormData(e.currentTarget).get('seats'));
    run(() => addSeats(id, seats));
  }

  const button = 'rounded-lg border px-3 py-2';

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <h1 className="text-2xl font-bold text-indigo-700">{editing ? 'Edit event' : 'Manage events'}</h1>
      {error && <p role="alert" className="text-red-600">{error}</p>}
      <EventForm key={editing?.id ?? version} event={editing}
        onSave={(data) => run(() => saveEvent(data, editing?.id))} />
      {editing && <button onClick={() => setEditing(null)} className={button}>Cancel edit</button>}

      <ul className="mt-4 space-y-3">
        {events.map((event) => (
          <li key={event.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-4 shadow">
            <div>
              <h2 className="font-bold">{event.name}</h2>
              <p className="text-sm text-slate-600">{event.code} · {event.seatsAvailable} seats</p>
            </div>
            <form onSubmit={(e) => submitSeats(e, event.id)} className="flex gap-2">
              <input name="seats" type="number" min={1} required
                aria-label={`Seats to add for ${event.name}`} className="w-24 rounded-lg border p-2" />
              <button className={button}>Add seats</button>
            </form>
            <div className="flex gap-2">
              <button onClick={() => setEditing(event)} className={button}>Edit</button>
              <button className={`${button} text-red-600`}
                onClick={() => window.confirm(`Delete ${event.name}?`) && run(() => deleteEvent(event.id))}>
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}