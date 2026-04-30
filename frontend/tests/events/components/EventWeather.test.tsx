import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { screen, waitFor } from '../../test-utils';
import { renderWithRouter } from '../../test-utils';
import { EventWeather } from '../../../src/pages/events/components/EventWeather';

const futureDate = () => {
  const d = new Date();
  d.setDate(d.getDate() + 5);
  return d.toISOString();
};

describe('EventWeather', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    // override fetch with a spy
    global.fetch = vi.fn() as unknown as typeof fetch;
  });
  afterEach(() => {
    global.fetch = originalFetch;
    vi.clearAllMocks();
  });

  it('shows message for past event and does not fetch', () => {
    const past = new Date('2000-01-01T10:00:00Z').toISOString();
    renderWithRouter(<EventWeather location="Darmstadt" date={past} />);
    expect(screen.getByText(/liegt in der vergangenheit/i)).toBeInTheDocument();
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it('fetches geocoding and forecast and renders values', async () => {
    const date = futureDate();

    // mock geocoding
    const fetchMock = global.fetch as unknown as import('vitest').Mock;
    fetchMock.mockResolvedValueOnce({
      json: async () => ({
        results: [{ latitude: 49.8728, longitude: 8.6512 }],
      }),
    } as Response);

    // mock forecast
    const day = date.split('T')[0];
    fetchMock.mockResolvedValueOnce({
      json: async () => ({
        success: true,
        data: {
          daily: {
            time: [day],
            temperature_2m_max: [20],
            temperature_2m_min: [10],
            precipitation_sum: [2],
            wind_speed_10m_max: [30],
            weather_code: [3],
          },
        },
      }),
    } as Response);

    renderWithRouter(<EventWeather location="Darmstadt" date={date} />);

    await waitFor(() => {
      expect(screen.getByText(/Wetter am Event-Tag/i)).toBeInTheDocument();
    });

    expect(screen.getByText(/Temperatur: 10°C - 20°C/)).toBeInTheDocument();
    expect(screen.getByText(/Niederschlag: 2 mm/)).toBeInTheDocument();
    expect(screen.getByText(/Wind: 30 km\/h/)).toBeInTheDocument();
  });

  it('shows error when geocoding finds nothing', async () => {
    const date = futureDate();
    const fetchMock2 = global.fetch as unknown as import('vitest').Mock;
    fetchMock2.mockResolvedValueOnce({
      json: async () => ({ results: [] }),
    } as Response);

    renderWithRouter(<EventWeather location="Nowhere" date={date} />);

    await waitFor(() => {
      expect(
        screen.getByText(/keine wetterdaten verfügbar/i),
      ).toBeInTheDocument();
    });
  });
});
