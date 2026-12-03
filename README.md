# CalculatorsHub

Astro static website for CalculatorsHub, targeting a US English audience and deployed on Cloudflare Pages. The original keyword workbook is preserved as `keyword-research-source.xlsx`; all 50 calculator records and their SEO research fields are imported into `src/data/calculators.json`. Search volume, KD, CPC, competitive density, intent, SERP features, priority tier, and source batch are kept in project data and are not rendered on public pages.

## Requirements
- Node.js 22 (recommended for Cloudflare Pages)
- npm

## Local development
```bash
npm install
npm run dev
```

## Tests and production build
```bash
npm test
npm run build
npm run preview
```

`npm test` uses Node's built-in test runner. The test suite covers all 50 default calculator executions and independent regression cases for the corrected calculation methods. Astro dependencies must be installed before a production build.

## Cloudflare Pages
1. Push this folder to a Git repository.
2. Create a Cloudflare Pages project and connect the repository.
3. Framework preset: Astro (or configure manually).
4. Build command: `npm run build`.
5. Build output directory: `dist`.
6. Set Node.js version to 22.
7. Set `SITE_URL` to the canonical production origin, for example `https://calculatorshub.com`.
8. Keep `PUBLIC_ALLOW_INDEXING=false` in all preview and testing environments.

The project uses Astro static output and requires no Worker adapter, database, or backend for calculator execution. `wrangler.toml` declares `dist` as the Pages output directory.

## Indexing and noindex testing mode
The default is deliberately `noindex, nofollow` on all HTML pages. `robots.txt` allows crawling during this phase so search engines can fetch HTML and discover the robots meta directive. The testing sitemap returns an empty URL set rather than advertising noindex pages.

When the production site is ready to be indexed:
1. Complete formula, content, accessibility, and browser QA.
2. In the **Production** Cloudflare Pages environment only, set `PUBLIC_ALLOW_INDEXING=true` and `SITE_URL` to the canonical production domain.
3. Keep `PUBLIC_ALLOW_INDEXING=false` for Preview deployments and branch builds.
4. Deploy a new production build.
5. Confirm the HTML source contains `robots` and `googlebot` values of `index, follow`.
6. Confirm `/robots.txt` allows crawling and lists `/sitemap.xml`.
7. Confirm `/sitemap.xml` lists the canonical URLs and submit it in Google Search Console.

Do not enable indexing on preview deployments. If the production environment variable is missing or not exactly `true`, global noindex remains active.

## Contact form
Set `PUBLIC_CONTACT_EMAIL` to a monitored team mailbox to enable the contact form. The form opens the visitor’s configured email application with the message prefilled; it does not submit or store messages on the website. If the variable is blank, the page clearly explains that no contact mailbox is configured.

## Calculation scope and important limitations
- Calculation logic is centralized in `src/lib/calculations.js`.
- Calculator content, related links, search terms, and original workbook fields are in `src/data/calculators.json`.
- The asphalt estimator uses configurable bulk density; use supplier data.
- Mortar is a simplified rectangular-unit/joint-volume approximation; verify product yield.
- Insulation package counts use stated coverage per layer and nominal R-value; actual assembly performance differs.
- Retaining-wall volume is not a structural or geotechnical design.
- Floor joist and fence/framing tools estimate layout quantities, not structural member sizes or approvals.
- Beam load and deflection tools use simplified support and loading models and do not establish capacity.
- Snow load is a simplified balanced flat/sloped roof estimate using the ASCE/SEI 7-22 equations `pf = 0.7 Ce Ct Pg` and `ps = Cs pf`; minimum load, drift, unbalanced, sliding, rain-on-snow, and other provisions are not checked.
- Heart-rate zones are estimates using an age-predicted maximum and heart-rate reserve; not medical advice.
- Navy body-fat estimates require the correct circumference protocol and inch measurements.
- PSI-to-GPM is a valve Cv flow estimate, not a direct unit conversion; use pressure differential and fluid specific gravity.
- Turkey thaw times are planning estimates aligned with FoodSafety.gov guidance; follow the complete safe-handling instructions.
- Glycemic load subtracts fiber once from total carbohydrate; do not enter net carbohydrate in the total-carbohydrate field.

