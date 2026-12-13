import { NavLink } from 'react-router-dom';

export default function Navbar() {
  return (
    <nav className="flex gap-6 bg-indigo-700 px-6 py-3 text-white">
      <NavLink to="/">Events</NavLink>
      <NavLink to="/bookings">My bookings</NavLink>
    </nav>
  );
}