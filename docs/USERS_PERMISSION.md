# User Permissions

Authorization map for controllers in `backend/src/main/java/com/jabai/campustrack/Controllers`. This document reflects the current `@PreAuthorize` annotations and the URL rules in `Securities/SecurityConfig.java`.

Last reviewed: 2026-12-20.

## How authorization works

- `@EnableMethodSecurity` activates `@PreAuthorize` checks.
- `hasRole('X')` requires role `X`; `hasAnyRole(...)` accepts any listed role. Roles are the `UserRole` values `ADMIN`, `WORKER`, and `STUDENT`.
- The JWT subject (`authentication.name`) is the user ID string. `@PreAuthorize` expressions that check ownership call service methods such as `@incidentService.isOwner(#id, authentication.name)`.
- Every request requires authentication unless its path is in `PUBLIC_PATHS` or its path is opened by the `spring.application.security.dev-open` setting.
- Public paths: `/api/health`, `POST /api/auth/register`, `POST /api/auth/login`, and `/error`.
- When `spring.application.security.dev-open=true`, `DEV_OPEN_PATHS` permits those URL paths at the URL authorization layer. Method-level `@PreAuthorize` checks still apply.
- A route with no `@PreAuthorize` has no role-specific method check. Outside public/dev-open paths, it still requires an authenticated request.
- Some routes are further restricted by service code. For example, incident listing/search limits Student accounts to incidents they reported, even though the controller's method-level annotation allows all three roles.
- The role used by Spring Security comes from the JWT `role` claim, not from a fresh `users` lookup per request. A role change is reflected only in tokens issued after the change.

### Development-open paths

`DEV_OPEN_PATHS` currently contains:

```text
/api/assets/**
/api/buildings/**
/api/incidents/**
/api/incident-status-histories/**
/api/maintenance-records/**
/api/nfc-tags/**
/api/notifications/**
/api/rooms/**
/api/worker-specialties/**
/api/pdf-parser/**
```

The base development configuration sets `dev-open: true`; the production configuration defaults it to `false`. These paths are not public by default when dev-open is false.

## Controller permissions

### Health — `/api/health`

| Method | Route | Permission |
|---|---|---|
| GET | `/api/health` | Public; returns `{ "message": "Ok!" }` |
| HEAD | `/api/health` | Public |

### Authentication — `/api/auth`

| Method | Route | Permission |
|---|---|---|
| POST | `/api/auth/register` | Public; always creates a `STUDENT` |
| POST | `/api/auth/login` | Public |

The previous `*-only-test` routes are not present in the current `AuthController`.

### Profile — `/api/profile`

| Method | Route | Permission |
|---|---|---|
| GET | `/api/profile/me` | Any authenticated user; operates on the authenticated user's own record |
| PATCH | `/api/profile/me` | Any authenticated user; operates on the authenticated user's own record |
| PATCH | `/api/profile/me/availability` | `ADMIN` or `WORKER`; operates on the authenticated user's own record |
| PATCH | `/api/profile/me/change-password` | Any authenticated user; operates on the authenticated user's own record |
| DELETE | `/api/profile/me` | Any authenticated user; deletes the authenticated user's own account |

These routes have no method-level role check except availability. They derive the user ID from the authenticated principal.

### Users — `/api/users`

| Method | Route | Permission |
|---|---|---|
| POST | `/api/users` | `ADMIN` |
| GET | `/api/users` | `ADMIN` |
| GET | `/api/users/search` | `ADMIN` |
| GET | `/api/users/{id}` | `ADMIN` |
| PATCH | `/api/users/{id}` | `ADMIN` |
| DELETE | `/api/users/{id}` | `ADMIN` |

### Buildings — `/api/buildings`

