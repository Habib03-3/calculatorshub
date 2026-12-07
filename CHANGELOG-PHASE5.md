# CHANGELOG-PHASE5.md

**Date:** 2026-12-03  
**Phase 5 source:** `CalcucalculatorsHubs-Phase4.1-Final(2).zip`

## Files changed

- `src/pages/calculators/[slug].astro`
  - Added a `sidebarDescription` value using `c.description.trim()` with a sensible calculator-specific fallback.
  - Replaced repeated sidebar `c.intro` with the distinct description field.
  - Added visible source notes for heart-rate (Tanaka + Mayo Clinic HRR method), Navy circumference and glycemic-load formulas.
- `src/data/calculators.json`
  - Miter input renamed to “Included corner angle”.
  - Miter default changed from 45° to 90° so the common right-angle joint produces a 45° saw setting.
  - Updated miter worked example and description.
  - Expanded Navy Body Fat disclaimer to distinguish this estimate from the official Navy BCA workflow.
- `src/lib/calculations.js`
  - Snow exposure factor Ce supported range expanded to 0.8–1.2 for the supported ASCE 7-22 surface categories.
  - Snow thermal factor Ct supported range expanded to 0.85–1.3 for supported conditions.
  - Heart-rate age input restricted to adults 18–100, matching the cited healthy-adult equation population.
  - Navy body-fat estimates outside 0–100% are rejected as invalid measurement combinations.
- `src/styles/global.css`
  - Darkened orange accent and eyebrow/category text colors for improved text contrast.
  - Darkened search helper text.
  - Changed keyboard focus outlines to solid blue instead of a low-opacity outline.
- `tests/phase41-independent.test.js`
  - Updated fixed independent expected default output for the corrected 90° miter default.
- `tests/calculations.test.js`
  - Updated snow boundary assertions for the wider supported Ce/Ct ranges.
  - Updated Navy women’s equation test data to a physically plausible valid circumference set.
- `tests/phase5-regression.test.js` (new)
  - Added regression checks for intro/description separation, miter default, snow factors, adult HR age, Navy output range, formula/input metadata, selected contrast, SEO data, indexing behavior and accessibility source semantics.
- `FORMULA-REVIEW.md` (new)
  - Full 50-calculator formula inventory, inputs, outputs, units, conversions, rounding, constraints, assumptions, references and unresolved expert-review requirements.
- `TEST-RESULTS.md` (new)
  - Exact commands and actual automated/install/build/browser/performance/accessibility/SEO results.
- `PHASE5-ISSUE-CHECKLIST.md` (new)
  - Phase 5 issue checklist and gate status.
- `FINAL-PRODUCTION-AUDIT.md` (new)
  - Full production audit and release verdict.
- `PHASE-4.1-FINAL-AUDIT.md`
  - Added a Phase 5 provenance clarification while retaining its original historical findings.
- `README.md`
  - Updated Phase 5 notes and links to new reports.

## Defects fixed

1. Duplicate intro paragraph in calculator sidebar.
2. Miter calculator’s misleading 45° default for an input interpreted as the included corner angle.
3. Snow calculator rejected supported ASCE 7-22 Ce/Ct conditions (0.8, 1.2 and 0.85).
4. Heart-rate equation accepted non-adult ages despite the cited adult population.
5. Navy body-fat equation could return physically impossible negative or above-100% estimates for extreme measurements.
6. Low-contrast small orange/search-helper text and low-opacity keyboard focus outline.

## Formula corrections and changes

- The snow calculation equation itself was retained; only input guards were corrected to include documented supported factors. ASCE 7-22 uses risk-category-specific ground snow values; the old snow importance factor is not reintroduced.
- The miter formula was retained; its input label/default/example were corrected.
- No other formula branch was rewritten in Phase 5.

## New tests

Full suite: **65 passed, 0 failed**.

## Not completed / blocked

- `package-lock.json` could not be generated because npm registry access failed with `EAI_AGAIN`.
- `npm ci` could not run without a lockfile.
- `npm run build` could not run because Astro was not installed (`astro: not found`).
- No `dist` build output, browser route QA, Lighthouse scores, full WCAG 2.2 AA verification, viewport visual testing or Cloudflare preview/deployment is claimed.
- Professional structural and clinical sign-off remains required for real-world design/health decisions.


## GitHub main ZIP follow-up

- Replaced the `mailto:` contact interaction with a same-origin `/api/contact` Worker endpoint and Resend server-side email submission.
- Added request validation, same-origin enforcement, honeypot handling, safe error responses, and a Cloudflare rate-limit binding.
- Replaced the extra top-level Categories navigation link with Blog while preserving the Categories dropdown and all category routes.
- Added `/blog/` Coming Soon page with `noindex, follow`; kept it out of the sitemap.
- Configured Cloudflare Workers Static Assets in `wrangler.jsonc`; removed the legacy Pages `wrangler.toml`.
- Added contact Worker regression tests and `.env.example`.
- Latest automated result: 76 passed, 0 failed. Astro build and live deployment remain pending.
