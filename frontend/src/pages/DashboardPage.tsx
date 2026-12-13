import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const { user, logout } = useAuth();

  return (
    <main className="p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-indigo-700">Upcoming events</h1>
        <button onClick={logout} className="rounded-lg border px-4 py-2">Log out</button>
      </div>
      <p className="mt-2 text-slate-600">Welcome, {user?.name}</p>
    </main>
  );
}