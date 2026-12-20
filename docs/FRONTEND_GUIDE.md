# Frontend Guide

The CampusTrack web client is a Next.js App Router application in `frontend/`. It provides role-specific interfaces for administrators, workers, and students. All domain requests go through the typed API layer in `frontend/src/lib/api`, which talks to the Spring Boot backend.

Last reviewed: 2026-12-20.

## 1. Stack and workspace

- Next.js 16.4.3, App Router, React 19.3, TypeScript with `strict: true`.
- Tailwind CSS 4 with shadcn-style wrappers over `react-aria-components` in `src/components/ui`.
- Icons from `lucide-react`.
- Toasts from `sonner`.
- Photo preview in dialogs uses `react-photo-view`.
- Fonts are wired in the root layout through `next/font/google`.
- Source lives under `src/`; import alias `@/*` maps to `src/*`.
- `next.config.ts` enables `cacheComponents` and `partialPrefetching` and configures Tailwind's Turbopack loader.

### Directory map

```text
frontend/src/
├── app/
│   ├── layout.tsx                 # root layout, fonts, global Toaster
│   ├── page.tsx                   # auth-aware redirect to role home
│   ├── (auth)/login               # /login
│   ├── (auth)/register            # /register
│   ├── (main)/privacy-policy      # /privacy-policy
│   └── (roles)/
│       ├── admin/...              # /admin routes
│       ├── worker/...             # /worker routes
│       └── student/...            # /student routes
├── components/
│   ├── ui/                        # shared React Aria / shadcn primitives
│   ├── hooks/                     # useAuth, useRoleGuard
│   ├── admin/                     # admin pages, dialogs, shared selectors
│   ├── worker/                    # worker incident and notification UI
│   ├── student/                   # student browse and incident UI
│   └── user-guide-card.tsx        # role-specific "How to use CampusTrack"
├── lib/
│   ├── api/                       # all REST calls and the API client
│   ├── auth/role-home.ts          # role → home route
│   ├── department.ts              # department options/formatting
│   ├── format.ts                  # date, enum, and name formatting
│   └── utils.ts
└── types/                         # DTO and enum types matching the backend
```

Route groups in parentheses do not appear in the URL. Pages in `(roles)` are wrapped by the corresponding role layout. There is no root `middleware.ts` or `proxy.ts` in this app; access control in the browser is implemented by the role layouts.

## 2. Routes and navigation

| Route | Access | Purpose |
|---|---|---|
| `/` | Public | Redirects signed-in users to their role home; others to `/login`. |
| `/login` | Public | Email/password login. Redirects already-authenticated users to role home. |
| `/register` | Public | Creates a Student account; requires acceptance of the privacy policy. |
| `/privacy-policy` | Public | Privacy Policy page. |
| `/admin` | `ADMIN` | Dashboard totals and admin profile. |
| `/admin/buildings` | `ADMIN` | Building CRUD and search. |
| `/admin/rooms` | `ADMIN` | Room CRUD and search. |
| `/admin/assets` | `ADMIN` | Asset CRUD and search. |
| `/admin/incidents` | `ADMIN` | All-incident list, search, assign, create, edit, delete. |
| `/admin/users` | `ADMIN` | User list, search, create, edit, delete. |
| `/worker` | `WORKER` | Worker dashboard, availability, profile. |
| `/worker/incidents` | `WORKER` | Incidents assigned to the current worker. |
| `/worker/notifications` | `WORKER` | Current worker's notifications. |
| `/student` | `STUDENT` | Student profile dashboard. |
| `/student/buildings` | `STUDENT` | Browse/search buildings. |
| `/student/rooms` | `STUDENT` | Browse/search rooms. |
| `/student/assets` | `STUDENT` | Browse/search assets. |
| `/student/incidents` | `STUDENT` | List/search incidents reported by the student; report a new incident. |
| `/student/notifications` | `STUDENT` | Current student's notifications. |

Sidebar contents:

- Admin: Home, Buildings, Rooms, Assets, Incidents, Users, Log out.
- Worker: Home, Incidents, Notifications (with unread badge), Log out.
- Student: Home, Buildings, Rooms, Assets, Incidents, Notifications (with unread badge), Log out.

