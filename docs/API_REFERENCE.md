# API Reference

REST API for the CampusTrack Spring Boot backend. The controller classes in `backend/src/main/java/com/jabai/campustrack/Controllers` and the DTOs in `DTOs/Requests` and `DTOs/Responses` are the source of truth for this reference.

Base URL (local): `http://localhost:8080`

Django's PDF/photo endpoints are documented separately in [MICROSERVICE_GUIDE.md](MICROSERVICE_GUIDE.md). This document covers the Spring API the frontend calls.

Last reviewed: 2026-12-20.

## Conventions

- Requests and responses use JSON unless noted.
- Entity create/update request DTOs use JSON bodies. Incident creation is the exception: it is `multipart/form-data`.
- All routes except the public routes require `Authorization: Bearer <token>`.
- Updates use `PATCH`; the backend has no entity `PUT` endpoints.
- Missing resource IDs return HTTP 404.
- Successful deletes return HTTP 204 with no body.
- Entity controllers return HTTP 201 for create, 200 for read/update, and 404 for not found.
- Enum values are case-sensitive uppercase strings matching the Java enums.
- Date-only search filters use ISO `YYYY-MM-DD`. Timestamps are ISO local date-time strings (for example `2026-12-20T14:30:00`).
- Errors use a one-field JSON object:

```json
{ "message": "Human-readable error message" }
```

### Authentication header

```http
Authorization: Bearer <JWT>
```

Public paths are `GET/HEAD /api/health`, `POST /api/auth/register`, `POST /api/auth/login`, and `/error`. The dev profile also opens the paths listed in [USERS_PERMISSION.md](USERS_PERMISSION.md).

### Pagination

- Request query parameters: `page` (1-based) and `size` (default 20, maximum 50).
- The HTTP client must send `page=1` for the first page.
- Responses serialize Spring's page object through its page DTO as `content` plus a `page` metadata object:

```json
{
  "content": [],
  "page": {
    "size": 20,
    "number": 0,
    "totalElements": 0,
    "totalPages": 0
  }
}
```

`page.number` in the response is Spring's internal page number, which is 0-based (the first page is `number: 0`). It is not automatically shifted by `spring.data.web.pageable.one-indexed-parameters`; that property controls request parsing. The frontend keeps its own 1-based page counter and does not rely on `page.number`.

- `sort` is accepted as a standard Spring Data pageable parameter, for example `sort=createdAt,desc`.
- The UI uses 10 items per page by default in its own API modules and 20 as the controller fallback.

### Search endpoints

Most entity controllers provide a separate `GET /search` endpoint instead of accepting filters on the base path (notifications are the exception: they accept `type`/`read` filters on `GET /api/notifications`). Filters are query parameters; omitted filters are skipped. Date ranges are inclusive of the whole `from` day and the whole `to` day where a `to` date is supported.

## Endpoint overview

Permission column summarizes the method-level rule. Some routes also have service-level scoping or ownership checks. See [USERS_PERMISSION.md](USERS_PERMISSION.md) for the complete matrix.

### Health and authentication

| Method | Path | Permission | Description |
|---|---|---|---|
| GET, HEAD | `/api/health` | Public | Health check. GET returns `{ "message": "Ok!" }`. |
| POST | `/api/auth/register` | Public | Create a `STUDENT` account. Returns 201. |
| POST | `/api/auth/login` | Public | Authenticate and return a JWT. |

### Profile

| Method | Path | Permission | Description |
|---|---|---|---|
| GET | `/api/profile/me` | Authenticated | Current user's account, role, and profile. |
| PATCH | `/api/profile/me` | Authenticated | Update the current user's profile. |
| PATCH | `/api/profile/me/availability` | `ADMIN`, `WORKER` | Set worker availability. |
| PATCH | `/api/profile/me/change-password` | Authenticated | Change password; increments token version. |
| DELETE | `/api/profile/me` | Authenticated | Delete the current user's account. Returns 204. |

