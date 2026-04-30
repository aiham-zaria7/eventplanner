import { Request, Response } from 'express';
import { z } from 'zod';

import type { TagRepository } from '../database/repository/tag.repository';
import {
  createTagSchema,
  updateTagSchema,
  uuidSchema,
} from '../validation/validation';

export class TagController {
  constructor(private readonly tagRepository: TagRepository) {}

  async getAllTags(_req: Request, res: Response): Promise<void> {
    try {
      const tags = await this.tagRepository.getAllTags();
      res.json(tags);
    } catch (_error) {
      res.status(500).json({ error: 'Failed to fetch tags' });
    }
  }

  async getTagById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const validatedId = uuidSchema.parse(id);

      const tag = await this.tagRepository.getTagById(validatedId, true);

      if (!tag) {
        res.status(404).json({ error: 'Tag not found' });
        return;
      }

      res.json(tag);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ errors: error.errors });
        return;
      }
      res.status(500).json({ error: 'Failed to fetch tag' });
    }
  }

  async createTag(req: Request, res: Response): Promise<void> {
    try {
      const validatedData = createTagSchema.parse(req.body);

      // Check if tag with same name already exists
      const existingTag = await this.tagRepository.getTagByName(
        validatedData.name,
      );

      if (existingTag) {
        res.status(409).json({ error: 'Tag name already exists' });
        return;
      }

      const newTag = await this.tagRepository.createTag(validatedData);
      res.status(201).json(newTag);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ errors: error.errors });
        return;
      }
      res.status(500).json({ error: 'Failed to create tag' });
    }
  }

  async updateTag(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const validatedId = uuidSchema.parse(id);
      const validatedData = updateTagSchema.parse(req.body);

      const existingTag = await this.tagRepository.getTagById(
        validatedId,
        false,
      );

      if (!existingTag) {
        res.status(404).json({ error: 'Tag not found' });
        return;
      }

      // Check if new name already exists (if name is being updated)
      if (validatedData.name && validatedData.name !== existingTag.name) {
        const nameExists = await this.tagRepository.getTagByName(
          validatedData.name,
        );
        if (nameExists) {
          res.status(409).json({ error: 'Tag name already exists' });
          return;
        }
      }

      const updatedTag = await this.tagRepository.updateTag(
        validatedId,
        validatedData,
      );

      res.json(updatedTag);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ errors: error.errors });
        return;
      }
      res.status(500).json({ error: 'Failed to update tag' });
    }
  }

  async deleteTag(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const validatedId = uuidSchema.parse(id);

      const existingTag = await this.tagRepository.getTagById(
        validatedId,
        false,
      );

      if (!existingTag) {
        res.status(404).json({ error: 'Tag not found' });
        return;
      }

      await this.tagRepository.deleteTag(validatedId);
      res.status(204).send();
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ errors: error.errors });
        return;
      }
      res.status(500).json({ error: 'Failed to delete tag' });
    }
  }
}
