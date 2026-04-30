import { useToast } from '@chakra-ui/react';
import { useApiClient } from '../../../adapter/api/useApiClient';
import type { PostEventsRequest } from '../../../adapter/api/__generated';

export function useEventMutations() {
  const client = useApiClient();
  const toast = useToast();

  const createEvent = async (data: PostEventsRequest) => {
    try {
      await client.postEvents(data);
      toast({ title: 'Event erstellt', status: 'success', duration: 3000 });
    } catch (error) {
      const err = error as { response?: { data?: { error?: string } }; message?: string };
      toast({
        title: 'Fehler beim Erstellen',
        description: err?.response?.data?.error || err?.message,
        status: 'error',
        duration: 5000,
      });
      throw error;
    }
  };

  const updateEvent = async (id: string, data: PostEventsRequest) => {
    try {
      await client.putEventsId(id, data);
      toast({ title: 'Event aktualisiert', status: 'success', duration: 3000 });
    } catch (error) {
      const err = error as { response?: { data?: { error?: string } }; message?: string };
      toast({
        title: 'Fehler beim Aktualisieren',
        description: err?.response?.data?.error || err?.message,
        status: 'error',
        duration: 5000,
      });
      throw error;
    }
  };

  const deleteEvent = async (id: string) => {
    try {
      await client.deleteEventsId(id);
      toast({ title: 'Event gelöscht', status: 'success', duration: 3000 });
    } catch (error) {
      const err = error as { response?: { data?: { error?: string } }; message?: string };
      toast({
        title: 'Fehler beim Löschen',
        description: err?.response?.data?.error || err?.message,
        status: 'error',
        duration: 5000,
      });
      throw error;
    }
  };

  return { createEvent, updateEvent, deleteEvent } as const;
}
