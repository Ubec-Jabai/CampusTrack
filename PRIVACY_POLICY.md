# CampusTrack Privacy Policy

**Effective date:** 20 December 2026 [USER]

This policy explains how CampusTrack handles personal data under the Data Privacy Act of 2012 (RA 10173). In this policy, "personal data" means information that can identify you or be linked to you. [USER]

## 1. Who we are

CampusTrack is a campus asset and incident management system for reporting and tracking maintenance problems. [CODE] ([README.md:1–3](<README.md#L1-L3>))

CampusTrack is operated by **Charles Henry M. Tinoy Jr.**, the lead developer, as his special project for an Object Oriented Programming subject in the Bachelor of Science in Information Technology program at University of Cebu–Banilad. [USER]

The project currently covers the Banilad campus and may expand to other University of Cebu campuses. [USER]

The privacy contact for this policy is **Charles Henry M. Tinoy Jr.**, lead developer, at [charleshenrytinoy8@gmail.com](mailto:charleshenrytinoy8@gmail.com). [USER]

## 2. Data we collect

We collect the following categories of personal data.

| Category | Examples | Stored or displayed only |
|---|---|---|
| Account and profile details | First, middle and last name, suffix, email address, phone number, student number, department, role, worker specialty and availability, optional profile image path, and account timestamps | Stored in MySQL. Displayed in account and administration screens. Incident records can include participant profiles, which authorized staff can see. [CODE] ([register form](<frontend/src/app/(auth)/register/page.tsx#L100-L267>); [V1](<backend/src/main/resources/db/migration/V1__Created_users_table_and_profiles.sql#L1-L25>); [V5](<backend/src/main/resources/db/migration/V5__Added_incident_workflow_schema.sql#L32-L44>); [UserProfileResponseDto](<backend/src/main/java/com/jabai/campustrack/DTOs/Responses/UserProfileResponseDto.java#L10-L26>)) |
| Sign-in password | The password you enter when registering, signing in, or changing your password | Stored only as a BCrypt hash. Never displayed. [CODE] ([SecurityConfig.java:60–62](<backend/src/main/java/com/jabai/campustrack/Securities/SecurityConfig.java#L60-L62>); [UserService.java:56–86](<backend/src/main/java/com/jabai/campustrack/Services/UserService.java#L56-L86>)) |
| Incident report content | Room, asset, category, free-text description, safety-hazard answer, operational-impact answer, affected area, priority, status, and timestamps | Stored in MySQL. Displayed to the reporter, workers, and administrators as permitted by their roles. [CODE] ([V3](<backend/src/main/resources/db/migration/V3__Created_assets_incidents_maintenance_records_and_nfc_tags_table.sql#L32-L63>); [Incident.java](<backend/src/main/java/com/jabai/campustrack/Models/Incident.java#L55-L114>)) |
| Incident photo | A JPEG, PNG, or WebP image of up to 5 MB, uploaded from a file or captured with the camera | Stored in the private Supabase `incident_pictures` bucket. Its stored filename is kept in MySQL, and the photo is displayed to users who can access the incident. [CODE] ([photo service](<microservices/django-microservice/src/incident_photo/services.py#L11-L32>); [upload limit](<microservices/django-microservice/src/incident_photo/schemas.py#L4-L14>)); [USER] (private bucket) |
| Workflow and audit records | Reporter, assignee, inspector and reviewer references, rejection and unresolved reasons, maintenance actions and remarks, status changes, and their timestamps | Stored in MySQL. Displayed to authorized workers and administrators; the reporter can receive some of the same reasons through notifications. [CODE] ([V5](<backend/src/main/resources/db/migration/V5__Added_incident_workflow_schema.sql#L12-L60>); [V3](<backend/src/main/resources/db/migration/V3__Created_assets_incidents_maintenance_records_and_nfc_tags_table.sql#L65-L81>); [V7](<backend/src/main/resources/db/migration/V7__Created_notifications_table.sql#L1-L19>)) |
| Notifications | A message about an incident, its type, its linked incident, and the time you read it | Stored in MySQL. Displayed only to the recipient. [CODE] ([V7](<backend/src/main/resources/db/migration/V7__Created_notifications_table.sql#L1-L19>); [IncidentService.java:356–373](<backend/src/main/java/com/jabai/campustrack/Services/IncidentService.java#L356-L373>)) |
| Generated PDF reports | A report containing the incident and the names, student numbers or user IDs, roles, departments, phone/email contacts, description, dates, and location of the people involved | Stored in the private Supabase `PDFs` bucket, with its link in MySQL. Made available to users who can access the incident; the worker screen shows a download link. [CODE] ([IncidentService.java:386–473](<backend/src/main/java/com/jabai/campustrack/Services/IncidentService.java#L386-L473>); [PDF service](<microservices/django-microservice/src/pdf_parser/services.py#L13-L46>)); [USER] (private bucket) |
| Sign-in token | A signed token containing a user ID, role, token version, issuer, issue time, and expiry | Stored in the browser's local storage. Sent with requests to the backend. Not displayed. [CODE] ([JwtUtil.java:37–47](<backend/src/main/java/com/jabai/campustrack/Securities/JwtUtil.java#L37-L47>); [api-auth.ts:34–41](<frontend/src/lib/api/api-auth.ts#L34-L41>); [api-client.ts:17–22](<frontend/src/lib/api/api-client.ts#L17-L22>)) |
| Sidebar preference | Whether the sidebar is open or collapsed | Stored in a browser cookie for seven days. Displayed only as an interface preference. [CODE] ([sidebar.tsx:27–28](<frontend/src/components/ui/sidebar.tsx#L27-L28>); [sidebar.tsx:88–90](<frontend/src/components/ui/sidebar.tsx#L88-L90>)) |

The description, reasons, maintenance remarks, notifications, and photos can contain personal data that you or staff choose to put there, including information about other people. [CODE] ([Incident.java:55–56](<backend/src/main/java/com/jabai/campustrack/Models/Incident.java#L55-L56>); [Incident.java:107–111](<backend/src/main/java/com/jabai/campustrack/Models/Incident.java#L107-L111>); [MaintenanceRecord.java:35–43](<backend/src/main/java/com/jabai/campustrack/Models/MaintenanceRecord.java#L35-L43>))

Incident reports require a photo. [CODE] ([IncidentController.java:37–44](<backend/src/main/java/com/jabai/campustrack/Controllers/IncidentController.java#L37-L44>); [incident form](<frontend/src/components/admin/admin-incident-form-dialog.tsx#L431-L435>)) The photo service stores the image data it receives, and it does not strip metadata (hidden details stored with the file) from the photo. [CODE] ([photo service](<microservices/django-microservice/src/incident_photo/services.py#L23-L29>)) If you choose to take a photo with your camera, the app asks your browser for camera permission and uses the camera only to capture that photo. [CODE] ([incident form](<frontend/src/components/admin/admin-incident-form-dialog.tsx#L246-L330>))

You may leave optional profile fields blank. You can change or clear most optional fields later, but a student number, once saved, cannot be changed by you. [CODE] ([register form](<frontend/src/app/(auth)/register/page.tsx#L118-L222>); [student profile form](<frontend/src/components/student/student-edit-profile-dialog.tsx#L120-L125>); [UserService.java:135–150](<backend/src/main/java/com/jabai/campustrack/Services/UserService.java#L135-L150>))

We do not ask for University of Cebu account credentials, import University of Cebu student records, or operate a student lookup using University of Cebu data. CampusTrack accounts are created through this app or by an administrator. [CODE] ([AuthController.java:28–36](<backend/src/main/java/com/jabai/campustrack/Controllers/AuthController.java#L28-L36>); [UserService.java:56–112](<backend/src/main/java/com/jabai/campustrack/Services/UserService.java#L56-L112>))

## 3. Why we collect it

We rely on the following bases in Section 12 of RA 10173. [USER]

- **Your account:** Section 12(b), performance of a contract or account administration. We need this data to create, run, and secure your account and give you access to the system. [USER]
- **Security and abuse prevention:** Section 12(f), legitimate interests. [USER]
- **Incident reports:** Section 12(f), legitimate interests in campus safety, protecting assets, and receiving and handling reported incidents. This is the only basis we rely on for those reports. [USER]
- **Optional profile data:** We process these fields as part of account administration and legitimate interests, not consent. [USER]

"Legitimate interests" means a real operational need that does not override your fundamental rights and freedoms. [USER]

Except for the parent or guardian consent required for users below 18, we do not use consent as the basis for the processing described above. [USER]

## 4. Source of data

We obtain data from the following sources:

- You, when you register, sign in, edit your profile, report an incident, or upload or capture a photo. [CODE] ([register form](<frontend/src/app/(auth)/register/page.tsx#L100-L283>); [login page](<frontend/src/app/(auth)/login/page.tsx#L59-L99>); [incident form](<frontend/src/components/admin/admin-incident-form-dialog.tsx#L481-L739>))
- Administrators, who can create accounts and assign roles, and can file an incident for another user. [CODE] ([admin user form](<frontend/src/components/admin/admin-user-form-dialog.tsx#L232-L362>); [IncidentController.java:35–45](<backend/src/main/java/com/jabai/campustrack/Controllers/IncidentController.java#L35-L45>))
- Records generated by the system, such as notifications, priority calculations, audit entries, and PDF reports. [CODE] ([IncidentService.java:289–303](<backend/src/main/java/com/jabai/campustrack/Services/IncidentService.java#L289-L303>); [IncidentService.java:386–408](<backend/src/main/java/com/jabai/campustrack/Services/IncidentService.java#L386-L408>); [V5](<backend/src/main/resources/db/migration/V5__Added_incident_workflow_schema.sql#L46-L60>))

Public registration creates a Student account. Administrator-created accounts can be assigned an Administrator, Worker, or Student role. [CODE] ([UserService.java:56–86](<backend/src/main/java/com/jabai/campustrack/Services/UserService.java#L56-L86>); [UserService.java:212–240](<backend/src/main/java/com/jabai/campustrack/Services/UserService.java#L212-L240>))

We do not obtain data from University of Cebu student-information systems. [CODE] ([AuthController.java:28–36](<backend/src/main/java/com/jabai/campustrack/Controllers/AuthController.java#L28-L36>); [UserService.java:56–112](<backend/src/main/java/com/jabai/campustrack/Services/UserService.java#L56-L112>))

## 5. How we use it

We use the data to:

- Create and maintain accounts, sign you in, and let you change your password. [CODE] ([UserService.java:56–112](<backend/src/main/java/com/jabai/campustrack/Services/UserService.java#L56-L112>); [ProfileController.java:34–65](<backend/src/main/java/com/jabai/campustrack/Controllers/ProfileController.java#L34-L65>))
- Receive incident reports, calculate their priority, assign work, track their progress, and generate PDF reports when an incident is resolved. [CODE] ([IncidentService.java:100–163](<backend/src/main/java/com/jabai/campustrack/Services/IncidentService.java#L100-L163>); [IncidentService.java:289–305](<backend/src/main/java/com/jabai/campustrack/Services/IncidentService.java#L289-L305>); [IncidentService.java:386–408](<backend/src/main/java/com/jabai/campustrack/Services/IncidentService.java#L386-L408>))
- Send in-app notifications about assignments and status changes. [CODE] ([IncidentService.java:356–373](<backend/src/main/java/com/jabai/campustrack/Services/IncidentService.java#L356-L373>); [NotificationService.java:76–78](<backend/src/main/java/com/jabai/campustrack/Services/NotificationService.java#L76-L78>))
- Administer user accounts and manage buildings, rooms, assets, and incidents. [CODE] ([UserController.java:30–74](<backend/src/main/java/com/jabai/campustrack/Controllers/UserController.java#L30-L74>); [AssetController.java:29–72](<backend/src/main/java/com/jabai/campustrack/Controllers/AssetController.java#L29-L72>))
- Protect accounts and the service from unauthorized access and abuse. [USER]

The system calculates incident priority automatically from the incident details and the room and asset involved. [CODE] ([IncidentService.java:289–295](<backend/src/main/java/com/jabai/campustrack/Services/IncidentService.java#L289-L295>))

Access within the app is role-based: [CODE]

- Students can access incident reports they submitted. [CODE] ([IncidentService.java:602–612](<backend/src/main/java/com/jabai/campustrack/Services/IncidentService.java#L602-L612>); [IncidentController.java:61–65](<backend/src/main/java/com/jabai/campustrack/Controllers/IncidentController.java#L61-L65>))
- Workers and administrators can access all incident records. [CODE] ([IncidentService.java:602–612](<backend/src/main/java/com/jabai/campustrack/Services/IncidentService.java#L602-L612>); [IncidentController.java:47–65](<backend/src/main/java/com/jabai/campustrack/Controllers/IncidentController.java#L47-L65>))
- Administrators can view and manage all user accounts. [CODE] ([UserController.java:37–58](<backend/src/main/java/com/jabai/campustrack/Controllers/UserController.java#L37-L58>))
- Incident records include the reporter, assignee, and inspector's profile details, so workers and administrators can see those people's names, email addresses, phone numbers, and student numbers where recorded. [CODE] ([IncidentService.java:632–707](<backend/src/main/java/com/jabai/campustrack/Services/IncidentService.java#L632-L707>); [UserProfileResponseDto.java:44–72](<backend/src/main/java/com/jabai/campustrack/DTOs/Responses/UserProfileResponseDto.java#L44-L72>))

We do not sell personal data, use it for advertising or marketing, or share it with data brokers. [USER]

## 6. Storage and retention

We keep data in these places:

- MySQL, hosted for the project by Aiven in Singapore. [USER] ([database schema](<docs/DATABASE_DESIGN.md#L3-L5>); [application-prod.yaml:33–42](<backend/src/main/resources/application-prod.yaml#L33-L42>))
- The private Supabase Storage buckets `incident_pictures` and `PDFs`, in Singapore. [CODE] ([photo bucket](<microservices/django-microservice/src/incident_photo/services.py#L11-L12>); [PDF bucket](<microservices/django-microservice/src/pdf_parser/services.py#L13-L18>)); [USER] (private, Singapore)
- Your browser, for the sign-in token and the sidebar preference cookie. [CODE] ([api-auth.ts:34–41](<frontend/src/lib/api/api-auth.ts#L34-L41>); [sidebar.tsx:27–28](<frontend/src/components/ui/sidebar.tsx#L27-L28>))

The project's hosting providers are Vercel for the frontend, Render for the backend and Django microservice, and Aiven for MySQL, with Supabase for file storage. They operate in Singapore, and HTTPS is enforced. [USER]

We keep accounts and profile data while the account exists. In-app notifications remain while the account exists and are removed with the account. [CODE] ([V7](<backend/src/main/resources/db/migration/V7__Created_notifications_table.sql#L13-L18>)); [USER]

We keep incident records, their workflow history, their photos, and their generated PDF reports indefinitely. [USER]

If you ask us to delete your account, we will remove your account and profile details. We will anonymize your identity in the retained incident history, redact or regenerate the PDF reports, and remove recognizable people and metadata from the photos. We will then keep the redacted incident record as part of the history. [USER] The privacy contact handles these requests. [USER]

You can change or clear most optional profile data. A student number, once saved, cannot be changed by you. [CODE] ([UserService.java:135–150](<backend/src/main/java/com/jabai/campustrack/Services/UserService.java#L135-L150>))

## 7. Sharing and processors

We share data in these ways:

- With administrators and maintenance workers within CampusTrack, according to the access rules in section 5. [CODE] ([IncidentService.java:602–612](<backend/src/main/java/com/jabai/campustrack/Services/IncidentService.java#L602-L612>); [IncidentController.java:47–72](<backend/src/main/java/com/jabai/campustrack/Controllers/IncidentController.java#L47-L72>))
- With service providers that host the project or process data for it: Vercel, Render, Aiven, and Supabase. [CODE] ([Supabase client](<microservices/django-microservice/src/core/supabase_client.py#L7-L13>)); [USER] (providers and Singapore location)
- With Google Fonts when a PDF report is generated. The report service fetches a font stylesheet from Google Fonts; that request carries the service's network metadata, not the report contents. [CODE] ([PDF template](<microservices/django-microservice/src/pdf_parser/templates/pdf/incident_report_pdf.html#L8>))

We do not sell personal data or share it for advertising or marketing. [USER] We do not send email, SMS, or push notifications; notifications are shown inside the app. [CODE] ([NotificationService.java:76–78](<backend/src/main/java/com/jabai/campustrack/Services/NotificationService.java#L76-L78>))

Hosting and file storage take place in Singapore as stated above. [USER]

## 8. Security measures

We use the following measures:

- Passwords are stored as BCrypt hashes, and sign-in compares the submitted password with that hash. [CODE] ([SecurityConfig.java:60–62](<backend/src/main/java/com/jabai/campustrack/Securities/SecurityConfig.java#L60-L62>); [UserService.java:96–112](<backend/src/main/java/com/jabai/campustrack/Services/UserService.java#L96-L112>))
- Sign-in tokens are signed, expire after 24 hours, and are checked against a per-user token version. Changing a password invalidates earlier tokens. [CODE] ([JwtUtil.java:37–47](<backend/src/main/java/com/jabai/campustrack/Securities/JwtUtil.java#L37-L47>); [JwtFilter.java:59–65](<backend/src/main/java/com/jabai/campustrack/Securities/JwtFilter.java#L59-L65>); [UserService.java:194–195](<backend/src/main/java/com/jabai/campustrack/Services/UserService.java#L194-L195>))
- The backend applies role checks to user administration and to incident actions. [CODE] ([UserController.java:30–74](<backend/src/main/java/com/jabai/campustrack/Controllers/UserController.java#L30-L74>); [IncidentController.java:37–89](<backend/src/main/java/com/jabai/campustrack/Controllers/IncidentController.java#L37-L89>))
- Account registration and incident inputs use server-side validation, and passwords must have at least eight characters. [CODE] ([RegisterUserRequestDto.java:10–43](<backend/src/main/java/com/jabai/campustrack/DTOs/Requests/RegisterUserRequestDto.java#L10-L43>); [CreateIncidentRequestDto.java:6–27](<backend/src/main/java/com/jabai/campustrack/DTOs/Requests/CreateIncidentRequestDto.java#L6-L27>))
- Incident uploads are limited to 5 MB and to JPEG, PNG, and WebP files, with file-signature checks at the photo service. [CODE] ([upload limits](<backend/src/main/resources/application.yaml#L25-L28>); [Django photo middleware](<microservices/django-microservice/src/incident_photo/middleware.py#L49-L79>))
- Incident photos and PDF reports are kept in private storage buckets. [USER]
- The hosted service uses HTTPS. [USER]

## 9. Your rights under RA 10173

Under RA 10173, you have the right to: [USER]

- **Access** — ask what personal data we hold about you and obtain a copy. [USER]
- **Correction** — ask us to correct inaccurate or incomplete personal data. You can edit most profile fields in your account. A student number, once set, cannot be changed by you, so contact us if it needs correction. [CODE] ([UserService.java:135–150](<backend/src/main/java/com/jabai/campustrack/Services/UserService.java#L135-L150>)); [USER]
- **Erasure or blocking** — ask us to delete or stop using your personal data where the law allows it. Our retention and anonymization rules are in section 6. [USER]
- **Objection** — object to processing that relies on legitimate interests. [USER]
- **Portability** — ask for a copy of your personal data in an electronic format. [USER]
- **Damages** — seek compensation for harm caused by unlawful processing of your personal data. [USER]
- **Complaint** — lodge a complaint with the National Privacy Commission (NPC). [USER]

To exercise a right, email the privacy contact, Charles Henry M. Tinoy Jr., at [charleshenrytinoy8@gmail.com](mailto:charleshenrytinoy8@gmail.com). The lead developer handles these requests. [USER]

A parent or guardian may make a request for a user below 18. [USER]

## 10. Breach notification

The lead developer is responsible for handling a suspected personal data breach. [USER]

If a personal data breach occurs, we will notify the National Privacy Commission and affected users within 72 hours. [USER]

You can report a suspected breach to [charleshenrytinoy8@gmail.com](mailto:charleshenrytinoy8@gmail.com). [USER]

## 11. Cookies and analytics

We use one functional cookie, `sidebar_state`, to remember whether the sidebar is open or collapsed. It lasts for seven days. [CODE] ([sidebar.tsx:27–28](<frontend/src/components/ui/sidebar.tsx#L27-L28>); [sidebar.tsx:88–90](<frontend/src/components/ui/sidebar.tsx#L88-L90>))

We store your sign-in token in your browser's local storage. Signing out removes it. [CODE] ([api-auth.ts:34–52](<frontend/src/lib/api/api-auth.ts#L34-L52>); [api-client.ts:17–30](<frontend/src/lib/api/api-client.ts#L17-L30>))

We do not use analytics, advertising, or third-party tracking tools. [CODE] ([package.json:11–25](<frontend/package.json#L11-L25>); [root layout](<frontend/src/app/layout.tsx#L27-L37>)); [USER]

We do not currently plan to add analytics or other tracking. If that changes, we will update this policy. [USER]

## 12. Children's data

Some CampusTrack users may be below 18. [USER]

A person below 18 may use CampusTrack only with the consent of a parent or guardian. [USER]

A parent or guardian may contact the privacy contact to ask about, correct, or request deletion of a child's personal data. [USER]

The retention rules in section 6 apply to data belonging to users below 18. [USER]

## 13. Changes to this policy

This policy is effective on 20 December 2026. [USER]

We may update this policy. When we do, we will change the effective date and make the latest version available from the privacy contact. [USER]

## 14. Contact

For questions, requests, or complaints about this policy or your personal data, contact:

**Charles Henry M. Tinoy Jr.**
Lead developer, CampusTrack
[charleshenrytinoy8@gmail.com](mailto:charleshenrytinoy8@gmail.com) [USER]

The lead developer handles privacy requests and data breaches. [USER]

---

# Internal appendices — do not copy to the public page

These appendices are working notes for review. The source tags in the policy body and the appendices are not part of the public-facing policy. Do not publish this policy until the issues below are resolved. [TODO]

## A. Fix before publishing

- [ ] **Remove demo accounts from the production path.** `V12__Added_sample_data.sql` is a regular Flyway migration that inserts demo users (including staff roles) with personal data and password hashes. Its comments document a shared demo password, which is not reproduced here. Production also enables Flyway. Recommended fix: move demo data to a development-only seed, remove or disable it in production, rotate every demo credential, and check whether demo accounts already exist in deployed databases. ([V12](<backend/src/main/resources/db/migration/V12__Added_sample_data.sql#L214-L316>); [application-prod.yaml:44–45](<backend/src/main/resources/application-prod.yaml#L44-L45>))
- [ ] **Remove secrets from source and pending commits.** A literal developer JWT signing secret is present in the default configuration, and a literal Django secret key with `DEBUG = True` is present in the Django settings. `JWT-Production.txt` and `backend/docker.local.env` are staged for commit. These values are not reproduced here. Recommended fix: unstage the files, replace committed values with environment or secret-manager references, rotate all exposed credentials, and remove them from history if they were previously committed. ([application.yaml](<backend/src/main/resources/application.yaml>); [settings.py:29–32](<microservices/django-microservice/src/core/settings.py#L29-L32>))
- [ ] **Fix incident edit authorization.** An incident owner can submit `reportedById` and `status` through PATCH. Changing the reporter and setting the status to resolved can generate a PDF containing another user's contact details. Recommended fix: allow only the fields appropriate to the role, block reporter changes by non-admins, and add tests for this path. ([IncidentController.java:75–85](<backend/src/main/java/com/jabai/campustrack/Controllers/IncidentController.java#L75-L85>); [UpdateIncidentRequestDto.java:9–15](<backend/src/main/java/com/jabai/campustrack/DTOs/Requests/UpdateIncidentRequestDto.java#L9-L15>); [IncidentService.java:251–256](<backend/src/main/java/com/jabai/campustrack/Services/IncidentService.java#L251-L256>); [IncidentService.java:297–298](<backend/src/main/java/com/jabai/campustrack/Services/IncidentService.java#L297-L298>))
- [ ] **Replace public-style file links with authenticated access.** The buckets are private, but the code requests public URLs and has no signed-URL path, so photo and PDF access can fail. Recommended fix: generate short-lived signed URLs or serve files through an authorized endpoint, and test photo/PDF viewing and deletion. ([photo service](<microservices/django-microservice/src/incident_photo/services.py#L25-L32>); [PDF service](<microservices/django-microservice/src/pdf_parser/services.py#L13-L19>))
- [ ] **Implement the deletion, anonymization, and redaction promised in section 6.** Account deletion currently uses a plain user delete, which database restrictions can block for users with incident, maintenance, or status-history records. Generated PDFs are never deleted, and file cleanup does not run when a building or room cascades to incidents. Recommended fix: implement identity detachment and anonymization across retained history, regenerate or redact report PDFs, remove identifiable image content and metadata, and clean up files on every deletion path. ([UserService.java:200–205](<backend/src/main/java/com/jabai/campustrack/Services/UserService.java#L200-L205>); [V3](<backend/src/main/resources/db/migration/V3__Created_assets_incidents_maintenance_records_and_nfc_tags_table.sql#L57-L81>); [V5](<backend/src/main/resources/db/migration/V5__Added_incident_workflow_schema.sql#L55-L60>); [IncidentService.java:308–323](<backend/src/main/java/com/jabai/campustrack/Services/IncidentService.java#L308-L323>))
- [ ] **Add age and parental-consent handling.** Registration does not collect age or verify parent/guardian consent. Recommended fix: add an age step or a lawful process for minors, record consent, and provide a withdrawal/removal path. [TODO]
- [ ] **Publish the policy and link it.** The privacy page is empty, and no navigation links to it. Recommended fix: populate it from the clean policy body, link it from login, registration, and account screens, and do not treat it as a consent checkbox. ([privacy page](<frontend/src/app/(main)/privacy-policy/page.tsx>))
- [ ] **Make accounts harder to enumerate and guess.** Login distinguishes an unknown email from a wrong password, registration reveals duplicate email/student-number conflicts, and no login throttling was found. Recommended fix: use generic authentication errors, add rate limiting and lockout, and avoid exposing duplicate-account checks. ([UserService.java:96–102](<backend/src/main/java/com/jabai/campustrack/Services/UserService.java#L96-L102>); [UserService.java:56–83](<backend/src/main/java/com/jabai/campustrack/Services/UserService.java#L56-L83>))
- [ ] **Close token and authorization gaps.** The role is taken from the token and role changes do not increment the token version. The Django service does not check the token version and its file endpoints have no ownership checks. Recommended fix: revoke tokens on role changes, re-check roles from the database or use a mechanism that does, and validate ownership and token version at the Django boundary. ([JwtFilter.java:43–50](<backend/src/main/java/com/jabai/campustrack/Securities/JwtFilter.java#L43-L50>); [Django middleware](<microservices/django-microservice/src/pdf_parser/middleware.py#L46-L52>); [incident photo views](<microservices/django-microservice/src/incident_photo/views.py#L15-L54>))
- [ ] **Reduce staff access and profile exposure.** Workers can retrieve all incident records, and incident responses include complete participant profiles (phone, email, student number). Recommended fix: restrict workers to assigned or otherwise necessary incidents, return only the profile fields each role needs, and document why broader access is necessary if retained. ([IncidentService.java:602–612](<backend/src/main/java/com/jabai/campustrack/Services/IncidentService.java#L602-L612>); [IncidentService.java:632–707](<backend/src/main/java/com/jabai/campustrack/Services/IncidentService.java#L632-L707>))
- [ ] **Remove development-open routes from production.** The default configuration opens several API trees without authentication; production defaults it to false, but the deployment must be verified. Recommended fix: fail closed when the production profile is active and add a deployment check. ([SecurityConfig.java:31–42](<backend/src/main/java/com/jabai/campustrack/Securities/SecurityConfig.java#L31-L42>); [application.yaml:14–19](<backend/src/main/resources/application.yaml#L14-L19>))
- [ ] **Add a correction path for student numbers and optional fields.** Student numbers become immutable after first save, and there is no correction endpoint. Consider a protected admin correction flow and an explicit consent/timestamp option if you later decide to rely on consent for optional fields. ([UserService.java:135–150](<backend/src/main/java/com/jabai/campustrack/Services/UserService.java#L135-L150>); [UpdateUserRequestDto.java:9–34](<backend/src/main/java/com/jabai/campustrack/DTOs/Requests/UpdateUserRequestDto.java#L9-L34>))
- [ ] **Remove identifiable image metadata at upload.** Uploaded files are stored as received. Recommended fix: strip EXIF and other metadata at ingestion and document the change in the image flow. ([photo service](<microservices/django-microservice/src/incident_photo/services.py#L23-L29>))
- [ ] **Address the missing supporting controls.** No backups were reported; provider access logs were not confirmed; the sidebar cookie has no `HttpOnly`, `Secure`, or `SameSite` attributes; and no explicit CSP was found. Recommended fix: decide backup requirements and test restoration, document log retention, harden cookie flags, and add a Content Security Policy. [TODO]
- [ ] **Make search and log handling safer.** Admin user searches send names, emails, and student numbers in query strings, where browser history or proxy logs may retain them. Recommended fix: move sensitive search terms to a body or otherwise minimize logging, and avoid printing backend errors verbatim. ([admin user search](<frontend/src/components/admin/admin-users-page-client.tsx#L77-L89>); [api-admin-users.ts:54–82](<frontend/src/lib/api/api-admin-users.ts#L54-L82>))
- [ ] **Remove or guard sample routes.** The sample dashboard allows any signed-in role to open profile/delete-account controls, and the sample login/register pages are public. Recommended fix: remove the sample routes from production builds or restrict them to a development-only path. ([sample dashboard:96–107](<frontend/src/app/(sample)/sample/user/dashboard/page.tsx#L96-L107>))
- [ ] **Add the missing privacy notice and policy link.** The registration and login pages contain no privacy notice or policy link. Recommended fix: make the policy accessible before account creation without claiming a consent checkbox where none exists. ([register page](<frontend/src/app/(auth)/register/page.tsx#L100-L283>); [login page](<frontend/src/app/(auth)/login/page.tsx#L59-L99>))
- [ ] **Update the privacy page copy.** Fill the empty policy page with the clean policy body, without source tags or these internal appendices, then remove the audit tags from that copy. ([privacy page](<frontend/src/app/(main)/privacy-policy/page.tsx>))
- [ ] **Remove audit tags and these appendices before publication.** Delete every `[CODE]`, `[USER]`, and `[TODO]` marker and all internal notes from the public copy.

## C. Reminder

This is not legal advice and should be reviewed by the University of Cebu's Data Protection Officer or a lawyer before publication. [TODO]
