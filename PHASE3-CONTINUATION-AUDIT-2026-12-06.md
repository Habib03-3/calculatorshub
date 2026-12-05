# CalculatorsHub CMS — Phase 3 Continuation Audit

**Audit date:** 2026-12-06  
**Source:** `CalculatorsHub-CMS-Phase2-Continuation-2026-12-06.zip`  
**Development model:** Separate working copy; no Cloudflare deployment.  
**Release status:** **NOT PRODUCTION-READY.**

## Executive summary

Phase 3 continues the exact Phase 2 source tree. It adds a visual editor integration, complete server-side list controls in the principal admin screens, calculator/category relationships, and database-only/media-only backup modes. The original public website files remain byte-for-byte unchanged against the Phase 2 source archive.

The local Node test suite reports **132 passed, 0 failed**. All five D1 migrations execute against Node's local SQLite engine, and the tests verify that the 50 existing calculator/category assignments are seeded exactly as in the protected calculator data.

A clean dependency installation and Astro production build could not be completed because this execution environment cannot resolve `registry.npmjs.org` (`EAI_AGAIN`). `npm run build` consequently fails because `astro` is not installed. No successful build is claimed.

## 1. Implemented in Phase 3

### 1.1 WYSIWYG editor

- Integrated TinyMCE Community Edition **8.11.1**, pinned to an exact CDN version.
- Integrated into blog editing and explicitly enabled page-content editing.
- Includes visual editing, HTML source (`code` plugin), formatting, headings, lists, links, images, tables, undo and redo.
- Image picker uploads to the existing `/api/cms/media` endpoint and inserts the returned R2 media URL.
- Page content editor remains disabled until the administrator explicitly enables main-content replacement. Calculator pages remain locked.
- TinyMCE is loaded from jsDelivr; the admin CSP now permits the pinned CDN origin.

**Licensing and hosting limitation:** TinyMCE Community is GPLv2+. The project must comply with the applicable GPL terms or obtain a suitable commercial license. The editor is CDN-loaded, not vendored into `public/`; admin editor availability therefore depends on jsDelivr availability. Browser/device acceptance testing was not possible in this environment.

### 1.2 Server-side pagination, search and filtering in admin screens

The following screens now render server-paginated results and expose navigation controls. Search/filter parameters are sent to the D1-backed API; the UI does not download all rows and merely hide them locally.

- Pages: query, status, page size, previous/next.
- Blogs: query, status, updated-date range, page size, previous/next.
- Categories: query, status, page size, previous/next.
- Redirects: query, active/inactive status, page size, previous/next.
- Media: query, MIME type, page size, previous/next.
- Users: query, active/disabled/role filter, page size, previous/next.
- Revision history: server-paginated revision list.
- Scheduled publishing: server-paginated queue and server-side search/status filter.
- Activity logs: server-paginated logs and server-side query/action/user-ID/date filters.
- SEO audit findings: server-side search, severity filtering and pagination.

**Remaining UI limitation:** The activity-log user filter accepts an exact user ID rather than presenting a potentially unbounded user dropdown. The SEO audit summary is global while its findings list is paginated and filterable.

### 1.3 Calculator/category relationship

New migration: `migrations/0005_calculator_category_assignments.sql`.

- Adds `calculator_categories` as a many-to-many D1 relationship.
- Seeds exactly 50 calculator/category mappings from the protected `src/data/calculators.json` catalog.
- Existing five category records are not renamed or modified.
- Assignment editing is disabled for the five original category slugs.
- New categories can be assigned one or more existing calculators using the CMS.
- New category detail pages and category index groups render assigned calculator cards using the existing card markup/classes and the original calculator catalog metadata.
- Calculator primary category fields, calculator detail pages and calculation logic are not rewritten.

### 1.4 Backup modes

Three export modes are now available:

