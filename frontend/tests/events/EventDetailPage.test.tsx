import { describe, it, expect, vi, beforeEach } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { screen, fireEvent, waitFor } from '../test-utils';
import { renderWithRouter } from '../test-utils';
import { Routes, Route } from 'react-router-dom';
import { EventDetailPage } from '../../src/pages/events/EventDetailPage';

// stub EventWeather to avoid fetch
vi.mock('../../src/pages/events/components/EventWeather', () => ({
  EventWeather: () => <div data-testid="weather-stub" />,
}));

const mockClient = {
  getEventsId: vi.fn(),
  getParticipants: vi.fn(),
  getTags: vi.fn(),
  postEventsIdParticipantsParticipantId: vi.fn(),
  deleteEventsIdParticipantsParticipantId: vi.fn(),
  postEventsIdTagsTagId: vi.fn(),
  deleteEventsIdTagsTagId: vi.fn(),
};

vi.mock('../../src/adapter/api/useApiClient', () => ({
  useApiClient: () => mockClient,
}));

describe('EventDetailPage', () => {
  beforeEach(() => {
    const event = {
      id: '1',
      title: 'Alpha',
      location: 'Darmstadt',
      date: new Date().toISOString(),
      description: 'Desc',
      imageUrl: '',
      tags: [],
      participants: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    mockClient.getEventsId.mockResolvedValue({ data: event });
    mockClient.getParticipants.mockResolvedValue({
      data: [{ id: 'p1', name: 'Alice', email: 'a@example.com' }],
    });
    mockClient.getTags.mockResolvedValue({
      data: [{ id: 't1', name: 'Tech', color: '#f00' }],
    });
    mockClient.postEventsIdParticipantsParticipantId.mockResolvedValue({});
    mockClient.deleteEventsIdParticipantsParticipantId.mockResolvedValue({});
    mockClient.postEventsIdTagsTagId.mockResolvedValue({});
    mockClient.deleteEventsIdTagsTagId.mockResolvedValue({});
  });

  it('renders details and can add participant', async () => {
    renderWithRouter(
      <Routes>
        <Route path="/events/:id" element={<EventDetailPage />} />
      </Routes>,
      { initialEntries: ['/events/1'] },
    );

    await waitFor(() => expect(screen.getByText('Alpha')).toBeInTheDocument());

    // open participant modal and add
    // In the layout, first + is for Tags, second for Teilnehmer; click the second one directly
    const plusButtons = screen.getAllByRole('button', { name: '+' });
    fireEvent.click(plusButtons[1]);

    const select = screen.getByRole('combobox');
    fireEvent.change(select, { target: { value: 'p1' } });

    fireEvent.click(screen.getByRole('button', { name: 'OK' }));

    await waitFor(() =>
      expect(
        mockClient.postEventsIdParticipantsParticipantId,
      ).toHaveBeenCalled(),
    );
  });
});
