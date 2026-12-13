import { useEffect, useState } from 'react';
import { cancelBooking, getMyBookings } from '../api/bookings.api';
import type { Booking } from '../types';
import { errorMessage, rupees } from '../utils/format';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0); // changing this reloads the list

  useEffect(() => {
    getMyBookings().then(setBookings).catch((err) => setError(errorMessage(err)));
  }, [version]);

  async function cancel(id: string) {
    setError('');
    try {
      await cancelBooking(id);
    } catch (err) {
      setError(errorMessage(err));
    }
    setVersion((v) => v + 1);
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <h1 className="mb-4 text-2xl font-bold text-indigo-700">My Bookings</h1>
      {error && <p role="alert" className="mb-3 text-red-600">{error}</p>}
      {bookings?.length === 0 && <p>You have no bookings yet</p>}
      <ul className="space-y-3">
        {bookings?.map((booking) => (
          <li key={booking.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-4 shadow">
            <div>
              <h2 className="font-bold">{booking.event.name}</h2>
              <p className="text-sm text-slate-600">
                {new Date(booking.event.startsAt).toLocaleString('en-IN')}
              </p>
              <p className="text-sm">
                Tickets: {booking.tickets} · Total: {rupees(booking.totalPriceInPaise)}
              </p>
            </div>
            <span className="text-sm font-semibold capitalize">{booking.status}</span>
            {booking.status === 'confirmed' && new Date(booking.event.startsAt) > new Date() && (
              <button onClick={() => cancel(booking.id)} className="rounded-lg border border-red-500 px-4 py-2 text-red-600">
                Cancel
              </button>
            )}
          </li>
        ))}
      </ul>
    </main>
  );
}