### Users (admin management)

| Method | Path | Permission | Description |
|---|---|---|---|
| POST | `/api/users` | `ADMIN` | Create an account with a role. |
| GET | `/api/users` | `ADMIN` | List users. |
| GET | `/api/users/search` | `ADMIN` | Search users. |
| GET | `/api/users/{id}` | `ADMIN` | Read one user. |
| PATCH | `/api/users/{id}` | `ADMIN` | Update a user/profile; optional password/role changes. |
| DELETE | `/api/users/{id}` | `ADMIN` | Delete a user. Returns 204. |

### Buildings, rooms, assets, and NFC tags

For each resource, GET routes are available to any authenticated user; create, patch, and delete are `ADMIN`.

| Resource | Base path | Search filters | Create/update highlights |
|---|---|---|---|
| Buildings | `/api/buildings` | `name`, `from`, `to` | `name` (create/update required, max 100). |
| Rooms | `/api/rooms` | `buildingId`, `roomNumber`, `capacity`, `roomType`, `criticality`, `from`, `to` | Create: `buildingId`, `roomNumber`, `capacity > 0`, `roomType`, `criticality`. Update: same fields optional. |
| Assets | `/api/assets` | `id`, `roomId`, `name`, `brand`, `model`, `serialNumber`, `category`, `status`, `condition`, `criticality`, `from`, `to` | Create: `roomId`, `name`, `category`, `status`, `condition`, `criticality`; optional `brand`, `model`, `serialNumber`, `specialty`. Update: same fields optional. |
| NFC tags | `/api/nfc-tags` | `assetId`, `uid`, `status`, `from`, `to` | Create: `assetId`, `uid`, `status`. Update: optional `assetId`, `uid`, and `nfcTagStatus` (the update field is named `nfcTagStatus`, not `status`). |

Asset response fields include `specialty`. If asset creation omits `specialty`, the service derives it from the category (`COMPUTER`/`NETWORK_EQUIPMENT` → `NETWORK_IT`, projector/lab/office equipment → `EQUIPMENT`, air conditioner → `HVAC`, furniture → `FURNITURE`, electrical equipment → `ELECTRICAL`, otherwise `GENERAL`).

### Incidents

| Method | Path | Permission | Description |
|---|---|---|---|
| POST | `/api/incidents` | `ADMIN`; `WORKER`/`STUDENT` for their own reporter ID | Create an incident with required photo. Multipart. Returns 201. |
| GET | `/api/incidents` | `ADMIN`, `WORKER`, `STUDENT` | List incidents. Students see only their own. |
| GET | `/api/incidents/search` | `ADMIN`, `WORKER`, `STUDENT` | Search incidents. Students see only their own. |
| GET | `/api/incidents/{id}` | `ADMIN`/`WORKER`, or the reporting `STUDENT` | Read one incident. |
| GET | `/api/incidents/{id}/photo` | `ADMIN`/`WORKER`, or the reporting `STUDENT` | Get `{ filename, link }` for the incident photo. |
| PATCH | `/api/incidents/{id}` | `ADMIN`; non-admins only when `assignedToId` is absent and they are the owner or assigned worker | Partial update. |
| DELETE | `/api/incidents/{id}` | `ADMIN`, or the owner (worker/student) | Delete incident and its photo. Returns 204. |

#### Create incident

Content type: `multipart/form-data`.

| Part | Content | Required |
|---|---|---|
| `incident` | JSON matching the create request below | Yes |
| `image` | JPEG, PNG, or WebP image, max 5 MB | Yes |

Create request fields:

| Field | Type | Required | Notes |
|---|---|---|---|
| `roomId` | number | Yes | Must exist. |
| `assetId` | number | Yes | Must exist; current API requires an asset. Room and asset should belong together in the UI. |
| `category` | `IncidentCategory` | Yes | |
| `description` | string | No | Blank/missing becomes `No description provided`. |
| `safetyHazard` | boolean | Yes | |
| `operationalImpact` | boolean | Yes | |
| `affectedArea` | integer | No | Minimum 1; missing becomes 1. |
| `reportedById` | number | No | Defaults to the authenticated user. Only an admin may report for someone else. |

