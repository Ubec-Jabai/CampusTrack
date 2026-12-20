# Database Design

Source of truth for schema: Flyway migrations in `backend/src/main/resources/db/migration`. JPA entities in `com.jabai.campustrack.Models` must match those migrations. Enums are stored as `VARCHAR` and must match Java enum names exactly (`@Enumerated(EnumType.STRING)`).

Hibernate `ddl-auto` is validate/none. Schema changes go through new migrations only.

Last reviewed: 2026-12-20.

## 1. Overview

CampusTrack uses MySQL for campus users, locations, assets, NFC tags, incidents, maintenance history, worker specialties, status history, and notifications.

Core shape:

```text
Building 1─* Room 1─* Asset 1─* NfcTag
Room 1─* Incident *─0..1 Asset
Incident *─1 User (reported_by)
Incident *─0..1 User (assigned_to)

User 1─1 UserProfile
Incident 1─* MaintenanceRecord *─1 User
User 1─* WorkerSpecialty (composite PK: user_id + specialty)
Incident 1─* IncidentStatusHistory *─1 User (changed_by)
User 1─* Notification *─0..1 Incident
```

Incidents may reference only a room (`asset_id` null) in the database schema, so facility-only issues can be modeled. The current incident creation API requires an asset; that is an application rule, not a database constraint.

The Django microservice uses its own SQLite file for Django internals; it does not own or write the MySQL domain schema.

## 2. Migrations

Files present in `backend/src/main/resources/db/migration`:

| Version | File | What it does |
|---|---|---|
| V1 | `V1__Created_users_table_and_profiles.sql` | Creates `users` and `user_profiles`. |
| V2 | `V2__Created_buildings_and_rooms_table.sql` | Creates `buildings` and `rooms` (`room_number` as `INT`). |
| V3 | `V3__Created_assets_incidents_maintenance_records_and_nfc_tags_table.sql` | Creates `assets`, `nfc_tags`, `incidents`, and `maintenance_records`; adds a second unique constraint on rooms. |
| V4 | `V4__Modify_room_number_in_rooms_table.sql` | Changes `rooms.room_number` to `VARCHAR(50) NOT NULL`. |
| V5 | `V5__Added_incident_workflow_schema.sql` | Makes incident category/description/priority nullable; drops `priority_score`; maps old statuses to `PENDING_REVIEW`/`RESOLVED`; adds photo and workflow columns; creates `worker_specialties` and `incident_status_history`; adds availability fields. |
| V6 | `V6__Added_specialty_to_assets.sql` | Adds non-null `assets.specialty` (default `GENERAL`), backfills from category, and sets existing workers available. |
| V7 | `V7__Created_notifications_table.sql` | Creates `notifications`. |
| V8 | `V8__Added_incident_report_link.sql` | Adds `incidents.report_link`. |
| V11 | `V11__Added_incident_unresolved_reason.sql` | Adds `incidents.unresolved_reason`. |
| V13 | `V13__Added_token_version_to_users.sql` | Adds `users.token_version` (default 0). |
| V14 | `V14__Normalize_department_enum_values.sql` | Converts profile department values to the current uppercase enum names. |

No migration files numbered V9, V10, or V12 are present in the repository. Do not edit applied migrations. Add the next versioned file for further changes.

## 3. Tables

| Table | JPA entity | Purpose |
|---|---|---|
| `users` | `User` | Auth account: email, password hash, role, token version. |
| `user_profiles` | `UserProfile` | Display/profile data for a user (1:1). |
| `buildings` | `Building` | Campus buildings. |
| `rooms` | `Room` | Rooms inside buildings. |
| `assets` | `Asset` | Physical assets in a room. |
| `nfc_tags` | `NfcTag` | NFC tags bound to assets. |
| `incidents` | `Incident` | Reported incidents (asset-optional in schema). |
| `maintenance_records` | `MaintenanceRecord` | Work log against an incident. |
| `worker_specialties` | `WorkerSpecialty` | Specialty assignments for workers (composite key). |
| `incident_status_history` | `IncidentStatusHistory` | Audit-style status rows (managed through their own API; not auto-written by incident updates). |
| `notifications` | `Notification` | In-app messages for a user, optionally linked to an incident. |

