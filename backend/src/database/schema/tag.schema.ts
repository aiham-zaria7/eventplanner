import { relations } from 'drizzle-orm';
import { pgTable, varchar } from 'drizzle-orm/pg-core';

import { commonSchema } from './common.schema';
import { eventTag } from './event-tag.schema';

export const tag = pgTable('tags', {
  ...commonSchema,
  name: varchar({ length: 256 }).notNull().unique(),
  color: varchar({ length: 7 }).notNull().default('#3B82F6'),
});

export const tagRelations = relations(tag, ({ many }) => ({
  eventTags: many(eventTag),
}));

export type Tag = typeof tag.$inferSelect;
export type NewTag = typeof tag.$inferInsert;
