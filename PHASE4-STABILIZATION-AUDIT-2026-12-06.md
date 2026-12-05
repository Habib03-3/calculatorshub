# CalculatorsHub CMS — Phase 4 Stabilization & Verification Audit

**Audit date:** 2026-12-06  
**Source:** Exact `CalculatorsHub-CMS-Phase3-Continuation-2026-12-06.zip`  
**Work model:** Fresh separate working copy; no Cloudflare deployment.  
**Release status:** **NOT PRODUCTION-READY — clean install/build and Cloudflare preview remain blocked.**

## Executive summary

Phase 4 did not restart the project. It began from the exact Phase 3 ZIP, retained the pinned dependency manifest and lockfile, re-ran the existing test suite, validated all five migrations against local SQLite, and reviewed the editor, sanitizer, backup/restore, Cron and pagination implementations.

The Phase 3 baseline contained 132 tests. All 132 existing tests pass in Phase 4. Three additional tests were added, bringing the suite to **135 passed, 0 failed, 0 skipped**.

Two security/reliability hardening changes were made in CMS-owned code:

1. The Node-only sanitizer fallback now fails closed by escaping all HTML rather than attempting to parse HTML with regular expressions. The production Worker branch uses Cloudflare `HTMLRewriter`, removes blocked and unknown elements including their contents, and uses an explicit tag/attribute/URL allowlist. This prevents parser-special raw-text elements such as `xmp`, `noembed` and `plaintext` from being unwrapped into active markup.
2. Backup export now checks stored R2 checksums when a D1 checksum exists. Full and media-only restore compensation now reports the exact R2 object keys whose rollback failed instead of silently claiming that compensation succeeded.

`npm ci` did **not** complete. Registry DNS resolution to `registry.npmjs.org` failed with `EAI_AGAIN`; the offline retry failed because `zwitch@2.0.4` was not cached (`ENOTCACHED`). Consequently `astro` is not installed and `npm run build` fails with `astro: not found` (exit 127). Package versions and `package-lock.json` were not changed.

## 1. Dependency installation and production build

Environment:

- Node.js `v22.16.0`
- npm `10.9.2`
- Astro pinned at `5.16.6`
- TypeScript pinned at `5.9.3`
- lockfile version `3`, 363 package entries

Attempts:

| Command | Result | Evidence |
|---|---|---|
| Clean `npm ci --no-audit --no-fund --fetch-retries=0 --fetch-timeout=10000` | Failed | Registry package tarball requests returned `EAI_AGAIN`; npm exited with an internal `Exit handler never called!` message after DNS failures |
| `npm ci --offline --no-audit --no-fund` | Failed | `ENOTCACHED` for `zwitch@2.0.4` |
| `npm test` | Passed | 135 passed, 0 failed, 0 skipped |
| `npm run build` | Failed / not verified | `sh: 1: astro: not found`, exit 127 |

`package.json` and `package-lock.json` are byte-for-byte unchanged from the Phase 3 archive. No versions were upgraded, removed, loosened or re-resolved. Partial `node_modules` was removed from the final archive.

**Conclusion:** This is an environment/network blocker, not evidence of a source-code build error. A clean production build has not been demonstrated.

## 2. Automated test results

Exact final test summary:

```text
1..135
# tests 135
# suites 0
# pass 135
# fail 0
# cancelled 0
# skipped 0
# todo 0
```

The 132 Phase 3 tests remain present and pass. Three additional tests cover:

- Fail-closed handling of parser-special/raw-text HTML in the Node-only fallback and the production allowlist source contract.
- Rejection of media backup export when the R2 binary checksum disagrees with D1 metadata.
- Reporting incomplete R2 compensation after a simulated D1 failure and simulated rollback failure.

The test suite executes calculator functions locally and includes independent expected-output checks for all 50 calculators. It also uses mocked D1/R2 bindings for CMS endpoint tests. Mocked bindings are not live Cloudflare integration tests.

## 3. Calculator and website regression

- All 50 calculator records remain in the protected catalog.
- Existing calculator formula/default regression tests pass.
- Independent oracle tests for all 50 calculator defaults pass.
- Conditional geometry and equation tests pass.
- Existing calculator inputs, validation, output behavior and metadata regression tests pass.
- The protected website source files listed in the Phase 3 SHA-256 baseline remain byte-for-byte unchanged.
- Original five category catalog records and descriptions remain unchanged.

