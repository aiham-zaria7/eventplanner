import { useToast } from '@chakra-ui/react';
import { useApiClient } from '../../../adapter/api/useApiClient';
import type { PostTagsRequest } from '../../../adapter/api/__generated';

export function useTagMutations() {
  const client = useApiClient();
  const toast = useToast();

  const createTag = async (data: PostTagsRequest) => {
    try {
      await client.postTags(data);
      toast({ title: 'Tag erstellt', status: 'success', duration: 3000 });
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

  const updateTag = async (id: string, data: PostTagsRequest) => {
    try {
      await client.putTagsId(id, data);
      toast({ title: 'Tag aktualisiert', status: 'success', duration: 3000 });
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

  const deleteTag = async (id: string) => {
    try {
      await client.deleteTagsId(id);
      toast({ title: 'Tag gelöscht', status: 'success', duration: 3000 });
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

  return { createTag, updateTag, deleteTag } as const;
}
