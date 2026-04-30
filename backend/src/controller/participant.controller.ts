import { Request, Response } from 'express';
import { z } from 'zod';

import { ParticipantRepository } from '../database/repository/participant.repository';
import {
  createParticipantSchema,
  updateParticipantSchema,
  uuidSchema,
} from '../validation/validation';

export class ParticipantController {
  constructor(private readonly participantRepository: ParticipantRepository) {}

  async getAllParticipants(_req: Request, res: Response): Promise<void> {
    try {
      const participants =
        await this.participantRepository.getAllParticipants(true);
      res.json(participants);
    } catch (_error) {
      res.status(500).json({ error: 'Failed to fetch participants' });
    }
  }

  async getParticipantById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const validatedId = uuidSchema.parse(id);

      const participant = await this.participantRepository.getParticipantById(
        validatedId,
        true,
      );

      if (!participant) {
        res.status(404).json({ error: 'Participant not found' });
        return;
      }

      res.json(participant);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ errors: error.errors });
        return;
      }
      res.status(500).json({ error: 'Failed to fetch participant' });
    }
  }

  async createParticipant(req: Request, res: Response): Promise<void> {
    try {
      const validatedData = createParticipantSchema.parse(req.body);

      const existingParticipant =
        await this.participantRepository.getParticipantByEmail(
          validatedData.email,
        );

      if (existingParticipant) {
        res.status(409).json({ error: 'Email already exists' });
        return;
      }

      const newParticipant =
        await this.participantRepository.createParticipant(validatedData);
      res.status(201).json(newParticipant);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ errors: error.errors });
        return;
      }
      res.status(500).json({ error: 'Failed to create participant' });
    }
  }

  async updateParticipant(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const validatedId = uuidSchema.parse(id);
      const validatedData = updateParticipantSchema.parse(req.body);

      const existingParticipant =
        await this.participantRepository.getParticipantById(validatedId, false);

      if (!existingParticipant) {
        res.status(404).json({ error: 'Participant not found' });
        return;
      }

      // Check if new email already exists (if email is being updated)
      if (
        validatedData.email &&
        validatedData.email !== existingParticipant.email
      ) {
        const emailExists =
          await this.participantRepository.getParticipantByEmail(
            validatedData.email,
          );
        if (emailExists) {
          res.status(409).json({ error: 'Email already exists' });
          return;
        }
      }

      const updatedParticipant =
        await this.participantRepository.updateParticipant(
          validatedId,
          validatedData,
        );

      res.json(updatedParticipant);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ errors: error.errors });
        return;
      }
      res.status(500).json({ error: 'Failed to update participant' });
    }
  }

  async deleteParticipant(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const validatedId = uuidSchema.parse(id);

      const existingParticipant =
        await this.participantRepository.getParticipantById(validatedId, false);

      if (!existingParticipant) {
        res.status(404).json({ error: 'Participant not found' });
        return;
      }

      await this.participantRepository.deleteParticipant(validatedId);
      res.status(204).send();
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ errors: error.errors });
        return;
      }
      res.status(500).json({ error: 'Failed to delete participant' });
    }
  }

  async getParticipantsByEvent(req: Request, res: Response): Promise<void> {
    try {
      const { eventId } = req.params;
      const validatedEventId = uuidSchema.parse(eventId);

      const participants =
        await this.participantRepository.getParticipantsByEventId(
          validatedEventId,
        );
      res.json(participants);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ errors: error.errors });
        return;
      }
      res.status(500).json({ error: 'Failed to fetch participants for event' });
    }
  }
}
