# Development Setup

How to run CampusTrack locally and connect the three applications. The services use different runtimes and environment files, so the start order and shared JWT settings matter.

Last reviewed: 2026-12-20.

## 1. Prerequisites

| Tool | Needed for | Notes |
|---|---|---|
| Java 25 | Spring backend | `backend/pom.xml` targets Java 25 and Spring Boot 4.1.1. |
| Maven wrapper `mvnw`/`mvnw.cmd` | Spring backend | Included in `backend/`. |
| Node.js + npm | Next.js frontend | `frontend/package-lock.json` is the lockfile; use `npm ci`. |
| Python 3.14 | Django service | `microservices/django-microservice/.python-version`. |
| `uv` | Django service | Install dependencies from `uv.lock`. |
| MySQL 8 | Domain database | Can run from the provided `database/Dockerfile` or an existing local server. |
| Playwright Chromium | PDF generation | Install once with `uv run playwright install chromium`. |
| Supabase Storage project | Photos and PDFs | Buckets `PDFs` and `incident_pictures`. |

## 2. Ports and service URLs

| Service | Local URL | Port |
|---|---|---|
| Next.js frontend | `http://localhost:3000` | 3000 |
| Spring backend | `http://localhost:8080` | 8080 |
| Django service | `http://localhost:8001` | 8001 |
| MySQL | `localhost:3306` | 3306 |

The frontend and backend defaults point at these ports. The backend's microservice base URLs are in `spring.application.microservices`. If you change Django's port, update both backend URLs as well.

## 3. Start order

1. **MySQL** — create/start a database that matches the backend datasource settings.
2. **Django service** — needs Supabase, the shared JWT secret/issuer, and Playwright Chromium. Backend incident creation and resolution call it.
3. **Spring backend** — applies Flyway migrations, validates entities against the schema, and starts on 8080.
4. **Next.js frontend** — needs the backend URL in `NEXT_PUBLIC_API_URL`.

You can start Django after the backend if you are only testing non-file endpoints, but photo upload on incident creation and PDF generation on resolution will fail.

## 4. Database

Schema migrations live in `backend/src/main/resources/db/migration` and are managed by Flyway. Hibernate runs with `ddl-auto: validate`.

The provided `database/Dockerfile` builds MySQL 8.0, but note the difference between it and the base backend config:

- Dockerfile: database `campus_track`, root password set through the image env, no schema init (the `COPY init.sql` line is commented out; `database/init.sql` is empty).
- Backend `application.yaml`: database `campus_tracker_database`, username `root`, empty password by default.

Align these before running. Either create/use `campus_tracker_database` with the credentials in your active backend config, or override the backend datasource settings using the prod profile/environment or a run configuration. After the database exists, Flyway creates/updates the tables when the backend starts. Do not use `ddl-auto=update`/`create`/`create-drop`.

The Docker build/run commands from `database/README.md` are:

```bash
docker build -t campus-tracker-mysql database
docker run -d -p 3306:3306 --name campus-tracker-mysql campus-tracker-mysql
```

Container-level `-e MYSQL_DATABASE=...` and credentials can be supplied when starting it, but the backend connection must still match. There is no docker-compose file in the repository.

## 5. Django service

Run from `microservices/django-microservice/`.

1. Create `.env` from `.env.example` and fill in Supabase, JWT, and host settings.
2. Sync dependencies and Django tables:

```bash
uv sync
uv run src/manage.py migrate
uv run playwright install chromium
```

3. Run on port 8001:

```powershell
uv run --with uvicorn uvicorn --app-dir src core.asgi:application --port 8001 --loop asyncio --workers 1
```

On Windows, avoid `--reload` and multiple workers with Playwright.

Required environment settings:

| Variable | Value |
|---|---|
| `SUPABASE_URL` | Supabase project URL. |
| `SUPABASE_KEY` | Server-side Supabase key. |
| `JWT_SECRET` | Same value as Spring's effective `JWT_SECRET`; at least 32 UTF-8 bytes. |
| `JWT_ISSUER` | Same value as Spring's `JWT_ISSUER`. |
| `CORS_ALLOWED_ORIGINS` | Optional for server-to-server calls; set to the expected origins. |
| `ALLOWED_HOSTS` | Hostnames Django should accept, e.g. `localhost` locally. |
| `RATE_LIMIT_REQUESTS`, `RATE_LIMIT_WINDOW_SECONDS` | Optional; defaults 30 and 60. |

The JWT settings must match exactly. A mismatch produces 401 responses from Django for otherwise valid backend tokens. The Django `SECRET_KEY`/`DEBUG` values in `settings.py` are separate from JWT settings; `DEBUG` is currently true in the checked-in settings.

Django loads `.env` itself. The Spring side does not automatically load a `.env` file, so set shared values in the backend's active environment/config consistently.

Check it starts:

```bash
curl http://localhost:8001/api/health/
# {"status": "Healthy"}
```

## 6. Spring backend

Run from `backend/`.

Local configuration is in `src/main/resources/application.yaml`. It contains local defaults:

- datasource `jdbc:mysql://localhost:3306/campus_tracker_database`
- username `root`, empty password
- JWT issuer `campus-incident-dev-system` and a development-size secret
- `security.dev-open: true`
- local URL for the PDF/photo microservice
- Flyway enabled and Hibernate `validate`

Run with the wrapper:

```bash
./mvnw spring-boot:run
```

On Windows PowerShell, use `.\mvnw.cmd spring-boot:run` if needed. Build/test commands:

```bash
./mvnw test
./mvnw clean package
```

### Production profile

`src/main/resources/application-prod.yaml` reads values from the environment. Activate it with:

```bash
./mvnw spring-boot:run -Dspring-boot.run.profiles=prod
```

Provide these environment variables (names are in `backend/.env.example` and `application-prod.yaml`):

| Variable | Purpose |
|---|---|
| `PORT` | Server port; default 8080. |
| `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` | Production MySQL connection. |
| `JWT_SECRET`, `JWT_ISSUER` | JWT signing key and issuer. Share with Django. |
| `JWT_EXPIRATION` | Token lifetime in ms; default 86,400,000. |
| `SECURITY_DEV_OPEN` | Default `false`; keep false in production. |
| `CORS_ALLOWED_ORIGINS` | Frontend origin allowlist. |
| `RATE_LIMIT_LOGIN_PER_MINUTE`, `RATE_LIMIT_REGISTER_PER_MINUTE` | Auth rate limits. |
| `PDF_PARSER_URL`, `INCIDENT_PHOTO_URL` | Django endpoints. |
| `JPA_SHOW_SQL` | SQL logging; default false. |

Spring Boot does not load `backend/.env` by itself. Export the variables in your shell, set them in the IDE/run configuration, or set them on the hosting platform.

Check the backend:

```bash
curl http://localhost:8080/api/health
# {"message":"Ok!"}
```

## 7. Next.js frontend

Run from `frontend/`.

1. Create `.env.local` (or another Next env file) with:

```env
NEXT_PUBLIC_API_URL=http://localhost:8080/
```

2. Install and start:

```bash
npm ci
npm run dev
```

3. Open `http://localhost:3000`.

Available scripts from `package.json`:

```bash
npm run lint
npm run build
npm start
```

`npm run build` also performs the Next.js production compile. For an explicit TypeScript check, run `npx tsc --noEmit`.

`NEXT_PUBLIC_*` values are exposed to the client at build time. Set `NEXT_PUBLIC_API_URL` before building for production; changing it after a build does not change the inlined client value.

## 8. End-to-end smoke test