## 4. Entity relationship diagram

```text
┌──────────────┐       ┌────────────────┐
│    users     │1────1│ user_profiles  │
└──────┬───────┘       └────────────────┘
       │
       ├── reported_by (1:N), assigned_to (0..1:N) ──► incidents
       ├── maintenance_records.user_id (1:N)
       ├── worker_specialties.user_id (1:N)
       ├── incident_status_history.changed_by (1:N)
       └── notifications.user_id (1:N)

┌──────────────┐
│  buildings   │
└──────┬───────┘
       │ 1:N
       ▼
┌──────────────┐
│    rooms     │
└──────┬───────┘
       │
       ├──────── 1:N ────────┐
       ▼                     ▼
┌──────────────┐      ┌──────────────┐
│    assets    │      │  incidents   │
└──────┬───────┘      └──────┬───────┘
       │ 1:N                 │ 0..1 asset_id
       ▼                     │ 1:N
┌──────────────┐             ├──► maintenance_records
│   nfc_tags   │             ├──► incident_status_history
└──────────────┘             └──► notifications (incident_id nullable)
```

## 5. `users`

Auth credentials and role. Profile fields live in `user_profiles`.

### Columns

| Column | Type | Null | Key / default | Description |
|---|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | No | PK, AI | User id. |
| `email` | `VARCHAR(100)` | No | UNIQUE | Login email. |
| `password_hash` | `VARCHAR(255)` | No | | BCrypt hash only. Never plaintext. |
| `user_role` | `VARCHAR(50)` | No | | See `UserRole`. |
| `created_at` | `TIMESTAMP` | Yes* | `CURRENT_TIMESTAMP` | DB-populated. Java: `insertable = false, updatable = false`. |
| `token_version` | `INT` | No | Default 0 | Added in V13; incremented on password change through the API. |

\* V1 omits `NOT NULL` on `created_at`; the default still sets it on insert.

### Enum: `UserRole` → `user_role`

| Value | Meaning |
|---|---|
| `ADMIN` | Administrator. |
| `WORKER` | Maintenance / campus worker. |
| `STUDENT` | Student user. |

### Model notes

- Entity field maps `password_hash` → Java `password` via `@Column(name = "password_hash")`.
- Required 1:1 with `UserProfile` (`optional = false`, cascade ALL).
- `token_version` is checked by `JwtFilter`; it is not included in the Django middleware's required-claims check.

## 6. `user_profiles`

One profile row per user. PK is also FK to `users.id` (`@MapsId`).

### Columns

| Column | Type | Null | Key / default | Description |
|---|---|---|---|---|
| `user_id` | `BIGINT UNSIGNED` | No | PK, FK → `users.id` | Same as user id. |
| `created_at` | `TIMESTAMP` | No | `CURRENT_TIMESTAMP` | DB-populated. |
| `first_name` | `VARCHAR(100)` | No | | Given name. |
| `middle_name` | `VARCHAR(100)` | Yes | | Optional. |
| `last_name` | `VARCHAR(100)` | No | | Family name. |
| `suffix` | `VARCHAR(20)` | Yes | | e.g. Jr., III. |
| `phone` | `VARCHAR(20)` | Yes | | Contact phone. |
| `student_number` | `VARCHAR(50)` | Yes | UNIQUE (`uq_user_profiles_student_number`) | Optional student id. Once set, the API rejects changes to a different value. |
| `department` | `VARCHAR(100)` | Yes | | Nullable `Department` enum value (normalized in V14). |
| `avatar_path` | `VARCHAR(500)` | Yes | | Avatar storage path. |
| `available` | `BOOLEAN` | Yes | | Worker availability; added in V5. |
| `last_assigned_at` | `TIMESTAMP` | Yes | `NULL` | Last worker assignment; added in V5. |

