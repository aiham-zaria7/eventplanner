# EventPlanner – Full-Stack Webanwendung

## Inhaltsverzeichnis

- [Projektziel](#projektziel)
- [Screenshots](#screenshots)
- [Features](#features)
- [Technologien](#technologien)
- [Projektstruktur](#projektstruktur)
- [Setup & Installation](#setup--installation)
- [Datenbank](#datenbank)
- [API-Dokumentation](#api-dokumentation)
- [Frontend](#frontend)
- [Testen](#testen)
- [Freestyle Feature: Wettervorhersage für Events](#freestyle-feature-wettervorhersage-für-events)

---

## Projektziel

Die EventPlanner-App vereinfacht die Organisation von Veranstaltungen. Sie bietet eine zentrale Plattform zur Verwaltung von Events, Tags und Teilnehmer\*innen, ermöglicht eine strukturierte Planung und sorgt für Übersichtlichkeit. Ziel ist eine moderne, benutzerfreundliche Full-Stack-Lösung, die den organisatorischen Aufwand reduziert und Planung nachvollziehbar macht.

---

## Screenshots

### Eventsübersicht
![Event-Übersicht](docs/screenshots/events-list.png)

### Eventdetails
![Event-Detail](docs/screenshots/event-detail.png)

### Tagübersicht
![Tag-Übersicht](docs/screenshots/tags-list.png)

### Teilnehmerübersicht
![Teilnehmer-Übersicht](docs/screenshots/participants-list.png)

---

## Features

- **Events verwalten** (CRUD: anzeigen, anlegen, ändern, löschen)
- **Tags verwalten** (CRUD, Farbwahl, Zuordnung zu Events)
- **Teilnehmer\*innen verwalten** (CRUD, Zuordnung zu Events)
- **Such- und Filterfunktionen** (z. B. Name, Zeitraum, Ort, Tag)
- **Übersichts- und Detailansichten** für Events und Teilnehmer\*innen
- **Fehler- und Eingabebehandlung** (Valide Daten, verständliche Fehlermeldungen)
- **Automatisierte Tests** (Backend: Jest Unit-Tests, Frontend: Vitest Component-Tests)
- **Freestyle Feature:** Integration einer externen API (siehe unten)

---

## Technologien

- Backend: Node.js, TypeScript, Express, Drizzle ORM, PostgreSQL, axios, dotenv, helmet, bcrypt, jsonwebtoken, zod
- Frontend: React, TypeScript, Vite, React Router, Chakra UI, chakra-react-select, date-fns, formik, yup, framer-motion, next-themes, react-icons, Fetch API
- Testing: Backend (Jest), Frontend (Vitest + React Testing Library)
- Codequalität: ESLint, Prettier
- Containerisierung: Docker Compose

---

## Projektstruktur

Kurzüberblick über die wichtigsten Ordner und Dateien:

- `backend/` – REST-API mit Express & TypeScript
  - `src/controller/` – HTTP-Controller (Endpunkt-Handler)
  - `src/routes/` – Routen-Definitionen
  - `src/database/` – Drizzle ORM
    - `schema/` – Tabellen- und Relationenschemata
    - `repository/` – DB-Zugriffslogik
  - `src/validation/` – Request-Validierungen
  - `test/` – Unit-Tests (Jest)
  - `drizzle/` – generierte SQL-Migrationen
- `frontend/` – React-App (Vite + Chakra UI)
  - `src/pages/` – Seiten (Events, Participants, Tags)
    - `*/hooks/` – Feature-spezifische Custom Hooks (Daten, Mutations, Filter)
  - `src/components/` – wiederverwendbare Komponenten
  - `src/adapter/api/` – generierter OpenAPI-Client + Hook `useApiClient`
  - `src/layout/` – App-Layout & Navigation
  - `src/hooks/` – globale Custom Hooks (z.B. `useLocalStorage`)
  - `tests/` – Component-Tests (Vitest + React Testing Library)
- `openapispec.yml` – OpenAPI-Spezifikation der API
- `docker-compose.yml` – lokale Entwicklungsumgebung (DB, Services)

---

## Setup & Installation

### Voraussetzungen

- [Node.js](https://nodejs.org/)
- [Docker](https://www.docker.com/)
- [Git](https://git-scm.com/)

### 1. Repository klonen

```powershell
git clone https://code.fbi.h-da.de/staizari/fwe-ws-25-26-769794.git
cd FWE-WS-25-26-769794
```

### 2. Umgebungsvariablen anlegen

Erstelle im Backend-Ordner eine `.env`-Datei:

```
DATABASE_URL=postgresql://event_planner_user:securePassword123!@localhost:5433/event_planner_database
PORT=3000
```

### 3. Abhängigkeiten installieren

```powershell
cd backend
npm install
cd ../frontend
npm install
```

### 4. Datenbank starten

```powershell
cd ..
docker-compose up -d fwe-event-planner-db
```

### 5. Datenbank migrieren

```powershell
cd backend
npm run db:migrate
```

### 6. Backend starten

> Öffne ein eigenes Terminal für das Backend:

```powershell
cd backend
npm run dev
```

### 7. Frontend starten

> Öffne ein zweites Terminal für das Frontend:

```powershell
cd frontend
npm run dev
```

---

## Datenbank

Die Anwendung nutzt eine PostgreSQL-Datenbank. Die Verbindung erfolgt über die Umgebungsvariable `DATABASE_URL` (siehe Abschnitt Setup & Installation). Die Datenbank wird lokal per Docker bereitgestellt (Service `db` im `docker-compose.yml`). Die Datenbankzugriffe im Backend erfolgen mit Drizzle ORM.

### Datenbankmodell (ER)

Das folgende Bild zeigt die Tabellen und ihre Beziehungen (n:m über Zuordnungstabellen):

![Datenbankmodell](docs/db-schema.png)

---

## API-Dokumentation

Die HTTP-API ist REST-konform und per OpenAPI (`openapispec.yml`) dokumentiert. Die wichtigsten Endpunkte entsprechen den tatsächlich implementierten Routen:

### Health

- `GET /health` – Systemstatus/Heartbeat

### Events

- `GET /events` – Alle Events anzeigen (optional mit Query-Parametern für Suche/Filter)
- `POST /events` – Neues Event anlegen
- `GET /events/:id` – Event-Details anzeigen
- `PUT /events/:id` – Event ändern
- `DELETE /events/:id` – Event löschen

**Event-Objekt:**

```json
{
  "id": "string",
  "title": "string",
  "description": "string",
  "location": "string",
  "date": "ISO8601",
  "imageUrl": "string",
  "tags": ["tagId"],
  "participants": ["participantId"]
}
```

### Tags

- `GET /tags` – Alle Tags anzeigen
- `GET /tags/:id` – Tag-Details anzeigen
- `POST /tags` – Tag anlegen (inkl. Farbe)
- `PUT /tags/:id` – Tag ändern
- `DELETE /tags/:id` – Tag löschen
- `POST /events/:id/tags/:tagId` – Tag zu Event hinzufügen
- `DELETE /events/:id/tags/:tagId` – Tag von Event entfernen

> Hinweis: Die Route `GET /tags/:id/events` ist nicht implementiert.
> Stattdessen werden im Frontend alle Events über `GET /events` geladen und clientseitig nach Tag gefiltert.

### Teilnehmer\*innen

- `GET /participants` – Alle Teilnehmer\*innen anzeigen
- `GET /participants/:id` – Teilnehmer\*in-Details anzeigen
- `POST /participants` – Teilnehmer\*in anlegen
- `PUT /participants/:id` – Teilnehmer\*in ändern
- `DELETE /participants/:id` – Teilnehmer\*in löschen
- `POST /events/:id/participants/:participantId` – Teilnehmer\*in zu Event hinzufügen
- `DELETE /events/:id/participants/:participantId` – Teilnehmer\*in von Event entfernen
- `GET /events/:eventId/participants` – Alle Teilnehmer\*innen eines Events anzeigen
- `GET /participants/:id/events` – Alle Events eines Teilnehmers anzeigen

### Weather

- `GET /weather/forecast` – Wettervorhersage für einen Ort und ein Datum (Freestyle Feature)

---

## Frontend

Das Frontend ist eine React-App (Vite + TypeScript) mit Chakra UI für ein modernes, responsives UI und React Router für Navigation.

- UI/Theme: Chakra UI mit Light/Dark-Mode Toggle in `src/layout/BaseLayout.tsx`
- Routing: `src/AppRoutes.tsx` definiert die Routen; Einstieg in `src/main.tsx`
- API-Zugriff: Generierter OpenAPI-Client unter `src/adapter/api/__generated` und Wrapper `src/adapter/api/useApiClient.ts` (Basis-URL `/api`)
- Dev-Proxy: Vite leitet Anfragen auf `/api` an `http://localhost:3000` weiter (siehe `vite.config.ts`)
- Zustand: React Hooks und lokaler Component State; Hilfs-Hook `src/hooks/useLocalStorage.ts`
- Tests: Component-Tests mit Vitest + React Testing Library (`frontend/tests/`)

### Seiten & Funktionen

- Events
  - Liste mit Kartenansicht, Erstellen/Bearbeiten/Löschen (`EventsPage`, `EventList`, `EventCard`, `CreateEventModal`)
  - Clientseitige Filter: Titel, Ort, Zeitraum, Tags (`EventFilters`)
  - Detailansicht mit Tags und Teilnehmer\*innen verwalten (`EventDetailPage`)
- Teilnehmer\*innen
  - Liste mit CRUD und Detailansicht (`ParticipantsPage`, `ParticipantDetailPage`)
  - In der Detailansicht: kommende vs. vergangene Events (Datumserkennung)
- Tags
  - Liste mit CRUD und Farb-Vorschau (`TagsPage`)

---

## Testen

### Backend

- **Unit-Tests** mit Jest
- Testdaten/Fixtures unter `backend/test/fixtures`
- Testabdeckung:
  - **Health:** Systemstatus-Endpoint
  - **Events:** CRUD-Operationen, Such-/Filterlogik (Titel, Ort, Zeitraum, Tags), Tag-/Teilnehmer-Zuordnung
  - **Participants:** CRUD-Operationen, Validierung (Name, E-Mail, Telefon), Event-Zuordnung
  - **Tags:** CRUD-Operationen, Validierung (Name, Farbe), Event-Zuordnung
- Tests ausführen:
  ```powershell
  cd backend
  npm test
  ```
- Testabdeckung im Ordner `backend/coverage`

### Frontend

- **Component-Tests** mit Vitest & React Testing Library
- Tests organisiert unter `frontend/tests/` mit Unterordnern für `events/`, `participants/`, `tags/`
- Testabdeckung:
  - **Events:** Unit-Tests für EventList, EventModal, EventWeather; Component-Tests für EventsPage, EventDetailPage
  - **Participants:** Component-Tests für ParticipantsPage, ParticipantDetailPage
  - **Tags:** Component-Tests für TagsPage mit Farbverwaltung
- Tests ausführen:
  ```powershell
  cd frontend
  npm test
  ```

### Postman Collection

- Im Ordner `docs` liegt eine Postman Collection zur API-Testung.

---

## Freestyle Feature: Wettervorhersage für Events

### Idee & Mehrwert

Das System zeigt für jedes Event die Wettervorhersage am Veranstaltungsort und -datum an. So können Teilnehmer\*innen direkt sehen, ob sie z.B. eine Regenjacke, Sonnenbrille oder warme Kleidung brauchen. Das Feature erhöht die Benutzerfreundlichkeit und macht die Eventplanung realistischer.

### Genutzte externe API

- **Open-Meteo Geocoding API**
  Wird genutzt, um aus dem Event-Ort die passenden geografischen Koordinaten (Latitude/Longitude) zu ermitteln.
  https://open-meteo.com/en/docs/geocoding-api

- **Open-Meteo Weather API**
  Liefert die Wettervorhersage für die Koordinaten und das Event-Datum.
  https://open-meteo.com/en/docs

### Integration

**Frontend:**
Die Komponente `EventWeather.tsx` ist in der Detailansicht eines Events eingebunden. Dort wird beim Anzeigen eines Events die Geocoding-API aufgerufen, um die Koordinaten des Orts zu ermitteln. Anschließend wird die Wettervorhersage für das Event-Datum über die eigene Backend-Route `/api/weather/forecast` abgefragt und angezeigt.

**Backend:**
Die Route `/api/weather/forecast` nimmt die Koordinaten entgegen und fragt die Open-Meteo Weather API ab. Die Antwort wird an das Frontend weitergegeben.

**Hinweis:**
Es werden keine API-Keys benötigt.

---

## Hinweis

- Das System ist **Single User** – keine Accounts, Sessions oder Logins

---

## Entwickler

- **Name:** Aiham Zaria
- **Kurs:** Fortgeschrittene Webentwicklung WS 25/26

---
