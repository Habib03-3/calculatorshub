> **Historical report:** This document records an earlier phase and is superseded by `FINAL_REMEDIATION_REPORT.md` for the current source status. Use `TECHNICAL_SEO_VERIFICATION.md` and `REMAINING_ISSUES.md` for current verification and outstanding manual checks.

# CalcucalculatorsHubs — Phase 4.1 Final Audit

**Audit date:** 2026-12-03  
**Input archive:** `CalcucalculatorsHubs-Phase4-Fixed.zip`  
**Project:** Astro static site; Cloudflare Pages target  
**Scope:** Inspect the supplied project, preserve existing calculation logic, independently check all 50 default outputs, add regression coverage, improve repeated FAQ content, and attempt the requested install/build/browser checks. The original ZIP and the earlier extracted project were not modified; this is a separate working copy.

## Executive result

**Production readiness: NOT APPROVED / NOT VERIFIED.** The source-level calculator and data checks are positive, but a reproducible dependency installation and Astro build could not be completed in this environment. Browser interaction and Cloudflare deployment checks also remain open.

### Current verification summary

| Check | Actual result |
|---|---|
| Calculator records | 50 present; 50 unique slugs |
| Keyword workbook | 50 workbook rows match 50 JSON records; 0 mismatches in keyword and research metrics |
| Independent default formula outputs | 50/50 match fixed expected-value oracles |
| Additional geometry/mode checks | Pool circle and oval; pond rectangle and circle; tank rectangle and cylinder; Navy women equation |
| Invalid/boundary probes | 23 explicit invalid-input cases across affected calculator families, plus prior regression coverage |
| FAQ entries | 123 total; 123 unique questions and 123 unique answers after edits |
| SEO title/meta uniqueness | 50/50 unique titles and 50/50 unique meta descriptions |
| Internal related links | All configured related slugs resolve to one of the 50 records |
| Category references | All calculator category slugs resolve |
| Automated tests | **55 passed, 0 failed** (`npm test`) |
| Node syntax checks | Calculation engine, conditional-field module, and extracted calculator client script passed `node --check` |
| `npm install` | **Failed** — DNS/network error `EAI_AGAIN` resolving `registry.npmjs.org` |
| Lockfile generation | **Not completed** — online install could not reach registry; offline attempt failed `ENOTCACHED` |
| `npm run build` | **Failed to start** — `sh: 1: astro: not found`, exit code 127 |
| Browser automation | **Not completed** — Playwright/Puppeteer packages are not installed; available Chromium 144 headless smoke/harness attempts timed out before returning DOM output |
| Cloudflare Pages deployment | Not executed |

The 55 tests are the 49 tests already present in the Phase 4 fixed project plus 6 new Phase 4.1 tests. Old phase report counts are historical snapshots, not current results.

## Changes made in Phase 4.1

1. Added `tests/phase41-independent.test.js` with fixed expected primary outputs for every one of the 50 calculator records. The oracle values are static values worked independently from the calculation engine and are not copied from the page's stored example strings.
2. Added independent alternate-mode checks for pool, pond and tank geometry and the Navy women's body-fat equation.
3. Added decimal-value and invalid-boundary regression probes across calculator families.
4. Reworked 20 FAQ entries across 10 material/finish calculators to remove repeated question/answer wording while keeping the explanations relevant to sand, paver sand, crushed stone, road base, siding, wainscoting, shiplap, river rock, landscape rock and riprap.
5. Added a regression test requiring the 123 FAQ questions and answers to be unique.
6. Updated this report, the current audit summary and README status notes. Earlier audit reports remain as historical phase records with explicit notices.

### Source changes

