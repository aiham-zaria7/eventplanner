import { relations } from 'drizzle-orm';
import { pgTable, primaryKey, uuid } from 'drizzle-orm/pg-core';

import { event } from './event.schema';
import { participant } from './participant.schema';

export const eventParticipant = pgTable(
  'event_participants',
  {
    eventId: uuid()
      .notNull()
      .references(() => event.id, { onDelete: 'cascade' }),
    participantId: uuid()
      .notNull()
      .references(() => participant.id, { onDelete: 'cascade' }),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.eventId, t.participantId] }),
  }),
);

export const eventParticipantRelations = relations(
  eventParticipant,
  ({ one }) => ({
    event: one(event, {
      fields: [eventParticipant.eventId],
      references: [event.id],
    }),
    participant: one(participant, {
      fields: [eventParticipant.participantId],
      references: [participant.id],
    }),
  }),
);

export type EventParticipant = typeof eventParticipant.$inferSelect;
export type NewEventParticipant = typeof eventParticipant.$inferInsert;
