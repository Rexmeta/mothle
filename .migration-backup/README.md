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
