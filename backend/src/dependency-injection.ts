import { App } from './app';
import { ENV } from './config/env.config';
import { EventController } from './controller/event.controller';
import { HealthController } from './controller/health.controller';
import { ParticipantController } from './controller/participant.controller';
import { TagController } from './controller/tag.controller';
import { WeatherController } from './controller/weather.controller';
import { Database, db } from './database';
import { EventRepository } from './database/repository/event.repository';
import { ParticipantRepository } from './database/repository/participant.repository';
import { TagRepository } from './database/repository/tag.repository';
import { Routes } from './routes/routes';
import { Server } from './server';

export const DI = {} as {
  app: App;
  db: Database;
  server: Server;
  routes: Routes;
  repositories: {
    event: EventRepository;
    participant: ParticipantRepository;
    tag: TagRepository;
  };
  controllers: {
    event: EventController;
    participant: ParticipantController;
    health: HealthController;
    tag: TagController;
    weather: WeatherController;
  };
};

export function initializeDependencyInjection() {
  DI.db = db;

  DI.repositories = {
    event: new EventRepository(DI.db),
    participant: new ParticipantRepository(DI.db),
    tag: new TagRepository(DI.db),
  };

  DI.controllers = {
    event: new EventController(DI.repositories.event),
    participant: new ParticipantController(DI.repositories.participant),
    health: new HealthController(),
    tag: new TagController(DI.repositories.tag),
    weather: new WeatherController(),
  };

  DI.routes = new Routes(
    DI.controllers.health,
    DI.controllers.event,
    DI.controllers.participant,
    DI.controllers.tag,
    DI.controllers.weather,
  );

  DI.app = new App(DI.routes);
  DI.server = new Server(DI.app, ENV);
}
