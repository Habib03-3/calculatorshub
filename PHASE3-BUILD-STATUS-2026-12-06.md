# Dependency and build status — 2026-12-06

- Runtime: Node.js v22.16.0
- npm: 10.9.2
- `npm ci`: **FAILED / TIMED OUT** because npm registry requests to `registry.npmjs.org` returned `EAI_AGAIN` (DNS resolution unavailable). A retry timed out while fetching the lockfile's package tarballs.
- `npm test`: **PASSED — 132 tests, 0 failures**.
- `npm run build`: **FAILED / NOT VERIFIED** because Astro could not be installed; exact output: `sh: 1: astro: not found` (exit 127).
- `package.json` and `package-lock.json` were not modified. No dependency versions were loosened or removed to hide the failure.
- Partial `node_modules` left by the failed install was removed from the source tree and is not included in the ZIP.

Run `npm ci && npm test && npm run build` in an environment with npm registry access before preview deployment. Do not treat this continuation as production-ready until the clean install and build succeed.