- `src/data/calculators.json` — FAQ wording only. Calculator IDs, slugs, keywords, source research metrics, inputs, profiles and formulas were not intentionally changed.
- `tests/phase41-independent.test.js` — new independent expected-value and regression tests.
- `README.md` — current verification and release status.
- `AUDIT-REPORT.md` — current status pointer.
- `PHASE-2-AUDIT.md`, `PHASE-3-AUDIT.md`, `PHASE-4-AUDIT.md`, `PHASE-4-REMEDIATION-REPORT.md` — historical status notices.
- `PHASE-4.1-FINAL-AUDIT.md` — this report.

`src/lib/calculations.js`, `src/lib/conditional-fields.js`, `src/pages/calculators/[slug].astro`, `package.json`, Astro configuration, and Cloudflare configuration were not modified in Phase 4.1. No existing calculation formula was rewritten.

## Independent formula QA

The new test suite compares the actual primary output for each slug with a separately calculated expected result for the default input values. This covers all 50 records, including construction quantity tools, conversions, math, health estimates, food planning, water volume, beam/joist/truss estimates, snow load, mortar, French drain, substitution and elimination.

Additional explicit checks cover:

- Pool: rectangle, circle and oval geometry.
- Pond: circle and rectangle geometry.
- Tank: rectangular and vertical cylinder geometry.
- Navy body fat: men's default equation and women's equation.
- Decimal asphalt, lumber and square-yard conversions.
- Invalid input and boundary cases such as zero dimensions, reversed pool depths, fractional rail/coat counts, invalid hex, invalid coefficients, unsupported dBm/snow/thaw inputs, oversized mortar unit depth, and a pipe that cannot fit in its trench.

**Coverage limitation:** this is a substantial independent calculation check, not an exhaustive proof for every possible input combination. Structural calculators remain simplified quantity/analysis estimators, not stamped engineering designs or code-compliance checks. Health calculators remain educational estimates, not medical advice. Professional review is still required before using engineering or health outputs for consequential decisions.

## Data, FAQ and SEO review

- Workbook contains 50 data rows. All 50 keywords and the compared source metrics (`Volume (US)`, `KD`, `CPC (USD)`, `Competitive Density`, `Intent`, `SERP Features`, and `Priority Tier`) exactly match the corresponding JSON record values.
- 50/50 slugs, SEO titles, meta descriptions, introductions and short descriptions are unique.
- 123 visible calculator FAQ entries remain. After Phase 4.1 FAQ edits, all 123 normalized questions and all 123 normalized answers are unique.
- Related calculator slugs and category references resolve to existing records.
- Calculator pages have a source-level H1, canonical URL, `WebPage` JSON-LD and `BreadcrumbList` JSON-LD. The homepage has `Organization` and `WebSite` structured data.
- No `FAQPage` JSON-LD is currently emitted. Therefore there is no FAQ structured-data payload that conflicts with the visible FAQ list. Adding FAQ schema is optional and should not be treated as a launch requirement.
- `PUBLIC_ALLOW_INDEXING=false` remains the example/default configuration. The layout emits `noindex, nofollow`; `robots.txt` allows crawling so crawlers can read the noindex directive; the testing sitemap is empty. When indexing is explicitly enabled, the sitemap source includes the canonical page paths.
- The page templates do not render workbook metrics such as search volume, KD, CPC, competitive density or priority tier. Those fields remain in the JSON source data.
- Actual generated HTML and rendered metadata could not be inspected because Astro could not be installed and built.

## Build and dependency findings

`package.json` pins direct dependencies exactly (`astro` 5.16.6 and `typescript` 5.9.3), declares Node.js `>=22.0.0`, and uses ordinary Astro scripts (`astro dev`, `astro build`, `astro preview`). The audit runtime is Node.js 22.16.0 and npm 10.9.2, so the declared Node engine requirement is met.

The immediate blocker is not an observed Astro configuration syntax error: the Astro CLI is absent because dependency installation did not complete. `npm install --no-audit --no-fund --fetch-retries=1 --fetch-timeout=30000` failed with `EAI_AGAIN` while resolving `registry.npmjs.org`. `npm install --package-lock-only --ignore-scripts --offline --no-audit --no-fund` failed with `ENOTCACHED` because no cached Astro metadata exists. As a result, a valid dependency lockfile cannot be generated from the available environment, and `npm run build` exits 127 because `astro` is not installed.

