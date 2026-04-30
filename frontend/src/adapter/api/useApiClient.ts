import axios from 'axios';
import {
  Configuration,
  EventsApi,
  ParticipantsApi,
  TagsApi,
  HealthApi,
} from './__generated';
import { useMemo } from 'react';

export function useApiClient() {
  const memoizedInstance = useMemo(() => {
    const basePath = '/api';
    const axiosInstance = axios.create();
    const config = new Configuration({ basePath });

    const eventsApi = new EventsApi(config, basePath, axiosInstance);
    const participantsApi = new ParticipantsApi(
      config,
      basePath,
      axiosInstance,
    );
    const tagsApi = new TagsApi(config, basePath, axiosInstance);
    const healthApi = new HealthApi(config, basePath, axiosInstance);

    // Combine all APIs into one client object
    return {
      // Events
      getEvents: eventsApi.getEvents.bind(eventsApi),
      getEventsId: eventsApi.getEventsId.bind(eventsApi),
      postEvents: eventsApi.postEvents.bind(eventsApi),
      putEventsId: eventsApi.putEventsId.bind(eventsApi),
      deleteEventsId: eventsApi.deleteEventsId.bind(eventsApi),
      postEventsIdTagsTagId: eventsApi.postEventsIdTagsTagId.bind(eventsApi),
      deleteEventsIdTagsTagId:
        eventsApi.deleteEventsIdTagsTagId.bind(eventsApi),
      postEventsIdParticipantsParticipantId:
        eventsApi.postEventsIdParticipantsParticipantId.bind(eventsApi),
      deleteEventsIdParticipantsParticipantId:
        eventsApi.deleteEventsIdParticipantsParticipantId.bind(eventsApi),
      getParticipantsIdEvents:
        eventsApi.getParticipantsIdEvents.bind(eventsApi),

      // Participants
      getParticipants: participantsApi.getParticipants.bind(participantsApi),
      getParticipantsId:
        participantsApi.getParticipantsId.bind(participantsApi),
      postParticipants: participantsApi.postParticipants.bind(participantsApi),
      putParticipantsId:
        participantsApi.putParticipantsId.bind(participantsApi),
      deleteParticipantsId:
        participantsApi.deleteParticipantsId.bind(participantsApi),
      getEventsEventIdParticipants:
        participantsApi.getEventsEventIdParticipants.bind(participantsApi),

      // Tags
      getTags: tagsApi.getTags.bind(tagsApi),
      getTagsId: tagsApi.getTagsId.bind(tagsApi),
      postTags: tagsApi.postTags.bind(tagsApi),
      putTagsId: tagsApi.putTagsId.bind(tagsApi),
      deleteTagsId: tagsApi.deleteTagsId.bind(tagsApi),

      // Health
      getHealth: healthApi.getHealth.bind(healthApi),
    };
  }, []);

  return memoizedInstance;
}
