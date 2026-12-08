> **Historical report/checklist:** This file belongs to an earlier project phase. The current source status is documented in `FINAL_REMEDIATION_REPORT.md`, `TECHNICAL_SEO_VERIFICATION.md`, and `REMAINING_ISSUES.md`.

> **Historical report:** This document records an earlier phase and is superseded by `FINAL_REMEDIATION_REPORT.md` for the current source status. Use `TECHNICAL_SEO_VERIFICATION.md` and `REMAINING_ISSUES.md` for current verification and outstanding manual checks.

# Phase 2 SEO Remaining Issues, Live Verification & Final Optimization

**Project:** CalculatorsHub / current in-code brand `CalcucalculatorsHubs`  
**Domain:** https://calcucalculatorshubs.online/  
**Date:** 2026-12-07  
**Source:** uploaded `calculatorshub-seo-updated.zip`  
**Stack declared by project:** Astro 5.16.6 static site + Cloudflare Worker

## Executive summary

The uploaded baseline report was preserved. The source archive was reviewed and incrementally changed; the site was not redesigned, the framework was not changed, and calculator formula logic was not modified. The 87-test suite passes after updating the test that previously required the empty blog to be indexable. A production build could not be rerun because dependency installation did not complete and `astro` is unavailable in the working environment. The archive contains no `.git` directory, so no Git working-tree status or historical diff can be asserted.

## 1. What was already correct and retained

The previous report records 66 built pages, 81/81 passing tests, canonical tags, a valid sitemap/robots implementation, homepage metadata work, optimized header/hero logo variants, WebApplication JSON-LD on 50 calculators, cache headers and category description work. Source inspection confirms these implementations remain represented in the supplied project. The calculation engine and calculator dataset were not edited.

The project has 50 calculator records across five categories (36 construction, 6 math, 4 conversion, 3 health, 1 food). Existing tests include default execution for every calculator, independent default-value oracles, input validation and regression cases.

## 2. Newly identified issues

1. The empty 46-word Coming Soon blog was indexable and in the sitemap, contrary to the new decision.
2. Category pages repeated their category description in a generic explanatory paragraph; the same pattern was visible in live page previews.
3. Calculator inputs predominantly use US customary units (for example ft, in, lb/ft³, US gallons, short tons). Users were not explicitly told that the interface does not detect location or automatically convert entered values.
4. Open Graph and Twitter image metadata still referenced the original 1672×941 logo file, despite smaller optimized logo variants being present.
5. The codebase is CMS-free according to README and contains only a static blog index; there is no content collection, blog-post data source or dynamic article route. Therefore automatic inclusion of future published articles cannot honestly be claimed as existing functionality.
6. The About page does not identify the owner, publisher, editorial staff, author qualifications, or a verified review workflow. These cannot be added without owner evidence.
7. Keyword workbook metrics have no independently documented provider or retrieval date.
8. Current and brief brand names differ: the project uses `CalcucalculatorsHubs`, while the task brief says `CalculatorsHub`.

## 3. Implemented source changes

### Blog indexing

- Added `robots="noindex, follow"` to the empty `/blog/` page through the existing shared layout override.
- Removed `/blog/` from the sitemap path list.
- Kept the `/blog/` route and navigation link. No artificial posts were created and no calculator or CMS feature was deleted.
- The generated HTML and sitemap could not be rebuilt in this environment. Source-level tests now assert the required directive and sitemap exclusion.
- **Future publishing limitation:** there is no blog CMS/content collection or article route in this archive. When genuine posts are ready, a post source/route and sitemap inclusion rule must be agreed and implemented. Simply removing `noindex` would not create articles or automate discovery.

### Category content

All five category records now contain a shorter category description, a category-specific explanation, a selection guide and contextual links to relevant existing calculators. Content reflects the actual tools present in each category. No calculator URLs were changed and no keyword-stuffed filler was added.

- Construction: quantity takeoffs, geometry, roofing, drainage and simplified structural estimates; guidance distinguishes material quantity tools from structural estimates.
- Math: polynomial operations, radicals, integer factorization and linear equation methods; guidance differentiates substitution and elimination.
- Conversion: distinguishes decimal/color/power conversion from logarithmic dBm and parameter-dependent PSI-to-GPM.
- Health: explains the three actual estimation tools and their method limitations.
- Food: explains the single turkey thawing tool and reinforces that time estimates are not food-safety checks.

