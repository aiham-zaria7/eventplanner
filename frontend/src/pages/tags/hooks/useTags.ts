import { useCallback, useEffect, useState } from 'react';
import { useApiClient } from '../../../adapter/api/useApiClient';
import type { Tag } from '../../../adapter/api/__generated';

export function useTags() {
  const client = useApiClient();
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await client.getTags();
      setTags(res.data);
    } catch (e) {
      setError(e);
    } finally {
      setLoading(false);
    }
  }, [client]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { tags, loading, error, reload } as const;
}
