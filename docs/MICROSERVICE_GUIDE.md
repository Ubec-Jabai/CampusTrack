# Django Microservice Guide

The Django service in `microservices/django-microservice/` handles file operations for CampusTrack:

- `pdf_parser` generates incident report PDFs and stores them in Supabase Storage.
- `incident_photo` validates, stores, links, and deletes incident photos in Supabase Storage.

Both apps are called by the Spring backend, not by the browser. The browser receives a file link from Spring and loads that link directly from storage.

Last reviewed: 2026-12-20.

## 1. Stack and layout

- Python 3.14 (`.python-version`).
- Django 6.1.1; plain function views, no DRF or Django Ninja.
- `uv` for dependency management; `uv.lock` is present.
- Playwright/Chromium for HTML → PDF.
- Supabase Python client for storage.
- SQLite (`src/db.sqlite3`) for Django's local tables. CampusTrack domain records are not stored there.

```text
microservices/django-microservice/
├── .env / .env.example
├── .python-version
├── pyproject.toml
├── uv.lock
├── README.md
└── src/
    ├── manage.py
    ├── db.sqlite3
    ├── core/
    │   ├── settings.py
    │   ├── urls.py
    │   ├── asgi.py
    │   └── supabase_client.py
    ├── health/                 # public health check
    ├── pdf_parser/             # JWT/rate-limit middleware, PDF view, services, schema, template
    └── incident_photo/         # photo routes, services, schema, upload-validation middleware
```

### URL map

```text
/api/health/                              GET      public
/api/pdf-parser/create/                   POST     authenticated
/api/incident-photo/upload/               POST     authenticated, multipart
/api/incident-photo/link/<filename>/      GET      authenticated
/api/incident-photo/<filename>/           DELETE   authenticated
```

The Django admin is also mounted at `/admin/`.

## 2. Local setup

The service loads `microservices/django-microservice/.env`. `settings.py` calls `load_dotenv(BASE_DIR.parent / ".env")`; `BASE_DIR` is `src/`.

From `microservices/django-microservice/`:

```bash
uv sync
uv run src/manage.py migrate
uv run playwright install chromium
```

Run locally with Uvicorn on port 8001, following the project README:

```powershell
uv run --with uvicorn uvicorn --app-dir src core.asgi:application --port 8001 --loop asyncio --workers 1
```

On Windows, run without `--reload` or extra workers so Playwright can launch its subprocess. Port 8001 is the URL used by the Spring local configuration. If you change it, update `spring.application.microservices.pdf-parser` and `spring.application.microservices.incident-photo` on the Spring side.

The README currently recommends this Uvicorn command; `gunicorn` is also listed as a project dependency but no repository deployment config uses it.

### Environment variables

Use `.env.example` as the key list. Never commit real values.

| Variable | Used by | Purpose |
|---|---|---|
| `SUPABASE_URL` | Supabase client | Supabase project URL. |
| `SUPABASE_KEY` | Supabase client | Server-side Supabase key. Must never be returned to clients. |
| `JWT_SECRET` | Both middleware classes | HS256 signing key shared with Spring. Must be at least 32 UTF-8 bytes. |
| `JWT_ISSUER` | Both middleware classes | Must match Spring's `spring.jwt.issuer`. |
| `CORS_ALLOWED_ORIGINS` | `settings.py` | Comma-separated allowed origins. |
| `ALLOWED_HOSTS` | `settings.py` | Comma-separated host names accepted by Django. |
| `RATE_LIMIT_REQUESTS` | `settings.py` / middleware | Requests allowed per user per window; default 30. |
| `RATE_LIMIT_WINDOW_SECONDS` | `settings.py` / middleware | Window size; default 60. |

The JWT secret and issuer must match the effective values used by Spring. In local development Spring's base `application.yaml` contains development defaults; in production use the same environment values for both services. Do not copy production secrets into the repository or documentation.

`settings.py` currently has `DEBUG = True` and a literal development `SECRET_KEY`. These are Django settings, not the JWT signing secret. Review both before production deployment. `ALLOWED_HOSTS` and `CORS_ALLOWED_ORIGINS` come from the environment.

## 3. Authentication and rate limiting

Both the PDF and incident-photo routes are protected by `pdf_parser.middleware.PdfParserMiddleware`, which is installed globally. The only public path is `/api/health/` (plus Django admin behavior as configured by Django itself).