Do not create a fabricated or incomplete lockfile. Generate the lockfile in a network-enabled environment, then validate from a clean checkout using `npm ci`, `npm test` and `npm run build`.

## Browser and deployment checks

Playwright and Puppeteer are not installed. Chromium 144.0.7559.96 is present as a binary, but a headless browser smoke test and a generated client-script fixture harness both timed out without returning a DOM. No browser interaction pass is claimed.

Not verified in a real rendered site:

- Homepage and all 50 generated calculator routes.
- Calculate/reset and conditional-field interactions in a real Astro-rendered DOM.
- Search, category navigation and related calculator navigation.
- Browser console errors, failed requests and image loading.
- Desktop/mobile responsive layout and actual horizontal overflow.
- Generated HTML title, description, canonical and JSON-LD values.
- Preview deployment behavior, Cloudflare headers and Pages deployment.

The calculator page source generates one static path per calculator record. That source-level route mapping is present, but the built output directory and live routes have not been validated.

## Remaining release gates

| ID | Priority | Remaining item | Required closure evidence |
|---|---|---|---|
| R-01 | High | Dependency install and lockfile | On a network-enabled machine, run `npm install`, include the resulting complete `package-lock.json`, then verify `npm ci` from a clean checkout |
| R-02 | High | Production build | `npm run build` exits 0 and creates the expected `dist/` output |
| R-03 | High | Browser QA | Run Playwright (or equivalent) against the actual built site on desktop and mobile; cover all 50 routes and conditional reset flows |
| R-04 | Medium | Cloudflare Pages preview | Deploy a preview and verify routes, `_headers`, sitemap, robots and noindex response |
| R-05 | Medium | Qualified engineering/health review | Have assumptions and limitations reviewed by appropriately qualified professionals before relying on estimates |
| R-06 | Low / optional | FAQ rich-result markup | No FAQPage schema is currently used; only consider adding it if policy and visible content warrant it |

## Reproduction commands

Run from the project root in a network-enabled environment with Node.js 22 or later:

```bash
npm install
npm ci
npm test
npm run build
npm run preview
```

For a preview deployment, keep:

```env
PUBLIC_ALLOW_INDEXING=false
SITE_URL=https://your-preview-host.example
```

Keep indexing disabled until all release gates are closed. Do not enable `PUBLIC_ALLOW_INDEXING=true` as part of this remediation.

## Final assessment

**Source-level formula and data regression: PASS for the tested cases.** All 50 default outputs match independent expected values; the 55-test suite passes; the workbook comparison has zero mismatches; the FAQ duplicates identified in this phase have been removed.

**Production build and deployment readiness: NOT VERIFIED.** The missing lockfile, inaccessible npm registry, failed Astro build, and incomplete browser/Cloudflare QA prevent a production-ready sign-off. The updated ZIP is suitable for the next clean-install/build/browser validation step, not yet for an approved production launch.


## Phase 5 provenance clarification (2026-12-03)

This Phase 4.1 report is retained as a historical audit snapshot; its original recorded input archive name above describes the earlier phase context. For Phase 5, the exact primary archive independently re-opened and inspected was `CalcucalculatorsHubs-Phase4.1-Final(2).zip`, SHA-256 `f6be12abdb9473a4d6f70092d31f936120b0c3ea6a83c643c0af505a8ccea126`. The Phase 5 source is byte-identical to the previously generated `CalcucalculatorsHubs-Phase4.1-Final.zip` artifact. Do not treat the earlier report's source name as the Phase 5 source filename. See `FINAL-PRODUCTION-AUDIT.md` for Phase 5 provenance and current release status.
