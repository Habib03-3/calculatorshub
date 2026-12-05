# CalculatorsHub CMS — Security Audit

**Scope:** source inspection and local tests of `cms/worker.js`, `src/worker.js`, `public/admin/index.html`, D1 migrations and Wrangler preview configuration. No live Cloudflare account, D1 database, R2 bucket or production domain was accessed.

## Controls present

- Passwords are PBKDF2-HMAC-SHA-256 hashes with random salts and 210,000 iterations; plain-text passwords are not stored.
- Session tokens are generated from cryptographically secure random bytes. Only SHA-256 token hashes are stored in D1.
- Session cookie uses `HttpOnly`, `Secure`, `SameSite=Strict`, `Path=/` and a 12-hour max age.
- Session lookup checks expiry and active account status.
- Password reset/change invalidates existing sessions.
- State-changing CMS API requests require an exact same-origin `Origin` header.
- Admin-only, editor and SEO-manager role checks are applied to privileged routes.
- Login/setup use the configured Cloudflare rate-limit binding.
- SQL statements use D1 prepared statements and bound values.
- JSON bodies and multipart image requests are bounded while streaming, including when Content-Length is absent.
- HTML content uses an allowlist of tags/attributes and rejects unsafe URL schemes; SVG uploads are not accepted.
- Image upload validates allowed MIME types, file signatures and an 8 MB file-size limit.
- Redirects are restricted to the same origin, and loop/chain checks are performed before save.
- Media responses use `nosniff` and a restrictive content security policy.
- Preview runtime forces `noindex, nofollow` on transformed HTML and suppresses sitemap output while indexing is disabled.
- Secrets are expected to be configured as Cloudflare Worker secrets, not committed in source.

## Important residual risks / verification gaps

1. **Custom HTML sanitizer:** the sanitizer is a hand-written regular-expression allowlist, not a mature standards-compliant HTML parser/sanitizer. It has basic XSS regression tests but still warrants independent security review and adversarial malformed-HTML testing before public editorial access.
2. **Cloudflare binding enforcement:** the actual `CMS_LOGIN_LIMITER`, D1 and R2 bindings have not been exercised in a deployed Worker. Wrangler configuration must be checked against the owner's Cloudflare account and preview environment.
3. **Backup consistency:** JSON restore is additive/upsert-based and is not a full transactional disaster-recovery process. Admin accounts, sessions and R2 binary objects are excluded.
4. **Cross-service media consistency:** R2 object writes/deletes and D1 metadata writes cannot be one atomic transaction; failures between operations may require orphan cleanup.
5. **Account deletion:** users can be disabled and their sessions invalidated, but no hard-delete UI/API is provided.
6. **Session cleanup:** expired session rows are rejected at lookup but no scheduled cleanup task is configured.
7. **No live penetration test:** no deployed endpoint, Cloudflare logs, rate-limit behaviour, or browser cookie behaviour has been tested.
8. **No successful Astro production build:** dependency installation timed out and the build command reported `astro: not found`.

## Security test results

- CMS sanitizer removes executable elements, event handlers and unsafe URL schemes: passed.
- Safe editorial HTML/link retention: passed.
- Route traversal/protocol-relative path rejection: passed.
- Unauthenticated CMS API read rejection: passed.
- Cross-origin write rejection: passed.
- Oversized JSON body rejection without Content-Length: passed.
- Preview noindex enforcement: passed.
- All repository tests: 93 passed, 0 failed.

## Security disposition

No production security certification is claimed. The source has meaningful baseline controls, but the sanitizer review, real Cloudflare preview tests, full CMS API integration tests and production build are still required before production use.