The response is the full incident shape with `id`, `incidentNumber`, `createdAt`, priority, status, reporter, room, asset, assignment, photo path, and workflow fields.

#### Search incidents

Query filters: `from`, `to`, `assetId`, `roomId`, `reportedById`, `assignedToId`, `incidentNumber`, `description` (keyword search), `safetyHazard`, `operationalImpact`, `affectedArea`, `category`, `priority`, `status`. Pagination uses `page` and `size`. Students are always scoped to `reportedById = their user ID` by the service.

#### Update incident

All fields are optional; only non-null values are applied:

| Field | Type | Notes |
|---|---|---|
| `roomId` | number | Reassign room. |
| `assetId` | number | Reassign asset. |
| `reportedById` | number | Reassign reporter (admin use). |
| `assignedToId` | number | Assign worker. Non-admin requests containing this field fail the `@PreAuthorize` check. |
| `category` | `IncidentCategory` | |
| `status` | `IncidentStatus` | Records workflow timestamps and notifications. |
| `incidentNumber` | string | Max 50; duplicates rejected. |
| `description` | string | |
| `safetyHazard` | boolean | |
| `operationalImpact` | boolean | |
| `affectedArea` | integer | |
| `resolvedAt` | date-time | Direct override; resolving by status also sets it. |
| `rejectionReason` | string | Required when `status=REJECTED`; max 500. |
| `unresolvedReason` | string | Required when `status=UNRESOLVED`; max 500. |

The incident response contains these workflow fields: `assigned`, `assignedToId`, `assignedAt`, `inspectedBy`, `inspectedAt`, `approvedAt`, `rejectionReason`, `unresolvedReason`, `resolvedAt`, `photoPath`, and `reportLink`. `photoPath` is the stored filename; use the photo endpoint for a link.

#### Incident response shape (selected fields)

```json
{
  "id": 12,
  "createdAt": "2026-12-20T10:15:30",
  "resolvedAt": null,
  "room": { "id": 3, "roomNumber": "204", "building": { "id": 1, "name": "Main Building" } },
  "roomId": null,
  "reportedBy": { "id": 5, "email": "student@example.com", "userRole": "STUDENT", "profile": {} },
  "reportedById": null,
  "asset": { "id": 8, "name": "Projector", "specialty": "EQUIPMENT" },
  "assetId": null,
  "assigned": null,
  "assignedToId": null,
  "assignedAt": null,
  "incidentNumber": "INC-2026-000012",
  "description": "Projector does not power on.",
  "photoPath": "1734680000-ab12cd34.webp",
  "reportLink": null,
  "safetyHazard": false,
  "operationalImpact": true,
  "affectedArea": 40,
  "category": "EQUIPMENT_FAILURE",
  "priority": "MEDIUM",
  "status": "ASSIGNED",
  "inspectedBy": null,
  "inspectedAt": null,
  "approvedAt": null,
  "rejectionReason": null,
  "unresolvedReason": null
}
```

The `roomId`/`reportedById` fields are populated on the flat constructor and the nested `room`/`reportedBy` objects are populated on the response builder; do not assume both forms are always present.

### Maintenance records

| Method | Path | Permission |
|---|---|---|
| POST | `/api/maintenance-records` | `ADMIN`, `WORKER` |
| GET | `/api/maintenance-records` | `ADMIN`, `WORKER` |
| GET | `/api/maintenance-records/search` | `ADMIN`, `WORKER` |
| GET | `/api/maintenance-records/{id}` | `ADMIN`, `WORKER` |
| PATCH | `/api/maintenance-records/{id}` | `ADMIN`, `WORKER` |
| DELETE | `/api/maintenance-records/{id}` | `ADMIN` |