### Indexes / FKs

| Name | Definition |
|---|---|
| `idx_user_profiles_last_first` | `(last_name, first_name)` |
| `fk_user_profiles_user` | `user_id` → `users.id` **ON DELETE CASCADE ON UPDATE CASCADE** |

Deleting a user deletes their profile.

### Enum: `Department` → `department`

V14 stores the enum constant names below. Java `Department` also has a display name used in the PDF payload and UI formatting.

| Stored value | Display name |
|---|---|
| `COLLEGE_OF_ARTS_AND_SCIENCES` | College of Arts and Sciences |
| `COLLEGE_OF_EDUCATION` | College of Education |
| `COLLEGE_OF_BUSINESS_AND_ACCOUNTANCY` | College of Business and Accountancy |
| `COLLEGE_OF_ENGINEERING` | College of Engineering |
| `COLLEGE_OF_COMPUTER_STUDIES` | College of Computer Studies |
| `COLLEGE_OF_CRIMINAL_JUSTICE_EDUCATION` | College of Criminal Justice Education |
| `COLLEGE_OF_NURSING` | College of Nursing |
| `COLLEGE_OF_ALLIED_HEALTH_SCIENCES` | College of Allied Health Sciences |
| `COLLEGE_OF_HOSPITALITY_TOURISM_AND_CUSTOMS_ADMINISTRATION` | College of Hospitality, Tourism and Customs Administration |
| `COLLEGE_OF_MARITIME_EDUCATION` | College of Maritime Education |
| `SCHOOL_OF_LAW` | School of Law |

## 7. `buildings`

### Columns

| Column | Type | Null | Key / default | Description |
|---|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | No | PK, AI | Building id. |
| `created_at` | `TIMESTAMP` | No | `CURRENT_TIMESTAMP` | DB-populated. |
| `name` | `VARCHAR(100)` | No | | Building name. |

### Relationships

- One building → many rooms.
- `rooms.building_id` → `buildings.id` **ON DELETE CASCADE** (V2; no `ON UPDATE` clause).

## 8. `rooms`

### Columns (after V4)

| Column | Type | Null | Key / default | Description |
|---|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | No | PK, AI | Room id. |
| `created_at` | `TIMESTAMP` | No | `CURRENT_TIMESTAMP` | DB-populated. |
| `building_id` | `BIGINT UNSIGNED` | No | FK → `buildings.id` | Parent building. |
| `room_number` | `VARCHAR(50)` | No | Unique with `building_id` | Room label (string after V4). |
| `capacity` | `INT` | No | | Max capacity. |
| `room_type` | `VARCHAR(50)` | No | | See `RoomType`. |
| `criticality` | `VARCHAR(50)` | No | | See `RoomCriticality`. |

### Constraints

| Name | Definition | Added in |
|---|---|---|
| `fk_rooms_building` | FK `building_id` → `buildings.id` ON DELETE CASCADE | V2 |
| `uq_rooms_building_room_number` | UNIQUE `(building_id, room_number)` | V2 |
| `uq_rooms_building_room` | UNIQUE `(building_id, room_number)` | V3 (duplicate unique) |

Same room number allowed in different buildings; not within one building.

### Enum: `RoomType` → `room_type`

`CLASSROOM`, `LABORATORY`, `LECTURE_HALL`, `OFFICE`, `SERVER_ROOM`, `STORAGE`, `WORKSHOP`, `CONFERENCE_ROOM`, `RESTROOM`, `OTHER`

### Enum: `RoomCriticality` → `criticality`

`LOW`, `NORMAL`, `HIGH`, `CRITICAL`

## 9. `assets`

### Columns

