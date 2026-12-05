# Cloudflare Preview Setup — CalculatorsHub CMS

These instructions are for an **isolated preview environment only**. Do not attach the production domain or use production D1/R2 resources.

## Prerequisites

- Node.js 22 or newer
- npm
- Cloudflare account and Wrangler CLI authenticated locally
- A preview hostname served over HTTPS (the CMS session cookie is Secure)

## 1. Install and test locally

```bash
npm ci
npm test
PUBLIC_ALLOW_INDEXING=false SITE_URL=https://YOUR-PREVIEW-HOST npm run build
```

Do not continue if installation, tests or the Astro build fail.

## 2. Create isolated resources

```bash
npx wrangler d1 create calculatorshub-cms-preview
npx wrangler r2 bucket create calculatorshub-cms-media-preview
```

Copy the D1 database ID returned by Cloudflare into `wrangler.jsonc`, replacing `REPLACE_WITH_D1_DATABASE_ID`. Keep the preview database and bucket names unchanged.

## 3. Apply migrations

```bash
npx wrangler d1 migrations apply calculatorshub-cms-preview --remote
```

Verify migrations `0001_cms.sql` through `0004_media_checksum.sql` are all applied. Migration 0003 adds the category registry, revisions and scheduled-publication columns. Migration 0004 adds SHA-256 media checksums and duplicate-upload detection.

## 4. Configure bindings and variables

Confirm these bindings in `wrangler.jsonc`:

- `ASSETS` → `./dist`
- `CMS_DB` → `calculatorshub-cms-preview`
- `CMS_MEDIA` → `calculatorshub-cms-media-preview`
- `CMS_LOGIN_LIMITER` → configured Worker rate-limit binding
- `CONTACT_LIMITER` → configured Worker rate-limit binding

Set the preview variables:

- `PUBLIC_ALLOW_INDEXING=false`
- `ALLOWED_ORIGIN=https://YOUR-PREVIEW-HOST`
- `RESEND_FROM` only if a verified sender is configured

Do not set the production origin here.

## 5. Add secrets

```bash
npx wrangler secret put CMS_SETUP_TOKEN
npx wrangler secret put CMS_RECOVERY_TOKEN
npx wrangler secret put RESEND_API_KEY
```

Use a long, randomly generated one-time setup token and a separate high-entropy recovery secret. Keep `CMS_RECOVERY_TOKEN` configured so an administrator can recover an account if all active administrator access is lost. The Resend secret is required only if the existing contact form should send email from this preview environment.

## 6. Deploy to preview only

After the local build succeeds and the Wrangler resource names/IDs have been reviewed:

```bash
npx wrangler deploy
```

Confirm the Cloudflare Workers Builds target matches the `name` in `wrangler.jsonc` (`calculatorshub` for the current repository build). The D1 database and R2 bucket configured here are still the isolated preview resources. Do not attach a production custom domain or change these bindings to production resources during preview testing.

## 7. Create the first admin

1. Open `https://YOUR-PREVIEW-HOST/admin/`.
2. Enter the `CMS_SETUP_TOKEN`, choose a username and a unique password of at least 14 characters.
3. Sign in.
4. Remove the one-time setup secret:

```bash
npx wrangler secret delete CMS_SETUP_TOKEN
```

## 8. Preview acceptance tests

- Login, logout, password change and session expiry.
- Unauthenticated API calls return 401; cross-origin writes return 403.
- Verify admin/editor/SEO permissions and disabled-user session revocation.
- Create, edit, draft, publish and remove a CMS page override.
- Create, edit, publish and delete a blog post; verify `/blog/` and `/blog/{slug}/`.
- Verify page/blog SEO in raw HTML, including canonical, robots, OG, Twitter, hreflang and JSON-LD.
- Verify preview HTML remains `noindex, nofollow` and `/sitemap.xml` is suppressed.
- Verify robots.txt contains no sitemap declaration while indexing is disabled.
- Create 301/302 redirects, test activation/deactivation and loop rejection.
- Upload, replace, edit alt text and delete each supported image type.
- Export and restore a v2 full backup into a separate preview database; verify D1 records, disabled restored administrator accounts, R2 binary media and both replace/merge modes. JSON backup supports up to 40 MB R2 media and 900 D1 restore statements; use native Cloudflare D1/R2 backup procedures for larger datasets.
- Test all 50 calculators and the contact form on preview.
- Check Worker logs, D1 errors, R2 errors and browser console at desktop/mobile sizes.

## 9. Scheduled publishing

The Worker configuration includes a one-minute Cron Trigger. After preview deployment, verify the trigger is listed under Worker Triggers and inspect invocation logs. Scheduled page/blog content remains draft until the trigger publishes it. The Worker serves the previous published revision while an existing page/blog update is waiting for its scheduled publication.

## 10. Production release warning

This project is not currently certified production-ready: the Astro build and real Cloudflare preview acceptance tests remain outstanding. Keep indexing disabled until a separate production release has been built and explicitly approved. Do not point this preview project at production resources.