No calculator formulas, calculator page source, public page content, public URLs, SEO source data, layout, CSS, logo, header or footer files were changed in Phase 4.

## 4. D1 migration verification

Migrations `0001` through `0005` were executed sequentially against a fresh local Node SQLite database (`node:sqlite`). Results:

- All five migration files executed successfully.
- 12 CMS tables exist after migration.
- `PRAGMA foreign_key_check` returned 0 violations.
- 5 category records exist.
- 50 calculator/category assignments exist.
- The five original categories retain their source names, slugs and descriptions.

This is actual local SQLite execution, not a live Cloudflare D1 test. The migration README was corrected to list migration 0005 in the ordered sequence.

## 5. TinyMCE configuration and licensing review

Static source review confirms:

- TinyMCE Community `8.11.1` is pinned in the jsDelivr script and skin URLs.
- The admin CSP allows `https://cdn.jsdelivr.net` for script, styles and fonts.
- The editor config declares `license_key: 'gpl'`.
- Toolbar includes undo/redo, formatting, headings, lists, links, images, tables and the HTML `code` source editor.
- Blog and explicitly enabled non-calculator page content use TinyMCE.
- Calculator main-content editing remains disabled/locked.
- The image file picker uploads `FormData` to the existing CMS media API and inserts the returned media URL.
- Saving uses TinyMCE `getContent()` with textarea fallback if TinyMCE did not load.

TinyMCE's official license documentation says TinyMCE 8 is GPLv2+ or commercially licensed and that `'gpl'` declares GPL use in a self-hosted deployment. GPL obligations must be reviewed for the intended distribution/operation model. TinyMCE 8.11.1's Community changelog records security fixes for unsafe iframe/data URI handling and media embed sandboxing.

Limitations:

- The editor is CDN-dependent; no local vendored fallback exists.
- No Subresource Integrity hash is configured.
- The exact CDN asset could not be fetched from this environment, and no real browser/device acceptance test could be performed.
- The image picker path is source-verified, but upload, image insertion, editing and saving have not been browser-tested. Automatic paste/drop image uploads are not configured by `images_upload_handler`.
- Licensing compliance is a legal decision and is not certified by this engineering audit.

## 6. HTML sanitization and security review

### Phase 4 changes

- The Worker production branch uses the native Cloudflare `HTMLRewriter` parser.
- The allowlist permits only editorial tags used by the editor and content templates.
- Only a fixed set of attributes is retained.
- `href`/`src` are checked for control characters, whitespace/backslashes, protocol-relative URLs and unsafe schemes. HTTP(S) URLs are parsed with `URL`; only `mailto:` and `tel:` are additionally accepted for links; root-relative paths and link fragments are accepted.
- Blocked elements include script/style/iframe/object/embed/form controls, SVG, MathML, template, base/meta/link, and parser-special raw-text elements.
- Unknown elements are removed with their contents. The code intentionally does not use `removeAndKeepContent()` because unwrapping parser-special text can reactivate HTML when the serialized string is later parsed by a browser.
- `_blank` anchors receive `rel="noopener noreferrer"`.
- If `HTMLRewriter` is unavailable (Node-only tests), the fallback escapes the complete input and preserves it as inert text; it no longer attempts regex-based HTML parsing.

### Runtime verification limitation

The local environment has no Wrangler CLI or `workerd` executable, and npm cannot fetch missing packages. Therefore the actual Cloudflare `HTMLRewriter` runtime branch was not executed in local Wrangler. Source-contract tests and Node fallback tests pass, but they do not replace a Cloudflare Worker preview security test.

### Remaining security acceptance

Run adversarial payloads through the deployed preview Worker and verify the final browser DOM, including malformed nesting, `xmp`, `noembed`, `plaintext`, SVG/MathML, entity-encoded schemes, protocol-relative URLs, malformed comments, and attribute mutation. The HTMLRewriter API methods used here (`attributes`, `remove`, `removeAttribute`, `setAttribute`, and `transform`) are documented by Cloudflare, but runtime behavior still requires preview acceptance.

## 7. Backup and restore review

Modes:

- **Full:** D1 records, safe administrator recovery metadata and R2 binaries.
- **Database-only:** D1 records and media metadata; restoration requires matching R2 objects to exist and validates size/checksum before continuing.
- **Media-only:** media metadata and R2 binaries; restoration validates object key, MIME type, image signature, metadata, size and optional SHA-256 checksum.

