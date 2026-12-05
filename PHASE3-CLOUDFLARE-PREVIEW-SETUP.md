# CalculatorsHub Phase 3 — Cloudflare Preview Setup

Do not point this preview configuration at production D1 or R2 resources.

## 1. Prerequisites

- Node.js 22 or newer.
- npm registry access (required for `npm ci`).
- A Cloudflare preview Worker environment.
- A preview D1 database and preview R2 bucket.
- `CMS_SETUP_TOKEN`, `CMS_RECOVERY_TOKEN`, and any contact/email secrets configured as Worker secrets.

## 2. Install and build locally

From the project root:

```bash
npm ci
npm test
npm run build
```

Do not proceed to deploy if `npm ci` or `npm run build` fails.

## 3. D1 migration

The migration directory contains five ordered migrations:

1. `0001_cms.sql`
2. `0002_cms_completion.sql`
3. `0003_editorial_workflows.sql`
4. `0004_media_checksum.sql`
5. `0005_calculator_category_assignments.sql`

Update the preview D1 database ID in `wrangler.jsonc`, then apply migrations to the preview database using Wrangler's D1 migration command. Confirm that the `calculator_categories` table contains 50 rows and that the five original category records match `src/data/categories.json` exactly.

## 4. R2 binding

Create a preview R2 bucket and bind it as `CMS_MEDIA`, matching `wrangler.jsonc`. Do not use the production media bucket. Test upload, duplicate detection, image replacement, reference-protected deletion, full backup, database-only backup, media-only backup and restore rollback.

## 5. Worker configuration

Confirm `wrangler.jsonc` points to the preview D1 database and preview R2 bucket. The existing one-minute Cron Trigger is configured under `triggers.crons`. Set the required secrets using Wrangler secrets; do not put tokens in `vars` or commit them to `.env`.

Required secrets/values include:

- `CMS_SETUP_TOKEN` — one-time initial administrator setup token.
- `CMS_RECOVERY_TOKEN` — owner-controlled account recovery secret.
- `RESEND_API_KEY` — only if the contact form email integration is enabled.
- `RESEND_FROM` — optional verified sender address.
- `ALLOWED_ORIGIN` — optional exact site origin for the contact endpoint.

`PUBLIC_ALLOW_INDEXING` should remain `false` for preview.

## 6. Preview acceptance checklist

- Complete a clean `npm ci` and successful Astro build.
- Run all 132 local tests.
- Confirm all five D1 migrations apply to preview D1.
- Confirm 50 calculator mappings and original category records remain exact.
- Create a new category, assign one or more calculators, and verify the category index and detail page.
- Test page/blog visual editing, source editing, tables, links, image uploads and undo/redo in a real browser.
- Test revisions, compare, restore and authorization.
- Test scheduled publishing through a real Cron Trigger invocation.
- Test full/database/media backup and restore, including missing R2 object and failed D1 batch cases.
- Test server pagination/search/filters with more than 100 rows in each relevant list.
- Test malicious HTML payloads through the actual deployed `HTMLRewriter` sanitizer path.
- Test media reference protection and user-role restrictions using direct API requests.
- Confirm preview stays noindex and sitemap behavior is correct.

No deployment to Cloudflare has been performed as part of this continuation.
