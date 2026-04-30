import { BaseLayout } from '../../layout/BaseLayout.tsx';
import {
  Box,
  Button,
  Center,
  Heading,
  HStack,
  Spinner,
  Alert,
  AlertIcon,
  useDisclosure,
} from '@chakra-ui/react';
import { useMemo, useState } from 'react';
import { Event, PostEventsRequest } from '../../adapter/api/__generated';
import { EventModal } from './components/EventModal';
import { EventList } from './components/EventList';
import { EventFilters } from './components/EventFilters';
import { useEvents } from './hooks/useEvents';
import { useEventFilters } from './hooks/useEventFilters';
import { useEventMutations } from './hooks/useEventMutations';

export const EventsPage = () => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [eventToUpdate, setEventToUpdate] = useState<Event | null>(null);
  const { events, reload, loading, error } = useEvents();
  const { filters, setFilters, reset } = useEventFilters();
  const { createEvent, updateEvent, deleteEvent } = useEventMutations();

  const filteredEvents = useMemo(() => {
    return events.filter((e) => {
      // title starts with
      if (
        filters.title &&
        !e.title.toLowerCase().startsWith(filters.title.toLowerCase())
      ) {
        return false;
      }
      // location starts with
      if (
        filters.location &&
        !e.location.toLowerCase().startsWith(filters.location.toLowerCase())
      ) {
        return false;
      }
      // date range
      const eventTime = new Date(e.date).getTime();
      if (filters.dateFrom) {
        const fromTime = new Date(filters.dateFrom).getTime();
        if (eventTime < fromTime) return false;
      }
      if (filters.dateTo) {
        // Include entire end day by adding 23:59:59
        const end = new Date(filters.dateTo);
        end.setHours(23, 59, 59, 999);
        if (eventTime > end.getTime()) return false;
      }
      // tags (match any)
      if (filters.tagIds && filters.tagIds.length > 0) {
        const evTagIds = (e.tags ?? []).map((t) => t.id);
        const anyMatch = filters.tagIds.some((id) => evTagIds.includes(id));
        if (!anyMatch) return false;
      }
      return true;
    });
  }, [events, filters]);

  const handleCreateEvent = async (data: PostEventsRequest) => {
    await createEvent(data);
    await reload();
    onClose();
    setEventToUpdate(null);
  };

  const handleUpdateEvent = async (data: PostEventsRequest) => {
    if (!eventToUpdate) return;
    await updateEvent(eventToUpdate.id, data);
    await reload();
    onClose();
    setEventToUpdate(null);
  };

  const handleDeleteEvent = async (event: Event) => {
    await deleteEvent(event.id);
    await reload();
  };

  const handleEditEvent = (event: Event) => {
    setEventToUpdate(event);
    onOpen();
  };

  return (
    <BaseLayout>
      <Box>
        {/* Header */}
        <HStack justify="space-between" mb={4}>
          <Heading size="md">Events</Heading>
          <Button
            variant="neutral"
            onClick={() => {
              setEventToUpdate(null);
              onOpen();
            }}
          >
            + Neues Event
          </Button>
        </HStack>

        <EventFilters value={filters} onChange={setFilters} onReset={reset} />

        {loading ? (
          <Center py={10}>
            <Spinner />
          </Center>
        ) : error ? (
          <Alert status="error" mb={4}>
            <AlertIcon />
            Fehler beim Laden der Events.
          </Alert>
        ) : (
          <EventList
            events={filteredEvents}
            onDelete={handleDeleteEvent}
            onEdit={handleEditEvent}
          />
        )}

        <EventModal
          isOpen={isOpen}
          onClose={() => {
            onClose();
            setEventToUpdate(null);
          }}
          initialValues={eventToUpdate}
          onSubmit={(data) => {
            if (eventToUpdate) {
              handleUpdateEvent(data);
            } else {
              handleCreateEvent(data);
            }
          }}
        />
      </Box>
    </BaseLayout>
  );
};
