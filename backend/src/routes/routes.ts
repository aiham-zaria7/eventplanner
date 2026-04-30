import { Router } from 'express';

import { EventController } from '../controller/event.controller';
import { HealthController } from '../controller/health.controller';
import { ParticipantController } from '../controller/participant.controller';
import { TagController } from '../controller/tag.controller';
import { WeatherController } from '../controller/weather.controller';

export class Routes {
  private router: Router;

  constructor(
    private readonly healthController: HealthController,
    private readonly eventController: EventController,
    private readonly participantController: ParticipantController,
    private readonly tagController: TagController,
    private readonly weatherController: WeatherController,
  ) {
    this.router = Router();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    // Health routes
    this.router.get(
      '/health',
      this.healthController.getHealthStatus.bind(this.healthController),
    );

    // Event routes
    this.router.get(
      '/events',
      this.eventController.getAllEvents.bind(this.eventController),
    );
    this.router.get(
      '/events/:id',
      this.eventController.getEventById.bind(this.eventController),
    );
    this.router.post(
      '/events',
      this.eventController.createEvent.bind(this.eventController),
    );
    this.router.put(
      '/events/:id',
      this.eventController.updateEvent.bind(this.eventController),
    );
    this.router.delete(
      '/events/:id',
      this.eventController.deleteEvent.bind(this.eventController),
    );

    // Event-Tag relation routes
    this.router.post(
      '/events/:id/tags/:tagId',
      this.eventController.addTagToEvent.bind(this.eventController),
    );
    this.router.delete(
      '/events/:id/tags/:tagId',
      this.eventController.removeTagFromEvent.bind(this.eventController),
    );

    // Event-Participant relation routes
    this.router.post(
      '/events/:id/participants/:participantId',
      this.eventController.addParticipantToEvent.bind(this.eventController),
    );
    this.router.delete(
      '/events/:id/participants/:participantId',
      this.eventController.removeParticipantFromEvent.bind(
        this.eventController,
      ),
    );

    // Participant routes
    this.router.get(
      '/participants',
      this.participantController.getAllParticipants.bind(
        this.participantController,
      ),
    );
    this.router.get(
      '/participants/:id',
      this.participantController.getParticipantById.bind(
        this.participantController,
      ),
    );
    this.router.post(
      '/participants',
      this.participantController.createParticipant.bind(
        this.participantController,
      ),
    );
    this.router.put(
      '/participants/:id',
      this.participantController.updateParticipant.bind(
        this.participantController,
      ),
    );
    this.router.delete(
      '/participants/:id',
      this.participantController.deleteParticipant.bind(
        this.participantController,
      ),
    );
    this.router.get(
      '/events/:eventId/participants',
      this.participantController.getParticipantsByEvent.bind(
        this.participantController,
      ),
    );

    // Participant -> Events route
    this.router.get(
      '/participants/:id/events',
      this.eventController.getEventsByParticipant.bind(this.eventController),
    );

    // Tag routes
    this.router.get(
      '/tags',
      this.tagController.getAllTags.bind(this.tagController),
    );
    this.router.get(
      '/tags/:id',
      this.tagController.getTagById.bind(this.tagController),
    );
    this.router.post(
      '/tags',
      this.tagController.createTag.bind(this.tagController),
    );
    this.router.put(
      '/tags/:id',
      this.tagController.updateTag.bind(this.tagController),
    );
    this.router.delete(
      '/tags/:id',
      this.tagController.deleteTag.bind(this.tagController),
    );

    // Weather routes
    this.router.get(
      '/weather/forecast',
      this.weatherController.getForecast.bind(this.weatherController),
    );
  }

  public getRouter(): Router {
    return this.router;
  }
}