Security/data integrity:

- Password hashes, salts and session tokens are not exported.
- Restored new administrator records are disabled and receive unusable random credentials until an active administrator resets them.
- R2 objects are written before D1 batch commit, with compensating restoration/deletion on failure.
- Phase 4 now verifies checksums during full/media export when a checksum exists in D1.
- Phase 4 now reports incomplete R2 compensation, including failed object keys, rather than swallowing rollback errors.
- D1 batch restoration is bounded and uses the D1 batch API.

Documented limits remain:

- 8 MB per image.
- 40 MB total media binaries per JSON export/restore.
- 55 MB serialized JSON backup.
- 60 MB restore request body.
- 900 D1 statements per atomic restore batch.
- 5,000 records per table in full restore validation.
- No streaming JSON archive or resumable multi-part restore journal.
- R2 compensation temporarily retains prior object bytes in memory; very large restore jobs should use a separately designed staged/batched recovery workflow or Cloudflare-native backup/replication.

The backup tests use mocked R2 and D1 bindings. No live R2 bucket or D1 preview restore was performed.

## 8. Cron and scheduled publishing

- `wrangler.jsonc` configures `* * * * *`.
- The configured Worker entry point is `src/worker.js`, whose `scheduled()` handler invokes `publishScheduledContent()` and logs results.
- The publisher uses a UTC ISO timestamp, updates only draft rows whose `scheduled_at <= now`, clears `scheduled_at`, and uses idempotent conditional UPDATE statements.
- Existing automated scheduled publishing tests pass.

No actual Cron Trigger ran in Cloudflare or local Wrangler. Preview acceptance must verify the trigger is attached to the deployed Worker and that due pages/blogs become public only after publication.

## 9. Server-side pagination and filters

Static UI/API review and existing tests cover server-side paging/filter controls for pages, blogs, categories, redirects, media, users, revision history, scheduled queue, activity logs and SEO findings. The activity user filter accepts an exact user ID; SEO summary counts are global while findings rows are paginated. This was not browser-acceptance-tested against a populated live D1 database.

## 10. Protected-file SHA-256 comparison

The Phase 3 baseline manifest lists 31 protected website files. Phase 4 recalculated each hash:

- Protected files compared: 31
- Changed: 0
- Missing: 0
- Calculator catalog and original categories catalog hashes remain the same as the Phase 3 baseline.
- `package.json` and `package-lock.json` hashes match the Phase 3 archive.

Full per-file hashes are in `PHASE4-PROTECTED-FILE-SHA256-2026-12-06.txt`.

## 11. Cloudflare/local integration status

| Area | Verification |
|---|---|
| Local SQLite migrations 0001–0005 | Actual local DB execution |
| Calculator logic and regressions | Actual local execution |
| CMS D1/R2 endpoint workflows | Mocked bindings |
| HTMLRewriter | Source review; runtime not executed |
| TinyMCE | Static configuration review; browser not executed |
| Wrangler dev | Not available; CLI/workerd absent and install blocked |
| Cloudflare D1 preview | Not performed |
| Cloudflare R2 preview | Not performed |
| Cron Trigger | Config/source reviewed; not executed |

## 12. Release decision and next steps

**Do not deploy this checkpoint to production.**

The following must happen in an environment with npm registry access and Cloudflare preview resources:

1. Run `npm ci` with Node.js 22 and npm 10 using the unchanged lockfile.
2. Run `npm test` and confirm 135/135 pass after clean install.
3. Run `npm run build` and archive the complete successful Astro build output.
4. Install/use Wrangler in the preview environment and execute `wrangler dev` against local D1/R2 bindings; exercise the actual HTMLRewriter branch.
5. Browser-test TinyMCE loading, GPL notice behavior, toolbar/source mode, image upload to R2, saving and re-opening content, and CDN failure fallback.
6. Run live preview D1/R2 backup/export/restore and forced-failure compensation tests using disposable preview resources.
7. Verify Cron Trigger execution and public visibility boundaries.
8. Run the 50-calculator regression suite against the final built preview.
9. Repeat the protected-file SHA-256 comparison before production release.

Phase 4 is a stabilization checkpoint with improved security and backup failure reporting, not a production release.
