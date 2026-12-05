# CalculatorsHub CMS — Phase 2 Continuation Audit

**Audit date:** 2026-12-06  
**Source archive:** `CalculatorsHub-CMS-Continuation-2026-12-06.zip`  
**Working model:** Separate development copy; no Cloudflare deployment performed.  
**Release status:** **Not production-ready.**

## Executive summary

The continuation adds substantial CMS functionality while retaining the existing Astro website and its protected source files. The original 50 calculator records, calculator formulas and frontend source files were not changed.

The automated suite now reports **119 passing tests and 0 failures**. The four D1 migrations execute against a local SQLite engine, Worker/admin JavaScript syntax checks pass, and `wrangler.jsonc` parses as JSON.

A production build could not be verified because dependency installation did not complete in this environment. `npm run build` therefore fails because the Astro executable is unavailable. No claim of production readiness is made.

## 1. Implemented in this continuation

### 1.1 D1 categories and public routes

- Public `/categories/` reads active category records from D1.
- Existing category group markup and calculator-card markup are retained; only the heading/link and description fields are refreshed from D1.
- The five original category records are seeded with the exact names, slugs and descriptions from `src/data/categories.json`.
- The five original categories are protected against name, slug, description, status changes and deletion.
- New active categories receive Worker-generated detail routes using the existing category page template and existing site styles.
- New category routes are added to the sitemap and the CMS route inventory.
- Category deletion is refused when saved pages, blogs or revisions reference the category route.

**Limitation:** New categories do not yet have a calculator-assignment interface or a D1 join table for associating calculators. The original 50 calculator/category assignments remain static and unchanged.

### 1.2 Page and blog revision history

- A dedicated Revision History view lists revisions for selected pages and blog posts.
- Revision records include timestamps and author usernames where the account still exists.
- The interface displays a field-by-field side-by-side comparison of the selected revision and current content.
- Restoring a revision first saves the current record as a new revision.
- Server-side authorization restricts restoration to Admin and Editor roles.
- The first edit of an existing static page now snapshots the original page title, description, main content and available SEO metadata. Calculator main-content remains locked and is not replaced.
- Revision listing supports server-side pagination and date/user filters through the API.

**Limitation:** The comparison is a structured field comparison, not a character-level visual diff. Revisions are not a deleted-blog-post recovery workflow.

### 1.3 Scheduled publishing

- Dedicated Scheduled Publishing queue with search, status display, rescheduling and cancellation.
- Schedule timestamps are normalized to UTC.
- Queue filtering and pagination run server-side through a D1 `UNION ALL` query.
- Existing scheduled edits continue to serve their last published revision until publication time.
- Cancelling a schedule restores the previous published revision when one exists; a new scheduled static-page override is removed on cancellation when the original static asset exists.
- The existing Worker scheduled handler and one-minute Cron Trigger remain in place. Publishing updates only due drafts, making repeated runs idempotent.
- Scheduled blog revisions are retained in public blog listing and sitemap while an updated version is waiting to publish.

**Limitation:** Real Cron Trigger invocations have not been tested in a deployed Cloudflare Worker.

### 1.4 Backup and restore

- Full backup format `calculatorshub-cms-backup-v2` exports CMS D1 tables, category data, revisions, logs, backup metadata and safe administrator recovery metadata.
- R2 media objects are exported as base64 binary payloads.
- Password hashes, password salts and session tokens are excluded.
- Backup export fails if an R2 object is missing or its size disagrees with D1 metadata.
- Restore validates required tables, record shapes, media keys, MIME types, file signatures, sizes and optional SHA-256 checksums.
- Restore supports `merge` and `replace` modes.
- D1 writes use one D1 batch. R2 objects are written first; if the D1 batch fails, prior R2 objects are restored or newly created objects are deleted as compensation.
- Replace mode attempts to remove R2 objects not present in the backup and reports whether that cleanup completed.
- Existing administrator passwords and active sessions are preserved. Newly restored administrator accounts are created disabled and must be reset by an active administrator.

**Hard limits and omissions:**
- Maximum 40 MB total R2 binary data per JSON backup.
- Maximum 8 MB per image.
- Maximum 900 D1 statements in one restore batch.
- Database-only and media-only export modes are not implemented.
- Larger datasets require separate Cloudflare-native D1/R2 backup procedures. A failed R2 orphan cleanup can leave unused objects; the restore response reports `r2CleanupComplete`.

### 1.5 Server-side listing APIs

Server-side pagination/filtering has been added to APIs for:

- Pages
- Blog posts
- Categories
- Media
- Users
- Redirects
- Activity logs
- Revision history
- Scheduled publishing

The APIs accept page/page-size and applicable search, status, date, user and action filters. Activity logs, revisions and scheduled publishing have dedicated server-paginated admin controls.

