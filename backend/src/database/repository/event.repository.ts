import { and, eq, gte, ilike, lte, SQL } from 'drizzle-orm';

import { Database } from '../';
import { eventParticipant } from '../schema/event-participant.schema';
import { eventTag } from '../schema/event-tag.schema';
import {
  event,
  NewEvent,
  type Event as EventRow,
} from '../schema/event.schema';
import type { Tag } from '../schema/tag.schema';
import type { Participant } from '../schema/participant.schema';
import type { EventTag } from '../schema/event-tag.schema';
import type { EventParticipant } from '../schema/event-participant.schema';

export interface EventFilters {
  search?: string;
  tagId?: string;
  dateFrom?: Date;
  dateTo?: Date;
  location?: string;
}

export class EventRepository {
  constructor(private readonly database: Database) {}

  async getAllEvents(filters?: EventFilters, includeRelations = true) {
    const conditions: SQL[] = [];

    if (filters?.search) {
      conditions.push(ilike(event.title, `%${filters.search}%`));
    }

    if (filters?.location) {
      conditions.push(ilike(event.location, `%${filters.location}%`));
    }

    if (filters?.dateFrom) {
      conditions.push(gte(event.date, filters.dateFrom));
    }

    if (filters?.dateTo) {
      conditions.push(lte(event.date, filters.dateTo));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const events = await this.database.query.event.findMany({
      where: whereClause,
      with: includeRelations
        ? {
            eventTags: {
              with: {
                tag: true,
              },
            },
            eventParticipants: {
              with: {
                participant: true,
              },
            },
          }
        : undefined,
    });

    // Filter by tag if provided (needs to be done after query due to relation)
    if (filters?.tagId && includeRelations) {
      type EventWithRelations = EventRow & {
        eventTags?: (EventTag & { tag: Tag })[];
        eventParticipants?: (EventParticipant & { participant: Participant })[];
      };
      return (events as EventWithRelations[]).filter((e) =>
        e.eventTags?.some((et) => et.tagId === filters.tagId),
      );
    }

    return events;
  }

  async getEventById(eventId: string, includeRelations = true) {
    return this.database.query.event.findFirst({
      where: eq(event.id, eventId),
      with: includeRelations
        ? {
            eventTags: {
              with: {
                tag: true,
              },
            },
            eventParticipants: {
              with: {
                participant: true,
              },
            },
          }
        : undefined,
    });
  }

  async createEvent(data: NewEvent) {
    const [newEvent] = await this.database
      .insert(event)
      .values(data)
      .returning();
    return newEvent;
  }

  async updateEvent(eventId: string, data: Partial<NewEvent>) {
    const [updatedEvent] = await this.database
      .update(event)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(event.id, eventId))
      .returning();
    return updatedEvent;
  }

  async deleteEvent(eventId: string) {
    await this.database.delete(event).where(eq(event.id, eventId));
  }

  async addTagToEvent(eventId: string, tagId: string) {
    const [relation] = await this.database
      .insert(eventTag)
      .values({ eventId, tagId })
      .onConflictDoNothing()
      .returning();
    return relation;
  }

  async removeTagFromEvent(eventId: string, tagId: string) {
    await this.database
      .delete(eventTag)
      .where(and(eq(eventTag.eventId, eventId), eq(eventTag.tagId, tagId)));
  }

  async getEventsByTagId(tagId: string) {
    return this.database.query.event.findMany({
      where: (event, { exists }) =>
        exists(
          this.database
            .select()
            .from(eventTag)
            .where(
              and(eq(eventTag.tagId, tagId), eq(eventTag.eventId, event.id)),
            ),
        ),
      with: {
        eventTags: {
          with: {
            tag: true,
          },
        },
        eventParticipants: {
          with: {
            participant: true,
          },
        },
      },
    });
  }

  async addParticipantToEvent(eventId: string, participantId: string) {
    const [relation] = await this.database
      .insert(eventParticipant)
      .values({ eventId, participantId })
      .onConflictDoNothing()
      .returning();
    return relation;
  }

  async removeParticipantFromEvent(eventId: string, participantId: string) {
    await this.database
      .delete(eventParticipant)
      .where(
        and(
          eq(eventParticipant.eventId, eventId),
          eq(eventParticipant.participantId, participantId),
        ),
      );
  }

  async getEventsByParticipantId(participantId: string) {
    return this.database.query.event.findMany({
      where: (event, { exists }) =>
        exists(
          this.database
            .select()
            .from(eventParticipant)
            .where(
              and(
                eq(eventParticipant.participantId, participantId),
                eq(eventParticipant.eventId, event.id),
              ),
            ),
        ),
      with: {
        eventTags: {
          with: {
            tag: true,
          },
        },
        eventParticipants: {
          with: {
            participant: true,
          },
        },
      },
    });
  }
}