## Formula references used in this revision
- FoodSafety.gov, Turkey Thawing Time: https://www.foodsafety.gov/food-safety-charts/meat-poultry-charts
- ICC educational material on 2024 IBC / ASCE 7-22 snow-load provisions: https://www.iccsafe.org/wp-content/uploads/DemystifyingLoads_24IBC_ASCE7-22_EC-85122-Part1.pdf
- ASCE Hazard Tool for site-specific snow hazard values: https://ascehazardtool.org/

These references do not imply that every construction or health calculation has received professional review. See each calculator's limitations and disclaimer.

## Project structure
```text
src/
  components/       Shared search and calculator cards
  data/             50 calculator records and category content
  layouts/          Shared page shell and global SEO controls
  lib/              Calculation engine and site configuration
  pages/             Home, categories, calculator, legal, methodology, and 404 routes
  styles/            Responsive design system
public/assets/       CalculatorsHub logo
 tests/              Calculation regression tests
```

## Current Phase 4.1 verification status

See [`PHASE-4.1-FINAL-AUDIT.md`](./PHASE-4.1-FINAL-AUDIT.md) for the latest audit, exact test commands, formula QA coverage, and remaining release gates.

Current measured results in this environment:
- `npm test`: **55 passed, 0 failed**.
- Independent expected-value checks: **50/50 calculator default outputs matched**.
- Source workbook comparison: **50 records, 0 keyword/research-metric mismatches**.
- Calculator FAQs: **123 entries; 123 unique questions and answers**.
- `npm install`: failed because the runtime could not resolve `registry.npmjs.org` (`EAI_AGAIN`).
- `package-lock.json`: not generated. Do not use a fabricated lockfile; generate it with a network-enabled install.
- `npm run build`: failed to start because Astro is not installed (`astro: not found`, exit code 127).
- Browser QA: not completed; Playwright/Puppeteer are absent and Chromium headless attempts timed out before returning a DOM.
- Cloudflare Pages deployment: not tested.

The project is **not yet approved for production deployment or indexing**. Keep `PUBLIC_ALLOW_INDEXING=false` until a clean install, lockfile, successful build, actual desktop/mobile browser QA, and Cloudflare preview have all passed.

## Historical phase reports

- [`PHASE-2-AUDIT.md`](./PHASE-2-AUDIT.md) records Phase 2 findings and test counts.
- [`PHASE-3-AUDIT.md`](./PHASE-3-AUDIT.md) records Phase 3 findings and test counts.
- [`PHASE-4-AUDIT.md`](./PHASE-4-AUDIT.md) is the pre-remediation Phase 4 audit snapshot.
- [`PHASE-4-REMEDIATION-REPORT.md`](./PHASE-4-REMEDIATION-REPORT.md) records Phase 4 remediation before the Phase 4.1 additions.

Those reports retain their historical counts for traceability. They are not current test results; use the Phase 4.1 final audit for the latest status.


## Phase 5 status (2026-12-03)

See [`FINAL-PRODUCTION-AUDIT.md`](./FINAL-PRODUCTION-AUDIT.md), [`FORMULA-REVIEW.md`](./FORMULA-REVIEW.md), [`TEST-RESULTS.md`](./TEST-RESULTS.md), [`CHANGELOG-PHASE5.md`](./CHANGELOG-PHASE5.md), and [`PHASE5-ISSUE-CHECKLIST.md`](./PHASE5-ISSUE-CHECKLIST.md). Phase 5 fixes the duplicate calculator intro, clarifies the Miter Angle default, broadens supported snow factor ranges, adds health input guards, improves selected contrast/focus colors, and raises the automated test count to **65 passing tests**.

**Release verdict: NOT APPROVED — RELEASE BLOCKERS REMAIN.** npm registry DNS failure prevented a valid package-lock, `npm ci`, and Astro build. Browser route QA, Lighthouse, full WCAG 2.2 AA, viewport rendering and Cloudflare preview remain unverified. Keep `PUBLIC_ALLOW_INDEXING=false`.