| Method | Route | Permission |
|---|---|---|
| POST | `/api/buildings` | `ADMIN` |
| GET | `/api/buildings` | Any authenticated user; no method-level role check |
| GET | `/api/buildings/search` | Any authenticated user; no method-level role check |
| GET | `/api/buildings/{id}` | Any authenticated user; no method-level role check |
| PATCH | `/api/buildings/{id}` | `ADMIN` |
| DELETE | `/api/buildings/{id}` | `ADMIN` |

### Rooms — `/api/rooms`

| Method | Route | Permission |
|---|---|---|
| POST | `/api/rooms` | `ADMIN` |
| GET | `/api/rooms` | Any authenticated user; no method-level role check |
| GET | `/api/rooms/search` | Any authenticated user; no method-level role check |
| GET | `/api/rooms/{id}` | Any authenticated user; no method-level role check |
| PATCH | `/api/rooms/{id}` | `ADMIN` |
| DELETE | `/api/rooms/{id}` | `ADMIN` |

### Assets — `/api/assets`

| Method | Route | Permission |
|---|---|---|
| POST | `/api/assets` | `ADMIN` |
| GET | `/api/assets` | Any authenticated user; no method-level role check |
| GET | `/api/assets/search` | Any authenticated user; no method-level role check |
| GET | `/api/assets/{id}` | Any authenticated user; no method-level role check |
| PATCH | `/api/assets/{id}` | `ADMIN` |
| DELETE | `/api/assets/{id}` | `ADMIN` |

### NFC tags — `/api/nfc-tags`

| Method | Route | Permission |
|---|---|---|
| POST | `/api/nfc-tags` | `ADMIN` |
| GET | `/api/nfc-tags` | Any authenticated user; no method-level role check |
| GET | `/api/nfc-tags/search` | Any authenticated user; no method-level role check |
| GET | `/api/nfc-tags/{id}` | Any authenticated user; no method-level role check |
| PATCH | `/api/nfc-tags/{id}` | `ADMIN` |
| DELETE | `/api/nfc-tags/{id}` | `ADMIN` |

### Maintenance records — `/api/maintenance-records`

| Method | Route | Permission |
|---|---|---|
| POST | `/api/maintenance-records` | `ADMIN` or `WORKER` |
| GET | `/api/maintenance-records` | `ADMIN` or `WORKER` |
| GET | `/api/maintenance-records/search` | `ADMIN` or `WORKER` |
| GET | `/api/maintenance-records/{id}` | `ADMIN` or `WORKER` |
| PATCH | `/api/maintenance-records/{id}` | `ADMIN` or `WORKER` |
| DELETE | `/api/maintenance-records/{id}` | `ADMIN` |

### Incidents — `/api/incidents`

| Method | Route | Permission |
|---|---|---|
| POST | `/api/incidents` | `ADMIN`; or `WORKER`/`STUDENT` when `reportedById` is null or equals the authenticated user ID. Multipart with required photo. |
| GET | `/api/incidents` | `ADMIN`, `WORKER`, or `STUDENT`; service scopes `STUDENT` to incidents they reported |
| GET | `/api/incidents/search` | `ADMIN`, `WORKER`, or `STUDENT`; service scopes `STUDENT` to incidents they reported |
| GET | `/api/incidents/{id}` | `ADMIN`/`WORKER`; or `STUDENT` when `incidentService.isOwner(id, authentication.name)` |
| GET | `/api/incidents/{id}/photo` | `ADMIN`/`WORKER`; or `STUDENT` when `incidentService.isOwner(id, authentication.name)` |
| PATCH | `/api/incidents/{id}` | `ADMIN`; or `WORKER`/`STUDENT` when `request.assignedToId == null` and either `isOwner(id, authentication.name)` or `isAssignedWorker(id, authentication.name)` |
| DELETE | `/api/incidents/{id}` | `ADMIN`; or `WORKER`/`STUDENT` when `isOwner(id, authentication.name)` |

Ownership notes:

- `isOwner` compares the JWT user ID with `incidents.reported_by`.
- `isAssignedWorker` compares it with `incidents.assigned_to`.
- Non-admin updates cannot contain `assignedToId`; only an admin can assign/reassign.
- A Student owner can update an incident through the API even though the current Student UI only exposes viewing and creating.
- An assigned Worker can patch an incident they are assigned to, but deleting requires being the reporter or an admin.
- Worker and Admin list/search calls return all incidents unless a filter such as `assignedToId` is supplied by the caller. The Worker UI always sends `assignedToId` for the current user.

### Notifications — `/api/notifications`

| Method | Route | Permission |
|---|---|---|
| GET | `/api/notifications` | `ADMIN`, `WORKER`, or `STUDENT`; service restricts results to the authenticated user |
| GET | `/api/notifications/unread-count` | `ADMIN`, `WORKER`, or `STUDENT`; counts the authenticated user's unread notifications |
| GET | `/api/notifications/{id}` | `ADMIN`, or the notification owner via `notificationService.isOwner` |
| PATCH | `/api/notifications/{id}` | `ADMIN`, or the notification owner via `notificationService.isOwner` |

The list endpoints always operate on the authenticated user's own notifications, including for admins. Individual GET/PATCH additionally allow an admin to read/update another user's notification by ID.

### Statistics — `/api/statistics`

| Method | Route | Permission |
|---|---|---|
| GET | `/api/statistics` | Any authenticated user; no method-level role check |
| GET | `/api/statistics/worker` | Any authenticated user; no method-level role check; counts are scoped to the authenticated user's ID |

These paths are not listed in `DEV_OPEN_PATHS`. The frontend displays the admin totals on the admin dashboard and worker totals on the worker dashboard, but the API itself does not enforce `ADMIN`/`WORKER` for these routes.

### Worker specialties — `/api/worker-specialties`

| Method | Route | Permission |
|---|---|---|
| POST | `/api/worker-specialties` | `ADMIN` |
| GET | `/api/worker-specialties` | Any authenticated user; no method-level role check |
| GET | `/api/worker-specialties/search` | Any authenticated user; no method-level role check |
| GET | `/api/worker-specialties/{userId}/{specialty}` | Any authenticated user; no method-level role check |
| PATCH | `/api/worker-specialties/{userId}/{specialty}` | `ADMIN` |
| DELETE | `/api/worker-specialties/{userId}/{specialty}` | `ADMIN` |

### Incident status history — `/api/incident-status-histories`

| Method | Route | Permission |
|---|---|---|
| POST | `/api/incident-status-histories` | `ADMIN` or `WORKER` |
| GET | `/api/incident-status-histories` | `ADMIN` or `WORKER` |
| GET | `/api/incident-status-histories/search` | `ADMIN` or `WORKER` |
| GET | `/api/incident-status-histories/{id}` | `ADMIN` or `WORKER` |
| PATCH | `/api/incident-status-histories/{id}` | `ADMIN` or `WORKER` |
| DELETE | `/api/incident-status-histories/{id}` | `ADMIN` |

These routes manage history rows directly. They are not called automatically by incident status changes.

### PDF parser — `/api/pdf-parser`

| Method | Route | Permission |
|---|---|---|
| POST | `/api/pdf-parser` | Any authenticated user; no method-level role check |

When `spring.application.security.dev-open=true`, this path is also in `DEV_OPEN_PATHS` and may pass URL-level authorization without authentication. Method-level rules still apply.

## Notes

- GET routes without a method-level role check have no controller-level role restriction. The global authentication rule still applies unless the route is public/dev-open.
- `DEV_OPEN_PATHS` includes assets, buildings, incidents, incident status histories, maintenance records, NFC tags, notifications, rooms, worker specialties, and the PDF parser. It does not include auth, profile, users, statistics, or health (health is public).
- Role and ownership checks above describe the current annotations. They do not imply additional data filtering unless the annotation or service code performs it.
- Token invalidation for password changes is enforced by Spring's token-version check. The Django service checks the shared JWT signature/required claims but not the token version.
