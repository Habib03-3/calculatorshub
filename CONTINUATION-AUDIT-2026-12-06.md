# CalculatorsHub CMS — Continuation Audit

Audit date: 2026-12-06  
Source: `CalculatorsHub-CMS-Functionality-Audit-Final.zip`  
Scope: additive continuation only; no Cloudflare deployment performed.

## Executive result

The supplied archive was readable and passed ZIP integrity verification (86 entries). The existing Astro site and its calculator implementation were retained. This continuation adds a D1 category registry/API and admin screen, page/blog revision snapshot APIs, scheduled publication fields and a Worker Cron handler, plus migration 0003 and five new tests.

**This is not a complete implementation of the user's full requirements and is not production-ready.** The Astro production build could not run because Astro was absent from the installed `node_modules`; `npm ci --no-audit --no-fund` timed out. No real Cloudflare D1/R2/Worker deployment was available for acceptance testing.

## Completed in this continuation

- Migration `0003_editorial_workflows.sql` creates `categories` and `content_revisions`, seeds the original five categories using their existing names/slugs/descriptions, adds `scheduled_at` to pages and blog posts, and adds schedule indexes.
- Authenticated category list/create/update/delete API routes. Original category slugs `construction`, `math`, `conversion`, `health`, `food` are protected from deletion. Admin category UI added.
- Existing page updates save prior D1 page data and SEO JSON as a revision snapshot.
- Existing blog updates save prior blog fields as a revision snapshot.
- Authenticated revision list/detail APIs and Admin/Editor restore endpoint. A current snapshot is recorded before restoration.
- Page/blog save APIs accept a future ISO date-time in `scheduledAt`; scheduled records remain drafts until due.
- Worker `scheduled()` handler publishes due page/blog drafts. SQL predicates limit updates to due drafts, so repeat Cron invocations do not republish already-published rows.
- Wrangler Cron Trigger configured for every minute.
- Admin page/blog forms include local datetime scheduling fields and convert them to ISO UTC before submission.
- JSON backup export/restore record allowlists extended to include categories and content revisions.
- Five additional workflow tests added.

## Explicit limitations / incomplete requirements

1. Category records are stored and editable in D1, but public static category pages and calculator category assignments still use the unchanged `src/data/categories.json`; D1 categories are not yet dynamically reflected in public category pages/calculator navigation.
2. Revision data is exposed through APIs, but the admin interface does not yet provide a complete visual revision history, side-by-side comparison, or restore workflow screen. API restore is available.
3. Schedule UI is wired for page/blog editors, but there is no dedicated schedule queue with edit/cancel controls. Saving again with no future `scheduledAt` clears the pending schedule. Cron behavior is unit-tested with a D1 mock only.
4. Backup is still incomplete: no R2 binary export/import, no safe user-account recovery package, no session-free account restore workflow, no transactionally coordinated D1/R2 restore, and no full rollback/recovery strategy. Never treat the JSON export as a full disaster-recovery backup.
5. Server-side pagination/filtering is not complete. Existing large lists still load broad result sets and some client-side filtering/pagination remains.
6. No maintained WYSIWYG editor has been integrated; content editor remains textarea/source HTML.
7. HTML sanitizer remains custom and regex/allowlist-based. It has not been replaced with a mature standards-compliant sanitizer. Do not expose editorial access to untrusted users until this is addressed and adversarial tests are completed.
8. Activity logs still lack complete server-side pagination, search, date/user/action filters and full event coverage.
9. User deletion and full account recovery are not implemented. Existing disable/reset mechanisms remain.
10. Media in-use/reference protection and complete R2 backup/restore are not implemented.
11. Full SEO audit, complete media lifecycle, and end-to-end integration tests remain outstanding.

## Tests and checks actually run

- `npm test`: **98 passed, 0 failed** (93 original tests plus 5 new workflow tests).
- `node --check cms/worker.js`: PASS.
- `node --check src/worker.js`: PASS.
- `node --check` on inline admin JavaScript: PASS.
- `wrangler.jsonc` JSON parse: PASS.
- Migrations 0001, 0002, 0003 executed in local in-memory SQLite: PASS; 11 CMS tables present; five expected category rows present; both schedule columns present.
- Workflow tests: category migration seeds, protected deletion source check, revision API/snapshot source check, schedule form/Cron configuration source check, due-draft publisher mock: PASS.
- `npm ci --no-audit --no-fund`: timed out; dependencies could not be installed reliably.
- `npm run build`: **FAIL / BLOCKED** — `astro: not found`.
- Browser/device QA, live Cloudflare D1, R2, rate-limit bindings, Cron execution and preview deployment: NOT RUN.

The 98 automated tests do not prove that all requested CMS flows are production-ready. Five new tests are mostly migration/source checks plus a mocked scheduler test; they are not a substitute for D1/R2 integration tests.

## Preservation audit

- Original archive files: 54 non-directory files.
- Original files missing after continuation: 0.
- Protected website files SHA-256 checked: 27.
- Protected files changed: 0.
- Protected files missing: 0.
- Calculator JSON records: 50 (unchanged).
- Static category JSON records: 5 (unchanged).
- Exact SHA-256 matches confirmed for calculator data, category data, calculation engine, calculator page template and global stylesheet.
- `src/pages/`, `src/layouts/`, `src/styles/`, `src/data/`, `src/components/`, `src/lib/` and `public/assets/` were preserved byte-for-byte.

Changed existing technical files: `cms/worker.js`, `src/worker.js`, `public/admin/index.html`, `wrangler.jsonc`, `CMS-IMPLEMENTATION.md`, `migrations/README.md`. New files: `migrations/0003_editorial_workflows.sql`, `tests/cms-workflows.test.js`, this report. No calculator formulas, content, URLs, SEO metadata, or site styling files were changed.

## Migration / Cloudflare configuration

Apply migrations in order to an isolated preview D1 database:

```sh
npx wrangler d1 migrations apply calculatorshub-cms-preview --remote
```

The migration directory contains `0001`, `0002`, and `0003`. Verify all three are applied before using category, revision or scheduling features.

Required bindings remain:
- `CMS_DB`: preview D1 database.
- `CMS_MEDIA`: preview R2 bucket.
- `ASSETS`: built `./dist` assets.
- `CMS_LOGIN_LIMITER` and `CONTACT_LIMITER`: configured rate-limit bindings.

Required Worker secrets/variables documented in `.env.example`:
- Secret `CMS_SETUP_TOKEN` for first administrator setup; delete it after setup.
- Secret `RESEND_API_KEY` for the existing contact form if email sending is required.
- Variable `ALLOWED_ORIGIN` set to the exact HTTPS preview origin.
- Variable `PUBLIC_ALLOW_INDEXING=false` for preview.
- Optional `RESEND_FROM` only with a verified sender.

Cron: `wrangler.jsonc` now declares `* * * * *`. Deploying this config to the preview Worker registers the Cron Trigger; confirm it appears in Cloudflare Worker Triggers and inspect Worker logs before relying on scheduled publication.

No deployment was performed. Do not point this build at production resources. Keep indexing disabled until a successful clean install, production build, full security remediation and real preview acceptance test are completed.