| Mode | D1 records | R2 binaries | Restore behavior |
|---|---|---|---|
| Full | All CMS tables | Included | Existing full restore flow; compensating R2 rollback if D1 batch fails |
| Database-only | All D1 tables and media metadata | Not included | Validates that matching R2 objects already exist in the destination bucket before D1 restore |
| Media-only | Media metadata | Included | Merge-only media restore; validates bytes and metadata, writes R2 first, then D1 batch, and compensates R2 on failure |

- Safe administrator recovery metadata is exported; password hashes, salts and active session tokens are excluded.
- Newly restored administrator accounts remain disabled until reset by an active administrator.
- Media-only restore validates object key, ID, MIME type, file signature, size, metadata and optional checksum.
- Database-only restore refuses to proceed when any referenced R2 object is missing or fails its size/checksum validation.

**Large-backup limits remain:** 40 MB total media binaries per JSON export, 8 MB per image, 55 MB serialized JSON export, 60 MB restore request, 900 D1 statements per atomic restore batch, and 5,000 rows per table during full restore validation. This is not a streaming archive. For larger installations, use Cloudflare-native D1 exports and R2 bulk backup/replication, or split media into smaller export sets. The current application does not implement a resumable multi-part restore journal.

## 2. HTML sanitization and security

### Production Worker path

The Cloudflare Worker path uses the native `HTMLRewriter` HTML parser and an explicit allowlist. It strips scriptable/embedded/form/SVG/MathML elements, removes non-allowlisted attributes, rejects unsafe URL schemes and protocol-relative URLs, and adds `noopener noreferrer` to `_blank` links. Calculator pages remain protected from CMS content replacement.

### Important limitation

A third-party sanitizer package was **not** integrated. The environment could not install or verify npm packages because registry DNS resolution failed. The popular `sanitize-html` package was considered, but the current release line has a CommonJS/ESM compatibility concern with newer `htmlparser2` releases; pinning an older version without a successful clean install and Worker bundle test would be an unverified dependency choice. A newly published zero-dependency sanitizer was not treated as mature enough to substitute without review.

The selected fallback is therefore Cloudflare's runtime-native `HTMLRewriter` parser with a deny-by-default allowlist. This is a parser-backed custom sanitizer, not a third-party maintained sanitizer library. The Node-only test path retains the previous synchronous fallback helper because `HTMLRewriter` is not present in Node; production Worker requests use the `HTMLRewriter` branch. The actual Cloudflare runtime branch has not been exercised in a live Worker or local `wrangler dev` session. **This sanitizer requirement remains partially complete and requires preview security acceptance.**

### Additional security notes

- The admin CSP was expanded only for the pinned TinyMCE jsDelivr origin (`script-src`, `style-src`, `font-src`); image `blob:` support was added for editor operations.
- The CDN script is pinned but is not protected with a Subresource Integrity hash in this build.
- API authorization remains server-side; client controls do not replace Worker role checks.
- Adversarial XSS tests exercise the Node fallback helper and inspect the production allowlist path, but they do not substitute for executing the actual `HTMLRewriter` path in Cloudflare.

## 3. Testing results

### Automated tests

```text
1..132
# tests 132
# pass 132
# fail 0
# cancelled 0
# skipped 0
# todo 0
```

Coverage includes:
- All 50 calculator default calculations and independent expected-result regressions.
- Calculator inputs, validation, conditional fields and output behavior covered by the existing suite.
- All five migrations against Node's local SQLite engine.
- Exact preservation of the five original category records and 50 calculator/category mappings.
- Mocked category assignment API, original-category assignment lock, new category route rendering.
- Mocked full/database/media backup flows, media-only restore validation and R2 compensation behavior.
- Server-pagination admin controls and API parameter wiring.
- TinyMCE configuration and image-picker integration checks.
- Existing CMS authentication, permissions, revision, scheduling, media, SEO, contact and security tests.

### Actual local integration versus mocked tests

