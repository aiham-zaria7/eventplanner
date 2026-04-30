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
  Badge,
} from '@chakra-ui/react';
import { useState } from 'react';
import { Tag, PostTagsRequest } from '../../adapter/api/__generated';
import { CreateTagModal } from './components/CreateTagModal';
import { DeleteIcon, EditIcon } from '@chakra-ui/icons';
import { useTags } from './hooks/useTags';
import { useTagMutations } from './hooks/useTagMutations';

const TagsTable = ({
  tags,
  onEdit,
  onDelete,
}: {
  tags: Tag[];
  onEdit: (tag: Tag) => void;
  onDelete: (tag: Tag) => void;
}) => {
  if (tags.length === 0) {
    return (
      <Text color="gray.500" py={4}>
        Keine Tags vorhanden.
      </Text>
    );
  }

  return (
    <TableContainer>
      <Table size="sm">
        <Thead>
          <Tr>
            <Th>Name</Th>
            <Th>Farbe</Th>
            <Th>Vorschau</Th>
            <Th>Aktionen</Th>
          </Tr>
        </Thead>
        <Tbody>
          {tags.map((tag) => (
            <Tr key={tag.id}>
              <Td>{tag.name}</Td>
              <Td>
                <HStack spacing={2}>
                  <Box w="20px" h="20px" bg={tag.color} borderRadius="sm" />
                  <Text fontSize="xs">{tag.color}</Text>
                </HStack>
              </Td>
              <Td>
                <Badge bg={tag.color} color="white" fontSize="xs">
                  {tag.name}
                </Badge>
              </Td>
              <Td>
                <HStack spacing={1}>
                  <IconButton
                    aria-label="Bearbeiten"
                    icon={<EditIcon />}
                    size="xs"
                    variant="neutral"
                    onClick={() => onEdit(tag)}
                  />
                  <IconButton
                    aria-label="Löschen"
                    icon={<DeleteIcon />}
                    size="xs"
                    colorScheme="red"
                    onClick={() => onDelete(tag)}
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

export const TagsPage = () => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [tagToUpdate, setTagToUpdate] = useState<Tag | null>(null);
  const { tags, loading, error, reload } = useTags();
  const { createTag, updateTag, deleteTag } = useTagMutations();

  const handleCreateTag = async (data: PostTagsRequest) => {
    await createTag(data);
    await reload();
    onClose();
    setTagToUpdate(null);
  };

  const handleUpdateTag = async (data: PostTagsRequest) => {
    if (!tagToUpdate) return;
    await updateTag(tagToUpdate.id, data);
    await reload();
    onClose();
    setTagToUpdate(null);
  };

  const handleDeleteTag = async (tag: Tag) => {
    if (!confirm('Tag wirklich löschen?')) return;
    await deleteTag(tag.id);
    await reload();
  };

  const handleEditTag = (tag: Tag) => {
    setTagToUpdate(tag);
    onOpen();
  };

  return (
    <BaseLayout>
      <Box>
        {/* Header */}
        <HStack justify="space-between" mb={4}>
          <Heading size="md">Tags</Heading>
          <Button
            variant="neutral"
            onClick={() => {
              setTagToUpdate(null);
              onOpen();
            }}
          >
            + Neuer Tag
          </Button>
        </HStack>

        {loading ? (
          <Center py={10}>
            <Spinner />
          </Center>
        ) : error ? (
          <Alert status="error" mb={4}>
            <AlertIcon />
            Fehler beim Laden der Tags.
          </Alert>
        ) : (
          <TagsTable tags={tags} onEdit={handleEditTag} onDelete={handleDeleteTag} />
        )}

        <CreateTagModal
          isOpen={isOpen}
          onClose={() => {
            onClose();
            setTagToUpdate(null);
          }}
          initialValues={tagToUpdate}
          onSubmit={(data) => {
            if (tagToUpdate) {
              handleUpdateTag(data);
            } else {
              handleCreateTag(data);
            }
          }}
        />
      </Box>
    </BaseLayout>
  );
};
