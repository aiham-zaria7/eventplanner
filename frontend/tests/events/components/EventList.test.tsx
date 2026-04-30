import { describe, it, expect, vi, beforeEach } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { screen, fireEvent } from '../../test-utils';
import { renderWithRouter } from '../../test-utils';
import { EventList } from '../../../src/pages/events/components/EventList';
import type { Event } from '../../../src/adapter/api/__generated';

const makeEvent = (overrides: Partial<Event> = {}): Event => ({
  id: overrides.id ?? 'e1',
  title: overrides.title ?? 'Konferenz',
  description: overrides.description ?? 'Beschreibung',
  location: overrides.location ?? 'Darmstadt',
  date: overrides.date ?? new Date().toISOString(),
  imageUrl: overrides.imageUrl ?? undefined,
  tags: overrides.tags ?? [],
  participants: overrides.participants ?? [],
  createdAt: overrides.createdAt ?? new Date().toISOString(),
  updatedAt: overrides.updatedAt ?? new Date().toISOString(),
});

describe('EventList', () => {
  beforeEach(() => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
  });

  it('shows empty state when no events', () => {
    renderWithRouter(<EventList events={[]} />);
    expect(screen.getByText(/Keine Events vorhanden/i)).toBeInTheDocument();
  });

  it('renders event cards for provided events', () => {
    const events: Event[] = [
      makeEvent({ id: '1', title: 'A' }),
      makeEvent({ id: '2', title: 'B' }),
    ];
    renderWithRouter(<EventList events={events} />);
    expect(screen.getByText('A')).toBeInTheDocument();
    expect(screen.getByText('B')).toBeInTheDocument();
  });

  it('invokes onDelete when delete button is clicked and confirmed', () => {
    const onDelete = vi.fn();
    const event = makeEvent({ id: '1', title: 'Test' });
    renderWithRouter(<EventList events={[event]} onDelete={onDelete} />);

    const btn = screen.getByRole('button', { name: /löschen/i });
    fireEvent.click(btn);

    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(onDelete).toHaveBeenCalledWith(event);
  });

  it('invokes onEdit when edit button is clicked', () => {
    const onEdit = vi.fn();
    const event = makeEvent({ id: '1', title: 'Test' });
    renderWithRouter(<EventList events={[event]} onEdit={onEdit} />);

    const btn = screen.getByRole('button', { name: /bearbeiten/i });
    fireEvent.click(btn);

    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(onEdit).toHaveBeenCalledWith(event);
  });
});
