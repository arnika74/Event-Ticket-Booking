import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { addSeats, deleteEvent, getEvents, saveEvent } from '../src/api/events.api';
import AdminPage from '../src/pages/AdminPage';
import type { AppEvent } from '../src/types';

vi.mock('../src/api/events.api');

const event: AppEvent = {
  id: '1', code: 'ROCK01', name: 'Rock Night', venue: 'City Hall', category: 'concert',
  startsAt: '2030-01-01T18:00:00.000Z', priceInPaise: 50000, seatsAvailable: 10,
};
const click = async (name: string) =>
  userEvent.click(await screen.findByRole('button', { name }));
const type = (label: string, value: string) =>
  userEvent.type(screen.getByLabelText(label), value);

describe('AdminPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(getEvents).mockResolvedValue([event]);
    render(<AdminPage />);
  });

  it('lists events', async () => {
    expect(await screen.findByText('Rock Night')).toBeInTheDocument();
  });

  it('adds an event', async () => {
    await type('Code', 'JAZZ01');
    await type('Name', 'Jazz Night');
    await type('Venue', 'Club');
    fireEvent.change(screen.getByLabelText('Date and time'), { target: { value: '2030-05-01T19:00' } });
    await type('Price (₹)', '250');
    await type('Seats', '40');
    await click('Add event');
    expect(saveEvent).toHaveBeenCalledWith({
      code: 'JAZZ01', name: 'Jazz Night', venue: 'Club', category: 'concert',
      startsAt: new Date('2030-05-01T19:00').toISOString(),
      priceInPaise: 25000, seatsAvailable: 40,
    }, undefined);
  });

  it('edits an event', async () => {
    await click('Edit');
    const name = screen.getByLabelText('Name');
    expect(name).toHaveValue('Rock Night');
    await userEvent.clear(name);
    await userEvent.type(name, 'Pop Night');
    await click('Save changes');
    expect(saveEvent).toHaveBeenCalledWith(expect.objectContaining({ name: 'Pop Night' }), '1');
  });

  it('deletes after confirmation', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    await click('Delete');
    expect(deleteEvent).toHaveBeenCalledWith('1');
  });

  it('adds seats', async () => {
    await screen.findByText('Rock Night');
    await type('Seats to add for Rock Night', '50');
    await click('Add seats');
    expect(addSeats).toHaveBeenCalledWith('1', 50);
  });

  it('shows server errors', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    vi.mocked(deleteEvent).mockRejectedValue({
      isAxiosError: true, response: { data: { message: 'Cannot delete' } },
    });
    await click('Delete');
    expect(await screen.findByRole('alert')).toHaveTextContent('Cannot delete');
  });
});