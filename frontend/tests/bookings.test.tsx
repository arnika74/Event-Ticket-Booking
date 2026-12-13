import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { bookTickets, cancelBooking, getMyBookings } from '../src/api/bookings.api';
import BookingModal from '../src/components/BookingModal';
import MyBookingsPage from '../src/pages/MyBookingsPage';
import type { AppEvent, Booking } from '../src/types';

vi.mock('../src/api/bookings.api');

const event: AppEvent = {
  id: '1', code: 'ROCK01', name: 'Rock Night', venue: 'City Hall', category: 'concert',
  startsAt: '2030-01-01T18:00:00Z', priceInPaise: 50000, seatsAvailable: 10,
};
const booking: Booking = {
  id: 'b1', event, tickets: 2, totalPriceInPaise: 100000,
  status: 'confirmed', bookedAt: '2026-12-01T10:00:00Z',
};
const serverError = (message: string) => ({ isAxiosError: true, response: { data: { message } } });
const click = (name: string) => userEvent.click(screen.getByRole('button', { name }));
const chooseTickets = async (count: string) => {
  await userEvent.clear(screen.getByLabelText('Tickets'));
  await userEvent.type(screen.getByLabelText('Tickets'), count);
};

beforeEach(() => vi.resetAllMocks());

describe('BookingModal', () => {
  const onBooked = vi.fn();
  const open = () =>
    render(<BookingModal event={event} onClose={vi.fn()} onBooked={onBooked} />);

  it('shows the total price', async () => {
    open();
    await chooseTickets('3');
    expect(screen.getByText('Total: ₹1,500')).toBeInTheDocument();
  });

  it('books the chosen number of tickets', async () => {
    open();
    await chooseTickets('3');
    await click('Confirm booking');
    expect(bookTickets).toHaveBeenCalledWith('1', 3);
    expect(onBooked).toHaveBeenCalled();
  });

  it('shows the error from the server', async () => {
    vi.mocked(bookTickets).mockRejectedValue(serverError('Not enough seats available'));
    open();
    await click('Confirm booking');
    expect(await screen.findByRole('alert')).toHaveTextContent('Not enough seats available');
  });
});

describe('MyBookingsPage', () => {
  it('offers Cancel only where it is still possible', async () => {
    vi.mocked(getMyBookings).mockResolvedValue([
      booking,
      { ...booking, id: 'b2', status: 'cancelled' },
      { ...booking, id: 'b3', event: { ...event, startsAt: '2020-01-01T00:00:00Z' } },
    ]);
    render(<MyBookingsPage />);
    expect(await screen.findAllByText('Rock Night')).toHaveLength(3);
    expect(screen.getAllByRole('button', { name: 'Cancel' })).toHaveLength(1);
  });

  it('cancels and refreshes the list', async () => {
    vi.mocked(getMyBookings)
      .mockResolvedValueOnce([booking])
      .mockResolvedValue([{ ...booking, status: 'cancelled' }]);
    render(<MyBookingsPage />);
    await userEvent.click(await screen.findByRole('button', { name: 'Cancel' }));
    expect(cancelBooking).toHaveBeenCalledWith('b1');
    expect(await screen.findByText('cancelled')).toBeInTheDocument();
  });

  it('shows why cancelling failed', async () => {
    vi.mocked(getMyBookings).mockResolvedValue([booking]);
    vi.mocked(cancelBooking).mockRejectedValue(serverError('Event has already started'));
    render(<MyBookingsPage />);
    await userEvent.click(await screen.findByRole('button', { name: 'Cancel' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Event has already started');
  });

  it('says when there are no bookings', async () => {
    vi.mocked(getMyBookings).mockResolvedValue([]);
    render(<MyBookingsPage />);
    expect(await screen.findByText('You have no bookings yet')).toBeInTheDocument();
  });
});