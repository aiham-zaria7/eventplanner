import { useCallback, useEffect, useState } from 'react';
import { useApiClient } from '../../../adapter/api/useApiClient';
import type { Participant } from '../../../adapter/api/__generated';

export function useParticipants() {
  const client = useApiClient();
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await client.getParticipants();
      setParticipants(res.data);
    } catch (e) {
      setError(e);
    } finally {
      setLoading(false);
    }
  }, [client]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { participants, loading, error, reload } as const;
}
