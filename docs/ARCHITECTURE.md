# Architecture

CampusTrack is a campus asset and incident management system. It combines a Next.js web client, a Spring Boot REST API, a Django file-processing microservice, MySQL for domain data, and Supabase Storage for incident photos and generated PDF reports.

This document describes the implementation currently in the repository. Where a design rule in an `AGENTS.md` differs from the code, this document follows the code.

Last reviewed: 2026-12-20.

## 1. Components

| Component | Location | Local URL | Responsibility |
|---|---|---|---|
| Web client | `frontend/` | `http://localhost:3000` | Next.js App Router UI for admins, workers, and students. Calls only the Spring REST API for domain data. |
| REST API | `backend/` | `http://localhost:8080` | Spring Boot backend: authentication, authorization, CRUD, search, incident workflow, notifications, statistics, PDF/photo orchestration. |
| File service | `microservices/django-microservice/` | `http://localhost:8001` | Django service with two apps: `pdf_parser` generates incident report PDFs; `incident_photo` stores incident photos. |
| Domain database | MySQL | `localhost:3306` | Stores CampusTrack domain data. Flyway migrations in `backend/src/main/resources/db/migration` own the schema. |
| File storage | Supabase Storage | External | Buckets `PDFs` (generated reports) and `incident_pictures` (incident photos). |
| Django local database | SQLite (`src/db.sqlite3`) | Local file | Django's own local database. The current code does not store CampusTrack domain records there. |

The layout of the hosted deployment is described by the app's Privacy Policy page (`frontend/src/app/(main)/privacy-policy/page.tsx`): Vercel for the frontend, Render for the Spring backend and Django service, Aiven for MySQL, and Supabase for file storage. Those providers are not configured by files in this repository.

### Configuration defaults

- Spring local/dev config: `backend/src/main/resources/application.yaml`.
- Spring production profile: `backend/src/main/resources/application-prod.yaml`.
- Django config: read from environment variables in `microservices/django-microservice/src/core/settings.py`.
- Frontend API base URL: `NEXT_PUBLIC_API_URL` in `frontend/src/lib/api/api-client.ts`.

## 2. Runtime data flow

```text
Browser
  │  HTTPS / JSON + multipart
  ▼
Next.js frontend ──────────────► Spring Boot REST API ──────► MySQL
                                  │
                                  ├── POST /api/pdf-parser ──────────► Django /api/pdf-parser/create/ ──► Supabase bucket "PDFs"
                                  │
                                  └── incident photo operations ────► Django /api/incident-photo/... ─────► Supabase bucket "incident_pictures"

Browser ── image/PDF link returned by the backend ──► Supabase Storage URL
```

Key rules:

- The frontend never talks to MySQL or Django directly.
- The frontend gets the domain payload from Spring. For an incident photo, it asks Spring for a link and then loads the image from the returned URL.
- Spring calls Django with a JWT minted from the acting user. Django validates that JWT before serving PDF/photo routes.
- MySQL is the source of truth for CampusTrack domain data. Django's SQLite database is not used for incidents, users, assets, or notifications.

## 3. Authentication, tokens, and authorization

### Roles

Roles are stored as strings in `users.user_role` and represented by `UserRole`:

- `ADMIN` — manages campus records and users; can act on any incident.
- `WORKER` — inspects, approves, rejects, resolves, and unresolves incidents; manages maintenance records and status history through the API.
- `STUDENT` — can view campus reference data and report incidents; incident access is limited to reports they submitted.

### Login and token

`POST /api/auth/login` verifies the BCrypt password hash and returns a signed JWT. The current `JwtUtil` issues an HS256 token with:

| Claim | Meaning |
|---|---|
| `sub` | User ID as a decimal string. |
| `role` | `ADMIN`, `WORKER`, or `STUDENT`. |
| `tokenVersion` | Current `users.token_version` value. |
| `iss` | Configured issuer (`spring.jwt.issuer`). |
| `iat` | Issued-at time. |
| `exp` | Expiry; default lifetime is 86,400,000 ms (24 hours). |

