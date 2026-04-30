import { useParams, useNavigate } from 'react-router-dom';
import { useCallback, useEffect, useState } from 'react';
import {
  Box,
  Button,
  Heading,
  Text,
  Badge,
  VStack,
  Divider,
  useToast,
  Spinner,
  Card,
  CardBody,
  SimpleGrid,
} from '@chakra-ui/react';
import { BaseLayout } from '../../layout/BaseLayout';
import { useApiClient } from '../../adapter/api/useApiClient';
import { Participant, Event } from '../../adapter/api/__generated';
import { format, isPast, isFuture } from 'date-fns';
import { de } from 'date-fns/locale';

const ParticipantHeader = ({
  participant,
  onBack,
}: {
  participant: Participant;
  onBack: () => void;
}) => (
  <>
    <Button mb={4} onClick={onBack}>
      ← Zurück zu Teilnehmern
    </Button>
    <Card mb={4}>
      <CardBody>
        <Heading size="xl" mb={2}>
          {participant.name}
        </Heading>
        <Text fontSize="lg" color="gray.600">
          {participant.email}
        </Text>
        {participant.phone && (
          <Text fontSize="lg" color="gray.600">
            {participant.phone}
          </Text>
        )}
      </CardBody>
    </Card>
  </>
);

const EventsSection = ({
  title,
  events,
  emptyMessage,
  badgeColorScheme,
  opacity = 1,
  onEventClick,
}: {
  title: string;
  events: Event[];
  emptyMessage: string;
  badgeColorScheme: string;
  opacity?: number;
  onEventClick: (id: string) => void;
}) => (
  <VStack align="start" spacing={4}>
    <Heading size="lg">
      {title} ({events.length})
    </Heading>
    {events.length === 0 ? (
      <Text color="gray.500">{emptyMessage}</Text>
    ) : (
      <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4} w="100%">
        {events.map((event) => (
          <Card
            key={event.id}
            cursor="pointer"
            _hover={{ shadow: 'md' }}
            onClick={() => onEventClick(event.id)}
            opacity={opacity}
          >
            <CardBody>
              <Heading size="md" mb={2}>
                {event.title}
              </Heading>
              <Badge colorScheme={badgeColorScheme} mb={2}>
                {format(new Date(event.date), 'PPp', { locale: de })}
              </Badge>
              <Text color="gray.600">{event.location}</Text>
            </CardBody>
          </Card>
        ))}
      </SimpleGrid>
    )}
  </VStack>
);

export const ParticipantDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const client = useApiClient();
  const toast = useToast();
  const [participant, setParticipant] = useState<Participant | null>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      const [participantRes, eventsRes] = await Promise.all([
        client.getParticipantsId(id),
        client.getParticipantsIdEvents(id),
      ]);
      setParticipant(participantRes.data);
      setEvents(eventsRes.data);
    } catch {
      toast({
        title: 'Teilnehmer nicht gefunden',
        status: 'error',
        duration: 3000,
      });
      navigate('/participants');
    } finally {
      setLoading(false);
    }
  }, [id, client, toast, navigate]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) {
    return (
      <BaseLayout>
        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          minH="50vh"
        >
          <Spinner size="xl" />
        </Box>
      </BaseLayout>
    );
  }

  if (!participant) {
    return null;
  }

  const pastEvents = events.filter((event) => isPast(new Date(event.date)));
  const futureEvents = events.filter((event) => isFuture(new Date(event.date)));

  return (
    <BaseLayout>
      <Box p={4} maxW="1200px" mx="auto">
        <ParticipantHeader
          participant={participant}
          onBack={() => navigate('/participants')}
        />

        <Divider my={4} />

        <EventsSection
          title="Kommende Events"
          events={futureEvents}
          emptyMessage="Keine kommenden Events"
          badgeColorScheme="green"
          onEventClick={(id) => navigate(`/events/${id}`)}
        />

        <Divider my={4} />

        <EventsSection
          title="Vergangene Events"
          events={pastEvents}
          emptyMessage="Keine vergangenen Events"
          badgeColorScheme="gray"
          opacity={0.7}
          onEventClick={(id) => navigate(`/events/${id}`)}
        />
      </Box>
    </BaseLayout>
  );
};
