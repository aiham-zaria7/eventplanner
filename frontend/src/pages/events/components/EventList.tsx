import { SimpleGrid, Text } from '@chakra-ui/react';
import { Event } from '../../../adapter/api/__generated';
import { EventCard } from './EventCard';

interface EventListProps {
  events: Event[];
  onDelete?: (event: Event) => void;
  onEdit?: (event: Event) => void;
}

export const EventList = ({ events, onDelete, onEdit }: EventListProps) => {
  if (events.length === 0) {
    return (
      <Text color="gray.500" py={4}>
        Keine Events vorhanden.
      </Text>
    );
  }

  return (
    <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={3}>
      {events.map((event) => (
        <EventCard
          key={event.id}
          event={event}
          onDelete={onDelete}
          onEdit={onEdit}
        />
      ))}
    </SimpleGrid>
  );
};