| Column | Type | Null | Key / default | Description |
|---|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | No | PK, AI | Asset id. |
| `created_at` | `TIMESTAMP` | No | `CURRENT_TIMESTAMP` | DB-populated. |
| `room_id` | `BIGINT UNSIGNED` | No | FK → `rooms.id` | Location. |
| `name` | `VARCHAR(100)` | No | | Display name. |
| `category` | `VARCHAR(50)` | No | | See `AssetCategory`. |
| `specialty` | `VARCHAR(50)` | No | Default `GENERAL` | Added in V6; See `Specialty`. |
| `brand` | `VARCHAR(100)` | Yes | | Optional. |
| `model` | `VARCHAR(100)` | Yes | | Optional. |
| `serial_number` | `VARCHAR(100)` | Yes | | Optional. |
| `status` | `VARCHAR(50)` | No | | See `AssetStatus`. |
| `asset_condition` | `VARCHAR(50)` | No | | See `AssetCondition`. |
| `criticality` | `VARCHAR(50)` | No | | See `AssetCriticality`. |

### FK

`fk_assets_room`: `room_id` → `rooms.id` **ON DELETE CASCADE ON UPDATE CASCADE**

### Enums

| Java enum | Column | Values |
|---|---|---|
| `AssetCategory` | `category` | `COMPUTER`, `PROJECTOR`, `AIRCONDITIONER`, `FURNITURE`, `NETWORK_EQUIPMENT`, `LAB_EQUIPMENT`, `ELECTRICAL_EQUIPMENT`, `OFFICE_EQUIPMENT`, `OTHER` |
| `AssetStatus` | `status` | `IN_USE`, `AVAILABLE`, `UNDER_MAINTENANCE`, `OUT_OF_SERVICE`, `RETIRED` |
| `AssetCondition` | `asset_condition` | `GOOD`, `FAIR`, `DAMAGED`, `POOR` |
| `AssetCriticality` | `criticality` | `LOW`, `NORMAL`, `HIGH`, `CRITICAL` |
| `Specialty` | `specialty` | `ELECTRICAL`, `PLUMBING`, `HVAC`, `STRUCTURAL`, `NETWORK_IT`, `EQUIPMENT`, `FURNITURE`, `GENERAL` |

`AssetService` derives a specialty from the category when the create request omits one. The optional request value overrides the derivation.

## 10. `nfc_tags`

### Columns

| Column | Type | Null | Key / default | Description |
|---|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | No | PK, AI | Tag row id. |
| `created_at` | `TIMESTAMP` | No | `CURRENT_TIMESTAMP` | DB-populated. |
| `asset_id` | `BIGINT UNSIGNED` | No | FK → `assets.id` | Bound asset. |
| `uid` | `VARCHAR(100)` | No | UNIQUE (`uq_nfc_tags_uid`) | Physical tag UID. |
| `status` | `VARCHAR(100)` | No | | See `NfcTagStatus`. |

### FK

`fk_nfc_tags_asset`: `asset_id` → `assets.id` **ON DELETE CASCADE ON UPDATE CASCADE**

### Enum: `NfcTagStatus` → `status`

`ACTIVE`, `INACTIVE`, `LOST`, `DAMAGED`, `REPLACED`

## 11. `incidents`

Central lifecycle table. Asset optional in schema; room and reporter required.

### Columns (after V5, V8, V11)