For protected requests:

1. `Authorization: Bearer <token>` must be present.
2. The JWT must verify with `JWT_SECRET`, algorithm `HS256`, and `JWT_ISSUER`.
3. Claims `exp`, `iss`, `sub`, and `role` are required.
4. `sub` must be a positive integer and `role` must be a non-blank string.
5. The middleware stores `request.user_id` and `request.role`.
6. Requests are rate-limited per `user_id` in a cache window. The default is 30 requests / 60 seconds. Over-limit requests return HTTP 429 with `{ "message": "Too many requests. Please try again later." }` and a `Retry-After` header.

The Django service does not check Spring's `tokenVersion` claim. Its JWT contract is the shared `exp`, `iss`, `sub`, and `role` shape. Spring's token generator also includes `tokenVersion`.

`incident_photo.middleware.IncidentPhotoMiddleware` is not an authentication layer. It only validates POST uploads to `/api/incident-photo/` (content type, size, image type, and file signature) before the view runs.

The middleware implementation catches `InvalidTokenError` but its `except` expression lists `ValueError` and `TypeError` in a way that does not handle them as separate exception types. A malformed Authorization header that causes those errors can therefore become an unhandled server error instead of a 401. Valid missing-header and invalid-JWT cases return 401.

## 4. PDF parser

### Request

`POST /api/pdf-parser/create/`

Header: `Authorization: Bearer <JWT>`.
Content type: `application/json`.

The body is validated by Pydantic against `CreateIncidentReportRequest` from `pdf_parser/schemas.py`:

```json
{
  "report": {
    "report_id": "INC-2026-000012",
    "date_filed": "December 20, 2026",
    "incident_date": "December 20, 2026",
    "incident_time": "2:30 PM",
    "location": "Room 204, Main Building",
    "severity": "High"
  },
  "involved_parties": [
    {
      "id_number": "2026-0001",
      "name": "Jane Doe",
      "role": "STUDENT",
      "department": "College of Computer Studies",
      "contact": "jane@example.com"
    }
  ],
  "details": {
    "description": "Projector does not power on.",
    "action_taken": "Incident resolved by Jane Doe on December 20, 2026."
  },
  "preparer": {
    "name": "Jane Doe",
    "title": "STUDENT",
    "department": "College of Computer Studies"
  }
}
```

- `severity` must be one of `High`, `Medium`, or `Low`.
- All four top-level objects are required by the TypedDict schema.
- `involved_parties` is a list and may contain one or more people.

### Processing

1. The view parses JSON and validates it with Pydantic. Invalid JSON or invalid report data returns HTTP 400 with `{ "message": ... }`.
2. `services.create_incident_report_pdf` renders `pdf_parser/templates/pdf/incident_report_pdf.html` using Django's template engine (autoescaping remains enabled for request data).
3. Playwright launches headless Chromium, loads the HTML with `wait_until="networkidle"`, and prints A4 PDF bytes with backgrounds enabled.
4. The PDF is uploaded to the `PDFs` bucket with a storage path of `<timestamp>-<filename>`, where the filename is `UC_Incident_Report_<8 hex>.pdf`.
5. The view returns `{ "filename": "...", "link": "..." }`.

Success response:

```json
{
  "filename": "UC_Incident_Report_ab12cd34.pdf",
  "link": "https://<supabase>/storage/v1/object/public/PDFs/..."
}
```

Unexpected generation/upload failures are caught by the view and returned as HTTP 500 with a generic message.

### How Spring calls it

Spring's `PdfParserService` posts to the configured `spring.application.microservices.pdf-parser` URL (`http://localhost:8001/api/pdf-parser/create/` in local config) using Spring's `RestClient`, with a bearer token minted for the acting user. When an incident is resolved, the caller is typically the worker (or another user who performed the resolution).

The backend builds the PDF payload from:

| Report field | Source |
|---|---|
| `report.report_id` | `incident.incidentNumber` |
| `report.date_filed` | `incident.resolvedAt` formatted as `MMMM d, yyyy`; `N/A` if missing. |
| `report.incident_date` | `incident.createdAt` date. |
| `report.incident_time` | `incident.createdAt` time formatted as `h:mm a`. |
| `report.location` | `Room <roomNumber>, <building name>`. |
| `report.severity` | `CRITICAL`/`HIGH` → `High`; `MEDIUM` → `Medium`; `LOW` → `Low`. |
| `involved_parties` | Reporter, plus the assignee if different. `id_number` is the student number or user ID; `department` uses the enum display name or `N/A`; `contact` is phone or email. |
| `details.description` | Incident description or `No description provided.` |
| `details.action_taken` | Text describing who resolved it and the resolution date. |
| `preparer` | Acting user's full name, role, and department display name. |

If Django returns an error, Spring maps the upstream status/message through `PdfParserException`. If the service is unreachable or returns no body, Spring returns 503 or 502 respectively.

## 5. Incident photo service

Base path: `/api/incident-photo/`. All routes require authentication through `PdfParserMiddleware`.

### Upload

`POST /api/incident-photo/upload/` — `multipart/form-data` with an `image` file part.

Validations:

- Multipart content type is required (415 otherwise).
- Maximum image size is 5 MB (413).
- JPEG, PNG, and WebP only; content type and file signature must match (415).
- The Django middleware rejects uploads over the size limit before the view.
- The service creates the filename `<unix-seconds>-<8 hex><extension>`, uploads bytes to the `incident_pictures` bucket, and returns the filename plus a link.

Success response:

```json
{
  "filename": "1734680000-ab12cd34.webp",
  "link": "https://<supabase>/storage/v1/object/public/incident_pictures/..."
}
```

Error responses use `{ "message": "..." }`. A missing image returns 400. Malformed multipart returns 400. Unexpected exceptions return 500.

### Link

`GET /api/incident-photo/link/<filename>/`

- Validates `filename` against `^\d+-[0-9a-f]{8}\.(jpg|png|webp)$`.
- Returns `{ "filename": ..., "link": ... }`.
- Invalid filename returns 400 with `Invalid incident photo filename.`.

### Delete

`DELETE /api/incident-photo/<filename>/`

- Validates the filename with the same pattern.
- Removes the object from `incident_pictures`.
- Returns HTTP 204 on success; invalid filenames return 400.

### How Spring calls it

`IncidentPhotoService` uses `spring.application.microservices.incident-photo` as its base URL (`http://localhost:8001/api/incident-photo/` locally) and calls:

- `upload/` with multipart `image`.
- `link/<filename>/` with GET.
- `<filename>/` with DELETE.

Spring uses a buffered JDK HTTP request factory so requests carry `Content-Length`; Django's dev server cannot parse chunked request bodies. The service generates a fresh JWT for the acting/uploading user for each call.

On incident creation, Spring uploads the photo before saving the incident. The stored `incidents.photo_path` is the filename returned by Django. A database rollback triggers a delete attempt for that filename. Deleting an incident calls Django's delete route for the stored filename.

## 6. Storage behavior and security notes

- Buckets used in code: `PDFs` (PDFs) and `incident_pictures` (photos).
- Both services call Supabase `get_public_url()` and return that URL. Bucket privacy/public-access settings are configured outside this repository and should match the Privacy Policy claims.
- Report HTML is rendered from a Django template with autoescaping. Request data should never be marked `|safe`.
- The service key stays server-side; it is not included in responses.
- No gRPC, message broker, Celery, or service-to-service token flow exists. Spring calls Django over HTTP with the user's JWT.
- Django health check: `GET /api/health/` returns `{ "status": "Healthy" }` and is public.

## 7. Change and testing notes

- No pytest, Django test runner, ruff, black, or mypy configuration is present. Manual checks listed in `AGENTS.md`:
  ```bash
  uv run src/manage.py check
  curl http://localhost:8001/api/health/
  ```
  Then call a protected endpoint with a valid JWT and confirm the expected storage object/link.
- The Django app has no migrations for its own models; `manage.py migrate` applies Django's built-in migrations.
- Keep JWT claim names, port 8001, `/api/pdf-parser/create/`, `/api/health/`, and incident-photo paths stable unless the Spring side and docs are updated together.
- `pdf_parser.views` currently prints unexpected errors with `print`, while incident-photo uses a logger. The project convention is to use loggers.

See [API_REFERENCE.md](API_REFERENCE.md) for the Spring forwarding endpoint and [ARCHITECTURE.md](ARCHITECTURE.md) for where these operations occur in the incident lifecycle.
