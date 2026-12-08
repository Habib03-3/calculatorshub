# Technical SEO Verification — Final Remediation

**Project:** CalculatorsHub  
**Date:** 2026-12-08

## Source-level changes implemented
- Food category remains explicitly `index, follow`.
- Blog and 404 remain `noindex, follow`.
- `BaseLayout` now derives its default robots directive from `site.allowIndexing`, while page-level overrides remain available.
- Duplicate automatic breadcrumb JSON-LD was removed from the shared layout; calculator and category templates each emit one route-accurate BreadcrumbList.
- Category pages emit CollectionPage/ItemList data.
- Sitemap no longer assigns the current build date as `lastmod` for every URL; lastmod is omitted until real per-page dates are maintained.
- Canonical URLs continue to use the existing domain and trailing-slash routes.
- HSTS was removed from `public/_headers` to match the owner's stated Cloudflare dashboard setting (HSTS off).
- Inline application scripts were converted to Astro-bundled scripts; CSP no longer requires `unsafe-inline` for scripts or styles.
- Calculator-specific 1200×630 PNG Open Graph images were generated and referenced by calculator pages.
- Food category link is present in the shared footer.

## External dashboard items not verifiable from the ZIP
- Confirm Cloudflare dashboard HSTS remains off after deployment.
- Confirm TLS minimum remains TLS 1.2.
- Confirm the deployed Worker has `CONTACT_TO_EMAIL`, `RESEND_FROM`, `ALLOWED_ORIGIN`, and secret `RESEND_API_KEY` configured.
- Confirm Resend sender-domain verification and a real contact-form delivery.
- Confirm deployed HTTP→HTTPS redirect, custom-domain certificate, and production response headers.
- Run live Rich Results/schema validation, social preview tests, and PageSpeed/Core Web Vitals after deployment.

## Indexing behavior
The supplied source currently sets `site.allowIndexing: true`. Food category is indexable. Blog and 404 are intentionally noindex and are excluded from the sitemap. Do not change this launch setting without owner approval.