| Test type | Result |
|---|---|
| D1 migrations executed against local SQLite (`node:sqlite`) | **Actual local database integration** |
| Calculator calculations and regression oracles | **Actual local execution** |
| CMS D1/R2 endpoint tests | **Mocked bindings** |
| Category route rendering with mock D1/assets | **Mocked Worker dependencies** |
| Full/database/media backup and restore tests | **Mocked D1/R2 bindings** |
| Cloudflare D1 live preview | **Not performed** |
| Cloudflare R2 live preview | **Not performed** |
| Deployed Cron Trigger | **Not performed** |
| Actual `HTMLRewriter` Cloudflare runtime path | **Not performed** |
| TinyMCE browser/device acceptance | **Not performed** |

### Syntax/configuration validation

- `node --check cms/worker.js` — passed.
- `node --check src/worker.js` — passed.
- Extracted admin inline JavaScript `node --check` — passed.
- `wrangler.jsonc` JSON parse — passed.
- All five D1 migrations — passed in the local SQLite migration test.

### Dependency installation

`npm ci` was attempted in the supplied execution environment with Node.js **v22.16.0** and npm **10.9.2**. The registry fetches failed with DNS errors such as:

```text
EAI_AGAIN registry.npmjs.org
```

A second attempt timed out while fetching packages. `package.json` and `package-lock.json` were not changed to conceal or work around the network failure. Partial `node_modules` output was removed from the deliverable.

### Production build

`npm run build` was executed and failed:

```text
> astro build
sh: 1: astro: not found
EXIT=127
```

This is a direct consequence of `npm ci` not completing. **No successful production build evidence exists.**

## 4. Protected-file SHA-256 comparison

Baseline: the exact Phase 2 continuation ZIP extracted before Phase 3 modifications.

- Protected files compared: **31**
- Changed protected files: **0**
- Missing protected files: **0**
- Original calculator catalog SHA-256: `75f652ba5b4c601871af134c6a364766323403a2ed28dd721509e6d25ce8c7de`
- Original categories catalog SHA-256: `3262dad65929b86d08f09eaa5bf4e54307da14201f00d8a0900dc093b2b099af`

Protected paths compared include `src/pages`, `src/data`, `src/components`, `src/layouts`, `src/styles`, `src/lib`, `public/assets`, `public/robots.txt`, `public/sitemap.xml`, `src/worker.js`, `astro.config.mjs` and `wrangler.jsonc`.

Full per-file baseline and Phase 3 hashes are in `PROTECTED-FILE-SHA256-2026-12-06.txt`, included in this archive.

### Files intentionally changed outside protected website source

- `cms/worker.js`
- `public/admin/index.html`
- `public/_headers` (CSP allowlist for the pinned editor CDN)
- `migrations/README.md`
- `tests/cms-phase2.test.js` (fixture now conforms to media object-key validation)
- `tests/cms-phase3.test.js` (new tests)
- `migrations/0005_calculator_category_assignments.sql` (new)
- Phase 3 audit/setup/notice files (new)

`package.json` and `package-lock.json` remain unchanged.

## 5. Remaining limitations and release blockers

1. **Clean `npm ci` and Astro build:** blocked by registry DNS/network failure; must be rerun in an environment with npm registry access.
2. **Third-party sanitizer library:** not integrated. Current production fallback is native `HTMLRewriter` plus a custom allowlist; live Worker runtime and security acceptance are still required.
3. **TinyMCE browser acceptance:** CDN load, editor behavior, image upload and responsive behavior have not been browser-tested. GPLv2+ compliance must be reviewed.
4. **CDN dependency:** TinyMCE is pinned to jsDelivr but not bundled locally and has no SRI hash in this continuation.
5. **Large backup:** 40 MB media and 900 D1 statement limits remain; no resumable multipart restore.
6. **Live Cloudflare integration:** D1, R2, Worker routing and Cron Trigger still require preview deployment and acceptance tests.
7. **Revision selector:** initial page/blog selector is limited to 100 items even though revision rows are paginated.

**Release decision:** Do not deploy this continuation to production. Treat it as a development checkpoint pending dependency installation, successful Astro build, sanitizer review, TinyMCE browser acceptance and Cloudflare preview tests.
