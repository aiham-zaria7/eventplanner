import { relations } from 'drizzle-orm';
import { pgTable, text, timestamp, varchar } from 'drizzle-orm/pg-core';

import { commonSchema } from './common.schema';
import { eventParticipant } from './event-participant.schema';
import { eventTag } from './event-tag.schema';

export const event = pgTable('events', {
  ...commonSchema,
  title: varchar({ length: 256 }).notNull(),
  description: text(),
  location: varchar({ length: 256 }).notNull(),
  date: timestamp({ mode: 'date' }).notNull(),
  imageUrl: text('image_url'),
});

export const eventRelations = relations(event, ({ many }) => ({
  eventParticipants: many(eventParticipant),
  eventTags: many(eventTag),
}));

export type Event = typeof event.$inferSelect;
export type NewEvent = typeof event.$inferInsert;