### International usability

Added a visible unit-system note to all calculator pages: the displayed units govern the inputs; the site does not detect a visitor's location or automatically convert entered values; users should convert before entry and check result units. No calculation logic, defaults, output formulas or unit conversion behaviour were changed.

### Brand image metadata

Updated Open Graph and Twitter image metadata to use the existing optimized 1024-pixel WebP logo. Updated Open Graph dimensions to 1024×576. Header/hero logo assets and existing visual design were otherwise retained.

### Policy drafts

Prepared two review-only documents under `proposed-pages/`. They are not public website routes and are explicitly marked not to publish until owner confirmations are complete. They do not invent named editors, qualified reviewers, review frequency, response times or correction service levels.

## 4. Formula verification

`CALCULATOR_FORMULA_VERIFICATION.csv` contains 50 calculator rows and the requested columns. It is derived from the project's `FORMULA-REVIEW.md`, calculator definitions and existing test suite.

- **8 calculators:** formula source and scope are documented as source-backed in the existing review (heart-rate zone, Navy body-fat, snow load, beam deflection, beam load, PSI-to-GPM, turkey thawing and glycemic load). This does not mean professional certification or field validation.
- **42 calculators:** arithmetic/dimensions were desk-reviewed, but one or more domain-specific assumptions (supplier density, yield, coverage, site geometry, installation, local standards or similar) still require product/site confirmation.
- The current formula-review reference register includes GEN-01 mathematical identities, NIST-01 unit references and topic-specific sources for selected formulas. Generic mathematical identities are not a substitute for product-specific or local-standard verification.
- No new formula defect was confirmed in this Phase 2 source review; `src/lib/calculations.js` was not changed. The existing tests continue to cover the independent default oracle and numerous edge cases, but passing tests alone do not prove real-world validity.

## 5. Schema audit

Source-level schema inventory:

| Page type | Current structured data | Findings |
|---|---|---|
| Homepage | Organization + WebSite in one `@graph` | No ratings/reviews or unsupported founder/address claims found. |
| Calculator pages | WebPage + WebApplication + BreadcrumbList | Three JSON-LD blocks per page; WebApplication uses free offer, no rating/review claims. |
| Category detail pages | BreadcrumbList | Category names and canonical paths are generated from category data. |
| Other pages | No structured data in inspected templates | Not automatically an error; no extra schema added merely to increase count. |

Schema objects are serialized with `JSON.stringify` in Astro templates. This is a source inspection, not an external validator result. Schema.org Validator and Google Rich Results Test were not successfully run. Valid Schema.org markup should not be interpreted as a guarantee of a Google rich result. Duplicate entity resolution via stable `@id` values remains a possible future refinement, not a verified defect.

## 6. Live website verification

The live preview tool could retrieve the homepage, About page, all five category pages and the Asphalt calculator page. The fetched pages display the current deployed version, not the Phase 2 source changes. The exact numeric HTTP status and response headers were not exposed by the preview tool.

| Check | Result |
|---|---|
| HTTPS apex homepage | Fetchable in live preview. |
| HTTP apex homepage | Resolved to `https://calcucalculatorshubs.online/`; numeric redirect code not exposed. |
| WWW hostname | Fetch failed; cannot confirm redirect or canonical-host behaviour. |
| Trailing-slash behaviour | Not established; no-slash route fetch failed in preview. |
| About, 5 categories, Asphalt calculator | Fetchable; exact HTTP status and headers not exposed. |
| Blog page | Live preview fetch unavailable; deployed noindex not verified. |
| robots.txt and sitemap.xml | Live preview fetch unavailable; endpoint status/content not verified. |
| Cache-Control headers | Not exposed; live header verification pending. |
| Image delivery | Homepage preview displays logo; byte transfer/cache headers not measured. |
| Redirect chains/loops | Not exhaustively tested. |
| Search Console | No authenticated Search Console access used; no indexing/coverage claims made. |

The updated `SEO_URL_AUDIT.csv` distinguishes baseline-only build records, Phase 2 source directives and live preview observations. It includes separate robots.txt and sitemap.xml rows and does not infer 200 status from a preview fetch.

## 7. Page speed and Core Web Vitals

