import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy | CampusTrack",
  description:
    "How CampusTrack collects, uses, stores, and shares personal data.",
};

const contactEmail = "charleshenrytinoy8@gmail.com";

const tocItems = [
  { id: "who-we-are", title: "1. Who we are" },
  { id: "data-we-collect", title: "2. Data we collect" },
  { id: "why-we-collect-it", title: "3. Why we collect it" },
  { id: "source-of-data", title: "4. Source of data" },
  { id: "how-we-use-it", title: "5. How we use it" },
  { id: "storage-and-retention", title: "6. Storage and retention" },
  { id: "sharing-and-processors", title: "7. Sharing and processors" },
  { id: "security-measures", title: "8. Security measures" },
  { id: "your-rights", title: "9. Your rights under RA 10173" },
  { id: "breach-notification", title: "10. Breach notification" },
  { id: "cookies-and-analytics", title: "11. Cookies and analytics" },
  { id: "childrens-data", title: "12. Children’s data" },
  { id: "changes-to-this-policy", title: "13. Changes to this policy" },
  { id: "contact", title: "14. Contact" },
];

const dataCategories = [
  {
    category: "Account and profile details",
    examples:
      "First, middle and last name, suffix, email address, phone number, student number, department, role, worker specialty and availability, optional profile image path, and account timestamps",
    handling:
      "Stored in MySQL. Displayed in account and administration screens. Incident records can include participant profiles, which authorized staff can see.",
  },
  {
    category: "Sign-in password",
    examples:
      "The password you enter when registering, signing in, or changing your password",
    handling: "Stored only as a BCrypt hash. Never displayed.",
  },
  {
    category: "Incident report content",
    examples:
      "Room, asset, category, free-text description, safety-hazard answer, operational-impact answer, affected area, priority, status, and timestamps",
    handling:
      "Stored in MySQL. Displayed to the reporter, workers, and administrators as permitted by their roles.",
  },
  {
    category: "Incident photo",
    examples:
      "A JPEG, PNG, or WebP image of up to 5 MB, uploaded from a file or captured with the camera",
    handling:
      "Stored in a private Supabase Storage bucket. Its stored filename is kept in MySQL, and the photo is displayed to users who can access the incident.",
  },
  {
    category: "Workflow and audit records",
    examples:
      "Reporter, assignee, inspector and reviewer references, rejection and unresolved reasons, maintenance actions and remarks, status changes, and their timestamps",
    handling:
      "Stored in MySQL. Displayed to authorized workers and administrators; the reporter can receive some of the same reasons through notifications.",
  },
  {
    category: "Notifications",
    examples:
      "A message about an incident, its type, its linked incident, and the time you read it",
    handling: "Stored in MySQL. Displayed only to the recipient.",
  },
  {
    category: "Generated PDF reports",
    examples:
      "A report containing the incident and the names, student numbers or user IDs, roles, departments, phone/email contacts, description, dates, and location of the people involved",
    handling:
      "Stored in a private Supabase Storage bucket, with its link in MySQL. Made available to users who can access the incident; the worker screen shows a download link.",
  },
  {
    category: "Sign-in token",
    examples:
      "A signed token containing a user ID, role, token version, issuer, issue time, and expiry",
    handling:
      "Stored in the browser's local storage. Sent with requests to the backend. Not displayed.",
  },
  {
    category: "Sidebar preference",
    examples: "Whether the sidebar is open or collapsed",
    handling:
      "Stored in a browser cookie for seven days. Displayed only as an interface preference.",
  },
];

const textLinkClassName =
  "font-medium text-primary underline underline-offset-4 hover:text-primary/80";

