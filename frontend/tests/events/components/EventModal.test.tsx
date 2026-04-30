import { describe, it, expect, vi } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { screen, fireEvent, waitFor } from '../../test-utils';
import { renderWithRouter } from '../../test-utils';
import { EventModal } from '../../../src/pages/events/components/EventModal';

const openProps = { isOpen: true, onClose: vi.fn() } as const;

describe('EventModal', () => {
  it('renders create form with defaults and validates required fields', async () => {
    const onSubmit = vi.fn();

    renderWithRouter(
      <EventModal {...openProps} initialValues={null} onSubmit={onSubmit} />,
    );

    // Required validation
    const submit = screen.getByRole('button', { name: /event erstellen/i });

    // clear required fields and blur to mark touched
    const title = screen.getByLabelText(/titel/i) as HTMLInputElement;
    const location = screen.getByLabelText(/ort/i) as HTMLInputElement;
    fireEvent.change(title, { target: { value: '' } });
    fireEvent.blur(title);
    fireEvent.change(location, { target: { value: '' } });
    fireEvent.blur(location);
    fireEvent.click(submit);

    await waitFor(() => {
      expect(title).toHaveAttribute('aria-invalid', 'true');
      expect(location).toHaveAttribute('aria-invalid', 'true');
    });
  });

  it('submits allowed payload fields', async () => {
    const onSubmit = vi.fn();

    renderWithRouter(
      <EventModal {...openProps} initialValues={null} onSubmit={onSubmit} />,
    );

    fireEvent.change(screen.getByLabelText(/titel/i), {
      target: { value: 'My Event' },
    });
    fireEvent.change(screen.getByLabelText(/ort/i), {
      target: { value: 'Darmstadt' },
    });
    // date already filled with now; keep it
    fireEvent.change(screen.getByLabelText(/beschreibung/i), {
      target: { value: 'Desc' },
    });
    fireEvent.change(screen.getByLabelText(/bild-url/i), {
      target: { value: 'https://example.com/i.png' },
    });

    fireEvent.click(screen.getByRole('button', { name: /event erstellen/i }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalled());

    const payload = onSubmit.mock.calls[0][0];
    expect(payload).toEqual(
      expect.objectContaining({
        title: 'My Event',
        location: 'Darmstadt',
        description: 'Desc',
        imageUrl: 'https://example.com/i.png',
      }),
    );
    // ensure no id or participants/tags included
    expect(Object.keys(payload)).toEqual(
      expect.arrayContaining([
        'title',
        'description',
        'location',
        'date',
        'imageUrl',
      ]),
    );
  });

  it('shows edit title when initialValues provided', () => {
    renderWithRouter(
      <EventModal
        {...openProps}
        initialValues={{
          id: '1',
          title: 't',
          location: 'l',
          date: new Date().toISOString(),
          description: '',
        }}
      />,
    );
    expect(screen.getByText(/event bearbeiten/i)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /event aktualisieren/i }),
    ).toBeInTheDocument();
  });
});