The shared Django middleware also requires `exp`, `iss`, `sub`, and `role`. It does not read `tokenVersion`. The `tokenVersion` claim is a Spring-only invalidation mechanism.

### Spring request handling

- `JwtFilter` parses the bearer token, checks the issuer, checks the signature, and compares `tokenVersion` with the current value from `users`.
- If the token version is current, Spring creates an authentication with authority `ROLE_<role>` from the token.
- The role is carried by the token rather than reloaded from `users` on every request. Changing a user's role in the database does not invalidate their existing token.
- A successful password change increments `users.token_version`, so older tokens fail the Spring token-version check.
- Passwords are stored only as BCrypt hashes. Password change requires the current password.
- `POST /api/auth/register` always creates a `STUDENT` account. Admin-created accounts can use any role.

### Public routes and `dev-open`

`SecurityConfig` marks these as public:

- `/api/health`
- `/api/auth/register`
- `/api/auth/login`
- `/error`

`spring.application.security.dev-open` adds `DEV_OPEN_PATHS` at the URL layer. The base development config sets it to `true`; the production config defaults it to `false`. The list includes assets, buildings, incidents, incident status histories, maintenance records, NFC tags, notifications, rooms, worker specialties, and the PDF parser. Users, profiles, statistics, and auth are not in that list.

When a path is reachable through `dev-open`, method-level `@PreAuthorize` checks still run. See [USERS_PERMISSION.md](USERS_PERMISSION.md) for the current per-endpoint map.

### Rate limits

- Login: 10 POST requests per minute per client IP.
- Registration: 5 POST requests per minute per client IP.
- Django API: 30 requests per 60 seconds per JWT user ID by default (`RATE_LIMIT_REQUESTS`, `RATE_LIMIT_WINDOW_SECONDS`).

Exceeded limits return HTTP 429. Django also sends `Retry-After`.

### Frontend session

- The client stores the token in `localStorage`, with fallback support in `sessionStorage` when code calls `login` with `rememberMe: false`.
- The API client reads the token, sends `Authorization: Bearer <token>`, and clears the session/redirects to `/login` on HTTP 401 (except for login and change-password calls).
- Role guarding is a client-side UX guard: role layouts call `useRoleGuard`, which loads `/api/profile/me` and redirects to the user's role home. Backend authorization remains the security boundary.

## 4. Incident workflow

### Creation

`POST /api/incidents` is `multipart/form-data` with:

- `incident`: JSON matching `CreateIncidentRequestDto`.
- `image`: a required JPEG, PNG, or WebP photo.

Current creation rules:

- `roomId`, `assetId`, `category`, `safetyHazard`, and `operationalImpact` are required by the DTO. The current UI also requires an asset and a photo. Although the database allows `incidents.asset_id` to be `NULL`, the current API cannot create an asset-less incident.
- The authenticated user's ID is used as `reportedById` unless the request supplies one. Only an `ADMIN` may supply another user; workers and students may only report for themselves.
- If `description` is blank/missing, the backend stores `No description provided`. If `affectedArea` is missing, it stores `1`.
- The incident number is initialized as a temporary UUID-based value, saved, then replaced with `INC-<year>-<six-digit id>`.
- The photo is uploaded to Django/Supabase before the incident row is saved. If the database transaction rolls back, Spring attempts to delete the uploaded photo.
- The priority is calculated from the current form values and related room/asset criticality.
- If the incident has an asset, Spring tries to auto-assign an available worker whose specialty matches `assets.specialty`. Candidates must have `UserRole.WORKER`, `user_profiles.available = true`, and the same specialty. Selection prefers workers who have never been assigned (`lastAssignedAt` null), then the oldest `lastAssignedAt`, then the lowest user ID. A successful auto-assignment sets the incident status to `ASSIGNED`, records `assignedAt`, updates the worker's `lastAssignedAt`, and creates an `INCIDENT_ASSIGNED` notification.
- Without a matching available worker, the incident remains `REPORTED` and unassigned.