Create fields: `incidentId`, `userId`, `action` (max 100), `status` (`MaintenanceRecordStatus`), optional `remarks`, optional `completedAt`. Update fields are the same optional fields. Search filters: `incidentId`, `userId`, `action`, `remarks`, `status`, `completedFrom`, `completedTo`.

The response includes the record plus nested `incident` and `user` objects.

### Notifications

| Method | Path | Permission | Notes |
|---|---|---|---|
| GET | `/api/notifications` | Authenticated | Current user's notifications only. Filters `type`, `read`; default sort is newest first. |
| GET | `/api/notifications/unread-count` | Authenticated | Returns `{ "unreadCount": n }`. |
| GET | `/api/notifications/{id}` | `ADMIN` or notification owner | Reads one notification. |
| PATCH | `/api/notifications/{id}` | `ADMIN` or notification owner | Body `{ "read": true }` or `{ "read": false }`. |

Notification response fields: `id`, `createdAt`, `userId`, `incidentId`, `type`, `message`, `readAt`. A notification is unread when `readAt` is null.

### Incident status history

| Method | Path | Permission |
|---|---|---|
| POST | `/api/incident-status-histories` | `ADMIN`, `WORKER` |
| GET | `/api/incident-status-histories` | `ADMIN`, `WORKER` |
| GET | `/api/incident-status-histories/search` | `ADMIN`, `WORKER` |
| GET | `/api/incident-status-histories/{id}` | `ADMIN`, `WORKER` |
| PATCH | `/api/incident-status-histories/{id}` | `ADMIN`, `WORKER` |
| DELETE | `/api/incident-status-histories/{id}` | `ADMIN` |

Create fields: `incidentId`, optional `fromStatus`, `toStatus` (required), `changedById` (required). Update fields are all optional. Search filters: `incidentId`, `fromStatus`, `toStatus`, `changedById`, `changedFrom`, `changedTo`.

These endpoints manage history rows directly. Increasing an incident's status through `/api/incidents` does not automatically insert a history row.

### Worker specialties

| Method | Path | Permission |
|---|---|---|
| POST | `/api/worker-specialties` | `ADMIN` |
| GET | `/api/worker-specialties` | Authenticated |
| GET | `/api/worker-specialties/search` | Authenticated |
| GET | `/api/worker-specialties/{userId}/{specialty}` | Authenticated |
| PATCH | `/api/worker-specialties/{userId}/{specialty}` | `ADMIN` |
| DELETE | `/api/worker-specialties/{userId}/{specialty}` | `ADMIN` |

Create body: `{ "userId": 2, "specialty": "HVAC" }`. Search filters: `userId`, `specialty`. Update body: `{ "specialty": "PLUMBING" }`; this changes the composite primary key by replacing the old specialty. Response fields: `userId`, `specialty`. Duplicate `(userId, specialty)` pairs return 409.

### Statistics

| Method | Path | Permission | Response |
|---|---|---|---|
| GET | `/api/statistics` | Authenticated (no method-level role check) | `{ "buildings": n, "rooms": n, "assets": n, "incidents": n, "users": n }` |
| GET | `/api/statistics/worker` | Authenticated (no method-level role check) | `{ "assigned": n, "forInspection": n, "pendingReview": n, "approved": n, "unresolved": n, "resolved": n, "rejected": n }` |

`forInspection` counts incidents assigned to the user with status `REPORTED`, `ASSIGNED`, `INSPECTING`, or `IN_PROGRESS`.

### PDF parser forwarding

| Method | Path | Permission | Body |
|---|---|---|---|
| POST | `/api/pdf-parser` | Authenticated (no method-level role check) | `PdfParserRequestDto` JSON |

This endpoint forwards the payload to Django's `POST /api/pdf-parser/create/` using the caller's `Authorization` header and returns Django's `{ filename, link }` response. See [MICROSERVICE_GUIDE.md](MICROSERVICE_GUIDE.md) for the full request schema.

## Auth payloads

