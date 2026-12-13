import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';
import { login, register } from '../src/api/auth.api';
import { AuthProvider } from '../src/context/AuthContext';
import { getEvents } from '../src/api/events.api';

vi.mock('../src/api/events.api');

vi.mock('../src/api/auth.api');

const session = {
  token: 'abc',
  user: { id: '1', name: 'Asha', email: 'asha@example.com', role: 'user' as const },
};
const open = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider><App /></AuthProvider>
    </MemoryRouter>
  );
const heading = (name: string) => screen.findByRole('heading', { name });
const click = (name: string) => userEvent.click(screen.getByRole('button', { name }));
const fill = async (label: string, value: string) =>
  userEvent.type(screen.getByLabelText(label), value);

async function logIn() {
  open('/login');
  await fill('Email', 'asha@example.com');
  await fill('Password', 'secret123');
  await click('Log in');
}

describe('authentication', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.resetAllMocks();
    vi.mocked(login).mockResolvedValue(session);
    vi.mocked(getEvents).mockResolvedValue([]);
  });

  it('sends visitors to the login page', async () => {
    open('/');
    expect(await heading('Log in')).toBeTruthy();
  });

  it('logs in and saves the token', async () => {
    await logIn();
    expect(await heading('Upcoming events')).toBeTruthy();
    expect(localStorage.getItem('token')).toBe('abc');
  });

  it('shows the error from the server', async () => {
    vi.mocked(login).mockRejectedValue({
      isAxiosError: true, response: { data: { message: 'Invalid email or password' } },
    });
    await logIn();
    expect((await screen.findByRole('alert')).textContent).toBe('Invalid email or password');
  });

  it('registers and then logs in', async () => {
    open('/register');
    await fill('Name', 'Asha');
    await fill('Email', 'asha@example.com');
    await fill('Password', 'secret123');
    await click('Create account');
    expect(await heading('Upcoming events')).toBeTruthy();
    expect(register).toHaveBeenCalledWith('Asha', 'asha@example.com', 'secret123');
  });

  it('logs out', async () => {
    await logIn();
    await heading('Upcoming events');
    await click('Log out');
    expect(await heading('Log in')).toBeTruthy();
    expect(localStorage.getItem('token')).toBeNull();
  });

  const signedInAs = (role: string) =>
    localStorage.setItem('user', JSON.stringify({ ...session.user, role }));

    it('keeps normal users out of admin', async () => {
    signedInAs('user');
    open('/admin');
    expect(await heading('Upcoming events')).toBeTruthy();
    });

    it('shows admins the Admin link', async () => {
    signedInAs('admin');
    open('/');
    expect(await screen.findByRole('link', { name: 'Admin' })).toBeTruthy();
    });

    it('logs out when the session expires', async () => {
    await logIn();
    await heading('Upcoming events');
    act(() => { window.dispatchEvent(new Event('session-expired')); });
    expect(await heading('Log in')).toBeTruthy();
    });
});