import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const link = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-1 ${isActive ? 'bg-white text-indigo-700' : 'hover:bg-indigo-600'}`;

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="sticky top-0 flex flex-wrap items-center gap-2 bg-indigo-700 px-4 py-3 text-white shadow">
      <span className="mr-4 text-lg font-bold">🎟️ Event Tickets</span>
      <NavLink to="/" className={link}>Events</NavLink>
      <NavLink to="/bookings" className={link}>My bookings</NavLink>
      {user?.role === 'admin' && <NavLink to="/admin" className={link}>Admin</NavLink>}
      <button onClick={logout} className="ml-auto rounded-lg border px-3 py-1">Log out</button>
    </nav>
  );
}