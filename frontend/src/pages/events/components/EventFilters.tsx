import { useEffect, useMemo, useState } from 'react';
import { Box, Button, Input, Stack } from '@chakra-ui/react';
import { Select, OptionBase } from 'chakra-react-select';
import { Tag } from '../../../adapter/api/__generated';
import { useApiClient } from '../../../adapter/api/useApiClient';

export type EventFiltersState = {
  title?: string;
  location?: string;
  dateFrom?: string; // yyyy-MM-dd
  dateTo?: string; // yyyy-MM-dd
  tagIds?: string[];
};

interface EventFiltersProps {
  value: EventFiltersState;
  onChange: (next: EventFiltersState) => void;
  onReset?: () => void;
}

type TagOption = OptionBase & { label: string; value: string; color?: string };

export const EventFilters = ({
  value,
  onChange,
  onReset,
}: EventFiltersProps) => {
  const client = useApiClient();
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await client.getTags();
        setTags(res.data);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [client]);

  const tagOptions: TagOption[] = useMemo(
    () => tags.map((t) => ({ label: t.name, value: t.id, color: t.color })),
    [tags],
  );

  const selectedTagOptions = useMemo(
    () => tagOptions.filter((o) => value.tagIds?.includes(o.value)),
    [tagOptions, value.tagIds],
  );

  return (
    <Box
      mb={4}
      p={4}
      border="1px"
      borderColor="gray.400"
      _dark={{ borderColor: 'gray.700' }}
      borderRadius="md"
    >
      <Stack direction={{ base: 'column', md: 'row' }} spacing={3} mb={3} align="stretch">
        <Input
          placeholder="Titel suchen..."
          value={value.title ?? ''}
          onChange={(e) => onChange({ ...value, title: e.target.value })}
          borderColor="gray.400"
          _dark={{ borderColor: 'gray.700' }}
          flex={1}
        />
        <Input
          placeholder="Ort"
          value={value.location ?? ''}
          onChange={(e) => onChange({ ...value, location: e.target.value })}
          borderColor="gray.400"
          _dark={{ borderColor: 'gray.700' }}
          flex={1}
        />
      </Stack>

      <Stack direction={{ base: 'column', md: 'row' }} spacing={3} align="stretch">
        <Input
          type="date"
          placeholder="Von"
          value={value.dateFrom ?? ''}
          onChange={(e) => onChange({ ...value, dateFrom: e.target.value })}
          borderColor="gray.400"
          _dark={{ borderColor: 'gray.700' }}
          flex={1}
        />
        <Input
          type="date"
          placeholder="Bis"
          value={value.dateTo ?? ''}
          onChange={(e) => onChange({ ...value, dateTo: e.target.value })}
          borderColor="gray.400"
          _dark={{ borderColor: 'gray.700' }}
          flex={1}
        />
        <Box flex={2} minW={{ base: 'auto', md: '300px' }}>
          <Select<TagOption, true>
            isMulti
            isClearable
            isLoading={loading}
            options={tagOptions}
            value={selectedTagOptions}
            chakraStyles={{
              control: (provided) => ({
                ...provided,
                borderColor: 'gray.400',
                _dark: { borderColor: 'gray.700' },
              }),
            }}
            placeholder="Tags filtern..."
            onChange={(opts) =>
              onChange({ ...value, tagIds: opts?.map((o) => o.value) ?? [] })
            }
            getOptionLabel={(o) => o.label}
            getOptionValue={(o) => o.value}
          />
        </Box>
        <Button variant="neutral" onClick={onReset} size="sm" w={{ base: '100%', md: '120px' }}>
          Zurücksetzen
        </Button>
      </Stack>
    </Box>
  );
};

export default EventFilters;