| Column | Type | Null | Key / default | Description |
|---|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | No | PK, AI | Incident id. |
| `created_at` | `TIMESTAMP` | No | `CURRENT_TIMESTAMP` | Reported time (DB). |
| `incident_number` | `VARCHAR(50)` | No | UNIQUE (`uq_incidents_number`) | Human-readable number. |
| `asset_id` | `BIGINT UNSIGNED` | Yes | FK → `assets.id` | Optional linked asset. |
| `room_id` | `BIGINT UNSIGNED` | No | FK → `rooms.id` | Room of the incident. |
| `reported_by` | `BIGINT UNSIGNED` | No | FK → `users.id` | Reporter. |
| `assigned_to` | `BIGINT UNSIGNED` | Yes | FK → `users.id` | Assignee. |
| `category` | `VARCHAR(50)` | Yes* | | See `IncidentCategory`; made nullable in V5. |
| `description` | `TEXT` | Yes* | | Problem description; made nullable in V5. |
| `safety_hazard` | `BOOLEAN` | No | `FALSE` | Safety flag for scoring. |
| `operational_impact` | `BOOLEAN` | No | `FALSE` | Ops impact flag. |
| `affected_area` | `INT` | No | `1` | Scope input for scoring. |
| `priority` | `VARCHAR(50)` | Yes* | | See `IncidentPriority`; made nullable in V5. |
| `status` | `VARCHAR(100)` | No | | See `IncidentStatus`. |
| `resolved_at` | `TIMESTAMP` | Yes | `NULL` | When resolved. |
| `photo_path` | `VARCHAR(500)` | Yes | | Stored photo filename, added in V5. |
| `inspected_by` | `BIGINT UNSIGNED` | Yes | FK → `users.id` | Inspector, added in V5. |
| `inspected_at` | `TIMESTAMP` | Yes | `NULL` | Inspection time, added in V5. |
| `asset_functional` | `BOOLEAN` | Yes | `NULL` | Added in V5; not currently populated by `IncidentService`. |
| `reviewed_by` | `BIGINT UNSIGNED` | Yes | FK → `users.id` | Added in V5; not currently populated by `IncidentService`. |
| `reviewed_at` | `TIMESTAMP` | Yes | `NULL` | Added in V5; not currently populated. |
| `approved_at` | `TIMESTAMP` | Yes | `NULL` | Set when status becomes `APPROVED`. |
| `assigned_at` | `TIMESTAMP` | Yes | `NULL` | Set when assignment changes. |
| `rejection_reason` | `VARCHAR(500)` | Yes | | Required by API when status becomes `REJECTED`. |
| `unresolved_reason` | `VARCHAR(500)` | Yes | | Added in V11; required when status becomes `UNRESOLVED`. |
| `report_link` | `VARCHAR(1000)` | Yes | | Added in V8; PDF URL. |

\* V5 changed these columns from `NOT NULL` to nullable. `priority_score` was removed in V5; priority is still stored in `priority`.

### Foreign keys

| Constraint | Column | Parent | ON DELETE | ON UPDATE |
|---|---|---|---|---|
| `fk_incidents_asset` | `asset_id` | `assets.id` | `SET NULL` | `CASCADE` |
| `fk_incidents_room` | `room_id` | `rooms.id` | `CASCADE` | `CASCADE` |
| `fk_incidents_reported_by` | `reported_by` | `users.id` | `RESTRICT` | `CASCADE` |
| `fk_incidents_assigned_to` | `assigned_to` | `users.id` | `SET NULL` | `CASCADE` |
| `fk_incidents_inspected_by` | `inspected_by` | `users.id` | `SET NULL` | `CASCADE` |
| `fk_incidents_reviewed_by` | `reviewed_by` | `users.id` | `SET NULL` | `CASCADE` |

### Index

`idx_incidents_status_priority_approved` on `(status, priority, approved_at)`, created in V5.

### Enum: `IncidentCategory` → `category`

`EQUIPMENT_FAILURE`, `ELECTRICAL`, `PLUMBING`, `STRUCTURAL`, `HVAC`, `NETWORK_IT`, `FURNITURE`, `SAFETY_HAZARD`, `OTHER`

### Enum: `IncidentPriority` → `priority`

`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`

### Enum: `IncidentStatus` → `status`

`REPORTED`, `INSPECTING`, `REJECTED`, `PENDING_REVIEW`, `DECLINED`, `APPROVED`, `ASSIGNED`, `IN_PROGRESS`, `UNRESOLVED`, `RESOLVED`

V5 migrated old `EVALUATED` rows to `PENDING_REVIEW`, and old `VERIFIED`/`CLOSED` rows to `RESOLVED`.

