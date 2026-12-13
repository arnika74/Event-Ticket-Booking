import axios from 'axios';
import { useState, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { register } from '../api/auth.api';
import { useAuth } from '../context/AuthContext';

export default function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const { user, login } = useAuth();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const isRegister = mode === 'register';
  const title = isRegister ? 'Create account' : 'Log in';

  if (user) return <Navigate to="/" replace />;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const value = (key: string) => String(form.get(key));
    setError('');
    setBusy(true);
    try {
      if (isRegister) await register(value('name'), value('email'), value('password'));
      await login(value('email'), value('password'));
    } catch (err) {
      setError((axios.isAxiosError(err) && err.response?.data?.message) || 'Something went wrong');
      setBusy(false);
    }
  }

  const input = 'mt-1 w-full rounded-lg border border-slate-300 p-2';

  return (
    <main className="flex min-h-screen items-center justify-center bg-indigo-50 p-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-8 shadow-lg">
        <h1 className="text-2xl font-bold text-indigo-700">{title}</h1>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        {isRegister && (
          <label className="block">Name<input name="name" required className={input} /></label>
        )}
        <label className="block">Email<input name="email" type="email" required className={input} /></label>
        <label className="block">Password
          <input name="password" type="password" required minLength={isRegister ? 8 : 1} className={input} />
        </label>
        <button disabled={busy} className="w-full rounded-lg bg-indigo-600 p-2 text-white disabled:opacity-50">
          {title}
        </button>
        <Link to={isRegister ? '/login' : '/register'} className="block text-center text-sm text-indigo-600">
          {isRegister ? 'Already registered? Log in' : 'New here? Create an account'}
        </Link>
      </form>
    </main>
  );
}