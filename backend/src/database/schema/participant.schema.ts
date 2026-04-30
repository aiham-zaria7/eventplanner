import { relations } from 'drizzle-orm';
import { pgTable, varchar } from 'drizzle-orm/pg-core';

import { commonSchema } from './common.schema';
import { eventParticipant } from './event-participant.schema';

export const participant = pgTable('participants', {
  ...commonSchema,
  name: varchar({ length: 256 }).notNull(),
  email: varchar({ length: 256 }).notNull().unique(),
  phone: varchar({ length: 50 }),
});

export const participantRelations = relations(participant, ({ many }) => ({
  eventParticipants: many(eventParticipant),
}));

export type Participant = typeof participant.$inferSelect;
export type NewParticipant = typeof participant.$inferInsert;
