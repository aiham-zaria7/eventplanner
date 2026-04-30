import { ids } from './ids';

// Domain object
export function makeParticipant(overrides: Partial<any> = {}) {
  const base = {
    id: ids.participant1,
    name: 'Alice',
    email: 'alice@example.com',
    phone: '',
    createdAt: new Date('2025-01-01T00:00:00.000Z'),
    updatedAt: new Date('2025-01-01T00:00:00.000Z'),
  };
  return { ...base, ...overrides };
}

// API payloads
export function makeCreateParticipantPayload(overrides: Partial<{ name: string; email: string; phone?: string }> = {}) {
  const base = { name: 'Bob', email: 'bob@example.com', phone: '' };
  return { ...base, ...overrides };
}

export function makeUpdateParticipantPayload(overrides: Partial<{ name?: string; email?: string; phone?: string | null }> = {}) {
  const base: any = { name: 'New' };
  return { ...base, ...overrides };
}

// Collections
export const sampleParticipant = makeParticipant();
export const sampleParticipantsList = [
  makeParticipant({ id: ids.participant1, name: 'Alice' }),
  makeParticipant({ id: ids.participant2, name: 'Bob', email: 'bob@example.com' }),
];

// Invalid helpers
export const invalidEmail = 'not-an-email';
