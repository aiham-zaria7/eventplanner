import { useParams, useNavigate } from 'react-router-dom';
import { useCallback, useEffect, useState } from 'react';
import {
  Box,
  Button,
  Heading,
  Text,
  Image,
  Badge,
  HStack,
  VStack,
  useToast,
  Spinner,
  IconButton,
  Select,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
} from '@chakra-ui/react';
import { DeleteIcon } from '@chakra-ui/icons';
import { BaseLayout } from '../../layout/BaseLayout';
import { useApiClient } from '../../adapter/api/useApiClient';
import { Event, Participant, Tag } from '../../adapter/api/__generated';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { EventWeather } from './components/EventWeather';

const ParticipantModal = ({
  isOpen,
  onClose,
  allParticipants,
  eventParticipants,
  selectedId,
  setSelectedId,
  onAdd,
}: {
  isOpen: boolean;
  onClose: () => void;
  allParticipants: Participant[];
  eventParticipants?: Participant[];
  selectedId: string;
  setSelectedId: (id: string) => void;
  onAdd: () => void;
}) => (
  <Modal isOpen={isOpen} onClose={onClose} size="sm">
    <ModalOverlay />
    <ModalContent>
      <ModalHeader fontSize="md">Teilnehmer</ModalHeader>
      <ModalCloseButton />
      <ModalBody>
        <Select
          size="sm"
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
        >
          <option value="">Auswählen...</option>
          {allParticipants
            .filter((p) => !eventParticipants?.find((ep) => ep.id === p.id))
            .map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
        </Select>
      </ModalBody>
      <ModalFooter>
        <Button size="sm" variant="neutral" onClick={onClose}>
          Abbrechen
        </Button>
        <Button
          size="sm"
          ml={2}
          variant="neutral"
          onClick={onAdd}
          isDisabled={!selectedId}
        >
          OK
        </Button>
      </ModalFooter>
    </ModalContent>
  </Modal>
);

const TagModal = ({
  isOpen,
  onClose,
  allTags,
  eventTags,
  selectedId,
  setSelectedId,
  onAdd,
}: {
  isOpen: boolean;
  onClose: () => void;
  allTags: Tag[];
  eventTags?: Tag[];
  selectedId: string;
  setSelectedId: (id: string) => void;
  onAdd: () => void;
}) => (
  <Modal isOpen={isOpen} onClose={onClose} size="sm">
    <ModalOverlay />
    <ModalContent>
      <ModalHeader fontSize="md">Tag</ModalHeader>
      <ModalCloseButton />
      <ModalBody>
        <Select
          size="sm"
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
        >
          <option value="">Auswählen...</option>
          {allTags
            .filter((t) => !eventTags?.find((et) => et.id === t.id))
            .map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
        </Select>
      </ModalBody>
      <ModalFooter>
        <Button size="sm" variant="neutral" onClick={onClose}>
          Abbrechen
        </Button>
        <Button
          size="sm"
          ml={2}
          variant="neutral"
          onClick={onAdd}
          isDisabled={!selectedId}
        >
          OK
        </Button>
      </ModalFooter>
    </ModalContent>
  </Modal>
);

const EventHeader = ({
  event,
  onBack,
}: {
  event: Event;
  onBack: () => void;
}) => (
  <>
    <Button size="sm" mb={3} variant="neutral" onClick={onBack}>
      ← Zurück
    </Button>
    {event.imageUrl && (
      <Image
        src={event.imageUrl}
        borderRadius="md"
        mb={3}
        maxH="250px"
        w="100%"
        objectFit="cover"
      />
    )}
    <Heading size="md" mb={2}>
      {event.title}
    </Heading>
    <Text fontSize="sm" color="gray.500" mb={1}>
      📍 {event.location}
    </Text>
    <Text fontSize="sm" color="gray.500" mb={3}>
      📅 {format(new Date(event.date), 'PPPp', { locale: de })}
    </Text>
    {event.location && event.date && (
      <EventWeather location={event.location} date={event.date} />
    )}
    {event.description && (
      <Box mb={3}>
        <Text fontWeight="bold" fontSize="sm" mb={1}>
          Beschreibung
        </Text>
        <Text fontSize="sm">{event.description}</Text>
      </Box>
    )}
  </>
);

const TagsSection = ({
  tags,
  onOpenTag,
  onRemoveTag,
}: {
  tags?: Tag[];
  onOpenTag: () => void;
  onRemoveTag: (id: string) => void;
}) => (
  <Box mb={3}>
    <HStack justify="space-between" mb={1}>
      <Text fontWeight="bold" fontSize="sm">
        Tags
      </Text>
      <Button size="xs" variant="neutral" onClick={onOpenTag}>
        +
      </Button>
    </HStack>
    {tags?.length ? (
      <HStack spacing={1} flexWrap="wrap">
        {tags.map((tag) => (
          <HStack key={tag.id} spacing={0}>
            <Badge bg={tag.color} color="white" fontSize="xs">
              {tag.name}
            </Badge>
            <IconButton
              aria-label="Del"
              icon={<DeleteIcon />}
              size="xs"
              variant="ghost"
              onClick={() => onRemoveTag(tag.id)}
            />
          </HStack>
        ))}
      </HStack>
    ) : (
      <Text fontSize="xs" color="gray.400">
        Keine
      </Text>
    )}
  </Box>
);

const ParticipantsSection = ({
  participants,
  onOpenParticipant,
  onRemoveParticipant,
}: {
  participants?: Participant[];
  onOpenParticipant: () => void;
  onRemoveParticipant: (id: string) => void;
}) => (
  <Box>
    <HStack justify="space-between" mb={1}>
      <Text fontWeight="bold" fontSize="sm">
        Teilnehmer {participants?.length ? `(${participants.length})` : ''}
      </Text>
      <Button size="xs" variant="neutral" onClick={onOpenParticipant}>
        +
      </Button>
    </HStack>
    {participants?.length ? (
      <VStack align="start" spacing={1}>
        {participants.map((p) => (
          <Box
            key={p.id}
            w="100%"
            p={2}
            border="1px"
            borderColor="gray.200"
            _dark={{ borderColor: 'gray.700' }}
            borderRadius="sm"
          >
            <HStack justify="space-between">
              <Box>
                <Text fontSize="sm" fontWeight="bold">
                  {p.name}
                </Text>
                <Text fontSize="xs" color="gray.500">
                  {p.email}
                </Text>
              </Box>
              <IconButton
                aria-label="Del"
                icon={<DeleteIcon />}
                size="xs"
                variant="ghost"
                onClick={() => onRemoveParticipant(p.id)}
              />
            </HStack>
          </Box>
        ))}
      </VStack>
    ) : (
      <Text fontSize="xs" color="gray.400">
        Keine
      </Text>
    )}
  </Box>
);

export const EventDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const client = useApiClient();
  const toast = useToast();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [allParticipants, setAllParticipants] = useState<Participant[]>([]);
  const [allTags, setAllTags] = useState<Tag[]>([]);
  const {
    isOpen: isParticipantModalOpen,
    onOpen: onOpenParticipant,
    onClose: onCloseParticipant,
  } = useDisclosure();
  const {
    isOpen: isTagModalOpen,
    onOpen: onOpenTag,
    onClose: onCloseTag,
  } = useDisclosure();
  const [selectedParticipantId, setSelectedParticipantId] =
    useState<string>('');
  const [selectedTagId, setSelectedTagId] = useState<string>('');

  const loadEvent = useCallback(async () => {
    if (!id) return;
    try {
      const res = await client.getEventsId(id);
      setEvent(res.data);
    } catch {
      toast({ title: 'Event nicht gefunden', status: 'error' });
      navigate('/events');
    } finally {
      setLoading(false);
    }
  }, [id, client, toast, navigate]);

  useEffect(() => {
    loadEvent();
    Promise.all([client.getParticipants(), client.getTags()]).then(([p, t]) => {
      setAllParticipants(p.data);
      setAllTags(t.data);
    });
  }, [loadEvent, client]);

  const addParticipant = async () => {
    if (!id || !selectedParticipantId) return;
    try {
      await client.postEventsIdParticipantsParticipantId(
        id,
        selectedParticipantId,
      );
      toast({ title: 'Hinzugefügt', status: 'success' });
      loadEvent();
      onCloseParticipant();
      setSelectedParticipantId('');
    } catch {
      toast({ title: 'Fehler', status: 'error' });
    }
  };

  const removeParticipant = async (pid: string) => {
    if (!id) return;
    try {
      await client.deleteEventsIdParticipantsParticipantId(id, pid);
      toast({ title: 'Entfernt', status: 'success' });
      loadEvent();
    } catch {
      toast({ title: 'Fehler', status: 'error' });
    }
  };

  const addTag = async () => {
    if (!id || !selectedTagId) return;
    try {
      await client.postEventsIdTagsTagId(id, selectedTagId);
      toast({ title: 'Hinzugefügt', status: 'success' });
      loadEvent();
      onCloseTag();
      setSelectedTagId('');
    } catch {
      toast({ title: 'Fehler', status: 'error' });
    }
  };

  const removeTag = async (tid: string) => {
    if (!id) return;
    try {
      await client.deleteEventsIdTagsTagId(id, tid);
      toast({ title: 'Entfernt', status: 'success' });
      loadEvent();
    } catch {
      toast({ title: 'Fehler', status: 'error' });
    }
  };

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

  if (!event) {
    return null;
  }

  return (
    <BaseLayout>
      <Box>
        <Box
          border="1px"
          borderColor="gray.400"
          _dark={{ borderColor: 'gray.700' }}
          borderRadius="md"
          p={4}
        >
          <EventHeader event={event} onBack={() => navigate('/events')} />
          <TagsSection
            tags={event.tags}
            onOpenTag={onOpenTag}
            onRemoveTag={removeTag}
          />
          <ParticipantsSection
            participants={event.participants}
            onOpenParticipant={onOpenParticipant}
            onRemoveParticipant={removeParticipant}
          />
        </Box>

        <ParticipantModal
          isOpen={isParticipantModalOpen}
          onClose={onCloseParticipant}
          allParticipants={allParticipants}
          eventParticipants={event.participants}
          selectedId={selectedParticipantId}
          setSelectedId={setSelectedParticipantId}
          onAdd={addParticipant}
        />

        <TagModal
          isOpen={isTagModalOpen}
          onClose={onCloseTag}
          allTags={allTags}
          eventTags={event.tags}
          selectedId={selectedTagId}
          setSelectedId={setSelectedTagId}
          onAdd={addTag}
        />
      </Box>
    </BaseLayout>
  );
};
