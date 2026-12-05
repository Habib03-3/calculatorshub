# CalculatorsHub CMS — implementation and deployment guide

This CMS is an additive integration for the existing Astro 5 + Cloudflare Workers Static Assets project. The public site's existing Astro page templates, content data, calculator pages, and calculation engine are retained. The original uploaded ZIP is not modified; work is delivered in a separate project archive.

## Current implementation

### Admin and authentication
- Admin UI at `/admin/` with initial setup, login, logout, account password change, and authenticated API routes.
- Passwords use PBKDF2-HMAC-SHA-256 (210,000 iterations) with random salts.
- Session tokens are random, only their SHA-256 hashes are stored in D1, and cookies are `HttpOnly; Secure; SameSite=Strict` with a 12-hour expiry.
- First-admin creation uses a conditional database insert to prevent concurrent setup races.
- Login and initial setup use the `CMS_LOGIN_LIMITER` binding. State-changing requests require an exact same-origin `Origin` header.
- Roles: `admin`, `editor`, and `seo`. Admins manage users/settings/backups; editors manage page/blog content and media; SEO users manage page metadata and redirects. Disabled users cannot use existing sessions.

### Pages and SEO
- Existing routes are discovered from the website route inventory and sitemap, with CMS-created page paths included.
- Per-page title, description, canonical, robots, Open Graph, Twitter card, custom meta tags, hreflang and JSON-LD can be managed.
- JSON-LD is parsed before storage and serialized safely into the HTML response.
- A Google-style title/description preview is provided in the editor.
- Existing page content is preserved unless the editor explicitly enables main-content replacement. Calculator detail page content replacement is locked; calculator markup and scripts are never used as a CMS content source.
- New CMS pages can use the existing homepage shell and a sanitized `<main>` content body. New routes are not created in Astro source files.
- Content sanitization uses an HTML tag/attribute allowlist, strips executable elements and event handlers, and rejects unsafe URL schemes.

### Blog
- Blog posts support title, slug, excerpt, HTML content, draft/published status, SEO title/description/image, and JSON-LD.
- Published posts render at `/blog/{slug}/` using the existing `/blog/` page shell so the site's existing header, footer, and styles are reused.
- Published posts are added to the `/blog/` listing and to the CMS sitemap when indexing is enabled.

### Redirects
- 301 and 302 same-origin redirects, duplicate source updates, activation/deactivation, deletion, and loop/long-chain checks are supported.
- Redirects run in the Worker before the static asset response.

### Media
- PNG, JPEG, WebP and GIF uploads are supported up to 8 MB, with MIME and file-signature checks.
- Files are stored in R2; D1 stores metadata and alt text.
- Metadata editing, object replacement and deletion are supported.
- SVG is intentionally rejected to reduce active-content risk.
- Media objects are served through `/media/cms/...` with a short cache lifetime so replacements are not stuck behind immutable caching.

### Global site settings
- Optional sanitized HTML slots can be appended inside the existing header and footer. Empty values leave the original header/footer unchanged.
- Google Search Console verification, Google Analytics measurement ID, social image, robots.txt text, global hreflang and sitemap inclusion can be managed.
- Analytics is injected only for a syntactically valid `G-...` measurement ID. Arbitrary custom scripts are not supported.

### Backups and activity
- CMS JSON export and additive/upsert restore cover page overrides, redirects, settings, media metadata and blog posts.
- Restore validates core paths, slugs, SEO JSON, redirect origins/statuses and media object-key formats. It does not delete records absent from the backup.
- User accounts, password hashes, sessions, and R2 binary image objects are intentionally excluded. R2 objects must be backed up separately using Cloudflare R2 tooling or an external bucket backup process.
- Activity logs record key CMS operations and the admin UI shows the latest 100 records.

## Explicit limitations — not a WordPress-equivalent CMS yet

- Existing calculator records and category records are not editable through the CMS. Calculator content/formulas remain protected by design.
- Existing static page design/layout and Astro components are not editable in the CMS.
- Header/footer controls append sanitized content inside the existing elements; they do not rebuild the original navigation or footer structure.
- Rich text editing is currently an HTML textarea, not a WYSIWYG editor.
- No page revision history, scheduled publishing, editorial approval workflow, automatic redirect-chain flattening, image transformation/CDN optimization, folder taxonomy, or automatic alt-text generation.
- CMS backup does not include R2 file bytes and restore is not a full infrastructure disaster-recovery solution.
- Custom head scripts, arbitrary custom meta tags beyond the validated allowlist, 404 template editing, category editing, and full GSC/GA account integration are not provided.
- The CMS does not rewrite the original static sitemap source. The Worker serves a dynamic sitemap only when runtime `PUBLIC_ALLOW_INDEXING=true` and the CMS sitemap switch is enabled.

## Cloudflare architecture

- Static site: Astro 5 build output in `./dist`.
- Worker entry point: `src/worker.js`.
- CMS API and response integration: `cms/worker.js`.
- D1 binding: `CMS_DB`.
- R2 binding: `CMS_MEDIA`.
- Static assets binding: `ASSETS`.
- Rate-limit bindings: existing `CONTACT_LIMITER` and new `CMS_LOGIN_LIMITER`.

