# Phase 4 — Cloudflare preview acceptance checklist

This is a checklist for the project owner. No Cloudflare deployment was performed by this audit.

1. Restore npm registry access and run `npm ci` from the project root. Do not edit `package-lock.json` to work around registry failures.
2. Run `npm test` and `npm run build`; do not continue to deployment if either fails.
3. Configure a separate preview D1 database and R2 bucket. Set the D1 database ID in `wrangler.jsonc` and keep the preview bucket names isolated from production.
4. Apply migrations 0001–0005 to the preview D1 database using the configured migration directory.
5. Configure required Worker secrets from `.env.example`/deployment documentation. Never commit recovery tokens, setup tokens, Resend keys or other secrets.
6. Run `wrangler dev` and confirm the actual HTMLRewriter sanitizer path is used. Test malformed HTML and all adversarial payload classes listed in the Phase 4 audit.
7. Test TinyMCE in supported desktop and mobile browsers: visual/source mode, formatting, table operations, link insertion, image file picker upload, media URL insertion, save/reopen, and CDN failure fallback.
8. Export full, database-only and media-only backups from disposable preview data. Verify checksums and ensure no password hashes or sessions appear in backup JSON.
9. Test restore against a disposable D1/R2 preview pair. Force D1 and R2 failures to verify rollback and incomplete-compensation reporting.
10. Confirm Cron Trigger is attached to the preview Worker and due scheduled pages/blogs publish once, with no early public access.
11. Test all admin pagination/filter screens with more records than one page.
12. Run all 135 tests and verify all 50 calculator regressions. Re-run the protected-file SHA-256 report.

Do not use production D1/R2 resources for restore experiments.