### Status values

`IncidentStatus` currently contains:

```text
REPORTED, INSPECTING, REJECTED, PENDING_REVIEW, DECLINED,
APPROVED, ASSIGNED, IN_PROGRESS, UNRESOLVED, RESOLVED
```

The backend does not enforce a transition graph. An admin can set any status through `PATCH /api/incidents/{id}`. The role-specific actions exposed by the worker UI are the practical transition guide:

```text
REPORTED ──Inspect──► PENDING_REVIEW ──Approve──► APPROVED ──Resolve──► RESOLVED
ASSIGNED ──Inspect──► PENDING_REVIEW                │
INSPECTING / IN_PROGRESS ──Inspect──► PENDING_REVIEW └─Unresolve + reason──► UNRESOLVED ──Resolve──► RESOLVED

Any inspectable state or PENDING_REVIEW ──Reject + reason──► REJECTED
```

The worker UI treats `REPORTED`, `ASSIGNED`, `INSPECTING`, and `IN_PROGRESS` as inspectable; `PENDING_REVIEW` as approvable/rejectable; `APPROVED` as unresolvable/resolvable; and `UNRESOLVED` as resolvable. `DECLINED` exists in the enum and is selectable in admin forms/search, but the current UI has no dedicated action for it.

Status side effects in `IncidentService`:

- Moving to `PENDING_REVIEW` records `inspectedBy = requester` and `inspectedAt = now`.
- Moving to `APPROVED` records `approvedAt = now`.
- Moving to `RESOLVED` records `resolvedAt = now` and, if `reportLink` is null, attempts PDF generation.
- Moving to `REJECTED` requires a non-blank `rejectionReason`; moving to a different status clears `rejectionReason`.
- Moving to `UNRESOLVED` requires a non-blank `unresolvedReason`.
- A status change creates notifications for the reporter: `INCIDENT_PENDING_REVIEW`, `INCIDENT_APPROVED`, `INCIDENT_REJECTED`, `INCIDENT_RESOLVED`, or `INCIDENT_UNRESOLVED`. Changing only `assignedToId` creates `INCIDENT_ASSIGNED` for the assigned worker.
- Priority is recalculated on every update.

`PATCH` is partial. Only non-null fields are applied. Assigning an incident (`assignedToId`) sets status to `ASSIGNED` when the current status is `REPORTED`, `PENDING_REVIEW`, or `APPROVED`; it does not overwrite other statuses.

### Priority calculation

`IncidentService.calculatePriority` uses:

| Input | Points |
|---|---|
| `safetyHazard = true` | 3 |
| `operationalImpact = true` | 2 |
| `affectedArea` 6–20 | 1 |
| `affectedArea` 21–50 | 2 |
| `affectedArea` over 50 | 3 |
| Room criticality `NORMAL` / `HIGH` / `CRITICAL` | 1 / 3 / 5 |
| Asset criticality `NORMAL` / `HIGH` / `CRITICAL` (when an asset is linked) | 1 / 3 / 5 |
| Low criticality | 0 |

The priority is:

- **CRITICAL** immediately when `category == SAFETY_HAZARD` and `safetyHazard == true`, regardless of score.
- Otherwise **LOW** for score ≤ 3, **MEDIUM** for ≤ 7, **HIGH** for ≤ 12, and **CRITICAL** above 12.

## 5. Photos and generated PDFs

### Incident photos

