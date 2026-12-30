# RoleplayX Web

Independent Next.js marketing application for RoleplayX. The marketing project does not implement accounts, the simulation runtime, assessments, scenario management, or billing.

## Development

```sh
npm ci
npm run dev
npm run check
```

- `npm run build` builds the Vercel-compatible application and its CRM webhook adapter.
- `npm run build:sites` generates the Sites-compatible static export in `out/`.
- `node scripts/check-export.mjs` checks the exported pages, asset links, and default indexing controls.

Use `.env.example` as the configuration reference. See [the integration guide](docs/RoleplayX-Integration-Guide.md) for the public catalog contract, campaign events, CRM, checkout, and deployment.

## Solution pages

The public brief in `messages/cases.json` joins to `components/solution-stories.json` by key. The 14 pages use English, Korean, Simplified Chinese and Japanese. The before and after counts are fictional examples out of 20, displayed with a disclosure. Keep private packages, prompts and assessment keys outside this repository.

Next.js and the Sites inbox worker serve `/api/availability/` from the marketing origin. The server reads `/api/scenarios/solution-catalog` from `ROLEPLAYX_APP_URL` without forwarding cookies or credentials. Standalone static exports query the app directly. An approved key, version ID, scenario ID and matching language enable the persona picker. Unavailable entries retain a demo request link. Application permissions remain authoritative.

Run `npm run verify` with the default unindexed settings for the static export, link checks, localization and solution examples. A server deployment uses `npm run build`. Hosting credentials and the managed site identity are excluded from GitHub.

## Private inquiry inbox

Use Node 22.13+ or Node 24 for the SQLite tests. Run `npm run test:inbox` and `npm run build:inbox` to build the hosted Worker from the same Next.js export. The build checks all public response bodies against the export. This target needs the Sites D1 binding DB with the committed migrations. It serves the marketing site and handles same-origin POST requests at `/api/lead/`. The standard Next.js server build still uses the CRM adapter.

The owner can review inquiries in the Sites database table `inquiries`. There is no public read endpoint. A new row is an inquiry, not a calendar booking or a payment. The inbox stores the submitted details, consent flag, language, selected case, selected plan, and allowlisted attribution. No automatic emails, deletion schedule, or CRM forwarding run in inbox mode. Review access, retention and handling before opening to external traffic.

The managed project ID and deployment credentials stay outside this repository. For a Sites deployment preserve the existing project ID and use d1 set to DB, r2 set to null, with no static field. A conventional static export requires an external intake URL and does not enable the inbox.

## Managing inquiries

Open `/inbox/` while signed into Sites as the designated owner. Configure `INBOX_OWNER_EMAIL` as a private runtime secret. Keep the managed identity boundary in place. The Worker requires both identity headers supplied by the hosting platform and checks the verified email against this setting. Missing identity, an unset secret, and service-only access return 404. Do not serve this route behind a proxy accepting caller-supplied identity headers.

The Korean inbox supports search, pipeline stages, internal notes and follow-up dates in Korea time. Search terms use POST to stay out of URLs. The test tab contains reserved .invalid email submissions and excludes them from pipeline totals. Saving a stage records an internal action only. It does not notify a customer, create a calendar event, charge a payment method, or establish verified revenue. Conflicting edits must be reopened before saving. The follow-up migration adds columns without rewriting the previous migration.

## Meeting coordination

The optional preferred time on the contact form uses the visitor's device timezone. The API accepts Unix seconds in `preferredAt` together with the IANA `timezone`. It records a preference only. No customer email, paid booking or calendar event is triggered by submission.

After agreeing a time with the customer, use the private inbox to set the stage to 미팅 예정 and enter the meeting time in Korea time. The inbox checks for overlapping 30-minute meetings across its own live records. Test entries use a separate schedule. Clear the meeting time when changing stages. External calendar availability and cancellations are managed separately.

The reply link opens a localized draft in the operator's mail client for review. The private .ics download uses UTC times and excludes customer contact details and internal notes. Importing the file or sending a reply is a separate action.

## Release checks

On Sites, sign in as the inbox owner and open `/inbox/?view=launch`. Check each scenario and pilot by language. This view checks catalog and configuration only. Complete an authorized test session and verify the receipt in the app before launch. Set pilot settings on the running server, including a distinct checkout path and approved scope for each advertised language. Missing offers fall back to inquiries.