The backend does not enforce a transition state machine. The worker UI exposes these actions: inspect (`REPORTED`/`ASSIGNED`/`INSPECTING`/`IN_PROGRESS` → `PENDING_REVIEW`), approve (`PENDING_REVIEW` → `APPROVED`), reject (inspectable or `PENDING_REVIEW` → `REJECTED`, reason required), unresolve (`APPROVED` → `UNRESOLVED`, reason required), and resolve (`APPROVED`/`UNRESOLVED` → `RESOLVED`). Admins can set any enum value through the edit API.

### Priority calculation and storage

Incident priority is calculated in Java when creating or updating an incident. The score uses safety hazard, operational impact, affected-area bands, room criticality, and asset criticality. A `SAFETY_HAZARD` category with `safetyHazard = true` is always `CRITICAL`. The computed priority is stored in `incidents.priority`; there is no `priority_score` column or field after V5. See [ARCHITECTURE.md](ARCHITECTURE.md) for the point table and thresholds.

### Asset vs facility report

- Asset-related: `room_id` set, `asset_id` set.
- Facility-related: `room_id` set, `asset_id` NULL.
- Current API: `CreateIncidentRequestDto` requires `assetId`, so facility-only creation is not currently possible through `POST /api/incidents`. The schema still supports it for future/API flexibility.

### Status history

`incident_status_history` stores from/to status, the changing user, and a DB timestamp. The incident service does not create these rows when it changes status; they are created only through `/api/incident-status-histories`.

## 12. `maintenance_records`

### Columns

| Column | Type | Null | Key / default | Description |
|---|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | No | PK, AI | Record id. |
| `created_at` | `TIMESTAMP` | No | `CURRENT_TIMESTAMP` | DB-populated. |
| `incident_id` | `BIGINT UNSIGNED` | No | FK → `incidents.id` | Parent incident. |
| `user_id` | `BIGINT UNSIGNED` | No | FK → `users.id` | Worker who logged the action. |
| `action` | `VARCHAR(100)` | No | | Action label. |
| `remarks` | `TEXT` | Yes | | Optional notes. |
| `status` | `VARCHAR(100)` | No | | See `MaintenanceRecordStatus`. |
| `completed_at` | `TIMESTAMP` | Yes | `NULL` | Completion time. |

### Foreign keys

| Constraint | Column | Parent | ON DELETE | ON UPDATE |
|---|---|---|---|---|
| `fk_maintenance_incident` | `incident_id` | `incidents.id` | `CASCADE` | `CASCADE` |
| `fk_maintenance_user` | `user_id` | `users.id` | `RESTRICT` | `CASCADE` |

### Enum: `MaintenanceRecordStatus` → `status`

