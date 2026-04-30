import { useLocalStorage } from '../../../hooks/useLocalStorage';
import type { EventFiltersState } from '../components/EventFilters';

const STORAGE_KEY = 'eventFilters';

export function useEventFilters() {
  const [filters, setFilters] = useLocalStorage<EventFiltersState>(STORAGE_KEY, {});

  const reset = () => setFilters({});

  return { filters, setFilters, reset } as const;
}
