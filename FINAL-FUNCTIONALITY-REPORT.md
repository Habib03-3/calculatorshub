# CalculatorsHub CMS — Final Functionality Audit

**Audit date:** 2026-12-05  
**Project:** Astro 5 + Cloudflare Workers Static Assets + D1 + R2  
**Deployment:** Not performed. No production resources or domains were accessed.

## Executive result

This is a materially improved development build, but it is **not honestly certifiable as 100% complete or production-ready**. The local automated test suite passes, migrations execute in SQLite, and the main Worker/admin JavaScript parses. A successful Astro production build and real Cloudflare D1/R2/Workers acceptance test could not be completed in this environment.

## Changes made in this audit

1. Connected the existing CMS blog-listing renderer to the public `/blog/` route so published D1 posts appear in the public listing.
2. Made page draft status effective: a CMS page override marked draft now returns 404 instead of leaking the underlying static page.
3. Added a page-override deletion API and admin action. It removes only the D1 override; it never deletes the original static source page.
4. Expanded blog-post SEO editing and rendering to include canonical URL, robots, Open Graph, Twitter card metadata, hreflang and JSON-LD.
5. Hardened login password comparison with a constant-time comparison helper and a dummy PBKDF2 derivation for unknown usernames; login passwords above 128 characters are rejected.
6. Added bounded request-body reading for JSON and image multipart requests, including requests without a declared Content-Length.
7. Enforced preview noindex directives at the Worker response layer, so per-page SEO cannot accidentally enable indexing while `PUBLIC_ALLOW_INDEXING` is false.
8. Suppressed `/sitemap.xml` and sitemap declarations in `robots.txt` while runtime indexing is disabled.
9. Added client-side search and pagination controls to CMS list tables; page routes retain their route filter and now paginate as well.
10. Added regression tests for public blog listing, page draft behaviour, blog SEO rendering, preview noindex, sitemap suppression, API access controls, override deletion and oversized JSON requests.

## Feature-by-feature status

| Area | Current status | Notes |
|---|---|---|
| Admin setup/login/logout | Implemented; local API paths inspected | Real D1 session persistence is not exercised against Cloudflare D1 here |
| Password hashing | Implemented | PBKDF2-HMAC-SHA-256, 210,000 iterations, random salt |
| Session handling | Implemented | SHA-256 token hashes in D1; HttpOnly, Secure, SameSite=Strict cookie; 12-hour expiry |
| CSRF/origin checks | Implemented | State-changing API requests require same-origin `Origin` |
| Login/setup rate limiting | Configured in Wrangler | Actual Cloudflare rate-limit binding behaviour still needs preview verification |
| Dashboard | Implemented | Counts/discovery view; not a full analytics dashboard |
| Existing page metadata/content | Implemented with limits | SEO overrides and optional sanitized main-content replacement |
| New pages | Implemented | Dynamic pages use the existing site shell and D1 content |
| Page draft/publish | Implemented | Draft overrides now return 404; publish returns rendered page |
| Page override removal | Implemented in this audit | Removes D1 override only; static source remains untouched |
| Calculator editing | Intentionally locked | Calculator HTML, inputs, scripts and calculation logic are protected |
| Blog create/edit/delete/publish | Implemented | D1-backed; public post routes and listing are connected |
| Blog SEO | Implemented in this audit | Title, description, canonical, robots, OG, Twitter, hreflang, JSON-LD |
| Users and roles | Implemented | Admin/editor/SEO roles, create, change role, disable/enable, reset password |
| User deletion | Not implemented | Accounts can be disabled; no hard-delete action |
| Page SEO | Implemented | Title, description, canonical, robots, OG, Twitter, allowed custom meta tags, hreflang, JSON-LD |
| Sitemap | Implemented with runtime gate | Dynamic sitemap only when `PUBLIC_ALLOW_INDEXING=true` and sitemap setting is enabled |
| Robots.txt | Implemented | D1-managed text; sitemap line suppressed while indexing is disabled |
| Redirects | Implemented | 301/302, same-origin destinations, activation/deactivation, loop checks, deletion |
| Media library | Implemented with limitations | PNG/JPEG/WebP/GIF, up to 8 MB, signature checks, R2 upload/replace/delete, alt text |
| Header/footer | Implemented with limits | Sanitized HTML slots inside existing header/footer; not a full navigation/layout builder |
| Global settings | Implemented | Site name, social image, GSC verification, GA measurement ID, robots, hreflang, sitemap switch |
| Activity logs | Implemented | Latest 100 records; no retention or paginated server query yet |
| Backup/export | Partial | JSON export of page overrides, redirects, settings, media metadata, blog posts |
| Backup/restore | Partial | Additive upsert restore; excludes admin accounts, sessions and R2 binary objects |
| Search/filter | Partial | Client-side table search and page route filter |
| Pagination | Implemented client-side | 20 rows per page; lists are still loaded as complete datasets |
| WYSIWYG editing | Not implemented | Content editing is HTML text-area based |
| Categories CRUD | Not implemented | Existing category records remain static |
| Page revision history/scheduling | Not implemented | No revision snapshots or scheduled publishing |
| Arbitrary head scripts | Not implemented | Intentionally excluded; only validated settings are injected |

