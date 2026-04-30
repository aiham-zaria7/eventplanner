import { useEffect, useState } from 'react';
import { Box, Text, Spinner } from '@chakra-ui/react';

interface EventWeatherProps {
  location: string;
  date: string;
}

function formatDateToYYYYMMDD(date: string) {
  // date: ISO string or yyyy-MM-dd
  return date.split('T')[0];
}

export const EventWeather = ({ location, date }: EventWeatherProps) => {
  const [coords, setCoords] = useState<{ lat: number; lon: number } | null>(
    null,
  );
  interface WeatherData {
    temp_max: number;
    temp_min: number;
    precipitation: number;
    wind_max: number;
    weather_code: number;
  }

  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Event-Datum in Vergangenheit?
  const isPast = new Date(date) < new Date();

  useEffect(() => {
    if (isPast) return; // nicht fetchen, wenn Event in der Vergangenheit liegt
    const fetchCoords = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(location)}`,
        );
        const data = await res.json();
        if (data && Array.isArray(data.results) && data.results.length > 0) {
          setCoords({
            lat: data.results[0].latitude,
            lon: data.results[0].longitude,
          });
        } else {
          setError('Ort nicht gefunden');
          setLoading(false);
        }
      } catch {
        setError('Fehler beim Geocoding');
        setLoading(false);
      }
    };
    fetchCoords();
    // Kein Cleanup nötig
    return undefined;
  }, [location, isPast]);

  useEffect(() => {
    const fetchWeather = async () => {
      if (!coords) return;
      setLoading(true);
      setError(null);
      try {
        const eventDate = formatDateToYYYYMMDD(date);
        const res = await fetch(
          `/api/weather/forecast?latitude=${coords.lat}&longitude=${coords.lon}`,
        );
        const data = await res.json();
        if (data.success && data.data?.daily) {
          // Suche Wetterdaten für das Event-Datum
          const idx = data.data.daily.time.findIndex(
            (d: string) => d === eventDate,
          );
          if (idx !== -1) {
            setWeather({
              temp_max: data.data.daily.temperature_2m_max[idx],
              temp_min: data.data.daily.temperature_2m_min[idx],
              precipitation: data.data.daily.precipitation_sum[idx],
              wind_max: data.data.daily.wind_speed_10m_max[idx],
              weather_code: data.data.daily.weather_code[idx],
            });
          } else {
            setError('Keine Wetterdaten für das Event-Datum gefunden');
          }
        } else {
          setError('Keine Wetterdaten verfügbar');
        }
      } catch {
        setError('Fehler beim Laden der Wetterdaten');
      } finally {
        setLoading(false);
      }
    };
    if (!isPast && coords) fetchWeather();
  }, [coords, date, isPast]);
  if (isPast) {
    return (
      <Box mt={2} p={2} border="1px" borderColor="gray.200" borderRadius="md">
        <Text color="gray.500">
          Das Event liegt in der Vergangenheit. Wettervorhersage nicht
          verfügbar.
        </Text>
      </Box>
    );
  }

  if (loading) return <Spinner size="sm" />;
  if (error)
    return (
      <Box mt={2} p={2} border="1px" borderColor="gray.200" borderRadius="md">
        <Text color="red.500">
          Für diesen Ort sind keine Wetterdaten verfügbar.
        </Text>
      </Box>
    );
  if (!weather) return null;

  return (
    <Box mt={2} p={2} border="1px" borderColor="gray.200" borderRadius="md">
      <Text fontWeight="bold" fontSize="sm">
        Wetter am Event-Tag
      </Text>
      <Text fontSize="sm">
        🌡️ Temperatur: {weather.temp_min}°C – {weather.temp_max}°C
      </Text>
      <Text fontSize="sm">💧 Niederschlag: {weather.precipitation} mm</Text>
      <Text fontSize="sm">💨 Wind: {weather.wind_max} km/h</Text>
    </Box>
  );
};
