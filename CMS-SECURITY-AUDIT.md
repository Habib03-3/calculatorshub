# CMS security review — development snapshot

Date: 2026-12-05

## Controls implemented and source-checked

- PBKDF2-HMAC-SHA-256 password hashing (210,000 iterations) with random salts.
- Random 256-bit session token, SHA-256 session hash in D1, 12-hour expiry, HttpOnly/Secure/SameSite=Strict cookie.
- Initial administrator setup requires a Cloudflare secret, uses an atomic conditional insert, and is limited by the CMS rate-limit binding.
- Login uses the CMS rate-limit binding; user accounts can be disabled and password resets revoke sessions.
- State-changing CMS API requests require an exact same-origin `Origin` header.
- D1 statements use bound parameters for user-controlled values; restore table/column names are selected from hard-coded allowlists.
- Request JSON body size is checked from both Content-Length and actual body text; image upload has an 8 MB file cap and a request cap.
- Image upload checks supported MIME types and file signatures; SVG is rejected.
- HTML sanitizer applies a tag/attribute allowlist, strips executable elements and event handlers, and rejects dangerous URL schemes.
- Redirect creation enforces same-origin destinations and checks loops/chains; restore validates redirect destinations.
- Admin-only controls protect users, global settings and backup/restore; editor/SEO roles have narrower write permissions.
- JSON-LD is parsed before output and serialized rather than inserted as raw source.
- Secrets are expected as Worker secrets and are not stored in public frontend code.

## Remaining risks and unverified controls

- This is a source-level security review, not an independent penetration test or Cloudflare production audit.
- Cloudflare rate-limit binding behavior has not been exercised against a deployed Worker. A missing binding would remove the platform login/setup limiter; deployment must verify it is present.
- Cookie/session behavior, HTTPS enforcement, CSRF behavior, D1 authorization, R2 access and Worker-first routing require live preview tests.
- No dedicated Content Security Policy has been validated. Review the existing `_headers` policy against Worker-injected JSON-LD and the optional fixed Google Analytics script before production.
- HTML sanitization is a custom allowlist implementation and should receive independent review before allowing untrusted editors.
- Backup restore is additive and does not provide a transactional full-account restore. R2 binary objects are excluded.
- Public CMS routes are executed through the Worker; monitor denial-of-service exposure, request volume and D1 query costs.
- No formal dependency vulnerability scan was possible because package installation did not complete.
- No external scanner, penetration test, browser automation, or Cloudflare preview was run.

## Verdict

**Not production approved.** The implementation has useful baseline controls and local security regression tests, but live platform validation and independent review remain release gates. Keep preview and production indexing disabled until all gates are passed.