export default function PrivacyPolicyPage() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 py-12 sm:px-6 md:py-16">
      <header>
        <p className="font-medium text-primary">CampusTrack</p>
        <h1 className="mt-3 text-4xl font-semibold">Privacy Policy</h1>
        <p className="mt-6 text-muted-foreground">
          This policy explains how CampusTrack handles personal data under the
          Data Privacy Act of 2012 (RA 10173). In this policy, “personal data”
          means information that can identify you or be linked to you.
        </p>
        <p className="mt-2 text-muted-foreground">
          Effective date: 20 December 2026
        </p>
      </header>

      <nav
        aria-label="Privacy policy sections"
        className="mt-8 rounded-2xl border bg-muted/40 p-5"
      >
        <p className="font-medium">On this page</p>
        <ol className="mt-3 grid list-none gap-x-8 gap-y-2 p-0 sm:grid-cols-2">
          {tocItems.map((item) => (
            <li key={item.id}>
              <Link
                href={`#${item.id}`}
                className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              >
                {item.title}
              </Link>
            </li>
          ))}
        </ol>
      </nav>

      <article className="mt-12 space-y-12">
        <section
          aria-labelledby="who-we-are"
          className="space-y-4"
        >
          <h2 id="who-we-are" className="text-3xl font-semibold">
            1. Who we are
          </h2>
          <p>
            CampusTrack is a campus asset and incident management system for
            reporting and tracking maintenance problems.
          </p>
          <p>
            CampusTrack is operated by{" "}
            <strong className="font-semibold">
              Charles Henry M. Tinoy Jr.
            </strong>
            , the lead developer, as his special project for an Object Oriented
            Programming subject in the Bachelor of Science in Information
            Technology program at University of Cebu–Banilad.
          </p>
          <p>
            The project currently covers the Banilad campus and may expand to
            other University of Cebu campuses.
          </p>
          <p>
            The privacy contact for this policy is Charles Henry M. Tinoy Jr.,
            lead developer, at{" "}
            <a href={`mailto:${contactEmail}`} className={textLinkClassName}>
              {contactEmail}
            </a>
            .
          </p>
        </section>

        <section
          aria-labelledby="data-we-collect"
          className="space-y-4"
        >
          <h2 id="data-we-collect" className="text-3xl font-semibold">
            2. Data we collect
          </h2>
          <p>We collect the following categories of personal data.</p>
          <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
            <div
              className="overflow-x-auto"
              role="region"
              aria-label="Data categories table"
              tabIndex={0}
            >
              <table className="w-full min-w-[48rem] border-collapse text-left">
                <caption className="sr-only">
                  Categories of personal data, examples, and how each is stored
                  or displayed.
                </caption>
                <thead className="bg-muted/40">
                  <tr>
                    <th
                      scope="col"
                      className="border-b px-4 py-3 text-left font-medium"
                    >
                      Category
                    </th>
                    <th
                      scope="col"
                      className="border-b px-4 py-3 text-left font-medium"
                    >
                      Examples
                    </th>
                    <th
                      scope="col"
                      className="border-b px-4 py-3 text-left font-medium"
                    >
                      Stored or displayed only
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {dataCategories.map((row) => (
                    <tr
                      key={row.category}
                      className="border-b align-top last:border-b-0"
                    >
                      <th
                        scope="row"
                        className="px-4 py-4 text-left align-top font-medium"
                      >
                        {row.category}
                      </th>
                      <td className="px-4 py-4 align-top">{row.examples}</td>
                      <td className="px-4 py-4 align-top">{row.handling}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <p>
            The description, reasons, maintenance remarks, notifications, and
            photos can contain personal data that you or staff choose to put
            there, including information about other people.
          </p>
          <p>
            Incident reports require a photo. The photo service stores the image
            data it receives, and it does not strip metadata (hidden details
            stored with the file) from the photo. If you choose to take a photo
            with your camera, the app asks your browser for camera permission
            and uses the camera only to capture that photo.
          </p>
          <p>
            You may leave optional profile fields blank. You can change or clear
            most optional fields later, but a student number, once saved, cannot
            be changed by you.
          </p>
          <p>
            We do not ask for University of Cebu account credentials, import
            University of Cebu student records, or operate a student lookup
            using University of Cebu data. CampusTrack accounts are created
            through this app or by an administrator.
          </p>
        </section>

        <section
          aria-labelledby="why-we-collect-it"
          className="space-y-4"
        >
          <h2 id="why-we-collect-it" className="text-3xl font-semibold">
            3. Why we collect it
          </h2>
          <p>We rely on the following bases in Section 12 of RA 10173.</p>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong className="font-medium">Your account:</strong> Section
              12(b), performance of a contract or account administration. We
              need this data to create, run, and secure your account and give
              you access to the system.
            </li>
            <li>
              <strong className="font-medium">
                Security and abuse prevention:
              </strong>{" "}
              Section 12(f), legitimate interests.
            </li>
            <li>
              <strong className="font-medium">Incident reports:</strong> Section
              12(f), legitimate interests in campus safety, protecting assets,
              and receiving and handling reported incidents. This is the only
              basis we rely on for those reports.
            </li>
            <li>
              <strong className="font-medium">Optional profile data:</strong> We
              process these fields as part of account administration and
              legitimate interests, not consent.
            </li>
          </ul>
          <p>
            “Legitimate interests” means a real operational need that does not
            override your fundamental rights and freedoms.
          </p>
          <p>
            Except for the parent or guardian consent required for users below
            18, we do not use consent as the basis for the processing described
            above.
          </p>
        </section>

        <section
          aria-labelledby="source-of-data"
          className="space-y-4"
        >
          <h2 id="source-of-data" className="text-3xl font-semibold">
            4. Source of data
          </h2>
          <p>We obtain data from the following sources:</p>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              You, when you register, sign in, edit your profile, report an
              incident, or upload or capture a photo.
            </li>
            <li>
              Administrators, who can create accounts and assign roles, and can
              file an incident for another user.
            </li>
            <li>
              Records generated by the system, such as notifications, priority
              calculations, audit entries, and PDF reports.
            </li>
          </ul>
          <p>
            Public registration creates a Student account. Administrator-created
            accounts can be assigned an Administrator, Worker, or Student role.
          </p>
          <p>
            We do not obtain data from University of Cebu student-information
            systems.
          </p>
        </section>

        <section
          aria-labelledby="how-we-use-it"
          className="space-y-4"
        >
          <h2 id="how-we-use-it" className="text-3xl font-semibold">
            5. How we use it
          </h2>
          <p>We use the data to:</p>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              Create and maintain accounts, sign you in, and let you change your
              password.
            </li>
            <li>
              Receive incident reports, calculate their priority, assign work,
              track their progress, and generate PDF reports when an incident is
              resolved.
            </li>
            <li>
              Send in-app notifications about assignments and status changes.
            </li>
            <li>
              Administer user accounts and manage buildings, rooms, assets, and
              incidents.
            </li>
            <li>
              Protect accounts and the service from unauthorized access and
              abuse.
            </li>
          </ul>
          <p>
            The system calculates incident priority automatically from the
            incident details and the room and asset involved.
          </p>
          <p>Access within the app is role-based:</p>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              Students can access incident reports they submitted.
            </li>
            <li>
              Workers and administrators can access all incident records.
            </li>
            <li>
              Administrators can view and manage all user accounts.
            </li>
            <li>
              Incident records include the reporter, assignee, and
              inspector’s profile details, so workers and administrators can see
              those people’s names, email addresses, phone numbers, and student
              numbers where recorded.
            </li>
          </ul>
          <p>
            We do not sell personal data, use it for advertising or marketing,
            or share it with data brokers.
          </p>
        </section>

        <section
          aria-labelledby="storage-and-retention"
          className="space-y-4"
        >
          <h2 id="storage-and-retention" className="text-3xl font-semibold">
            6. Storage and retention
          </h2>
          <p>We keep data in these places:</p>
          <ul className="list-disc space-y-2 pl-5">
            <li>MySQL, hosted for the project by Aiven in Singapore.</li>
            <li>
              The private Supabase Storage buckets for incident photos and PDF
              reports, in Singapore.
            </li>
            <li>
              Your browser, for the sign-in token and the sidebar preference
              cookie.
            </li>
          </ul>
          <p>
            The project’s hosting providers are Vercel for the frontend, Render
            for the backend and Django microservice, and Aiven for MySQL, with
            Supabase for file storage. They operate in Singapore, and HTTPS is
            enforced.
          </p>
          <p>
            We keep accounts and profile data while the account exists. In-app
            notifications remain while the account exists and are removed with
            the account.
          </p>
          <p>
            We keep incident records, their workflow history, their photos, and
            their generated PDF reports indefinitely.
          </p>
          <p>
            If you ask us to delete your account, we will remove your account
            and profile details. We will anonymize your identity in the retained
            incident history, redact or regenerate the PDF reports, and remove
            recognizable people and metadata from the photos. We will then keep
            the redacted incident record as part of the history. The privacy
            contact handles these requests.
          </p>
          <p>
            You can change or clear most optional profile data. A student
            number, once saved, cannot be changed by you.
          </p>
        </section>

        <section
          aria-labelledby="sharing-and-processors"
          className="space-y-4"
        >
          <h2 id="sharing-and-processors" className="text-3xl font-semibold">
            7. Sharing and processors
          </h2>
          <p>We share data in these ways:</p>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              With administrators and maintenance workers within CampusTrack,
              according to the access rules in section 5.
            </li>
            <li>
              With service providers that host the project or process data for
              it: Vercel, Render, Aiven, and Supabase.
            </li>
            <li>
              With Google Fonts when a PDF report is generated. The report
              service fetches a font stylesheet from Google Fonts; that request
              carries the service’s network metadata, not the report contents.
            </li>
          </ul>
          <p>
            We do not sell personal data or share it for advertising or
            marketing. We do not send email, SMS, or push notifications;
            notifications are shown inside the app.
          </p>
          <p>Hosting and file storage take place in Singapore as stated above.</p>
        </section>

        <section
          aria-labelledby="security-measures"
          className="space-y-4"
        >
          <h2 id="security-measures" className="text-3xl font-semibold">
            8. Security measures
          </h2>
          <p>We use the following measures:</p>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              Passwords are stored as BCrypt hashes, and sign-in compares the
              submitted password with that hash.
            </li>
            <li>
              Sign-in tokens are signed, expire after 24 hours, and are checked
              against a per-user token version. Changing a password invalidates
              earlier tokens.
            </li>
            <li>
              The backend applies role checks to user administration and to
              incident actions.
            </li>
            <li>
              Account registration and incident inputs use server-side
              validation, and passwords must have at least eight characters.
            </li>
            <li>
              Incident uploads are limited to 5 MB and to JPEG, PNG, and WebP
              files, with file-signature checks at the photo service.
            </li>
            <li>
              Incident photos and PDF reports are kept in private storage
              buckets.
            </li>
            <li>The hosted service uses HTTPS.</li>
          </ul>
        </section>

        <section
          aria-labelledby="your-rights"
          className="space-y-4"
        >
          <h2 id="your-rights" className="text-3xl font-semibold">
            9. Your rights under RA 10173
          </h2>
          <p>Under RA 10173, you have the right to:</p>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong className="font-medium">Access</strong> — ask what personal
              data we hold about you and obtain a copy.
            </li>
            <li>
              <strong className="font-medium">Correction</strong> — ask us to
              correct inaccurate or incomplete personal data. You can edit most
              profile fields in your account. A student number, once set, cannot
              be changed by you, so contact us if it needs correction.
            </li>
            <li>
              <strong className="font-medium">Erasure or blocking</strong> — ask
              us to delete or stop using your personal data where the law allows
              it. Our retention and anonymization rules are in section 6.
            </li>
            <li>
              <strong className="font-medium">Objection</strong> — object to
              processing that relies on legitimate interests.
            </li>
            <li>
              <strong className="font-medium">Portability</strong> — ask for a
              copy of your personal data in an electronic format.
            </li>
            <li>
              <strong className="font-medium">Damages</strong> — seek
              compensation for harm caused by unlawful processing of your
              personal data.
            </li>
            <li>
              <strong className="font-medium">Complaint</strong> — lodge a
              complaint with the National Privacy Commission (NPC).
            </li>
          </ul>
          <p>
            To exercise a right, email the privacy contact, Charles Henry M.
            Tinoy Jr., at{" "}
            <a href={`mailto:${contactEmail}`} className={textLinkClassName}>
              {contactEmail}
            </a>
            . The lead developer handles these requests.
          </p>
          <p>
            A parent or guardian may make a request for a user below 18.
          </p>
        </section>

        <section
          aria-labelledby="breach-notification"
          className="space-y-4"
        >
          <h2 id="breach-notification" className="text-3xl font-semibold">
            10. Breach notification
          </h2>
          <p>
            The lead developer is responsible for handling a suspected personal
            data breach.
          </p>
          <p>
            If a personal data breach occurs, we will notify the National
            Privacy Commission and affected users within 72 hours.
          </p>
          <p>
            You can report a suspected breach to{" "}
            <a href={`mailto:${contactEmail}`} className={textLinkClassName}>
              {contactEmail}
            </a>
            .
          </p>
        </section>

        <section
          aria-labelledby="cookies-and-analytics"
          className="space-y-4"
        >
          <h2 id="cookies-and-analytics" className="text-3xl font-semibold">
            11. Cookies and analytics
          </h2>
          <p>
            We use one functional cookie, sidebar_state, to remember whether the
            sidebar is open or collapsed. It lasts for seven days.
          </p>
          <p>
            We store your sign-in token in your browser’s local storage.
            Signing out removes it.
          </p>
          <p>
            We do not use analytics, advertising, or third-party tracking tools.
          </p>
          <p>
            We do not currently plan to add analytics or other tracking. If that
            changes, we will update this policy.
          </p>
        </section>

        <section
          aria-labelledby="childrens-data"
          className="space-y-4"
        >
          <h2 id="childrens-data" className="text-3xl font-semibold">
            12. Children’s data
          </h2>
          <p>Some CampusTrack users may be below 18.</p>
          <p>
            A person below 18 may use CampusTrack only with the consent of a
            parent or guardian.
          </p>
          <p>
            A parent or guardian may contact the privacy contact to ask about,
            correct, or request deletion of a child’s personal data.
          </p>
          <p>The retention rules in section 6 apply to users below 18.</p>
        </section>

        <section
          aria-labelledby="changes-to-this-policy"
          className="space-y-4"
        >
          <h2 id="changes-to-this-policy" className="text-3xl font-semibold">
            13. Changes to this policy
          </h2>
          <p>This policy is effective on 20 December 2026.</p>
          <p>
            We may update this policy. When we do, we will change the effective
            date and make the latest version available from the privacy contact.
          </p>
        </section>

        <section
          aria-labelledby="contact"
          className="space-y-4"
        >
          <h2 id="contact" className="text-3xl font-semibold">
            14. Contact
          </h2>
          <p>
            For questions, requests, or complaints about this policy or your
            personal data, contact:
          </p>
          <address className="not-italic">
            <p className="font-medium">Charles Henry M. Tinoy Jr.</p>
            <p>Lead developer, CampusTrack</p>
            <p>
              <a
                href={`mailto:${contactEmail}`}
                className={textLinkClassName}
              >
                {contactEmail}
              </a>
            </p>
          </address>
          <p>The lead developer handles privacy requests and data breaches.</p>
        </section>
      </article>

      <footer className="mt-14 border-t pt-6">
        <Link href="/" className={textLinkClassName}>
          Back to CampusTrack
        </Link>
      </footer>
    </main>
  );
}
