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

With `ROLEPLAYX_APP_URL` configured, the browser requests `/api/scenarios/solution-catalog` from the HTTPS app origin. An approved key, version ID, scenario ID and matching language enable the persona picker. Unavailable entries retain a demo request link. Application permissions remain authoritative.

Run `npm run verify` with the default unindexed settings for the static export, link checks, localization and solution examples. A server deployment uses `npm run build`. Hosting credentials and the managed site identity are excluded from GitHub.

## Private inquiry inbox

Use Node 22.13+ or Node 24 for the SQLite tests. Run `npm run test:inbox` and `npm run build:inbox` to build the hosted Worker from the same Next.js export. The build checks all public response bodies against the export. This target needs the Sites D1 binding DB with the committed migrations. It serves the marketing site and handles same-origin POST requests at `/api/lead/`. The standard Next.js server build still uses the CRM adapter.

The owner can review inquiries in the Sites database table `inquiries`. There is no public read endpoint. A new row is an inquiry, not a calendar booking or a payment. The inbox stores the submitted details, consent flag, language, selected case, selected plan, and allowlisted attribution. No automatic emails, deletion schedule, or CRM forwarding run in inbox mode. Review access, retention and handling before opening to external traffic.

The managed project ID and deployment credentials stay outside this repository. For a Sites deployment preserve the existing project ID and use d1 set to DB, r2 set to null, with no static field. A conventional static export requires an external intake URL and does not enable the inbox.
