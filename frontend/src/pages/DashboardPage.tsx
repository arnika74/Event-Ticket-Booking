import { useEffect, useState } from 'react';
import { getEvents } from '../api/events.api';
import EventCard from '../components/EventCard';
import SearchFilters from '../components/SearchFilters';
import { useAuth } from '../context/AuthContext';
import type { AppEvent, Filters } from '../types';
import BookingModal from '../components/BookingModal';

export default function DashboardPage() {
  const { user } = useAuth();  
  const [filters, setFilters] = useState<Filters>({});
  const [events, setEvents] = useState<AppEvent[] | null>(null);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState<AppEvent | null>(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    let stale = false; // ignore replies from an older search
    getEvents(filters)
      .then((found) => {
        if (stale) return;
        setEvents(found);
        setError('');
      })
      .catch(() => !stale && setError('Could not load events'));
    return () => { stale = true; };
  }, [filters]);

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-indigo-700">Upcoming events</h1>
      </div>
      <p className="mt-2 text-slate-600">Welcome, {user?.name}</p>
      {message && <p role="status" className="mt-3 rounded-lg bg-green-100 p-3 text-green-800">{message}</p>}
      <SearchFilters onSearch={setFilters} />
      {error && <p role="alert" className="text-red-600">{error}</p>}
      {!error && events === null && <p>Loading events...</p>}
      {!error && events?.length === 0 && <p>No events found</p>}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {events?.map((event) => <EventCard key={event.id} event={event} onBook={(e) => { setMessage(''); setSelected(e); }} />)}        
      </section>

      {selected && (
        <BookingModal
            event={selected}
            onClose={() => setSelected(null)}
            onBooked={() => { setSelected(null); setFilters({ ...filters }); setMessage('Tickets booked! See them under My bookings.'); }}
        />
        )}
    </main>
  );
}