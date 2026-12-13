import { useState, type FormEvent } from 'react';
import { bookTickets } from '../api/bookings.api';
import type { AppEvent } from '../types';
import { errorMessage, rupees } from '../utils/format';

export default function BookingModal({ event, onClose, onBooked }: {
  event: AppEvent; onClose: () => void; onBooked: () => void;
}) {
  const [tickets, setTickets] = useState('1');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await bookTickets(event.id, Number(tickets));
      onBooked();
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/50 p-4">
      <form role="dialog" aria-label={`Book ${event.name}`} onSubmit={submit}
        className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-6">
        <h2 className="text-xl font-bold">{event.name}</h2>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <label className="block">Tickets
          <input type="number" min={1} max={event.seatsAvailable} step={1} required
            value={tickets} onChange={(e) => setTickets(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 p-2" />
        </label>
        <p className="font-semibold">Total: {rupees(Number(tickets) * event.priceInPaise)}</p>
        <div className="flex gap-2">
          <button disabled={busy} className="rounded-lg bg-indigo-600 px-4 py-2 text-white disabled:opacity-50">
            Confirm booking
          </button>
          <button type="button" onClick={onClose} className="rounded-lg border px-4 py-2">Close</button>
        </div>
      </form>
    </div>
  );
}