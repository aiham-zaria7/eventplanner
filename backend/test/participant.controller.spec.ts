import { Request, Response } from 'express';
import { ParticipantController } from '../src/controller/participant.controller';
import { ParticipantRepository } from '../src/database/repository/participant.repository';
import {
  ids,
  invalidUuid,
  invalidEmail,
  makeParticipant,
  sampleParticipantsList,
  makeCreateParticipantPayload,
  makeUpdateParticipantPayload,
} from './fixtures';

/**
 * Minimal happy-path unit tests for ParticipantController using a mocked repository.
 */
describe('ParticipantController', () => {
  let controller: ParticipantController;
  let repo: jest.Mocked<ParticipantRepository>;
  let req: Partial<Request>;
  let res: Partial<Response>;

  beforeEach(() => {
    repo = {
      getAllParticipants: jest.fn(),
      getParticipantById: jest.fn(),
      getParticipantByEmail: jest.fn(),
      createParticipant: jest.fn(),
      updateParticipant: jest.fn(),
      deleteParticipant: jest.fn(),
      getParticipantsByEventId: jest.fn(),
    } as unknown as jest.Mocked<ParticipantRepository>;

    controller = new ParticipantController(repo);

    req = { body: {} } as Partial<Request>;
    res = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis(),
      send: jest.fn(),
    } as unknown as Partial<Response>;
  });

  describe('getAllParticipants', () => {
    it('returns all participants with relations', async () => {
      (repo.getAllParticipants as jest.Mock).mockResolvedValue(sampleParticipantsList);

      await controller.getAllParticipants(req as Request, res as Response);

      expect(repo.getAllParticipants).toHaveBeenCalledWith(true);
      expect(res.json).toHaveBeenCalledWith(sampleParticipantsList);
    });

    it('returns 500 when repository fails', async () => {
      (repo.getAllParticipants as jest.Mock).mockRejectedValue(new Error('db down'));

      await controller.getAllParticipants(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: 'Failed to fetch participants' });
    });
  });

  describe('createParticipant', () => {
    it('creates a participant when email is free', async () => {
      const input = makeCreateParticipantPayload({ name: 'Bob', email: 'bob@example.com' });
      const created = makeParticipant({ id: ids.participant2, ...input });

      (repo.getParticipantByEmail as jest.Mock).mockResolvedValue(undefined);
      (repo.createParticipant as jest.Mock).mockResolvedValue(created);

      req.body = input;

      await controller.createParticipant(req as Request, res as Response);

      expect(repo.getParticipantByEmail).toHaveBeenCalledWith(input.email);
      expect(repo.createParticipant).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(created);
    });

    it('returns 409 when email already exists', async () => {
      const input = makeCreateParticipantPayload({ name: 'Bob', email: 'bob@example.com' });
      (repo.getParticipantByEmail as jest.Mock).mockResolvedValue(makeParticipant({ id: 'id', ...input }));
      req.body = input;

      await controller.createParticipant(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({ error: 'Email already exists' });
    });

    it('returns 400 for invalid email format', async () => {
      req.body = makeCreateParticipantPayload({ name: 'Bob', email: invalidEmail });

      await controller.createParticipant(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ errors: expect.any(Array) }));
    });

    it('returns 400 for missing name', async () => {
      req.body = { email: 'bob@example.com' } as any;

      await controller.createParticipant(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ errors: expect.any(Array) }));
    });
  });

  describe('getParticipantById', () => {
    it('returns a participant when found', async () => {
      const participant = makeParticipant({ id: ids.participant1, name: 'Alice', email: 'alice@example.com' });
      req.params = { id: participant.id } as any;
      (repo.getParticipantById as jest.Mock).mockResolvedValue(participant);

      await controller.getParticipantById(req as Request, res as Response);

      expect(repo.getParticipantById).toHaveBeenCalledWith(participant.id, true);
      expect(res.json).toHaveBeenCalledWith(participant);
    });

    it('returns 404 when not found', async () => {
  req.params = { id: ids.participant2 } as any;
      (repo.getParticipantById as jest.Mock).mockResolvedValue(null);

      await controller.getParticipantById(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ error: 'Participant not found' });
    });

    it('returns 400 for invalid UUID', async () => {
  req.params = { id: invalidUuid } as any;

      await controller.getParticipantById(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ errors: expect.any(Array) }));
    });
  });

  describe('updateParticipant', () => {
    it('updates participant successfully', async () => {
      const existing = makeParticipant({ id: ids.participant1, name: 'Old', email: 'old@example.com' });
      const updated = makeParticipant({ ...existing, name: 'New' });
      req.params = { id: existing.id } as any;
      req.body = makeUpdateParticipantPayload({ name: 'New' }) as any;

      (repo.getParticipantById as jest.Mock).mockResolvedValue(existing);
      (repo.getParticipantByEmail as jest.Mock).mockResolvedValue(undefined);
      (repo.updateParticipant as jest.Mock).mockResolvedValue(updated);

      await controller.updateParticipant(req as Request, res as Response);

      expect(repo.getParticipantById).toHaveBeenCalledWith(existing.id, false);
      expect(repo.updateParticipant).toHaveBeenCalledWith(existing.id, { name: 'New' });
      expect(res.json).toHaveBeenCalledWith(updated);
    });

    it('returns 404 when participant not found', async () => {
  req.params = { id: ids.participant2 } as any;
  req.body = makeUpdateParticipantPayload({ name: 'New' }) as any;
      (repo.getParticipantById as jest.Mock).mockResolvedValue(null);

      await controller.updateParticipant(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ error: 'Participant not found' });
    });

    it('returns 409 when new email already exists', async () => {
  const existing = makeParticipant({ id: ids.participant1, name: 'Old', email: 'old@example.com' });
  const duplicate = makeParticipant({ id: ids.participant2, name: 'Other', email: 'new@example.com' });
  req.params = { id: existing.id } as any;
  req.body = makeUpdateParticipantPayload({ email: 'new@example.com' }) as any;

      (repo.getParticipantById as jest.Mock).mockResolvedValue(existing);
      (repo.getParticipantByEmail as jest.Mock).mockResolvedValue(duplicate);

      await controller.updateParticipant(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({ error: 'Email already exists' });
    });

    it('returns 400 for invalid email in update', async () => {
  req.params = { id: ids.participant1 } as any;
  req.body = makeUpdateParticipantPayload({ email: invalidEmail }) as any;

      await controller.updateParticipant(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ errors: expect.any(Array) }));
    });
  });

  describe('deleteParticipant', () => {
    it('deletes successfully', async () => {
      const existing = makeParticipant({ id: ids.participant2 });
      req.params = { id: existing.id } as any;
      (repo.getParticipantById as jest.Mock).mockResolvedValue(existing);
      (repo.deleteParticipant as jest.Mock).mockResolvedValue(undefined);

      await controller.deleteParticipant(req as Request, res as Response);

      expect(repo.getParticipantById).toHaveBeenCalledWith(existing.id, false);
      expect(repo.deleteParticipant).toHaveBeenCalledWith(existing.id);
      expect(res.status).toHaveBeenCalledWith(204);
      expect(res.send).toHaveBeenCalled();
    });

    it('returns 404 when not found', async () => {
  req.params = { id: ids.participant2 } as any;
      (repo.getParticipantById as jest.Mock).mockResolvedValue(null);

      await controller.deleteParticipant(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ error: 'Participant not found' });
    });

    it('returns 400 for invalid UUID', async () => {
  req.params = { id: invalidUuid } as any;

      await controller.deleteParticipant(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ errors: expect.any(Array) }));
    });
  });

  describe('getParticipantsByEvent', () => {
    it('returns participants for event', async () => {
      const eventId = ids.event1;
      const participants = sampleParticipantsList as any;
      req.params = { eventId } as any;
      (repo.getParticipantsByEventId as jest.Mock).mockResolvedValue(participants);

      await controller.getParticipantsByEvent(req as Request, res as Response);

      expect(repo.getParticipantsByEventId).toHaveBeenCalledWith(eventId);
      expect(res.json).toHaveBeenCalledWith(participants);
    });

    it('returns 400 for invalid eventId', async () => {
  req.params = { eventId: invalidUuid } as any;

      await controller.getParticipantsByEvent(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ errors: expect.any(Array) }));
    });
  });
});
