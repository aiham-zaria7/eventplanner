import { ids } from './ids';
import { makeTag } from './tags';
import { makeParticipant } from './participants';

// Domain object (DB shape)
export function makeEvent(overrides: Partial<any> = {}) {
  const base = {
    id: ids.event1,
    title: 'Kickoff',
    location: 'Room A',
    date: new Date('2025-01-15T00:00:00.000Z'),
    description: 'Demo event',
    imageUrl: '',
    createdAt: new Date('2025-01-01T00:00:00.000Z'),
    updatedAt: new Date('2025-01-01T00:00:00.000Z'),
    eventTags: [] as any[],
    eventParticipants: [] as any[],
  };
  return { ...base, ...overrides };
}

// Raw event including relations arrays (for transformation tests)
export function makeRawEventWithRelations(overrides: Partial<any> = {}) {
  const base = makeEvent({
    eventTags: [{ tag: makeTag({ id: ids.tag1, name: 'Workshop' }) }],
    eventParticipants: [
      { participant: makeParticipant({ name: 'Alice', email: 'alice@example.com' }) },
    ],
  });
  return { ...base, ...overrides };
}

// API payloads (request shapes)
export function makeCreateEventPayload(
  overrides: Partial<{ title: string; location: string; date: string; description?: string; imageUrl?: string }>= {},
) {
  const base = {
    title: 'Planning',
    location: 'Room B',
    date: '2025-01-01T00:00:00.000Z',
    description: 'Q1 planning',
    imageUrl: '',
  };
  return { ...base, ...overrides };
}

export function makeUpdateEventPayload(
  overrides: Partial<{ title?: string; location?: string; date?: string; description?: string | null; imageUrl?: string | null }>= {},
) {
  const base: any = { title: 'New Title' };
  return { ...base, ...overrides };
}

// Collections
export const sampleEvent = makeEvent();
export const sampleEventsList = [
  makeEvent({ id: ids.event1, title: 'Kickoff' }),
  makeEvent({ id: ids.event2, title: 'Retrospective' }),
];

// Invalid helpers
export const invalidImageUrl = 'not-a-url';
