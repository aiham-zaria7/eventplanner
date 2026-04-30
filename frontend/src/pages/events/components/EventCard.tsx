import {
  Badge,
  Button,
  Box,
  Heading,
  HStack,
  Image,
  Text,
} from '@chakra-ui/react';
import { Event } from '../../../adapter/api/__generated';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { useNavigate } from 'react-router-dom';

interface EventCardProps {
  event: Event;
  onDelete?: (event: Event) => void;
  onEdit?: (event: Event) => void;
}

const EventCardImage = ({ imageUrl, title }: { imageUrl?: string; title: string }) =>
  imageUrl ? (
    <Image
      w="100%"
      h="150px"
      objectFit="cover"
      src={imageUrl}
      alt={title}
    />
  ) : null;

const EventCardContent = ({ event }: { event: Event }) => (
  <>
    <Heading size="sm" mb={2}>
      {event.title}
    </Heading>

    <Text
      fontSize="sm"
      color="gray.600"
      _dark={{ color: 'gray.400' }}
      mb={2}
      noOfLines={2}
    >
      {event.description || 'Keine Beschreibung'}
    </Text>

    <Text fontSize="xs" color="gray.500" mb={1}>
      📍 {event.location}
    </Text>
    <Text fontSize="xs" color="gray.500" mb={2}>
      📅 {format(new Date(event.date), 'PPp', { locale: de })}
    </Text>

    {event.tags && event.tags.length > 0 && (
      <HStack spacing={1} mb={3} flexWrap="wrap">
        {event.tags.map((tag) => (
          <Badge key={tag.id} bg={tag.color} color="white" fontSize="xs">
            {tag.name}
          </Badge>
        ))}
      </HStack>
    )}
  </>
);

const EventCardActions = ({
  event,
  onEdit,
  onDelete,
}: {
  event: Event;
  onEdit?: (event: Event) => void;
  onDelete?: (event: Event) => void;
}) => (
  <HStack spacing={2}>
    <Button
      variant="neutral"
      size="sm"
      onClick={(e) => {
        e.stopPropagation();
        onEdit?.(event);
      }}
    >
      Bearbeiten
    </Button>
    <Button
      size="sm"
      variant="outline"
      colorScheme="red"
      onClick={(e) => {
        e.stopPropagation();
        if (confirm('Event löschen?')) {
          onDelete?.(event);
        }
      }}
    >
      Löschen
    </Button>
  </HStack>
);

export const EventCard = ({ event, onDelete, onEdit }: EventCardProps) => {
  const navigate = useNavigate();

  return (
    <Box
      border="1px"
      borderColor="gray.400"
      _dark={{ borderColor: 'gray.600' }}
      borderRadius="md"
      overflow="hidden"
      cursor="pointer"
      _hover={{ borderColor: 'gray.400' }}
      onClick={() => navigate(`/events/${event.id}`)}
    >
      <EventCardImage imageUrl={event.imageUrl} title={event.title} />
      <Box p={3}>
        <EventCardContent event={event} />
        <EventCardActions event={event} onEdit={onEdit} onDelete={onDelete} />
      </Box>
    </Box>
  );
};
