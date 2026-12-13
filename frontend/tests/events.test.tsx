import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getEvents } from '../src/api/events.api';
import EventCard from '../src/components/EventCard';
import { AuthProvider } from '../src/context/AuthContext';
import DashboardPage from '../src/pages/DashboardPage';
import type { AppEvent } from '../src/types';

vi.mock('../src/api/events.api');
vi.mock('../src/api/bookings.api');

const event: AppEvent = {
  id: '1', code: 'ROCK01', name: 'Rock Night', venue: 'City Hall', category: 'concert',
  startsAt: '2030-01-01T18:00:00Z', priceInPaise: 50000, seatsAvailable: 10,
};
const showDashboard = () => render(<AuthProvider><DashboardPage /></AuthProvider>);

describe('EventCard', () => {
  it('shows the event details', () => {
    render(<EventCard event={event} />);
    expect(screen.getByText('Rock Night')).toBeInTheDocument();
    expect(screen.getByText('₹500')).toBeInTheDocument();
  });

  it('allows booking an available event', () => {
    render(<EventCard event={event} />);
    expect(screen.getByRole('button', { name: 'Book' })).toBeEnabled();
  });

  it('disables booking when sold out', () => {
    render(<EventCard event={{ ...event, seatsAvailable: 0 }} />);
    expect(screen.getByRole('button', { name: 'Sold out' })).toBeDisabled();
  });

  it('disables booking when the event has started', () => {
    render(<EventCard event={{ ...event, startsAt: '2020-01-01T00:00:00Z' }} />);
    expect(screen.getByRole('button', { name: 'Started' })).toBeDisabled();
  });
});

describe('DashboardPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(getEvents).mockResolvedValue([event]);
  });

  it('lists events', async () => {
    showDashboard();
    expect(await screen.findByText('Rock Night')).toBeInTheDocument();
  });

  it('searches with the chosen filters', async () => {
    showDashboard();
    await userEvent.type(screen.getByLabelText('Name'), 'rock');
    await userEvent.selectOptions(screen.getByLabelText('Category'), 'concert');
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));
    expect(getEvents).toHaveBeenLastCalledWith(
      expect.objectContaining({ name: 'rock', category: 'concert' })
    );
  });

  it('says when nothing is found', async () => {
    vi.mocked(getEvents).mockResolvedValue([]);
    showDashboard();
    expect(await screen.findByText('No events found')).toBeInTheDocument();
  });

  it('opens the booking dialog', async () => {
    showDashboard();
    await userEvent.click(await screen.findByRole('button', { name: 'Book' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

   it('confirms a successful booking', async () => {
    showDashboard();
    await userEvent.click(await screen.findByRole('button', { name: 'Book' }));
    await userEvent.click(screen.getByRole('button', { name: 'Confirm booking' }));
    expect(await screen.findByRole('status')).toHaveTextContent('Tickets booked');
    });
});