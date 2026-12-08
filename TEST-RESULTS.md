> **Historical report:** This document records an earlier phase and is superseded by `FINAL_REMEDIATION_REPORT.md` for the current source status. Use `TECHNICAL_SEO_VERIFICATION.md` and `REMAINING_ISSUES.md` for current verification and outstanding manual checks.

# TEST-RESULTS.md

**Project:** CalcucalculatorsHubs  
**Phase:** 5  
**Date:** 2026-12-03  
**Node:** v22.16.0  
**npm:** 10.9.2  
**Source archive:** `CalcucalculatorsHubs-Phase4.1-Final(2).zip`  

## Automated tests

Command:

```bash
npm test
```

**65 passed / 0 failed**

- Tests: 65
- Passed: 65
- Failed: 0
- Skipped: 0
- Cancelled: 0
- Todo: 0

Coverage includes:

- 50 calculator default calculations checked against fixed independent expected outputs.
- Alternate pool, pond and tank geometries.
- Navy women’s circumference equation.
- Decimal conversions and precision.
- Invalid inputs and boundary cases across calculator families.
- Conditional field behavior and reset synchronization.
- Math/linear-system regressions.
- Snow factor boundary coverage.
- Miter 90° included-angle default and saw output.
- Adult-only age-predicted heart-rate range and Navy output sanity guard.
- Unique FAQ data, descriptions, slugs, SEO metadata and related links.
- Sidebar intro/description separation.
- Static SEO/indexing, accessibility source assertions and selected color-contrast calculations.

These are automated source/data/calculation tests. They are not a substitute for browser route testing or professional engineering/medical review.

## Syntax checks

Passed:

```bash
node --check src/lib/calculations.js
node --check src/lib/conditional-fields.js
node --check tests/phase5-regression.test.js
```

The existing test suite also extracts and syntax-checks the calculator page client script.

## Package installation and build

| Command | Result | Details |
|---|---|---|
| `npm install --no-audit --no-fund --fetch-retries=1 --fetch-timeout=30000` | BLOCKED | `EAI_AGAIN` resolving `registry.npmjs.org`; Astro dependencies were not installed. |
| `npm ci --no-audit --no-fund` | BLOCKED | No `package-lock.json` or npm-shrinkwrap exists. |
| `npm run build` | BLOCKED | `sh: 1: astro: not found` (exit 127), because dependencies are unavailable. |
| `dist/` output verification | NOT RUN | No successful build; no fake or stale build output included. |

No package lockfile was fabricated.

## Browser QA

- Chromium binary was present.
- A headless browser smoke harness was attempted against the local calculation modules and conditional-field module.
- Chromium did not return DOM output before the 60-second timeout; the harness did not produce a PASS result.
- Playwright and Puppeteer were not installed.
- Actual Astro-generated routes, forms, reset behavior, copy button, keyboard navigation and console/network behavior were therefore **NOT VERIFIED** in a browser.

## Lighthouse / performance

- Lighthouse was not available.
- No production build was generated.
- LCP, INP, CLS, FCP, TBT, Lighthouse scores, network page weight and mobile performance were not measured.
- Source file sizes are recorded in `FINAL-PRODUCTION-AUDIT.md`; these are not performance scores.

## Accessibility

Static source checks passed for document language, skip link, main landmark, search label, calculator labels, alert role, polite live result region and visible focus styling. Contrast ratios for selected accent/help/focus colors were calculated from source CSS and documented in the final audit.

No axe scan, screen-reader test, browser keyboard-only test, or full WCAG 2.2 AA audit was completed. Accessibility compliance is **NOT VERIFIED**.

## Responsive testing

CSS includes responsive breakpoints at 850px and 640px. Requested viewport widths (320, 375, 390, 768, 1024, 1366 and 1920px) were not visually tested because the production pages could not be built and Chromium headless testing timed out. Responsive behavior is **NOT VERIFIED**.

## SEO and static validation

Passed static checks:

- 50 calculator records and 50 unique slugs.
- Workbook-to-JSON comparison: 50 rows × 10 source fields, 0 mismatches.
- 50 unique SEO titles and 50 unique meta descriptions.
- 50 populated, unique sidebar descriptions.
- Related calculator slugs resolve to existing records and are not self-links.
- All 12 page templates contain one H1 in source.
- Base layout includes canonical, description, Open Graph and Twitter metadata.
- Calculator template emits WebPage and BreadcrumbList JSON-LD.
- Keyword research metrics are not rendered by page templates.
- `PUBLIC_ALLOW_INDEXING=false` remains the default; robots and sitemap behavior are conditional on explicit indexing approval.

Built HTML, generated sitemap, canonical output, JSON-LD validity after Astro compilation and 404 HTTP behavior remain unverified until a successful build/preview.

## Cloudflare

`wrangler.toml` points Cloudflare Pages to `./dist`; Astro is configured for static output. No preview deployment or live deployment was run. Cloudflare compatibility is source-config reviewed only, not deployment-verified.


## Updated GitHub main ZIP implementation verification

- Automated tests after contact Worker, navigation, and Blog changes: **76 passed, 0 failed** (`npm test`).
- Worker syntax check: passed (`node --check src/worker.js`).
- `wrangler.jsonc` JSON syntax: passed.
- Original calculator dataset remains 50 records; existing calculator routes/data were not rewritten.
- Astro production build: **not verified**. `npm run build` could not run because Astro CLI is not installed in this environment (`astro: Permission denied`). Run `npm install` in a network-enabled environment, then `npm run build`.
- Cloudflare deployment, DNS/custom-domain ownership, Resend key, and actual email delivery are not verified from this ZIP-only workflow.