The app uses `roleHome`:

```ts
ADMIN   → /admin
WORKER  → /worker
STUDENT → /student
```

### Deep links used by tables

- Admin: `/admin/rooms?roomNumber=...`, `/admin/buildings?name=...`, `/admin/assets?assetId=...`, `/admin/incidents?incidentNumber=...`.
- Student: `/student/rooms?buildingId=...`, `/student/assets?roomId=...`, `/student/incidents?assetId=...`, `/student/incidents?incidentId=...`.
- Worker: `/worker/incidents?incidentId=...`.

These query parameters prefill filters or open a detail view where implemented.

## 3. Authentication and API access

### Login and registration

- `/login` posts to `/api/auth/login`, stores the token, calls `/api/profile/me`, then routes to the role home.
- `register()` posts to `/api/auth/register`. Public registration always creates a Student; the form does not expose a role selector.
- The registration form requires first name, last name, email, password, and password confirmation, and collects the same optional profile fields as the backend Register DTO. The user must check the privacy-policy box before submission; that consent is enforced in the browser form, not sent to the backend.
- The token is stored in `localStorage` by default. `login()` also supports `rememberMe: false`, which stores it in `sessionStorage`; the current login page does not expose that option.
- Sign-out removes the token from both storages.
- There is no refresh-token flow and no refresh-token persistence in the current frontend.

### API client

`src/lib/api/api-client.ts` provides:

- `apiFetch<T>(endpoint, options)` — base URL from `NEXT_PUBLIC_API_URL`, default JSON content type (unless the body is `FormData`), bearer token injection, typed parsing, HTTP 204 handling, and error parsing into `ApiError`.
- `apiClient.get/post/patch/delete` — convenience wrappers.
- On HTTP 401 it clears the token and redirects to `/login`, except for the login endpoint and the change-password endpoint.
- Backend errors are read from `{ "message": "..." }`; otherwise a fallback status message is used.
- The API URL is normalized by stripping trailing slashes. Local example: `NEXT_PUBLIC_API_URL=http://localhost:8080/`.

API modules under `src/lib/api/`:

| Module | Backend resources |
|---|---|
| `api-auth.ts` | `/api/auth/*` |
| `api-profile.ts` | `/api/profile/me*` |
| `api-admin-users.ts` | `/api/users*` |
| `api-buildings.ts` | `/api/buildings*` |
| `api-rooms.ts` | `/api/rooms*` |
| `api-assets.ts` | `/api/assets*` |
| `api-incidents.ts` | `/api/incidents*` |
| `api-notification.ts` | `/api/notifications*` |
| `api-statistics.ts` | `/api/statistics*` |
| `api-worker-specialties.ts` | `/api/worker-specialties*` |

There is no UI/API module for NFC tag administration, maintenance records, status history, or the PDF parser forwarding endpoint.

### Auth and role guard hooks

- `useAuth()` reads the token, calls `/api/profile/me`, and returns `{ user, isLoading, isLoggedIn, isAuthenticated, error, checkAuth }`.
- `useRoleGuard(role)` uses `useAuth`; unauthenticated users are sent to `/login`, and authenticated users with a different role are sent to their own role home. It returns `isAllowed` so layouts can render a "Redirecting…" frame.
- Each role layout is a client component and applies its guard. The admin layout additionally wraps the page in `AdminProfileProvider`.
- This guard is UX only. The Spring backend enforces roles and ownership. A user could bypass the client guard and still be rejected by the API.

## 4. Role interfaces

### Shared UI behavior

- Lists use client-side state, a filter form, a loading state, an error state with Retry, an empty state, and Previous/Next pagination.
- The UI tracks page numbers itself and sends 1-based `page` values. It does not read the returned `page.number`.
- Create/edit/delete flows use dialog components with inline errors and `sonner` toasts on success/failure.
- Workers and students reuse admin incident components (`IncidentFormDialog`, `WorkerIncidentDetailsDialog`, `IncidentPhotoDialog`, room/user/asset selectors, and incident option maps) to keep labels and statuses consistent.
- Tables generally display enum values through `formatEnum`, which turns `PENDING_REVIEW` into "Pending review".
- Color-coded row backgrounds are present for incident status/priority, room criticality, and asset status. Text labels remain visible, so status is not conveyed by color alone.