### Register

```json
{
  "firstName": "Jane",
  "middleName": "M.",
  "lastName": "Doe",
  "suffix": "Jr.",
  "phone": "09171234567",
  "studentNumber": "2026-0001",
  "department": "COLLEGE_OF_COMPUTER_STUDIES",
  "email": "jane@example.com",
  "password": "secure-password",
  "passwordConfirmation": "secure-password"
}
```

`firstName`, `lastName`, `email`, `password`, and `passwordConfirmation` are required. Passwords must be at least 8 characters and must match. Email and student number are unique. Public registration always creates a `STUDENT`; it does not accept a role.

### Login

```json
{
  "email": "jane@example.com",
  "password": "secure-password"
}
```

Response:

```json
{
  "message": "Login success!",
  "email": "jane@example.com",
  "token": "<JWT>"
}
```

Invalid credentials return 401 with `{ "message": "Your email or password is incorrect." }`.

## Profile payloads

Update profile accepts optional `email`, `firstName`, `middleName`, `lastName`, `suffix`, `phone`, `studentNumber`, `department`, `avatarPath`. Once a student number is set, a change to a different value is rejected with 409. Email and student number duplicates are rejected.

Change password:

```json
{
  "currentPassword": "old-password",
  "password": "new-password",
  "passwordConfirmation": "new-password"
}
```

A successful password change increments the user's token version, invalidating older tokens for the Spring API. The response is a user profile DTO.

Availability: `{ "available": true }`. Only `ADMIN` and `WORKER` can call this route.

## Admin user payloads

Create user requires `firstName`, `lastName`, `email`, `password`, `userRole`; optional `middleName`, `suffix`, `phone`, `studentNumber`, `department`, `available`. Update user accepts optional `userRole`, `firstName`, `middleName`, `lastName`, `suffix`, `phone`, `password`, `available`, `lastAssignedAt`. Changing a password via admin update also increments token version.

Search filters: `firstName`, `lastName`, `email`, `userRole`, `studentNumber`, `department`, `from`, `to`.

Worker specialty is not a field on these user DTOs; the admin UI saves it through `/api/worker-specialties`.

## Enumerations

