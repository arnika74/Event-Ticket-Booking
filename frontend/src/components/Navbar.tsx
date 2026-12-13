import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {

    const { user } = useAuth();

  return (
    <nav className="flex gap-6 bg-indigo-700 px-6 py-3 text-white" >
      <NavLink to="/">Events</NavLink>
      <NavLink to="/bookings">My bookings</NavLink>
      
      {user?.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
    </nav>
  );
}