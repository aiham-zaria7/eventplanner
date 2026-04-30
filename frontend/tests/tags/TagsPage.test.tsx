import { describe, it, expect, vi, beforeEach } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { screen, fireEvent, waitFor } from '../test-utils';
import { renderWithRouter } from '../test-utils';
import { TagsPage } from '../../src/pages/tags/TagsPage';

const mockClient = {
  getTags: vi.fn(),
  postTags: vi.fn(),
  putTagsId: vi.fn(),
  deleteTagsId: vi.fn(),
};

vi.mock('../../src/adapter/api/useApiClient', () => ({
  useApiClient: () => mockClient,
}));

const tag = (id: string, name: string, color: string) => ({
  id,
  name,
  color,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
});

describe('TagsPage', () => {
  beforeEach(() => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    vi.spyOn(console, 'log').mockImplementation(() => {});
    mockClient.getTags.mockResolvedValue({
      data: [tag('t1', 'Tech', '#3B82F6'), tag('t2', 'Music', '#EF4444')],
    });
    mockClient.postTags.mockResolvedValue({});
    mockClient.putTagsId.mockResolvedValue({});
    mockClient.deleteTagsId.mockResolvedValue({});
  });

  it('loads and displays tags, allows creating a tag', async () => {
    renderWithRouter(<TagsPage />);

    await screen.findAllByText('Tech');
    await screen.findAllByText('Music');

    fireEvent.click(screen.getByRole('button', { name: /neuer tag/i }));

    fireEvent.change(screen.getByLabelText(/name/i), {
      target: { value: 'News' },
    });
    fireEvent.change(screen.getByLabelText(/farbe \(hex-code\)/i), {
      target: { value: '#123ABC' },
    });

    fireEvent.click(screen.getByRole('button', { name: /tag erstellen/i }));

    await waitFor(() => expect(mockClient.postTags).toHaveBeenCalled());
  });

  it('opens edit modal and updates tag', async () => {
    renderWithRouter(<TagsPage />);

    await screen.findAllByText('Tech');

    const editBtns = screen.getAllByRole('button', { name: /bearbeiten/i });
    fireEvent.click(editBtns[0]);

    fireEvent.change(screen.getByLabelText(/name/i), {
      target: { value: 'Tech+' },
    });
    fireEvent.click(screen.getByRole('button', { name: /tag aktualisieren/i }));

    await waitFor(() => expect(mockClient.putTagsId).toHaveBeenCalled());
  });

  it('deletes a tag after confirmation', async () => {
    renderWithRouter(<TagsPage />);
    await screen.findAllByText('Tech');

    const deleteBtns = screen.getAllByRole('button', { name: /löschen/i });
    fireEvent.click(deleteBtns[0]);

    await waitFor(() => expect(mockClient.deleteTagsId).toHaveBeenCalled());
  });
});