| Enum | Values |
|---|---|
| `UserRole` | `ADMIN`, `WORKER`, `STUDENT` |
| `Department` | `COLLEGE_OF_ARTS_AND_SCIENCES`, `COLLEGE_OF_EDUCATION`, `COLLEGE_OF_BUSINESS_AND_ACCOUNTANCY`, `COLLEGE_OF_ENGINEERING`, `COLLEGE_OF_COMPUTER_STUDIES`, `COLLEGE_OF_CRIMINAL_JUSTICE_EDUCATION`, `COLLEGE_OF_NURSING`, `COLLEGE_OF_ALLIED_HEALTH_SCIENCES`, `COLLEGE_OF_HOSPITALITY_TOURISM_AND_CUSTOMS_ADMINISTRATION`, `COLLEGE_OF_MARITIME_EDUCATION`, `SCHOOL_OF_LAW` |
| `RoomType` | `CLASSROOM`, `LABORATORY`, `LECTURE_HALL`, `OFFICE`, `SERVER_ROOM`, `STORAGE`, `WORKSHOP`, `CONFERENCE_ROOM`, `RESTROOM`, `OTHER` |
| `RoomCriticality` | `LOW`, `NORMAL`, `HIGH`, `CRITICAL` |
| `AssetCategory` | `COMPUTER`, `PROJECTOR`, `AIRCONDITIONER`, `FURNITURE`, `NETWORK_EQUIPMENT`, `LAB_EQUIPMENT`, `ELECTRICAL_EQUIPMENT`, `OFFICE_EQUIPMENT`, `OTHER` |
| `AssetStatus` | `IN_USE`, `AVAILABLE`, `UNDER_MAINTENANCE`, `OUT_OF_SERVICE`, `RETIRED` |
| `AssetCondition` | `GOOD`, `FAIR`, `DAMAGED`, `POOR` |
| `AssetCriticality` | `LOW`, `NORMAL`, `HIGH`, `CRITICAL` |
| `Specialty` | `ELECTRICAL`, `PLUMBING`, `HVAC`, `STRUCTURAL`, `NETWORK_IT`, `EQUIPMENT`, `FURNITURE`, `GENERAL` |
| `NfcTagStatus` | `ACTIVE`, `INACTIVE`, `LOST`, `DAMAGED`, `REPLACED` |
| `IncidentCategory` | `EQUIPMENT_FAILURE`, `ELECTRICAL`, `PLUMBING`, `STRUCTURAL`, `HVAC`, `NETWORK_IT`, `FURNITURE`, `SAFETY_HAZARD`, `OTHER` |
| `IncidentPriority` | `LOW`, `MEDIUM`, `HIGH`, `CRITICAL` |
| `IncidentStatus` | `REPORTED`, `INSPECTING`, `REJECTED`, `PENDING_REVIEW`, `DECLINED`, `APPROVED`, `ASSIGNED`, `IN_PROGRESS`, `UNRESOLVED`, `RESOLVED` |
| `MaintenanceRecordStatus` | `PENDING`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED` |
| `NotificationType` | `INCIDENT_ASSIGNED`, `INCIDENT_PENDING_REVIEW`, `INCIDENT_APPROVED`, `INCIDENT_REJECTED`, `INCIDENT_RESOLVED`, `INCIDENT_UNRESOLVED` |

## Status codes and error cases

| Status | When |
|---|---|
| 400 | Validation failure, malformed/missing JSON body, missing multipart part, required rejection/unresolved reason missing, invalid request. |
| 401 | Missing, malformed, expired, wrong-issuer, or version-invalidated JWT; invalid login credentials. |
| 403 | Authenticated but the role/ownership method check fails. Message: `You don't have permission to do this.` |
| 404 | Row/resource not found, including no photo for an incident. |
| 409 | Duplicate email, student number, incident number, NFC UID, worker specialty, or immutable student number change. |
| 413 | Multipart upload exceeds the configured 5 MB limit. |
| 429 | Login/registration or Django rate limit exceeded. |
| 5xx | Unexpected server failure or upstream Django failure (the backend maps Django's status and message where available). |

`@PreAuthorize` reads `authentication.name`, which is the user ID stored in the JWT subject. Ownership checks for incidents compare that string with `reported_by` or `assigned_to`.

## Example requests

Login and list incidents:

```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"jane@example.com","password":"secure-password"}'

curl "http://localhost:8080/api/incidents?page=1&size=10&sort=createdAt,desc" \
  -H "Authorization: Bearer <token>"
```

Create an incident:

```bash
curl -X POST http://localhost:8080/api/incidents \
  -H "Authorization: Bearer <token>" \
  -F 'incident={"roomId":3,"assetId":8,"category":"EQUIPMENT_FAILURE","description":"Projector does not power on.","safetyHazard":false,"operationalImpact":true,"affectedArea":40};type=application/json' \
  -F "image=@incident-photo.webp"
```

Search with filters:

```bash
curl "http://localhost:8080/api/incidents/search?status=PENDING_REVIEW&priority=HIGH&page=1&size=10" \
  -H "Authorization: Bearer <token>"
```

Delete a resource:

```bash
curl -X DELETE http://localhost:8080/api/incidents/12 \
  -H "Authorization: Bearer <token>" -i
```

## See also

- [ARCHITECTURE.md](ARCHITECTURE.md) — priority calculation, workflow side effects, and integration flow.
- [USERS_PERMISSION.md](USERS_PERMISSION.md) — exact endpoint authorization.
- [DATABASE_DESIGN.md](DATABASE_DESIGN.md) — columns, constraints, and enums.
- [FRONTEND_GUIDE.md](FRONTEND_GUIDE.md) — how the UI consumes these endpoints.
