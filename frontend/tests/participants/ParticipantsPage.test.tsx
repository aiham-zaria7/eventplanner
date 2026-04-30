import { describe, it, expect, vi, beforeEach } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { screen, fireEvent, waitFor } from '../test-utils';
import { renderWithRouter } from '../test-utils';
import { ParticipantsPage } from '../../src/pages/participants/ParticipantsPage';

const mockClient = {
  getParticipants: vi.fn(),
  postParticipants: vi.fn(),
  putParticipantsId: vi.fn(),
  deleteParticipantsId: vi.fn(),
};

vi.mock('../../src/adapter/api/useApiClient', () => ({
  useApiClient: () => mockClient,
}));

const participant = (id: string, name: string) => ({
  id,
  name,
  email: `${name.toLowerCase()}@example.com`,
  phone: '01234',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
});

describe('ParticipantsPage', () => {
  beforeEach(() => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    vi.spyOn(console, 'log').mockImplementation(() => {});
    mockClient.getParticipants.mockResolvedValue({
      data: [participant('1', 'Alice'), participant('2', 'Bob')],
    });
    mockClient.postParticipants.mockResolvedValue({});
    mockClient.putParticipantsId.mockResolvedValue({});
    mockClient.deleteParticipantsId.mockResolvedValue({});
  });

  it('loads and displays participants, allows creating a participant', async () => {
    renderWithRouter(<ParticipantsPage />);

    await waitFor(() => {
      expect(screen.getByText('Alice')).toBeInTheDocument();
      expect(screen.getByText('Bob')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /neuer teilnehmer/i }));

    fireEvent.change(screen.getByLabelText(/name/i), {
      target: { value: 'Carol' },
    });
    fireEvent.change(screen.getByLabelText(/e-mail/i), {
      target: { value: 'carol@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/telefon/i), {
      target: { value: '09876' },
    });

    fireEvent.click(
      screen.getByRole('button', { name: /teilnehmer erstellen/i }),
    );

    await waitFor(() => expect(mockClient.postParticipants).toHaveBeenCalled());
  });

  it('opens edit modal and updates participant', async () => {
    renderWithRouter(<ParticipantsPage />);

    await waitFor(() => expect(screen.getByText('Alice')).toBeInTheDocument());

    const editBtns = screen.getAllByRole('button', { name: /bearbeiten/i });
    fireEvent.click(editBtns[0]);

    fireEvent.change(screen.getByLabelText(/name/i), {
      target: { value: 'Alice X' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: /teilnehmer aktualisieren/i }),
    );

    await waitFor(() =>
      expect(mockClient.putParticipantsId).toHaveBeenCalled(),
    );
  });

  it('deletes a participant after confirmation', async () => {
    renderWithRouter(<ParticipantsPage />);
    await waitFor(() => expect(screen.getByText('Alice')).toBeInTheDocument());

    const deleteBtns = screen.getAllByRole('button', { name: /löschen/i });
    fireEvent.click(deleteBtns[0]);

    await waitFor(() =>
      expect(mockClient.deleteParticipantsId).toHaveBeenCalled(),
    );
  });
});
