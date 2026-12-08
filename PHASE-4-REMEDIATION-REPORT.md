> **Historical report:** This document records an earlier phase and is superseded by `FINAL_REMEDIATION_REPORT.md` for the current source status. Use `TECHNICAL_SEO_VERIFICATION.md` and `REMAINING_ISSUES.md` for current verification and outstanding manual checks.

> **Historical report notice:** This is the Phase 4 remediation snapshot. Its 49-test count is historical for that revision, not the current Phase 4.1 result. The current suite reports 55 passed, 0 failed; see PHASE-4.1-FINAL-AUDIT.md for the complete latest audit.

# CalcucalculatorsHubs Phase 4 — Remediation Report

**Date:** 2026-12-03  
**Base:** `CalcucalculatorsHubs-Phase4-Updated.zip`  
**Scope:** Applied code/content remediations to a separate extracted working copy. The original uploaded ZIP was not modified.

## Executive result

The independent audit identified 23 issues. This remediation addresses **20 issues in source**, partially addresses **1 configuration-dependent issue**, and leaves **2 release prerequisites unverified/unavailable in this environment**. The project must not yet be described as production-ready because the Astro production build and browser/device QA could not be completed.

- Node test suite: **49 passed, 0 failed**.
- `node --check` for the calculation engine: **passed**.
- Extracted calculator-page client script syntax: **passed**.
- Extracted contact-page client script syntax: **passed**.
- All 50 default calculator executions and stored worked-example outputs: **passed** in the test suite.
- All 50 records retain unique slugs, introductions, descriptions, SEO titles and meta descriptions.
- All 50 step arrays are unique; generic FAQ templates were removed; all 43 calculation profiles have a specific common-mistake explanation; all 50 related-tool arrays are distinct and resolve to valid calculator slugs.
- `npm install`: **failed in this environment** because npm registry DNS returned `EAI_AGAIN`.
- `npm run build`: **failed to start** because Astro could not be installed (`astro: not found`, exit code 127).
- Desktop/mobile browser QA, Lighthouse and Cloudflare Pages deployment: **not executed**.

## Issue-by-issue status

| ID | Severity | Status | Remediation / remaining requirement |
|---|---|---|---|
| C-01 | Critical | Fixed | Removed duplicate `getHiddenFieldKeys` import. Added a regression test that checks import uniqueness and parses the extracted client script. |
| H-01 | High | Fixed | Insulation formula and worked example now include the layer multiplier and identify package coverage as per-layer coverage. |
| H-02 | High | Fixed | Numeric helper rejects missing/blank values before `Number()` conversion. Added blank-value coverage for every active default-mode input across all 50 calculators. |
| H-03 | High | Fixed at input-validation level | Ce is bounded to 0.9–1.1, Ct to 1.0–1.3, and Cs to 0–1; zero Cs is accepted. The slope factor remains user-entered and must be selected from the applicable code curve. This simplified estimator is not a structural design tool and still needs qualified engineering review before design use. |
| H-04 | High | Unverified | `npm install` failed because the environment could not resolve `registry.npmjs.org`; `npm run build` consequently failed with `astro: not found`. A network-enabled clean install and successful production build are still mandatory. |
| M-01 | Medium | Fixed | Numeric inputs have a finite magnitude bound; formatting and returned values are guarded against non-finite or excessive outputs. |
| M-02 | Medium | Fixed | Editing an input invalidates the displayed result and clears/disables stale copy output until recalculation. |
| M-03 | Medium | Fixed | Fence rails per section must be an integer from 1 through 20. |
| M-04 | Medium | Fixed | Brick mortar joint must be smaller than both brick face dimensions. |
| M-05 | Medium | Fixed | dBm power conversion uses scientific notation for very small/large values so nonzero results are not rounded to zero. |
| M-06 | Medium | Fixed | Floor Joist formula and worked example now explicitly use `ceiling(length ÷ spacing) + 1`. |
| M-07 | Medium | Fixed | Repeated generic step text was replaced with calculator-specific input, method and interpretation guidance. All 50 step arrays are distinct and no exact step strings are reused. |
| M-08 | Medium | Fixed | Templated FAQ patterns were replaced with specific questions and answers for the affected calculators. |
| M-09 | Medium | Fixed | All 43 calculator profiles now have profile-specific common-input-mistake guidance; no generic fallback is used for a configured profile. |
| M-10 | Medium | Fixed | Related-calculator links were rebuilt by topic. All 50 related arrays are unique, contain no self-links or duplicates, and resolve to existing slugs. |
| M-11 | Medium | Partially mitigated | Direct Astro and TypeScript versions are pinned exactly in `package.json`. A `package-lock.json` could not be generated because registry access failed. Generate and commit a lockfile with `npm install` in a network-enabled environment before CI/release. |
| M-12 | Medium | Partially mitigated | Replaced the misleading disabled form with a functional `mailto:` form when `PUBLIC_CONTACT_EMAIL` is configured. This variable is intentionally blank in `.env.example`; the site owner must supply a monitored mailbox. Messages open in the visitor’s email app and are not stored by the site. |
| M-13 | Medium | Fixed | Rewrote privacy policy to remove draft/editor instructions and describe the current static/local-processing and optional mailto behavior. Hosting-provider technical logs remain subject to the provider’s policy. |
| L-01 | Low | Fixed | Conditional inputs are hidden in the sidebar summary and the summary is synchronized when mode selections change. |
| L-02 | Low | Fixed | Stone Weight detail label now distinguishes cubic feet from cubic yards. |
| L-03 | Low | Fixed | Removed the invalid unconditional waist-greater-than-neck check from the Navy women’s equation; the women’s equation validates waist + hip > neck. The men’s equation retains its abdomen > neck check. |
| L-04 | Low | Fixed | Created a 512px WebP logo and optimized PNG favicon; updated layout and home page references and removed the unused 1.5 MB original PNG from the public assets. |
| L-05 | Low | Fixed | Added Cloudflare Pages `public/_headers` security headers: content-type protection, frame denial, referrer and permissions policies, HSTS and a restrictive CSP compatible with the current inline scripts. |

