import { eq } from 'drizzle-orm';

import type { Database } from '../';
import { NewTag, tag } from '../schema/tag.schema';

export class TagRepository {
  constructor(private readonly database: Database) {}

  async getAllTags(includeRelations = true) {
    return this.database.query.tag.findMany({
      with: includeRelations
        ? {
            eventTags: {
              with: {
                event: true,
              },
            },
          }
        : undefined,
    });
  }

  async getTagById(tagId: string, includeRelations = true) {
    return this.database.query.tag.findFirst({
      where: eq(tag.id, tagId),
      with: includeRelations
        ? {
            eventTags: {
              with: {
                event: true,
              },
            },
          }
        : undefined,
    });
  }

  async getTagByName(name: string) {
    return this.database.query.tag.findFirst({
      where: eq(tag.name, name),
    });
  }

  async createTag(data: NewTag) {
    const [newTag] = await this.database.insert(tag).values(data).returning();
    return newTag;
  }

  async updateTag(tagId: string, data: Partial<NewTag>) {
    const [updatedTag] = await this.database
      .update(tag)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(tag.id, tagId))
      .returning();
    return updatedTag;
  }

  async deleteTag(tagId: string) {
    return this.database.delete(tag).where(eq(tag.id, tagId));
  }
}
