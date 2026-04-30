import { useToast } from '@chakra-ui/react';
import { useApiClient } from '../../../adapter/api/useApiClient';
import type { PostParticipantsRequest } from '../../../adapter/api/__generated';

export function useParticipantMutations() {
  const client = useApiClient();
  const toast = useToast();

  const createParticipant = async (data: PostParticipantsRequest) => {
    try {
      await client.postParticipants(data);
      toast({ title: 'Teilnehmer erstellt', status: 'success', duration: 3000 });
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

  const updateParticipant = async (id: string, data: PostParticipantsRequest) => {
    try {
      await client.putParticipantsId(id, data);
      toast({ title: 'Teilnehmer aktualisiert', status: 'success', duration: 3000 });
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

  const deleteParticipant = async (id: string) => {
    try {
      await client.deleteParticipantsId(id);
      toast({ title: 'Teilnehmer gelöscht', status: 'success', duration: 3000 });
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

  return { createParticipant, updateParticipant, deleteParticipant } as const;
}
