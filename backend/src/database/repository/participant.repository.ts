import { and, eq } from 'drizzle-orm';

import { Database } from '../';
import { eventParticipant } from '../schema/event-participant.schema';
import { NewParticipant, participant } from '../schema/participant.schema';

export class ParticipantRepository {
  constructor(private readonly database: Database) {}

  async getAllParticipants(includeRelations = true) {
    return this.database.query.participant.findMany({
      with: includeRelations
        ? {
            eventParticipants: {
              with: {
                event: true,
              },
            },
          }
        : undefined,
    });
  }

  async getParticipantById(participantId: string, includeRelations = true) {
    return this.database.query.participant.findFirst({
      where: eq(participant.id, participantId),
      with: includeRelations
        ? {
            eventParticipants: {
              with: {
                event: true,
              },
            },
          }
        : undefined,
    });
  }

  async getParticipantByEmail(email: string) {
    return this.database.query.participant.findFirst({
      where: eq(participant.email, email),
    });
  }

  async createParticipant(data: NewParticipant) {
    const [newParticipant] = await this.database
      .insert(participant)
      .values(data)
      .returning();
    return newParticipant;
  }

  async updateParticipant(
    participantId: string,
    data: Partial<NewParticipant>,
  ) {
    const [updatedParticipant] = await this.database
      .update(participant)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(participant.id, participantId))
      .returning();
    return updatedParticipant;
  }

  async deleteParticipant(participantId: string) {
    await this.database
      .delete(participant)
      .where(eq(participant.id, participantId));
  }

  async getParticipantsByEventId(eventId: string) {
    return this.database.query.participant.findMany({
      where: (participant, { exists }) =>
        exists(
          this.database
            .select()
            .from(eventParticipant)
            .where(
              and(
                eq(eventParticipant.participantId, participant.id),
                eq(eventParticipant.eventId, eventId),
              ),
            ),
        ),
    });
  }
}
