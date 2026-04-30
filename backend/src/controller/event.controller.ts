import { Request, Response } from 'express';
import { z } from 'zod';

import { EventRepository } from '../database/repository/event.repository';
import type { Event } from '../database/schema/event.schema';
import type { Tag } from '../database/schema/tag.schema';
import type { Participant } from '../database/schema/participant.schema';
import type { EventTag } from '../database/schema/event-tag.schema';
import type { EventParticipant } from '../database/schema/event-participant.schema';
import {
  createEventSchema,
  eventFiltersSchema,
  updateEventSchema,
  uuidSchema,
} from '../validation/validation';

export class EventController {
  constructor(private readonly eventRepository: EventRepository) {}

  async getAllEvents(req: Request, res: Response): Promise<void> {
    try {
      const filters = eventFiltersSchema.parse(req.query);
      const events = await this.eventRepository.getAllEvents(filters, true);

      type EventWithRelations = Event & {
        eventTags?: (EventTag & { tag: Tag })[];
        eventParticipants?: (EventParticipant & { participant: Participant })[];
      };

      // Transform nested relations to flat arrays for API response
      const transformedEvents = (events as EventWithRelations[]).map(
        (event) => ({
          ...event,
          tags: event.eventTags?.map((et) => et.tag) || [],
          participants:
            event.eventParticipants?.map((ep) => ep.participant) || [],
          eventTags: undefined,
          eventParticipants: undefined,
        }),
      );

      res.json(transformedEvents);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ errors: error.errors });
        return;
      }
      res.status(500).json({ error: 'Failed to fetch events' });
    }
  }

  async getEventById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const validatedId = uuidSchema.parse(id);

      const event = await this.eventRepository.getEventById(validatedId, true);

      if (!event) {
        res.status(404).json({ error: 'Event not found' });
        return;
      }

      // Transform nested relations to flat arrays
      // Drizzle ORM returns nested join table structures (eventTags[].tag), 
      // the frontend expects flat arrays (tags[])
      type EventWithRelations = Event & {
        eventTags?: (EventTag & { tag: Tag })[];
        eventParticipants?: (EventParticipant & { participant: Participant })[];
      };

      const eventWithRelations = event as EventWithRelations;
      const transformedEvent = {
        ...eventWithRelations,
        tags: eventWithRelations.eventTags?.map((et) => et.tag) || [],
        participants:
          eventWithRelations.eventParticipants?.map((ep) => ep.participant) ||
          [],
        eventTags: undefined,
        eventParticipants: undefined,
      };

      res.json(transformedEvent);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ errors: error.errors });
        return;
      }
      res.status(500).json({ error: 'Failed to fetch event' });
    }
  }

  async createEvent(req: Request, res: Response): Promise<void> {
    try {
      const validatedData = createEventSchema.parse(req.body);
      const newEvent = await this.eventRepository.createEvent(validatedData);
      res.status(201).json(newEvent);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ errors: error.errors });
        return;
      }
      res.status(500).json({ error: 'Failed to create event' });
    }
  }

  async updateEvent(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const validatedId = uuidSchema.parse(id);
      const validatedData = updateEventSchema.parse(req.body);

      const existingEvent = await this.eventRepository.getEventById(
        validatedId,
        false,
      );

      if (!existingEvent) {
        res.status(404).json({ error: 'Event not found' });
        return;
      }

      const updatedEvent = await this.eventRepository.updateEvent(
        validatedId,
        validatedData,
      );

      res.json(updatedEvent);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ errors: error.errors });
        return;
      }
      res.status(500).json({ error: 'Failed to update event' });
    }
  }

  async deleteEvent(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const validatedId = uuidSchema.parse(id);

      const existingEvent = await this.eventRepository.getEventById(
        validatedId,
        false,
      );

      if (!existingEvent) {
        res.status(404).json({ error: 'Event not found' });
        return;
      }

      await this.eventRepository.deleteEvent(validatedId);
      res.status(204).send();
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ errors: error.errors });
        return;
      }
      res.status(500).json({ error: 'Failed to delete event' });
    }
  }

  async addTagToEvent(req: Request, res: Response): Promise<void> {
    try {
      const { id, tagId } = req.params;
      const validatedEventId = uuidSchema.parse(id);
      const validatedTagId = uuidSchema.parse(tagId);

      const event = await this.eventRepository.getEventById(
        validatedEventId,
        false,
      );
      if (!event) {
        res.status(404).json({ error: 'Event not found' });
        return;
      }

      await this.eventRepository.addTagToEvent(
        validatedEventId,
        validatedTagId,
      );
      res.status(204).send();
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ errors: error.errors });
        return;
      }
      res.status(500).json({ error: 'Failed to add tag to event' });
    }
  }

  async removeTagFromEvent(req: Request, res: Response): Promise<void> {
    try {
      const { id, tagId } = req.params;
      const validatedEventId = uuidSchema.parse(id);
      const validatedTagId = uuidSchema.parse(tagId);

      await this.eventRepository.removeTagFromEvent(
        validatedEventId,
        validatedTagId,
      );
      res.status(204).send();
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ errors: error.errors });
        return;
      }
      res.status(500).json({ error: 'Failed to remove tag from event' });
    }
  }

  async addParticipantToEvent(req: Request, res: Response): Promise<void> {
    try {
      const { id, participantId } = req.params;
      const validatedEventId = uuidSchema.parse(id);
      const validatedParticipantId = uuidSchema.parse(participantId);

      const event = await this.eventRepository.getEventById(
        validatedEventId,
        false,
      );
      if (!event) {
        res.status(404).json({ error: 'Event not found' });
        return;
      }

      await this.eventRepository.addParticipantToEvent(
        validatedEventId,
        validatedParticipantId,
      );
      res.status(204).send();
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ errors: error.errors });
        return;
      }
      res.status(500).json({ error: 'Failed to add participant to event' });
    }
  }

  async removeParticipantFromEvent(req: Request, res: Response): Promise<void> {
    try {
      const { id, participantId } = req.params;
      const validatedEventId = uuidSchema.parse(id);
      const validatedParticipantId = uuidSchema.parse(participantId);

      await this.eventRepository.removeParticipantFromEvent(
        validatedEventId,
        validatedParticipantId,
      );
      res.status(204).send();
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ errors: error.errors });
        return;
      }
      res
        .status(500)
        .json({ error: 'Failed to remove participant from event' });
    }
  }

  async getEventsByParticipant(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const validatedParticipantId = uuidSchema.parse(id);

      const events = await this.eventRepository.getEventsByParticipantId(
        validatedParticipantId,
      );

      type EventWithRelations = Event & {
        eventTags?: (EventTag & { tag: Tag })[];
        eventParticipants?: (EventParticipant & { participant: Participant })[];
      };


      
      // Transform nested relations to flat arrays
      // Drizzle ORM returns nested join table structures (eventTags[].tag), 
      // the frontend expects flat arrays (tags[])
      const transformedEvents = (events as EventWithRelations[]).map(
        (event) => ({
          ...event,
          tags: event.eventTags?.map((et) => et.tag) || [],
          participants:
            event.eventParticipants?.map((ep) => ep.participant) || [],
          eventTags: undefined,
          eventParticipants: undefined,
        }),
      );

      res.json(transformedEvents);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ errors: error.errors });
        return;
      }
      res.status(500).json({ error: 'Failed to fetch events for participant' });
    }
  }
}