1. Start MySQL, Django, backend, and frontend.
2. Confirm `GET http://localhost:8001/api/health/` returns `{"status":"Healthy"}`.
3. Confirm `GET http://localhost:8080/api/health` returns `{"message":"Ok!"}`.
4. Register a Student through `/register`, log in, and verify `/student`.
5. Create a test Admin/Worker through the admin UI (or database/bootstrap tooling), assign a Worker a specialty, and set availability.
6. As a Student, report an incident with a JPEG/PNG/WebP photo. It should appear with a generated incident number and calculated priority; a matching available Worker should be auto-assigned if one exists.
7. As the Worker, mark the incident inspected, approve it, resolve it, and verify the PDF download link appears. Resolution triggers Django PDF generation; if it fails, the error is logged and a later PATCH while still `RESOLVED` retries.
8. Verify notifications and read state in both the Student and Worker interfaces.
9. Check that the generated objects exist in the `incident_pictures` and `PDFs` buckets.

Useful curl checks:

```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"student@example.com","password":"password123"}'

curl http://localhost:8080/api/profile/me \
  -H "Authorization: Bearer <token>"
```

Incident creation needs both multipart parts:

```bash
curl -X POST http://localhost:8080/api/incidents \
  -H "Authorization: Bearer <token>" \
  -F 'incident={"roomId":1,"assetId":1,"category":"EQUIPMENT_FAILURE","description":"Test","safetyHazard":false,"operationalImpact":true,"affectedArea":10};type=application/json' \
  -F "image=@sample.webp"
```

## 9. Testing and checks

| Area | Check |
|---|---|
| Backend | `./mvnw test` (or `.\mvnw.cmd test`). Test classes exist under `backend/src/test` for services, JWT/rate-limit filters, and user repository. Some integration-style tests may require the configured database/test setup. |
| Frontend | `npm run lint`, `npx tsc --noEmit`, `npm run build`. |
| Django | No automated test/lint setup is configured. Run `uv run src/manage.py check` and exercise protected endpoints with a valid token. |
| Database | Start backend with Flyway enabled and Hibernate `validate`; migration failures stop startup. |

## 10. Common problems

- **JWT 401 from Django:** `JWT_SECRET` or `JWT_ISSUER` differs between Spring and Django, or the token has expired. The secret must be at least 32 bytes.
- **401 on all frontend API calls:** token is missing/expired, or `NEXT_PUBLIC_API_URL` points at the wrong backend. On 401 the client clears storage and redirects to `/login`.
- **Photo upload fails:** incident creation requires a JPEG/PNG/WebP image up to 5 MB, and Django must be reachable. The create request is multipart, not JSON.
- **PDF generation fails:** confirm Django is running, Chromium is installed, Supabase credentials are valid, and the caller's token works against Django. Resolution itself still succeeds when PDF generation fails.
- **Database startup fails with validation errors:** migrations did not run or the configured database is the wrong one. Check Flyway startup logs and make sure the datasource matches.
- **CORS error in the browser:** `spring.application.cors.allowed-origins` must include the frontend origin. In production this comes from `CORS_ALLOWED_ORIGINS`.
- **Local endpoints unexpectedly work without a token:** the base dev config has `security.dev-open: true`, which opens several paths at the URL layer. This is not the production default; method-level `@PreAuthorize` checks still apply.
- **No local `.env` effect on Spring:** Spring Boot does not automatically read a `.env` file. Use environment variables, an IDE run configuration, or the mapped properties file.

## 11. Related docs

- [ARCHITECTURE.md](ARCHITECTURE.md) — component behavior and incident/photo/PDF flows.
- [API_REFERENCE.md](API_REFERENCE.md) — endpoint and payload reference.
- [USERS_PERMISSION.md](USERS_PERMISSION.md) — authorization matrix.
- [DATABASE_DESIGN.md](DATABASE_DESIGN.md) — schema and migrations.
- [MICROSERVICE_GUIDE.md](MICROSERVICE_GUIDE.md) — Django endpoints and env vars.
