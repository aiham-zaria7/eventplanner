import { ids } from './ids';

// Domain object (DB shape)
export function makeTag(overrides: Partial<any> = {}) {
  const base = {
    id: ids.tag1,
    name: 'Workshop',
    color: '#3B82F6',
    createdAt: new Date('2025-01-01T00:00:00.000Z'),
    updatedAt: new Date('2025-01-01T00:00:00.000Z'),
  };
  return { ...base, ...overrides };
}

// API payloads (request shapes)
export function makeCreateTagPayload(overrides: Partial<{ name: string; color: string }> = {}) {
  const base = { name: 'Workshop', color: '#3B82F6' };
  return { ...base, ...overrides };
}

export function makeUpdateTagPayload(overrides: Partial<{ name?: string; color?: string }> = {}) {
  const base: { name?: string; color?: string } = { name: 'NewName' };
  return { ...base, ...overrides };
}

// Collections
export const sampleTag = makeTag();
export const sampleTagsList = [
  makeTag({ id: ids.tag1, name: 'tag1', color: '#FF0000' }),
  makeTag({ id: ids.tag2, name: 'tag2', color: '#00FF00' }),
];

// Invalid helpers
export const invalidHexColor = 'not-a-hex-color';