### Admin

**Dashboard (`/admin`)**

- Admin profile card: name, email, role, phone, created date.
- Edit profile dialog and change password dialog.
- Campus totals from `GET /api/statistics`: buildings, rooms, assets, incidents, users.
- "How to use CampusTrack" role guide.

**Buildings (`/admin/buildings`)**

- Search by name and created date range.
- Create/edit/delete buildings.
- The building name button opens the "new room" dialog with that building preselected.
- Linking to a room list by building filter is not wired on this table; the add-room shortcut is.

**Rooms (`/admin/rooms`)**

- Search by room number (with initial value from `?roomNumber`), capacity, type, criticality, and created date.
- Create/edit/delete rooms.
- The room number button opens the "new asset" dialog with that room preselected.
- The building name links to the building list filtered by name.

**Assets (`/admin/assets`)**

- Search by asset ID (from `?assetId`), room, name, brand, model, serial number, category, status, condition, criticality, and created date.
- Create/edit/delete assets and view an asset's details.
- The asset name opens the "new incident" dialog with that room and asset preselected.

**Incidents (`/admin/incidents`)**

- Search by incident number (from `?incidentNumber`), room, assigned worker, category, priority, status, and created range.
- Create incident (room, asset, reporter, category, description, safety hazard, operational impact, affected area, required photo or camera capture).
- For each incident: Assign, view photo (when present), Edit, Delete.
- Edit permits room, asset, reporter, category, status, description, safety hazard, operational impact, affected area, incident number, and unresolved reason when status is `UNRESOLVED`.
- The admin edit form does not collect `rejectionReason`; setting the status to `REJECTED` through that form will be rejected by the backend, which requires a rejection reason.
- Assign dialog assigns the incident to a worker and reloads the list.

**Users (`/admin/users`)**

- Search by first name, last name, email, role, student number, department, and created range.
- Create/edit/delete/view users.
- New-user form: first/middle/last name, suffix, phone, student details (student number, department), email, password, role; Worker role additionally requires a specialty and exposes availability.
- Edit user: name, phone, role, optional new password, Worker specialty and availability. The form currently manages one specialty per worker.
- View dialog shows email, role, phone, student number, department, availability, last assigned, and created time.

### Worker

**Dashboard (`/worker`)**

- Worker profile fields, availability status, last-assigned time, and edit profile/change password controls.
- "Set as available"/"Set as unavailable" calls `PATCH /api/profile/me/availability` and refreshes the profile.
- Statistic cards from `GET /api/statistics/worker`: assigned, for inspection, pending review, approved, unresolved, resolved, rejected.
- Role guide.

**Incidents (`/worker/incidents`)**

- The list is loaded through `searchIncidents({ assignedToId: currentWorkerId, ...filters })`. This narrowing is done by the frontend; the backend endpoint itself allows workers to read all incidents.
- Filters: incident number, description, room, category, priority, status, created range.
- Detail dialog shows photo, room, asset, reporter, assignee, category, priority, status, safety/operational flags, affected area, relevant timestamps, reasons, and description; room/asset cells open their detail dialogs.
- Actions depend on status:
  - **Inspect** for `REPORTED`, `ASSIGNED`, `INSPECTING`, `IN_PROGRESS` → `PENDING_REVIEW`.
  - **Approve** for `PENDING_REVIEW` → `APPROVED`.
  - **Reject** for inspectable states or `PENDING_REVIEW` → `REJECTED`, with a required reason.
  - **Unresolve** for `APPROVED` → `UNRESOLVED`, with a required reason.
  - **Resolve** for `APPROVED` or `UNRESOLVED` → `RESOLVED`.
- Header action labels: "Inspect", "Approve", "Reject", "Unresolve", "Resolve".
- Once `reportLink` exists, the row shows "Download PDF".
- The worker UI does not expose report creation, manual assignment, or deletion.

**Notifications (`/worker/notifications`)**