PageSpeed Insights/Lighthouse was not run successfully. No Performance, Accessibility, Best Practices or SEO scores are reported. LCP, INP and CLS have not been measured. Mobile and desktop results are pending. The optimized image metadata source change is not evidence of a measured speed improvement.

## 8. Brand consistency

The current source consistently uses `CalcucalculatorsHubs` in `src/lib/site.ts`, homepage Organization/WebSite schema, calculator WebPage schema, Open Graph site name, titles, header/footer, web manifest, contact-worker sender/subject, PDF/share output and calculator SEO titles. The domain is `calcucalculatorshubs.online`. The uploaded task brief uses `CalculatorsHub`. No global replacement was made. The owner must confirm the exact display brand, spelling/capitalization, logo text and whether the domain remains unchanged before any rename.

## 9. Keyword mapping audit

The workbook `keyword-research-source.xlsx` contains 50 keyword rows. All 50 JSON calculator records have a primary `keyword` and match the workbook exactly for volume, KD, CPC and intent. Each record also has `searchTerms`, and the primary term generally aligns with the slug.

- **Internally matched:** 50/50 rows.
- **Externally verified metrics:** 0/50; provider, collection date and reproducible source evidence are not documented in the workbook. Treat volume/KD/CPC as unverified, not current verified market data.
- **Intent labels:** 42 Informational, 6 Commercial, 2 mixed Informational/Commercial. Intent should be rechecked against current SERPs.
- **Potential keyword overlap:** `systems of equations` and `two linear equations` appear across the substitution and elimination pages. These pages satisfy distinct methods, so the overlap may be intentional; compare actual SERPs and Search Console query/page data before changing mappings.
- No keyword values were fabricated or replaced.

## 10. About page — owner information required

The existing page is approximately 150 words and covers mission, methods/limitations and contact. No unsupported copy was added. Before a fuller About page can be written, the owner should confirm:

1. Official owner/publisher name and whether the site is operated by an individual, company or project team.
2. What the project does and its intended audience/geographic scope.
3. Who builds and maintains calculators/content, and whether names may be published.
4. Relevant qualifications only if verifiable and permission is granted.
5. Whether any external expert review actually occurs, by whom, for which calculators and when.
6. How content is funded or monetized, if the owner wants this disclosed.
7. A monitored contact route and realistic correction process.

## 11. Final testing

- `npm test`: **87 passed, 0 failed** after updating the previous blog-indexing assertion to the new requirement and adding six Phase 2 regression tests. Existing test coverage was retained; the assertion's expected behaviour was changed, not removed.
- `npm run build`: **not completed**. `npm ci` timed out/incomplete in an environment with DNS/network resolution failure; `astro` executable is missing (`astro: not found`). No `dist` output, generated HTML, generated sitemap, TypeScript check or build-based broken-link crawl is claimed.
- Protected calculation/worker modules were not edited. Git diff is unavailable because the archive does not include `.git`.

## 12. Remaining manual / release requirements

1. Restore registry/network access, run clean `npm ci`, `npm test`, `npm run build`, then inspect the actual `dist/` output.
2. Deploy Phase 2 source changes and verify live blog noindex, sitemap exclusion, all canonical URLs and the 64 expected indexable sitemap entries.
3. Confirm the blog publishing architecture. The archive is CMS-free; decide whether to add a static content collection or connect a CMS before promising automatic sitemap inclusion for future articles.
4. Confirm official brand name before any global rename.
5. Collect About page owner/editorial facts and approve both policy drafts before publishing them.
6. Run Schema.org Validator and Google Rich Results Test against live pages.
7. Run PageSpeed Insights/Lighthouse for homepage, three representative calculators and one category page on mobile and desktop; record actual LCP/INP/CLS.
8. Verify HTTP/HTTPS, www/apex, slash/no-slash redirects, cache headers, image delivery, redirect chains and loops using raw HTTP requests or a trusted crawler.
9. Connect Google Search Console or provide access if query, indexing and coverage verification is required.
10. Review cross-intent overlap between substitution and elimination calculator pages using current SERP and GSC data.

## 13. Release decision

**Source-level Phase 2 work is partially implemented and the test suite passes, but this is not a production-release sign-off.** The production build, deployment verification, validators, PageSpeed/CWV and owner confirmations remain outstanding.
