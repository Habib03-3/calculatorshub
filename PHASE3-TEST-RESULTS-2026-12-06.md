# Phase 3 test results — 2026-12-06

## Automated suite

```text
1..132
# tests 132
# pass 132
# fail 0
# cancelled 0
# skipped 0
# todo 0
```

Command: `npm test`  
Runtime: Node.js v22.16.0, npm 10.9.2.

## Syntax and configuration

| Check | Result |
|---|---|
| `node --check cms/worker.js` | PASS |
| `node --check src/worker.js` | PASS |
| Admin inline script extracted and `node --check` | PASS |
| `wrangler.jsonc` JSON parse | PASS |
| D1 migrations 0001–0005 in Node SQLite | PASS |
| ZIP archive integrity | Verified after archive creation |

## Dependency installation

`npm ci` did not complete. npm registry fetches failed with `EAI_AGAIN registry.npmjs.org`; a retry timed out. No dependency versions or lockfile entries were modified.

## Production build

`npm run build` was attempted:

```text
> astro build
sh: 1: astro: not found
EXIT=127
```

Astro was unavailable because `npm ci` did not complete. Production build is **FAILED / NOT VERIFIED**.

## Integration test classification

- Actual local SQLite integration: all five D1 migrations and seeded calculator/category relationship validation.
- Actual local calculator execution: all 50 calculator regression/oracle tests.
- Mocked integration: CMS Worker D1/R2 endpoints, category assignment, public category rendering, backup export/restore and R2 compensation.
- Not performed: deployed Cloudflare D1/R2, deployed Cron Trigger, actual Cloudflare HTMLRewriter runtime, browser/device TinyMCE acceptance.
