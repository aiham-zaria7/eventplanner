import { Request, Response } from 'express';
import { EventController } from '../src/controller/event.controller';
import { EventRepository } from '../src/database/repository/event.repository';
import {
  ids,
  invalidUuid,
  invalidImageUrl,
  makeRawEventWithRelations,
  makeCreateEventPayload,
  makeUpdateEventPayload,
  makeEvent,
} from './fixtures';

/**
 * Unit tests for EventController with comprehensive coverage:
 * CRUD, filters, tag/participant relations, error handling.
 */
describe('EventController', () => {
  let controller: EventController;
  let repo: jest.Mocked<EventRepository>;
  let req: Partial<Request>;
  let res: Partial<Response>;

  beforeEach(() => {
    repo = {
      getAllEvents: jest.fn(),
      getEventById: jest.fn(),
      createEvent: jest.fn(),
      updateEvent: jest.fn(),
      deleteEvent: jest.fn(),
      addTagToEvent: jest.fn(),
      removeTagFromEvent: jest.fn(),
      getEventsByTagId: jest.fn(),
      addParticipantToEvent: jest.fn(),
      removeParticipantFromEvent: jest.fn(),
      getEventsByParticipantId: jest.fn(),
    } as unknown as jest.Mocked<EventRepository>;

    controller = new EventController(repo);

    req = { query: {}, body: {}, params: {} } as Partial<Request>;
    res = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis(),
      send: jest.fn(),
    } as unknown as Partial<Response>;
  });

  describe('getAllEvents', () => {
    it('returns all events with transformed relations', async () => {
      const rawEvents = [makeRawEventWithRelations({ id: ids.event1, date: new Date('2025-01-15') })];
      (repo.getAllEvents as jest.Mock).mockResolvedValue(rawEvents as any);

      await controller.getAllEvents(req as Request, res as Response);

      expect(repo.getAllEvents).toHaveBeenCalledWith({}, true);
      expect(res.json).toHaveBeenCalledWith([
        expect.objectContaining({
          id: ids.event1,
          title: expect.any(String),
          tags: expect.any(Array),
          participants: expect.any(Array),
          eventTags: undefined,
          eventParticipants: undefined,
        }),
      ]);
    });

    it('returns 500 when repository fails', async () => {
      (repo.getAllEvents as jest.Mock).mockRejectedValue(new Error('db down'));

      await controller.getAllEvents(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: 'Failed to fetch events' });
    });

    it('applies search filter', async () => {
      req.query = { search: 'Planning' } as any;
      (repo.getAllEvents as jest.Mock).mockResolvedValue([]);

      await controller.getAllEvents(req as Request, res as Response);

      expect(repo.getAllEvents).toHaveBeenCalledWith({ search: 'Planning' }, true);
    });

    it('applies location filter', async () => {
      req.query = { location: 'Berlin' } as any;
      (repo.getAllEvents as jest.Mock).mockResolvedValue([]);

      await controller.getAllEvents(req as Request, res as Response);

      expect(repo.getAllEvents).toHaveBeenCalledWith({ location: 'Berlin' }, true);
    });

    it('applies tagId filter', async () => {
      req.query = { tagId: ids.tag1 } as any;
      (repo.getAllEvents as jest.Mock).mockResolvedValue([]);

      await controller.getAllEvents(req as Request, res as Response);

      expect(repo.getAllEvents).toHaveBeenCalledWith({ tagId: ids.tag1 }, true);
    });

    it('applies date range filter', async () => {
      req.query = { dateFrom: '2025-01-01', dateTo: '2025-12-31' } as any;
      (repo.getAllEvents as jest.Mock).mockResolvedValue([]);

      await controller.getAllEvents(req as Request, res as Response);

      expect(repo.getAllEvents).toHaveBeenCalledWith(
        { dateFrom: new Date('2025-01-01'), dateTo: new Date('2025-12-31') },
        true,
      );
    });

    it('returns 400 for invalid filter (e.g., invalid tagId UUID)', async () => {
  req.query = { tagId: invalidUuid } as any;

      await controller.getAllEvents(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ errors: expect.any(Array) }));
    });
  });

  describe('getEventById', () => {
    it('returns event when found', async () => {
      const rawEvent = makeEvent({ id: ids.event1, title: 'Summit', location: 'Munich', date: new Date('2025-03-10'), eventTags: [], eventParticipants: [] });
      req.params = { id: rawEvent.id } as any;
      (repo.getEventById as jest.Mock).mockResolvedValue(rawEvent as any);

      await controller.getEventById(req as Request, res as Response);

      expect(repo.getEventById).toHaveBeenCalledWith(rawEvent.id, true);
      expect(res.json).toHaveBeenCalledWith({
        ...rawEvent,
        tags: [],
        participants: [],
        eventTags: undefined,
        eventParticipants: undefined,
      });
    });

    it('returns 404 when event not found', async () => {
  req.params = { id: ids.event2 } as any;
      (repo.getEventById as jest.Mock).mockResolvedValue(null);

      await controller.getEventById(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ error: 'Event not found' });
    });

    it('returns 400 for invalid UUID', async () => {
  req.params = { id: invalidUuid } as any;

      await controller.getEventById(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ errors: expect.any(Array) }));
    });
  });

  describe('createEvent', () => {
    it('creates an event and returns 201', async () => {
      const input = makeCreateEventPayload();
      const created = makeEvent({ id: ids.event2, ...input, date: new Date('2025-01-01T00:00:00.000Z') });

      (repo.createEvent as jest.Mock).mockResolvedValue(created as any);
      req.body = input as any;

      await controller.createEvent(req as Request, res as Response);

      expect(repo.createEvent).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(created);
    });

    it('returns 400 for missing title', async () => {
  req.body = { location: 'Room A', date: '2025-01-01' } as any;

      await controller.createEvent(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ errors: expect.any(Array) }));
    });

    it('returns 400 for invalid imageUrl', async () => {
      req.body = makeCreateEventPayload({ title: 'Event', location: 'Place', date: '2025-01-01', imageUrl: invalidImageUrl }) as any;

      await controller.createEvent(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ errors: expect.any(Array) }));
    });
  });

  describe('updateEvent', () => {
    it('updates event successfully', async () => {
      const existing = makeEvent({ id: ids.event1, title: 'Old Title', location: 'Old Place', date: new Date() });
      const updated = makeEvent({ ...existing, title: 'New Title' });

      req.params = { id: existing.id } as any;
      req.body = makeUpdateEventPayload({ title: 'New Title' }) as any;

      (repo.getEventById as jest.Mock).mockResolvedValue(existing as any);
      (repo.updateEvent as jest.Mock).mockResolvedValue(updated as any);

      await controller.updateEvent(req as Request, res as Response);

      expect(repo.getEventById).toHaveBeenCalledWith(existing.id, false);
      expect(repo.updateEvent).toHaveBeenCalledWith(existing.id, { title: 'New Title' });
      expect(res.json).toHaveBeenCalledWith(updated);
    });

    it('returns 404 when event not found', async () => {
  req.params = { id: ids.event2 } as any;
  req.body = makeUpdateEventPayload({ title: 'New' }) as any;
      (repo.getEventById as jest.Mock).mockResolvedValue(null);

      await controller.updateEvent(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ error: 'Event not found' });
    });

    it('returns 400 for invalid update data', async () => {
  req.params = { id: ids.event1 } as any;
  req.body = makeUpdateEventPayload({ imageUrl: invalidImageUrl }) as any;

      await controller.updateEvent(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ errors: expect.any(Array) }));
    });

    it('returns 500 when repository update fails', async () => {
      const existing = makeEvent({ id: ids.event1, title: 'Old Title', location: 'Old Place', date: new Date() });
      req.params = { id: existing.id } as any;
      req.body = makeUpdateEventPayload({ title: 'New Title' }) as any;

      (repo.getEventById as jest.Mock).mockResolvedValue(existing as any);
      (repo.updateEvent as jest.Mock).mockRejectedValue(new Error('db down'));

      await controller.updateEvent(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: 'Failed to update event' });
    });
  });

  describe('deleteEvent', () => {
    it('deletes event successfully', async () => {
  const existing = makeEvent({ id: ids.event1 });
  req.params = { id: existing.id } as any;
  (repo.getEventById as jest.Mock).mockResolvedValue(existing as any);
      (repo.deleteEvent as jest.Mock).mockResolvedValue(undefined);

      await controller.deleteEvent(req as Request, res as Response);

      expect(repo.getEventById).toHaveBeenCalledWith(existing.id, false);
      expect(repo.deleteEvent).toHaveBeenCalledWith(existing.id);
      expect(res.status).toHaveBeenCalledWith(204);
      expect(res.send).toHaveBeenCalled();
    });

    it('returns 404 when event not found', async () => {
  req.params = { id: ids.event2 } as any;
      (repo.getEventById as jest.Mock).mockResolvedValue(null);

      await controller.deleteEvent(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ error: 'Event not found' });
    });

    it('returns 400 for invalid UUID', async () => {
  req.params = { id: invalidUuid } as any;

      await controller.deleteEvent(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ errors: expect.any(Array) }));
    });
  });

  describe('addTagToEvent', () => {
    it('adds tag to event successfully', async () => {
      req.params = { id: ids.event1, tagId: ids.tag1 } as any;
      (repo.getEventById as jest.Mock).mockResolvedValue({ id: ids.event1 });
      (repo.addTagToEvent as jest.Mock).mockResolvedValue(undefined);

      await controller.addTagToEvent(req as Request, res as Response);

      expect(repo.getEventById).toHaveBeenCalledWith(ids.event1, false);
      expect(repo.addTagToEvent).toHaveBeenCalledWith(ids.event1, ids.tag1);
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({ message: 'Tag added to event' });
    });

    it('returns 404 when event not found', async () => {
      req.params = { id: ids.event2, tagId: ids.tag1 } as any;
      (repo.getEventById as jest.Mock).mockResolvedValue(null);

      await controller.addTagToEvent(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ error: 'Event not found' });
    });

    it('returns 400 for invalid tagId', async () => {
  req.params = { id: ids.event1, tagId: invalidUuid } as any;

      await controller.addTagToEvent(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ errors: expect.any(Array) }));
    });

    it('returns 500 when repository add tag fails', async () => {
      req.params = { id: ids.event1, tagId: ids.tag1 } as any;
      (repo.getEventById as jest.Mock).mockResolvedValue({ id: ids.event1 });
      (repo.addTagToEvent as jest.Mock).mockRejectedValue(new Error('db down'));

      await controller.addTagToEvent(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: 'Failed to add tag to event' });
    });
  });

  describe('removeTagFromEvent', () => {
    it('removes tag from event successfully', async () => {
      req.params = { id: ids.event1, tagId: ids.tag1 } as any;
      (repo.removeTagFromEvent as jest.Mock).mockResolvedValue(undefined);

      await controller.removeTagFromEvent(req as Request, res as Response);

      expect(repo.removeTagFromEvent).toHaveBeenCalledWith(ids.event1, ids.tag1);
      expect(res.status).toHaveBeenCalledWith(204);
      expect(res.send).toHaveBeenCalled();
    });

    it('returns 400 for invalid eventId', async () => {
  req.params = { id: invalidUuid, tagId: ids.tag1 } as any;

      await controller.removeTagFromEvent(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ errors: expect.any(Array) }));
    });

    it('returns 500 when repository removal fails', async () => {
      req.params = { id: ids.event1, tagId: ids.tag1 } as any;
      (repo.removeTagFromEvent as jest.Mock).mockRejectedValue(new Error('db down'));

      await controller.removeTagFromEvent(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: 'Failed to remove tag from event' });
    });
  });

  describe('addParticipantToEvent', () => {
    it('adds participant to event successfully', async () => {
      req.params = { id: ids.event1, participantId: ids.participant1 } as any;
      (repo.getEventById as jest.Mock).mockResolvedValue({ id: ids.event1 });
      (repo.addParticipantToEvent as jest.Mock).mockResolvedValue(undefined);

      await controller.addParticipantToEvent(req as Request, res as Response);

      expect(repo.getEventById).toHaveBeenCalledWith(ids.event1, false);
      expect(repo.addParticipantToEvent).toHaveBeenCalledWith(ids.event1, ids.participant1);
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({ message: 'Participant added to event' });
    });

    it('returns 404 when event not found', async () => {
      req.params = { id: ids.event2, participantId: ids.participant1 } as any;
      (repo.getEventById as jest.Mock).mockResolvedValue(null);

      await controller.addParticipantToEvent(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ error: 'Event not found' });
    });

    it('returns 400 for invalid participantId', async () => {
  req.params = { id: ids.event1, participantId: invalidUuid } as any;

      await controller.addParticipantToEvent(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ errors: expect.any(Array) }));
    });

    it('returns 500 when repository add participant fails', async () => {
      req.params = { id: ids.event1, participantId: ids.participant1 } as any;
      (repo.getEventById as jest.Mock).mockResolvedValue({ id: ids.event1 });
      (repo.addParticipantToEvent as jest.Mock).mockRejectedValue(new Error('db down'));

      await controller.addParticipantToEvent(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: 'Failed to add participant to event' });
    });
  });

  describe('removeParticipantFromEvent', () => {
    it('removes participant from event successfully', async () => {
      req.params = { id: ids.event1, participantId: ids.participant1 } as any;
      (repo.removeParticipantFromEvent as jest.Mock).mockResolvedValue(undefined);

      await controller.removeParticipantFromEvent(req as Request, res as Response);

      expect(repo.removeParticipantFromEvent).toHaveBeenCalledWith(ids.event1, ids.participant1);
      expect(res.status).toHaveBeenCalledWith(204);
      expect(res.send).toHaveBeenCalled();
    });

    it('returns 400 for invalid eventId', async () => {
  req.params = { id: invalidUuid, participantId: ids.participant1 } as any;

      await controller.removeParticipantFromEvent(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ errors: expect.any(Array) }));
    });

    it('returns 500 when repository removal fails', async () => {
      req.params = { id: ids.event1, participantId: ids.participant1 } as any;
      (repo.removeParticipantFromEvent as jest.Mock).mockRejectedValue(new Error('db down'));

      await controller.removeParticipantFromEvent(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: 'Failed to remove participant from event' });
    });
  });

  describe('getEventsByParticipant', () => {
    it('returns events for participant', async () => {
      const rawEvents = [makeEvent({ id: ids.event1, title: 'Workshop', location: 'Berlin', eventTags: [], eventParticipants: [] })];
      req.params = { id: ids.participant1 } as any;
      (repo.getEventsByParticipantId as jest.Mock).mockResolvedValue(rawEvents as any);

      await controller.getEventsByParticipant(req as Request, res as Response);

      expect(repo.getEventsByParticipantId).toHaveBeenCalledWith(ids.participant1);
      expect(res.json).toHaveBeenCalledWith([
        expect.objectContaining({
          id: ids.event1,
          tags: expect.any(Array),
          participants: expect.any(Array),
          eventTags: undefined,
          eventParticipants: undefined,
        }),
      ]);
    });

    it('returns 400 for invalid participantId', async () => {
  req.params = { id: invalidUuid } as any;

      await controller.getEventsByParticipant(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ errors: expect.any(Array) }));
    });

    it('returns 500 when repository fails', async () => {
  req.params = { id: ids.participant1 } as any;
      (repo.getEventsByParticipantId as jest.Mock).mockRejectedValue(new Error('db down'));

      await controller.getEventsByParticipant(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: 'Failed to fetch events for participant' });
    });
  });
});