`PENDING`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`

## 13. `worker_specialties`

Added in V5. A worker can have multiple specialties; the current admin form manages one.

### Columns

| Column | Type | Null | Key / default | Description |
|---|---|---|---|---|
| `user_id` | `BIGINT UNSIGNED` | No | PK, FK → `users.id` | Worker/user id. |
| `specialty` | `VARCHAR(50)` | No | PK | See `Specialty`. |

### Constraints / indexes

| Name | Definition |
|---|---|
| `PRIMARY KEY (user_id, specialty)` | Composite key. |
| `idx_worker_specialties_specialty` | Index on `specialty`. |
| `fk_worker_specialties_user` | `user_id` → `users.id` **ON DELETE CASCADE ON UPDATE CASCADE** |

The API's read/update/delete paths address a row by `(userId, specialty)`. Updating to a different specialty deletes the old row and inserts the new one.

## 14. `incident_status_history`

Added in V5.

### Columns

| Column | Type | Null | Key / default | Description |
|---|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | No | PK, AI | History row id. |
| `incident_id` | `BIGINT UNSIGNED` | No | FK → `incidents.id` | Incident whose status changed. |
| `from_status` | `VARCHAR(100)` | Yes | | Previous status; nullable. |
| `to_status` | `VARCHAR(100)` | No | | New status. |
| `changed_by` | `BIGINT UNSIGNED` | No | FK → `users.id` | User who made the change. |
| `changed_at` | `TIMESTAMP` | No | `CURRENT_TIMESTAMP` | DB-populated. |

### Foreign keys / indexes

| Name | Definition |
|---|---|
| `idx_incident_status_history_incident` | Index on `(incident_id, changed_at)`. |
| `fk_incident_status_history_incident` | `incident_id` → `incidents.id` **ON DELETE CASCADE ON UPDATE CASCADE** |
| `fk_incident_status_history_changed_by` | `changed_by` → `users.id` **ON DELETE RESTRICT ON UPDATE CASCADE** |

## 15. `notifications`

Added in V7.

### Columns

| Column | Type | Null | Key / default | Description |
|---|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | No | PK, AI | Notification id. |
| `created_at` | `TIMESTAMP` | No | `CURRENT_TIMESTAMP` | DB-populated. |
| `user_id` | `BIGINT UNSIGNED` | No | FK → `users.id` | Recipient. |
| `incident_id` | `BIGINT UNSIGNED` | Yes | FK → `incidents.id` | Linked incident, if any. |
| `notification_type` | `VARCHAR(50)` | No | | See `NotificationType`. |
| `message` | `VARCHAR(1000)` | No | | Display message. |
| `read_at` | `TIMESTAMP` | Yes | `NULL` | Null means unread. |

### Foreign keys / indexes

| Name | Definition |
|---|---|
| `idx_notifications_user_created` | `(user_id, created_at)` |
| `idx_notifications_user_read` | `(user_id, read_at)` |
| `idx_notifications_incident` | `incident_id` |
| `fk_notifications_user` | `user_id` → `users.id` **ON DELETE CASCADE ON UPDATE CASCADE** |
| `fk_notifications_incident` | `incident_id` → `incidents.id` **ON DELETE SET NULL ON UPDATE CASCADE** |

Deleting a user removes their notifications. Deleting an incident keeps notifications but clears `incident_id`.

## 16. Enum catalog (Java ↔ column)

All stored as `VARCHAR`. Values must match enum constant names.

| Java enum | Package | Table.column |
|---|---|---|
| `UserRole` | `Models.Enums` | `users.user_role` |
| `Department` | `Models.Enums` | `user_profiles.department` |
| `RoomType` | `Models.Enums` | `rooms.room_type` |
| `RoomCriticality` | `Models.Enums` | `rooms.criticality` |
| `AssetCategory` | `Models.Enums` | `assets.category` |
| `AssetStatus` | `Models.Enums` | `assets.status` |
| `AssetCondition` | `Models.Enums` | `assets.asset_condition` |
| `AssetCriticality` | `Models.Enums` | `assets.criticality` |
| `Specialty` | `Models.Enums` | `assets.specialty`; `worker_specialties.specialty` |
| `NfcTagStatus` | `Models.Enums` | `nfc_tags.status` |
| `IncidentCategory` | `Models.Enums` | `incidents.category` |
| `IncidentPriority` | `Models.Enums` | `incidents.priority` |
| `IncidentStatus` | `Models.Enums` | `incidents.status`; `incident_status_history.from_status` / `to_status` |
| `MaintenanceRecordStatus` | `Models.Enums` | `maintenance_records.status` |
| `NotificationType` | `Models.Enums` | `notifications.notification_type` |

Never use `@Enumerated(EnumType.ORDINAL)`.

## 17. Foreign key summary

| Child | Column | Parent | ON DELETE | ON UPDATE |
|---|---|---|---|---|
| `user_profiles` | `user_id` | `users.id` | CASCADE | CASCADE |
| `rooms` | `building_id` | `buildings.id` | CASCADE | *(none in V2)* |
| `assets` | `room_id` | `rooms.id` | CASCADE | CASCADE |
| `nfc_tags` | `asset_id` | `assets.id` | CASCADE | CASCADE |
| `incidents` | `asset_id` | `assets.id` | SET NULL | CASCADE |
| `incidents` | `room_id` | `rooms.id` | CASCADE | CASCADE |
| `incidents` | `reported_by` | `users.id` | RESTRICT | CASCADE |
| `incidents` | `assigned_to` | `users.id` | SET NULL | CASCADE |
| `incidents` | `inspected_by` | `users.id` | SET NULL | CASCADE |
| `incidents` | `reviewed_by` | `users.id` | SET NULL | CASCADE |
| `maintenance_records` | `incident_id` | `incidents.id` | CASCADE | CASCADE |
| `maintenance_records` | `user_id` | `users.id` | RESTRICT | CASCADE |
| `worker_specialties` | `user_id` | `users.id` | CASCADE | CASCADE |
| `incident_status_history` | `incident_id` | `incidents.id` | CASCADE | CASCADE |
| `incident_status_history` | `changed_by` | `users.id` | RESTRICT | CASCADE |
| `notifications` | `user_id` | `users.id` | CASCADE | CASCADE |
| `notifications` | `incident_id` | `incidents.id` | SET NULL | CASCADE |

## 18. Uniqueness and integrity rules

1. `users.email` unique.
2. `user_profiles.student_number` unique when not null.
3. `(building_id, room_number)` unique on `rooms` (two duplicate unique constraints).
4. `nfc_tags.uid` unique.
5. `incidents.incident_number` unique.
6. Every room has a building; every asset has a room; every NFC tag has an asset.
7. Every incident has a room and a reporter; asset and assignee optional in schema.
8. Every maintenance record has an incident and a user.
9. Every status history row has an incident and a changing user.
10. Reporter / maintenance user / status changer cannot be deleted while referenced (`RESTRICT`).
11. `users.token_version` defaults to 0 and must be non-null.
12. `assets.specialty` defaults to `GENERAL` and is non-null.
13. Primary keys: `BIGINT UNSIGNED` auto-increment (profile uses shared PK with user; worker specialty uses composite PK).
14. `created_at` owned by DB; do not set from Java.
15. Passwords only as hashes in `password_hash`.

## 19. JPA model map

| Table | Entity class | Notes |
|---|---|---|
| `users` | `User` | Lazy `UserProfile`; role enum; token version. |
| `user_profiles` | `UserProfile` | `@MapsId` / shared PK; department enum. |
| `buildings` | `Building` | |
| `rooms` | `Room` | Unique `(building, roomNumber)`. |
| `assets` | `Asset` | Optional brand/model/serial; specialty enum. |
| `nfc_tags` | `NfcTag` | Unique `uid`. |
| `incidents` | `Incident` | Nullable asset/assignee; workflow timestamps; photo/report fields. |
| `maintenance_records` | `MaintenanceRecord` | Nullable `completed_at`. |
| `worker_specialties` | `WorkerSpecialty` | Composite PK via `@IdClass(WorkerSpecialtyId.class)`. |
| `incident_status_history` | `IncidentStatusHistory` | `changedAt` is DB-populated. |
| `notifications` | `Notification` | Nullable incident; `readAt` drives unread state. |

Relations default to `FetchType.LAZY`. Prefer `@EntityGraph` or fetch joins on list endpoints to avoid N+1.

## 20. Design notes and current schema caveats

- Schema lives in migrations; entities follow migrations, not the reverse.
- Enums as strings keep dumps readable and avoid ordinal corruption.
- Separating `users` and `user_profiles` keeps auth columns small and profile fields expandable.
- Nullable `incidents.asset_id` covers both equipment and facility tickets in the schema, though the current create API requires an asset.
- `maintenance_records` and `incident_status_history` keep action/status history beyond the incident's current status. Neither is automatically populated by `IncidentService` status changes; maintenance records are created through their API.
- `incidents.asset_functional`, `reviewed_by`, and `reviewed_at` exist in the schema/entity but are not currently set or exposed by the incident service/DTO.
- `notifications.read_at` is the unread marker; the API toggles it with `PATCH /api/notifications/{id}`.
- `worker_specialties` supports multiple specialties per user, but the current admin UI edits a single specialty for a worker.
- No migration files V9, V10, or V12 are present; Flyway only sees the files listed in the migrations table.
