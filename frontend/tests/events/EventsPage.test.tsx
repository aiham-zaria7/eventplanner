import { describe, it, expect, vi, beforeEach } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { screen, fireEvent, waitFor } from '../test-utils';
import { renderWithRouter } from '../test-utils';
import { EventsPage } from '../../src/pages/events/EventsPage';

// mock useApiClient
const mockClient = {
  getEvents: vi.fn(),
  postEvents: vi.fn(),
  putEventsId: vi.fn(),
  deleteEventsId: vi.fn(),
  getTags: vi.fn(),
};

vi.mock('../../src/adapter/api/useApiClient', () => ({
  useApiClient: () => mockClient,
}));

const event = (id: string, title: string) => ({
  id,
  title,
  description: '',
  location: 'Darmstadt',
  date: new Date().toISOString(),
  participants: [],
  tags: [],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
});

describe('EventsPage', () => {
  beforeEach(() => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    mockClient.getEvents.mockResolvedValue({
      data: [event('1', 'Alpha'), event('2', 'Beta')],
    });
    mockClient.postEvents.mockResolvedValue({});
    mockClient.putEventsId.mockResolvedValue({});
    mockClient.deleteEventsId.mockResolvedValue({});
    mockClient.getTags.mockResolvedValue({ data: [] });
  });

  it('loads and displays events, allows creating an event', async () => {
    renderWithRouter(<EventsPage />);

    await waitFor(() => {
      expect(screen.getByText('Alpha')).toBeInTheDocument();
      expect(screen.getByText('Beta')).toBeInTheDocument();
    });

    // open create modal
    fireEvent.click(screen.getByRole('button', { name: /neues event/i }));

    // fill and submit
    fireEvent.change(screen.getByLabelText(/titel/i), {
      target: { value: 'Gamma' },
    });
    fireEvent.change(screen.getByLabelText(/ort/i), {
      target: { value: 'Frankfurt' },
    });
    fireEvent.click(screen.getByRole('button', { name: /event erstellen/i }));

    await waitFor(() => expect(mockClient.postEvents).toHaveBeenCalled());
  });

  it('opens edit modal via card button and updates event', async () => {
    renderWithRouter(<EventsPage />);

    // wait for list
    await waitFor(() => expect(screen.getByText('Alpha')).toBeInTheDocument());

    // click edit on first card
    const editBtn = screen.getAllByRole('button', { name: /bearbeiten/i })[0];
    fireEvent.click(editBtn);

    // submit update
    fireEvent.change(screen.getByLabelText(/titel/i), {
      target: { value: 'Alpha 2' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: /event aktualisieren/i }),
    );

    await waitFor(() => expect(mockClient.putEventsId).toHaveBeenCalled());
  });

  it('filters by title', async () => {
    renderWithRouter(<EventsPage />);
    await waitFor(() => expect(screen.getByText('Alpha')).toBeInTheDocument());

    const titleInput = screen.getByPlaceholderText(/titel suchen/i);
    fireEvent.change(titleInput, { target: { value: 'Al' } });

    expect(screen.getByText('Alpha')).toBeInTheDocument();
    expect(screen.queryByText('Beta')).not.toBeInTheDocument();
  });
});