- Required on incident creation, with a 5 MB limit and JPEG/PNG/WebP content types.
- Spring forwards the multipart `image` part to Django; Django checks file signatures before uploading.
- The stored value in `incidents.photo_path` is the Django/Supabase filename, not the browser's original filename.
- Authenticated users with incident access call `GET /api/incidents/{id}/photo`; Spring asks Django for the storage link and returns `{ filename, link }`.
- Deleting an incident deletes its photo through Django.
- Bucket name used by Django: `incident_pictures`.

### Incident report PDF

- Created when an incident becomes `RESOLVED`, if it does not already have a report link.
- Failure to generate a report is logged and does not block resolving the incident. A later `PATCH` while the incident remains `RESOLVED` and has no report link retries generation.
- Spring sends `POST /api/pdf-parser/create/` to Django with a report payload assembled from the incident, room/building, reporter, optional assignee, and acting user.
- Django renders the HTML template, prints it with Playwright Chromium to A4, uploads it to the `PDFs` bucket, and returns `{ filename, link }`.
- Spring stores the link in `incidents.report_link` and appends a `download=<incident-number>.pdf` query parameter for the UI's "Download PDF" link.
- The UI currently shows that link for workers when it is present.

The PDF payload and Django contract are described in [MICROSERVICE_GUIDE.md](MICROSERVICE_GUIDE.md).

## 6. Notifications, status history, and statistics

- Notifications are stored per user and may reference an incident. They are generated for assignment and selected status transitions, as listed above.
- Users can list only their own notifications through the API; admins can access individual notifications through the role/ownership check.
- `incident_status_history` has a full CRUD API for admins/workers, but `IncidentService` does not insert history rows automatically. Current incident status changes therefore do not populate that table.
- `GET /api/statistics` returns building, room, asset, incident, and user totals.
- `GET /api/statistics/worker` returns counts for incidents assigned to the authenticated user: assigned, for inspection, pending review, approved, unresolved, resolved, and rejected.
- `UserProfile.available` and `lastAssignedAt` support worker availability and least-recently-assigned selection.
- `worker_specialties` stores a many-to-many-style set of `(user_id, specialty)` pairs. The admin user form currently manages one specialty per worker, but the API and schema allow multiple.

## 7. Security boundaries and implementation notes

These notes describe present behavior; they are not a substitute for a security review.

- Student incident list/search are scoped in `IncidentService` to incidents reported by that student. Admin and worker accounts can retrieve all incidents from the API. The worker UI narrows its list by passing `assignedToId`, but that is not a backend restriction.
- Backend incident permissions already restrict edit/delete for non-admins, but the worker/student UI does not expose all backend-allowed edits.
- The JWT role is trusted from the token until it expires. Role changes in the database do not bump `tokenVersion`.
- Django validates the token signature/issuer/expiry and required claims, but not `tokenVersion`. A token invalidated for Spring can still satisfy Django's JWT check until it expires.
- The current incident API requires an asset and a photo on creation even though the schema/docs allow an optional asset.
- Status transitions are not enforced as a state machine by the backend. The transition outline in this document is the behavior exposed by the worker UI.
- Django obtains file links with Supabase `get_public_url()` for both photos and PDFs. Bucket-level privacy/authorization policy is configured outside this repository.
- `Incident` has schema fields `asset_functional`, `reviewed_by`, and `reviewed_at` that are not currently set or returned by the incident service/DTO. The status history table is likewise not written by the incident service.

## 8. Related documentation

- [API_REFERENCE.md](API_REFERENCE.md) — endpoint catalog and payload conventions.
- [FRONTEND_GUIDE.md](FRONTEND_GUIDE.md) — routes, role screens, and client-side architecture.
- [MICROSERVICE_GUIDE.md](MICROSERVICE_GUIDE.md) — Django API and storage integration.
- [DATABASE_DESIGN.md](DATABASE_DESIGN.md) — current schema and migrations.
- [USERS_PERMISSION.md](USERS_PERMISSION.md) — authorization matrix.
- [DEVELOPMENT_SETUP.md](DEVELOPMENT_SETUP.md) — local run order and environments.