## Existing website preservation

Compared the extracted development project against `CalculatorsHub-PDF-Share.zip` by SHA-256 for every original file:

- Original files checked: 54
- Original files missing: 0
- Original files changed: 4
- Changed existing files: `src/worker.js`, `README.md`, `wrangler.jsonc`, `.env.example`
- The `src/worker.js` change is the CMS Worker integration and existing contact handler remains in place.
- Calculator data, category data, calculator templates, calculation engine, component/layout source and global styles were not changed in this continuation.

The CMS intentionally refuses calculator main-content replacement. The original ZIP remains untouched.

## Automated test results

Command: `npm test`  
Result: **93 passed, 0 failed**.

Coverage includes:
- All 50 calculator profiles and default calculations.
- Independent expected-result checks for all 50 calculator defaults.
- Existing formula, validation, conditional-field and SEO regressions.
- Existing contact Worker request validation, rate-limit mock and Resend mock behaviour.
- CMS HTML sanitization and route normalization.
- CMS public blog listing and SEO rendering.
- CMS draft route handling and preview noindex enforcement.
- CMS sitemap suppression while indexing is disabled.
- CMS unauthenticated/cross-origin API rejection.
- CMS page-override removal behaviour.
- CMS oversized JSON request rejection.

Additional checks:
- `node --check cms/worker.js`: passed.
- `node --check src/worker.js`: passed.
- `node --check` on the inline admin JavaScript: passed.
- `wrangler.jsonc` parsed as JSON: passed.
- `migrations/0001_cms.sql` and `migrations/0002_cms_completion.sql` executed against an in-memory SQLite database: passed; nine CMS tables present.

## Build and deployment verification

- `npm ci --no-audit --no-fund`: did not complete in the execution environment (dependency installation timed out).
- `npm run build`: **failed to start** because Astro was not installed (`astro: not found`). This is an environment/dependency-install blocker, not a verified successful build.
- Cloudflare D1 remote migration: not run.
- Cloudflare R2 upload/replace/delete: not run against a real bucket.
- Cloudflare Worker preview deployment: not run.
- Browser-based desktop/mobile acceptance test: not run.
- Production deployment/domain/Cloudflare resources: not accessed or modified.

## Remaining blockers before production

1. Complete `npm ci` in an environment with registry access, then run `npm run build` and fix any Astro/Workers build errors.
2. Run the preview acceptance plan against real isolated Cloudflare D1, R2 and rate-limit bindings.
3. Add full integration tests for setup/login/session persistence, role enforcement, every CMS write endpoint, media binary lifecycle and backup/restore.
4. Make backup restore transactional and include an explicit R2 object backup/restore workflow; current JSON export is not disaster recovery.
5. Decide whether admin accounts should be hard-deletable; current supported safe action is disable.
6. Implement server-side pagination for large datasets if the CMS grows; current pagination is client-side over complete query results.
7. Add robust browser QA and test the admin interactions in actual desktop/mobile browsers.

**Readiness decision:** suitable for continued isolated development and local automated regression testing. Not yet approved for production deployment. The owner should deploy only to a separately named preview Worker after successful local build and configuration checks.