**Limitation:** Pages, blogs, categories, media, users and redirects still use a bounded first-page (up to 100 records) admin fetch in their current screens. Their API supports pagination, but their admin screens do not yet expose complete next/previous navigation and all server-side filter controls. This part is therefore partial for large datasets.

### 1.6 HTML sanitization and XSS protection

- Production Worker sanitization now uses Cloudflare `HTMLRewriter` parsing rather than regex-based tag parsing.
- The allowlist removes scriptable tags, event-handler attributes, unsafe protocols, SVG/MathML, iframes, forms, embedded objects and unsafe attributes.
- Links with `_blank` receive `noopener noreferrer`.
- The Node test path retains the previous synchronous fallback sanitizer because Cloudflare's `HTMLRewriter` global is not available in Node tests.
- An adversarial test corpus covers malformed HTML, script tags, SVG, iframe, event handlers, `javascript:`, `data:` and entity-encoded protocol payloads.

Cloudflare documents `HTMLRewriter` as a parser/transformer with an HTML element API and iterator-based attributes. See the [Cloudflare HTMLRewriter documentation](https://developers.cloudflare.com/workers/runtime-apis/html-rewriter/).

**Limitation:** This is a Worker-native parser-backed allowlist, not a third-party maintained sanitizer library. The real `HTMLRewriter` runtime path has not been exercised in a deployed Worker. The requested maintained sanitizer-library integration remains incomplete.

### 1.7 Activity logs

- Login success, failed login, logout, account recovery, page/blog/category operations, revision restore, media operations, redirects, user changes, backup/restore and scheduled publishing are logged.
- Logs do not intentionally record passwords, session tokens or API secrets.
- Server-side search, action, user and date filters are available.
- The Activity Logs screen now has server-side pagination and filters.

### 1.8 Administrator management and recovery

- Added a `CMS_RECOVERY_TOKEN` Worker-secret recovery endpoint with rate limiting, password reset, administrator activation and session revocation.
- Added safe user deletion for administrators.
- Self-deletion and deletion of the last active administrator are refused.
- Linked blog/revision authorship references use the schema's `ON DELETE SET NULL` behavior; sessions cascade on account deletion.
- Restored new administrator accounts are disabled until a current administrator sets a new password.

### 1.9 Media lifecycle

- Media deletion checks saved page/blog HTML, page/blog SEO JSON, revision snapshots and settings before removing an R2 object.
- Referenced media deletion returns HTTP 409.
- Added migration `0004_media_checksum.sql` with SHA-256 checksum metadata and index.
- Uploads and replacements detect identical media and avoid creating duplicate objects.
- Backup restore validates binary signatures, size, MIME type, extension and checksum when present.

### 1.10 SEO audit

- Added a read-only `/api/cms/seo-audit` endpoint and admin screen.
- Checks page/blog title and description presence/length, canonical URLs, Open Graph fields, JSON-LD presence, robots directives and duplicate titles.
- SEO Manager and Admin roles can run the audit.
- The audit does not modify site metadata.

**Limitation:** This is an automated metadata audit, not a full crawler or backlink/content-quality audit. It does not verify live rendered pages on a deployed Cloudflare site.

## 2. Not implemented or still incomplete

| Requirement | Status | Remaining work |
|---|---|---|
| Maintained WYSIWYG editor | **Not implemented** | Current editor remains textarea-based. Visual/source editing, toolbar, tables, undo/redo and media integration still need a maintained editor package. |
| Third-party mature HTML sanitizer | **Partial** | Production uses Cloudflare HTMLRewriter with a custom allowlist; no maintained sanitizer package has been installed. |
| Complete admin pagination UI | **Partial** | Several list APIs are paginated, but all list screens do not yet expose full server pagination/filter controls. |
| Category-to-calculator assignment | **Not implemented** | New categories have no D1 calculator association/assignment interface. |
| Database-only/media-only backups | **Not implemented** | Only full v2 JSON backup is implemented. |
| Large backup restore | **Limited** | 40 MB R2 and 900 D1 statement caps. |
| Live Cloudflare D1/R2 tests | **Not performed** | Requires a separately configured preview account and bindings. |
| Live Cron Trigger test | **Not performed** | Requires a deployed preview Worker. |
| Production build | **Not verified** | Dependency installation failed in this environment. |
| Browser/device QA | **Not performed** | No live preview deployment or browser acceptance pass. |

## 3. Test and validation results

### Automated tests

```text
1..119
# tests 119
# pass 119
# fail 0
# cancelled 0
# skipped 0
# todo 0
```

The suite includes existing calculator regressions and CMS workflows plus new tests for public D1 category rendering, preservation of calculator cards, custom category routes, schedule cancellation, revision restoration, backup export/restore mocks, media reference protection, duplicate media checksums, administrator deletion guards, SEO audit and adversarial XSS payloads.

### Actual local integration

- All four D1 migration files were executed against Node's SQLite engine.
- The test verifies the exact original five category names/slugs/descriptions, schedule columns, revision table, media checksum column, session cascade and authorship `SET NULL` behavior.
- Backup/restore and API integration tests use mocked D1/R2 bindings; they are **not** live Cloudflare integration tests.

### Static validation

- `node --check` passed for project JavaScript files.
- Admin inline JavaScript syntax check passed.
- `wrangler.jsonc` JSON validation passed.
- D1 migrations 0001–0004 passed the local SQLite migration test.

### Dependency installation and production build

`npm ci` did not complete. The offline retry returned:

```text
npm error code ENOTCACHED
request to https://registry.npmjs.org/zwitch/-/zwitch-2.0.4.tgz failed:
cache mode is 'only-if-cached' but no cached response is available
```

The online install attempt timed out / terminated with an npm CLI error in this environment. No dependency versions were changed and `package-lock.json` remains unchanged.

`npm run build` was attempted and failed:

```text
> astro build
sh: 1: astro: not found
EXIT=127
```

This is a dependency-installation blocker; it is not evidence of a successful Astro build. The production build remains unverified.

## 4. Original-file preservation report

Compared the continuation working copy against the exact latest continuation ZIP.

- Protected files checked: **28**
- Protected files changed: **0**
- Protected files missing: **0**
- Calculator records: **50**, unique slugs: **50**
- `src/data/calculators.json` SHA-256: `75f652ba5b4c601871af134c6a364766323403a2ed28dd721509e6d25ce8c7de`
- `src/data/categories.json` SHA-256: `3262dad65929b86d08f09eaa5bf4e54307da14201f00d8a0900dc093b2b099af`

Protected directories/files checked: `src/pages`, `src/data`, `src/components`, `src/layouts`, `src/styles`, `src/lib`, `public/assets`, `public/robots.txt`, `public/sitemap.xml`.

### Existing files modified

- `.env.example`
- `CLOUDFLARE-PREVIEW-SETUP.md`
- `cms/worker.js`
- `migrations/README.md`
- `public/admin/index.html`
- `tests/cms-public.test.js` (mock query updated to match the revised blog query)

### New files

- `migrations/0004_media_checksum.sql`
- `tests/cms-phase2.test.js`
- `PHASE2-IMPLEMENTATION-AUDIT-2026-12-06.md`

No calculator source, formula, calculator page, static content, SEO metadata, layout, CSS, logo, header or footer source file was changed.

## 5. Cloudflare preview setup

Do not use production D1/R2 resources for the preview acceptance pass.

1. Install dependencies successfully on a machine with npm registry access:

   ```bash
   npm ci
   npm test
   npm run build
   ```

2. Create a separate preview D1 database and R2 bucket. Update only the preview `database_id` in `wrangler.jsonc`.
3. Apply migrations in order:

   ```bash
   npx wrangler d1 migrations apply calculatorshub-cms-preview --remote
   ```

   Confirm 0001, 0002, 0003 and 0004 are applied.
4. Confirm bindings: `ASSETS`, `CMS_DB`, `CMS_MEDIA`, `CMS_LOGIN_LIMITER`, `CONTACT_LIMITER`.
5. Set preview variables: `PUBLIC_ALLOW_INDEXING=false`, `ALLOWED_ORIGIN=https://YOUR-PREVIEW-HOST`, and `SITE_URL` at build time.
6. Set secrets:

   ```bash
   npx wrangler secret put CMS_SETUP_TOKEN
   npx wrangler secret put CMS_RECOVERY_TOKEN
   npx wrangler secret put RESEND_API_KEY
   ```

   `RESEND_API_KEY` is only needed if contact-form email is enabled. Remove `CMS_SETUP_TOKEN` after initial admin setup. Keep the recovery token in Cloudflare Secrets; do not put its value in source control or frontend variables.
7. The existing `wrangler.jsonc` contains the one-minute Cron Trigger (`* * * * *`). After preview deployment, verify the trigger is registered and inspect invocation logs.
8. Run browser acceptance tests for all CMS flows and all 50 calculators. Verify D1/R2 errors, Worker logs, mobile/desktop layout and the contact form.

No deployment was performed as part of this continuation.

## 6. Final release decision

**This ZIP is a development continuation, not a production release.** The 119 passing tests and local SQLite migration validation are positive, but the failed dependency installation/build, missing WYSIWYG editor, incomplete admin pagination UI, missing calculator-category assignment, lack of a maintained sanitizer package and absence of live Cloudflare integration testing prevent a production-ready designation.