- Lists the worker's notifications newest first, with unread/read status and times.
- Clicking a notification message with an incident opens `/worker/incidents?incidentId=...`.
- "Mark as read" calls `PATCH /api/notifications/{id}` with `{ read: true }`.
- Sidebar shows an unread count badge; the count is refreshed when the pathname changes.

### Student

**Dashboard (`/student`)**

- Profile card (name, email, role, phone, department, student number, created), edit profile and change password dialogs.
- A student number cannot be changed on the UI once set; the backend enforces this too.
- No statistics cards.
- Role guide.

**Buildings, rooms, assets**

- Buildings: search by name and created range; building name links to rooms filtered by `buildingId`.
- Rooms: search by building, room number, capacity, type, criticality, and date; room number links to assets filtered by `roomId`.
- Assets: search by asset ID, name, brand, model, serial number, room, category, status, condition, criticality, and date; View opens asset details; asset name links to the student's incident list filtered by `assetId`.
- These are read-only screens.

**Incidents (`/student/incidents`)**

- The backend scopes list/search to incidents reported by the current student.
- Filters: incident number, room, asset ID (from `?assetId`), category, priority, status, created range.
- "Report incident" opens the shared incident form with the reporter fixed to the current student and no reporter selector. Room, asset, category, description, safety hazard, operational impact, affected area, and photo/camera capture are available.
- A row has View and, if a photo exists, a photo button. The detail dialog is the shared worker incident detail view.
- The student UI has no edit or delete action. The backend API does allow an incident owner to patch/delete under its current rules, but that is not surfaced here.
- Notifications link to `/student/incidents?incidentId=...`.

**Notifications (`/student/notifications`)**

- Same list/mark-read/click-through behavior as the worker notification page, but links target `/student/incidents?incidentId=...`.

## 5. Incident form and photo capture details

`IncidentFormDialog` is used by admins and students. Important behavior:

- The reporter field is hidden when `fixedReporterId` is supplied (student flow) and shown otherwise.
- The asset dropdown loads assets for the selected room via `/api/assets/search?roomId=...`, fetching all pages with size 50.
- New incidents require a photo. The browser file input accepts JPEG, PNG, or WebP. A "Take photo" control requests the rear camera (`facingMode: "environment"`), captures a JPEG, and attaches it to the form.
- New incidents post multipart `incident` JSON plus `image`; updates post JSON with only defined fields.
- The admin edit form does not include a photo replacement field.
- The form requires an asset for both create and edit, matching the current backend DTO.

## 6. Conventions for contributors

Follow the existing patterns and the rules in `frontend/AGENTS.md`:

- Use the wrappers in `src/components/ui` (React Aria APIs such as `onPress`, `isDisabled`, `isRequired`, `isInvalid`) rather than raw controls.
- Keep API calls in `src/lib/api`; do not add scattered raw `fetch` calls in components.
- Mirror backend DTO names and enum strings in `src/types`; keep strict TypeScript and avoid `any`.
- Use client components where hooks, browser storage, or events are needed. The current authenticated pages are client-driven because the token lives in browser storage.
- Reuse page-level pattern: heading, UserGuideCard where appropriate, filters, loading/error/empty handling, table, pagination.
- Match existing typography and icon conventions from `frontend/AGENTS.md` (default text has no size class; icons are used only for icon-only actions/affordances).

## 7. Current implementation gaps

The following backend capabilities are not surfaced in the current frontend:

- NFC tag scanning or NFC tag management UI. The backend has `/api/nfc-tags`, but the client has no NFC code. The app metadata still describes NFC.
- Maintenance record UI (`/api/maintenance-records`).
- Incident status history UI (`/api/incident-status-histories`). The history table is not populated by incident updates either.
- Admin notifications page, even though admin has backend access to notifications.
- Direct PDF parser forwarding UI (`/api/pdf-parser`).
- Self-service account deletion UI, although `deleteAccount()` exists in `api-profile.ts` and the backend route exists.
- A standalone worker-specialty management screen; specialties are managed through the admin user form.
- Content for role screens is fetched in client components; there is no server-side data fetching layer for protected resources in the current code.

See [API_REFERENCE.md](API_REFERENCE.md) for the complete backend capability list and [USERS_PERMISSION.md](USERS_PERMISSION.md) for what each role is allowed to do.
