import { useCallback, useEffect, useState } from 'react';
import { useApiClient } from '../../../adapter/api/useApiClient';
import type { Event } from '../../../adapter/api/__generated';

export function useEvents() {
  const client = useApiClient();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<unknown>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await client.getEvents();
      setEvents(res.data);
    } catch (e) {
      setError(e);
    } finally {
      setLoading(false);
    }
  }, [client]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { events, loading, error, reload, setEvents } as const;
}
