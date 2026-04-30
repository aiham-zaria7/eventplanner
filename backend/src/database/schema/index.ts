import * as event from './event.schema';
import * as eventParticipant from './event-participant.schema';
import * as eventTag from './event-tag.schema';
import * as participant from './participant.schema';
import * as tag from './tag.schema';

export const databaseSchema = {
  ...event,
  ...participant,
  ...tag,
  ...eventParticipant,
  ...eventTag,
};
