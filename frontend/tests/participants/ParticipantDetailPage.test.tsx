import { describe, it, expect, vi, beforeEach } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { screen, waitFor } from '../test-utils';
import { renderWithRouter } from '../test-utils';
import { Routes, Route } from 'react-router-dom';
import { ParticipantDetailPage } from '../../src/pages/participants/ParticipantDetailPage';

const mockClient = {
  getParticipantsId: vi.fn(),
  getParticipantsIdEvents: vi.fn(),
};

vi.mock('../../src/adapter/api/useApiClient', () => ({
  useApiClient: () => mockClient,
}));

describe('ParticipantDetailPage', () => {
  beforeEach(() => {
    const participant = {
      id: 'p1',
      name: 'Alice',
      email: 'a@example.com',
      phone: '123',
      createdAt: '',
      updatedAt: '',
    };
    const future = new Date();
    future.setDate(future.getDate() + 2);
    const past = new Date();
    past.setDate(past.getDate() - 2);
    const events = [
      {
        id: 'e1',
        title: 'Future Conf',
        location: 'Darmstadt',
        date: future.toISOString(),
        participants: [],
        tags: [],
        createdAt: '',
        updatedAt: '',
      },
      {
        id: 'e2',
        title: 'Past Meetup',
        location: 'Frankfurt',
        date: past.toISOString(),
        participants: [],
        tags: [],
        createdAt: '',
        updatedAt: '',
      },
    ];
    mockClient.getParticipantsId.mockResolvedValue({ data: participant });
    mockClient.getParticipantsIdEvents.mockResolvedValue({ data: events });
  });

  it('renders participant and separates past/future events', async () => {
    renderWithRouter(
      <Routes>
        <Route path="/participants/:id" element={<ParticipantDetailPage />} />
      </Routes>,
      { initialEntries: ['/participants/p1'] },
    );

    await waitFor(() => expect(screen.getByText('Alice')).toBeInTheDocument());

    expect(screen.getByText(/Kommende Events/i)).toBeInTheDocument();
    expect(screen.getByText(/Vergangene Events/i)).toBeInTheDocument();

    expect(screen.getByText('Future Conf')).toBeInTheDocument();
    expect(screen.getByText('Past Meetup')).toBeInTheDocument();
  });
});
