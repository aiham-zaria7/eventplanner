import { relations } from 'drizzle-orm';
import { pgTable, primaryKey, uuid } from 'drizzle-orm/pg-core';

import { event } from './event.schema';
import { tag } from './tag.schema';

export const eventTag = pgTable(
  'event_tags',
  {
    eventId: uuid()
      .notNull()
      .references(() => event.id, { onDelete: 'cascade' }),
    tagId: uuid()
      .notNull()
      .references(() => tag.id, { onDelete: 'cascade' }),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.eventId, t.tagId] }),
  }),
);

export const eventTagRelations = relations(eventTag, ({ one }) => ({
  event: one(event, { fields: [eventTag.eventId], references: [event.id] }),
  tag: one(tag, { fields: [eventTag.tagId], references: [tag.id] }),
}));

export type EventTag = typeof eventTag.$inferSelect;
export type NewEventTag = typeof eventTag.$inferInsert;