The Worker is configured to run before static assets so it can authenticate `/api/cms/*`, serve `/admin/` and `/media/*`, apply redirects, and transform HTML. This means the Worker executes for public requests too; monitor request volume and Workers usage during preview.

## Deployment preparation (do not deploy to production without approval)

### 1. Install and build locally

Use Node.js 22 or newer:

```bash
npm ci
npm test
PUBLIC_ALLOW_INDEXING=false SITE_URL=https://YOUR-PREVIEW-DOMAIN npm run build
```

The Astro build must complete successfully before deploying. In the current development environment, `npm ci` could not complete because package retrieval timed out and `npm run build` reported `astro: not found`; therefore a successful production build has **not** been verified here.

### 2. Create isolated Cloudflare preview resources

The checked-in Wrangler Worker name is deliberately `calculatorshub-cms-preview`, and its D1/R2 names are preview-only. This prevents a normal `npx wrangler deploy` from targeting the existing production Worker. Keep these preview names until the owner explicitly approves a separate production release. Do not point preview at production data.

```bash
npx wrangler d1 create calculatorshub-cms-preview
npx wrangler r2 bucket create calculatorshub-cms-media-preview
```

Copy the D1 ID returned by Cloudflare into `wrangler.jsonc`, replacing `REPLACE_WITH_D1_DATABASE_ID`. The R2 bucket name is already set to the preview bucket. Do not use the placeholder database ID.

### 3. Apply both migrations

```bash
npx wrangler d1 migrations apply calculatorshub-cms-preview --remote
```

The migration directory contains `0001_cms.sql` and `0002_cms_completion.sql`. Verify the migration output reports both as applied. Do not run migration SQL manually after Wrangler has recorded it as applied.

### 4. Configure Worker secrets and variables

Set secrets (never commit them):

```bash
npx wrangler secret put CMS_SETUP_TOKEN
npx wrangler secret put RESEND_API_KEY
```

Set Worker variables in the preview environment:
- `PUBLIC_ALLOW_INDEXING=false`
- `ALLOWED_ORIGIN=https://YOUR-PREVIEW-DOMAIN`
- `RESEND_FROM` only if a sending domain has been verified with Resend

Ensure bindings exist:
- `CMS_DB` → preview D1 database
- `CMS_MEDIA` → preview R2 bucket
- `ASSETS` → `./dist`
- `CMS_LOGIN_LIMITER` → configured rate-limit namespace
- `CONTACT_LIMITER` → existing contact-form rate-limit namespace

The setup token must be high entropy and used once. After creating the first admin, remove it:

```bash
npx wrangler secret delete CMS_SETUP_TOKEN
```

### 5. Deploy to preview only

```bash
npx wrangler deploy
```

The base Worker name is preview-only. Confirm the Wrangler output says `calculatorshub-cms-preview` and does not show the production Worker name. Do not rename it or attach the production custom domain before explicit approval.

### 6. Preview acceptance tests

- Open `/admin/`, initialize the first admin, log in and log out.
- Verify unauthenticated API requests return 401 and cross-origin writes return 403.
- Verify login/setup rate limits.
- Verify editor, SEO and admin role boundaries, disabled-user session rejection and password-change session invalidation.
- Create/edit/publish a blog post and verify `/blog/` listing, `/blog/{slug}/`, metadata and sitemap behavior.
- Create a non-calculator page and verify its public route and metadata.
- Edit an existing page's SEO only and compare its `<main>` against the original static HTML; it must remain byte-equivalent in visible content.
- Verify calculator URLs, formulas, inputs, outputs, validation and scripts remain unchanged.
- Test redirects, loops, activation/deactivation and same-origin destination validation.
- Upload, replace, edit metadata and delete each supported image format in R2.
- Export a CMS backup and restore it into a separate test D1 database; verify media binaries are handled separately.
- Verify robots.txt and sitemap against the exact preview origin and ensure indexing stays disabled.
- Run browser QA at desktop and mobile sizes, then check Cloudflare Worker logs and D1/R2 errors.

Only after preview acceptance and explicit owner approval should production resources, secrets, custom domain, indexing settings and deployment be configured.

## Current verification status

See `DEPLOYMENT-READINESS-REPORT.md` and `CMS-SECURITY-AUDIT.md`. Local automated tests pass, JavaScript syntax checks pass, and both SQL migrations were executed against in-memory SQLite. The Astro build, live Cloudflare bindings, browser tests, and deployment have not been verified in this environment. **Do not deploy to production yet.**

### Editorial workflow continuation (migration 0003)
- A D1 category registry is seeded with the existing five categories and exposes authenticated CRUD APIs. The original five category slugs cannot be deleted. Category records are not yet wired into the statically generated public category templates; public category rendering remains sourced from `src/data/categories.json`.
- Page and blog updates now save prior D1 snapshots to `content_revisions`; authenticated revision listing/view and Admin/Editor restore APIs are available.
- Page and blog APIs accept future `scheduledAt` timestamps in ISO/UTC form. Scheduled content remains draft and the Worker `scheduled()` handler publishes due items through a one-minute Cron Trigger.
- The CMS admin includes a category manager and local-time schedule fields for page and blog editors.
- This does not complete the requested full backup/disaster recovery, R2 binary backup, WYSIWYG editor, mature HTML sanitizer, server-side pagination/filtering, or complete log/user/media lifecycle work. See the continuation audit report for verified boundaries.
