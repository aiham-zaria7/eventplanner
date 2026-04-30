import { BaseLayout } from '../../layout/BaseLayout.tsx';
import {
  Box,
  Button,
  Heading,
  useDisclosure,
  Center,
  Spinner,
  Alert,
  AlertIcon,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  TableContainer,
  IconButton,
  HStack,
  Text,
} from '@chakra-ui/react';
import { useState } from 'react';
import {
  Participant,
  PostParticipantsRequest,
} from '../../adapter/api/__generated';
import { CreateParticipantModal } from './components/CreateParticipantModal';
import { DeleteIcon, EditIcon, ViewIcon } from '@chakra-ui/icons';
import { useNavigate } from 'react-router-dom';
import { useParticipants } from './hooks/useParticipants';
import { useParticipantMutations } from './hooks/useParticipantMutations';

const ParticipantsTable = ({
  participants,
  onEdit,
  onDelete,
  onViewDetails,
}: {
  participants: Participant[];
  onEdit: (participant: Participant) => void;
  onDelete: (participant: Participant) => void;
  onViewDetails: (id: string) => void;
}) => {
  if (participants.length === 0) {
    return (
      <Text color="gray.500" py={4}>
        Keine Teilnehmer vorhanden.
      </Text>
    );
  }

  return (
    <TableContainer>
      <Table size="sm">
        <Thead>
          <Tr>
            <Th>Name</Th>
            <Th>E-Mail</Th>
            <Th>Telefon</Th>
            <Th>Aktionen</Th>
          </Tr>
        </Thead>
        <Tbody>
          {participants.map((participant) => (
            <Tr key={participant.id}>
              <Td>{participant.name}</Td>
              <Td>{participant.email}</Td>
              <Td>{participant.phone || '-'}</Td>
              <Td>
                <HStack spacing={1}>
                  <IconButton
                    aria-label="Details"
                    icon={<ViewIcon />}
                    size="xs"
                    variant="neutral"
                    onClick={() => onViewDetails(participant.id)}
                  />
                  <IconButton
                    aria-label="Bearbeiten"
                    icon={<EditIcon />}
                    size="xs"
                    variant="neutral"
                    onClick={() => onEdit(participant)}
                  />
                  <IconButton
                    aria-label="Löschen"
                    icon={<DeleteIcon />}
                    size="xs"
                    colorScheme="red"
                    onClick={() => onDelete(participant)}
                  />
                </HStack>
              </Td>
            </Tr>
          ))}
        </Tbody>
      </Table>
    </TableContainer>
  );
};

export const ParticipantsPage = () => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const navigate = useNavigate();
  const { participants, loading, error, reload } = useParticipants();
  const [participantToUpdate, setParticipantToUpdate] =
    useState<Participant | null>(null);
  const { createParticipant, updateParticipant, deleteParticipant } =
    useParticipantMutations();

  const handleCreateParticipant = async (data: PostParticipantsRequest) => {
    await createParticipant(data);
    await reload();
    onClose();
    setParticipantToUpdate(null);
  };

  const handleUpdateParticipant = async (data: PostParticipantsRequest) => {
    if (!participantToUpdate) return;
    await updateParticipant(participantToUpdate.id, data);
    await reload();
    onClose();
    setParticipantToUpdate(null);
  };

  const handleDeleteParticipant = async (participant: Participant) => {
    if (!confirm('Teilnehmer wirklich löschen?')) return;
    await deleteParticipant(participant.id);
    await reload();
  };

  const handleEditParticipant = (participant: Participant) => {
    setParticipantToUpdate(participant);
    onOpen();
  };

  return (
    <BaseLayout>
      <Box>
        {/* Header */}
        <HStack justify="space-between" mb={4}>
          <Heading size="md">Teilnehmer</Heading>
          <Button
            variant="neutral"
            onClick={() => {
              setParticipantToUpdate(null);
              onOpen();
            }}
          >
            + Neuer Teilnehmer
          </Button>
        </HStack>

        {loading ? (
          <Center py={10}>
            <Spinner />
          </Center>
        ) : error ? (
          <Alert status="error" mb={4}>
            <AlertIcon />
            Fehler beim Laden der Teilnehmer.
          </Alert>
        ) : (
          <ParticipantsTable
            participants={participants}
            onEdit={handleEditParticipant}
            onDelete={handleDeleteParticipant}
            onViewDetails={(id) => navigate(`/participants/${id}`)}
          />
        )}

        <CreateParticipantModal
          isOpen={isOpen}
          onClose={() => {
            onClose();
            setParticipantToUpdate(null);
          }}
          initialValues={participantToUpdate}
          onSubmit={(data) => {
            if (participantToUpdate) {
              handleUpdateParticipant(data);
            } else {
              handleCreateParticipant(data);
            }
          }}
        />
      </Box>
    </BaseLayout>
  );
};
