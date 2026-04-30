import { z } from 'zod';

export const createEventSchema = z
  .object({
    title: z.string().min(1, 'Title is required').max(256),
    description: z.string().optional(),
    location: z.string().min(1, 'Location is required').max(256),
    date: z.coerce.date(),
    imageUrl: z.string().url().optional().or(z.literal('')),
  })
  .strict();

export const updateEventSchema = z
  .object({
    title: z.string().min(1).max(256).optional(),
    description: z.string().optional().nullable(),
    location: z.string().min(1).max(256).optional(),
    date: z.coerce.date().optional(),
    imageUrl: z.string().url().optional().or(z.literal('')).nullable(),
  })
  .strict();

export const createParticipantSchema = z
  .object({
    name: z.string().min(1, 'Name is required').max(256),
    email: z.string().email('Invalid email format').max(256),
    phone: z.string().max(50).optional().or(z.literal('')),
  })
  .strict();

export const updateParticipantSchema = z
  .object({
    name: z.string().min(1).max(256).optional(),
    email: z.string().email().max(256).optional(),
    phone: z.string().max(50).optional().or(z.literal('')).nullable(),
  })
  .strict();

export const createTagSchema = z
  .object({
    name: z.string().min(1, 'Tag name is required').max(256),
    color: z
      .string()
      .regex(/^#[0-9A-Fa-f]{6}$/, 'Color must be a valid hex code')
      .default('#3B82F6'),
  })
  .strict();

export const updateTagSchema = z
  .object({
    name: z.string().min(1).max(256).optional(),
    color: z
      .string()
      .regex(/^#[0-9A-Fa-f]{6}$/, 'Color must be a valid hex code')
      .optional(),
  })
  .strict();

export const eventFiltersSchema = z.object({
  search: z.string().optional(),
  tagId: z.string().uuid().optional(),
  dateFrom: z.coerce.date().optional(),
  dateTo: z.coerce.date().optional(),
  location: z.string().optional(),
});

export const uuidSchema = z.string().uuid();

export type CreateEvent = z.infer<typeof createEventSchema>;
export type UpdateEvent = z.infer<typeof updateEventSchema>;
export type CreateParticipant = z.infer<typeof createParticipantSchema>;
export type UpdateParticipant = z.infer<typeof updateParticipantSchema>;
export type CreateTag = z.infer<typeof createTagSchema>;
export type UpdateTag = z.infer<typeof updateTagSchema>;
export type EventFilters = z.infer<typeof eventFiltersSchema>;
