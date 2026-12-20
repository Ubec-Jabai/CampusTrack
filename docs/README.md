# CampusTrack Documentation

Reference documentation for the CampusTrack campus asset and incident management system.

Last reviewed: 2026-12-20.

## Start here

| If you need to... | Read |
|---|---|
| Understand how the pieces fit, auth/token flow, incident workflow, priority scoring, and PDF/photo handling | [ARCHITECTURE.md](ARCHITECTURE.md) |
| Call the REST API | [API_REFERENCE.md](API_REFERENCE.md) |
| Learn the frontend routes, screens, and role-specific UI behavior | [FRONTEND_GUIDE.md](FRONTEND_GUIDE.md) |
| Work on the Django PDF/photo service | [MICROSERVICE_GUIDE.md](MICROSERVICE_GUIDE.md) |
| Run the project locally | [DEVELOPMENT_SETUP.md](DEVELOPMENT_SETUP.md) |
| Check the database schema and migrations | [DATABASE_DESIGN.md](DATABASE_DESIGN.md) |
| Check who can call which endpoint | [USERS_PERMISSION.md](USERS_PERMISSION.md) |

## Documentation map

```text
docs/
├── README.md                # this index
├── ARCHITECTURE.md          # system design and workflows
├── API_REFERENCE.md         # Spring REST endpoints and payloads
├── FRONTEND_GUIDE.md        # Next.js structure, routes, role UI
├── MICROSERVICE_GUIDE.md    # Django PDF/photo service
├── DEVELOPMENT_SETUP.md     # local prerequisites, run order, env vars
├── DATABASE_DESIGN.md       # schema, migrations, constraints
└── USERS_PERMISSION.md      # URL and method-level authorization
```

## Sources of truth

- **Schema:** Flyway migrations in `backend/src/main/resources/db/migration` (reflected in `DATABASE_DESIGN.md`).
- **REST contracts:** Spring controllers and DTOs under `backend/src/main/java/com/jabai/campustrack/Controllers`, `DTOs/Requests`, and `DTOs/Responses` (reflected in `API_REFERENCE.md`).
- **Authorization:** `Securities/SecurityConfig.java` and controller `@PreAuthorize` annotations, plus service ownership checks (reflected in `USERS_PERMISSION.md`).
- **Django contracts:** `microservices/django-microservice/src/{pdf_parser,incident_photo}` (reflected in `MICROSERVICE_GUIDE.md`).
- **Frontend behavior:** routes/components under `frontend/src` (reflected in `FRONTEND_GUIDE.md`).

The component-level `AGENTS.md` files contain contributor conventions. Where those files and this documentation differ from current code, the code and migrations are the authority. Several previously documented items changed during implementation, including JWT claims, incident statuses, role/permission rules, photo/PDF handling, and the addition of notifications, worker specialties, and status history.

## Quick facts

- Roles: `ADMIN`, `WORKER`, `STUDENT`.
- Frontend: Next.js App Router at `http://localhost:3000`.
- Backend: Spring Boot REST API at `http://localhost:8080`.
- Django service: PDF/photo service at `http://localhost:8001`.
- Domain database: MySQL; schema managed by Flyway.
- File storage: Supabase buckets `PDFs` and `incident_pictures`.
- Pagination: request `page` is 1-based; response `page.number` is Spring's 0-based page metadata.
- Incident creation is multipart (`incident` JSON + `image`); all other entity updates use JSON and `PATCH`.

## Known documentation conventions

- Enum values are written in uppercase exactly as stored.
- Commands are shown for the directory named in the section; Windows variants are noted where they differ.
- The docs describe the current implementation, not the original planned design. Known gaps are listed at the end of `ARCHITECTURE.md`, `FRONTEND_GUIDE.md`, and `DATABASE_DESIGN.md`.
