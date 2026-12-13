import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import Navbar from './components/Navbar';
import MyBookingsPage from './pages/MyBookingsPage';
import AdminPage from './pages/AdminPage';

export default function App() {
  const { user } = useAuth();
  const protectedPage = (page: React.ReactNode) =>
  user ? <><Navbar />{page}</> : <Navigate to="/login" replace />;

  return (
    <Routes>
      <Route path="/" element={protectedPage(<DashboardPage />)} />
      <Route path="/bookings" element={protectedPage(<MyBookingsPage />)} />
      <Route path="/" element={user ? <DashboardPage /> : <Navigate to="/login" replace />} />
      <Route path="/login" element={<AuthPage key="login" mode="login" />} />
      <Route path="/register" element={<AuthPage key="register" mode="register" />} />
      <Route path="/admin" element={
        user?.role === 'admin' ? protectedPage(<AdminPage />) : <Navigate to="/" replace />
      } />
    </Routes>
  );
}