## Additional changes

- Added explicit blank-value and magnitude checks for synthetic-division coefficients.
- Added tests for dBm low-power output, snow factor boundaries, women’s Navy measurement logic, fractional fence rails, oversized brick joints, client-script syntax, and related-link integrity.
- Added `PUBLIC_CONTACT_EMAIL` to `.env.example` and documented its use.
- Pinned direct dependency versions and declared Node.js 22+ in `package.json`.
- Kept `PUBLIC_ALLOW_INDEXING=false`; no indexing enablement was made.
- Kept the original `PHASE-4-AUDIT.md` as the pre-remediation audit snapshot for traceability.

## Changed files

- `src/lib/calculations.js`
- `src/pages/calculators/[slug].astro`
- `src/data/calculators.json`
- `src/pages/contact.astro`
- `src/pages/privacy.astro`
- `src/layouts/BaseLayout.astro`
- `src/pages/index.astro`
- `public/_headers`
- `public/assets/calcucalculatorshubs-logo.webp`
- `public/assets/calcucalculatorshubs-logo-small.png`
- Removed unused `public/assets/calculatorshub-logo.png`
- `tests/calculations.test.js`
- `package.json`
- `.env.example`
- `README.md`
- `PHASE-4-REMEDIATION-REPORT.md`

## Release checklist — still required

1. In a network-enabled environment, run `npm install` and commit the generated `package-lock.json`.
2. Run `npm ci`, `npm test`, and `npm run build` from a clean checkout.
3. Set `PUBLIC_CONTACT_EMAIL` to an actual monitored mailbox if the contact form is to be enabled.
4. Browser-test the 50 calculator pages on desktop and mobile, including Calculate, Reset, all conditional modes, error states, stale-result invalidation, copy action, search and navigation.
5. Verify generated HTML metadata, canonical tags, JSON-LD, sitemap, robots response, `_headers`, and Cloudflare Pages preview behavior.
6. Have the engineering/health estimator assumptions reviewed by appropriately qualified people before relying on them for real-world decisions.
7. Keep `PUBLIC_ALLOW_INDEXING=false` until the above release checks pass.

**Production readiness: NOT YET VERIFIED.** The code-level findings have been remediated, but the build, browser and deployment gates remain open.
