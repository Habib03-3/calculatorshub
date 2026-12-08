> **Historical report:** This document records an earlier phase and is superseded by `FINAL_REMEDIATION_REPORT.md` for the current source status. Use `TECHNICAL_SEO_VERIFICATION.md` and `REMAINING_ISSUES.md` for current verification and outstanding manual checks.

# SEO & Content Audit Report

**Project:** CalcucalculatorsHubs  
**Canonical origin:** https://calcucalculatorshubs.online  
**Framework:** Astro 5.16.6  
**Audit basis:** Source ZIP inspection; 50 calculator records, five category records, page templates, shared layout, sitemap/robots endpoints, and existing tests.

## Scope and safeguards
- CMS/admin/database functionality was not added or modified.
- Existing route definitions, calculator data, calculation engine, result actions, PDF/share code, dependencies, and Cloudflare configuration were preserved.
- The Google Search Console verification meta tag is present in the shared layout.
- Public indexing is enabled in `src/lib/site.ts`; shared page metadata defaults to `index, follow`.
- The empty Blog Coming Soon page and 404 page retain intentional page-level `noindex, follow`. The Food category now uses `index, follow`; it is included in the category sitemap paths. These are separate from the former site-wide testing noindex setting.
- No external source verification or live crawl was performed as part of this local source audit.

## Site-wide findings

| Area | Finding |
|---|---|
| Homepage | Search, category navigation, featured calculator cards, trust/value section and FAQs are present. Corrected an unsupported “most searched” claim and a malformed brand heading. |
| Calculator directory | `/calculators/` route exists; category and calculator data are present. Directory runtime behaviour still needs browser verification. |
| Categories | Five category records and five generated category routes exist. Each has its own description, introduction, usage guide, two FAQs and related links. |
| Calculator pages | 50 records have unique slugs, SEO titles and meta descriptions; all have descriptions, introductions, steps, examples, interpretations, disclaimers and FAQs. |
| FAQs | 250 calculator FAQs (five per calculator) and 10 category FAQs are present. Existing regression test checks FAQ uniqueness across calculator pages. |
| Related links | 49 calculators have related-slug lists; all supplied related slugs resolve to existing calculator records. One calculator has no related-slug list and should be reviewed manually. |
| Breadcrumbs | Shared layout emits breadcrumb JSON-LD from the current path. Calculator and category templates also provide contextual breadcrumb data. Check for duplicate breadcrumb markup during rendered-page validation. |
| Structured data | Homepage emits Organization and WebSite schema; category pages emit BreadcrumbList; shared layout emits BreadcrumbList; calculator template includes structured data. No ratings/reviews were fabricated. |
| Sitemap / robots | Dynamic sitemap includes homepage, directory, category, policy and calculator routes; robots.txt allows crawling and points to sitemap.xml. Blog is intentionally excluded. |
| Trust pages | Source includes About, Contact, Privacy, Terms, Disclaimer, Methodology, Editorial Policy and Content Correction Policy pages. |
| Blog | Blog remains a Coming Soon page; no placeholder articles were created. |
| Accessibility/UX | Shared layout has skip navigation and labelled navigation; existing tests cover labelled search/forms, live result/error regions, contrast and focus indicators. Browser-level keyboard/mobile checks remain outstanding. |

## Category review

| Category | Calculators | Unique category content | FAQs | Notes |
|---|---:|---|---:|---|
| Construction | 36 | Description, intro, guide | 2 | Broad materials/geometry/estimating scope. Engineering and structural outputs must remain clearly described as estimates, not design approval. |
| Math | 6 | Description, intro, guide | 2 | Covers the mathematical topics represented by the actual tools. |
| Conversion | 4 | Description, intro, guide | 2 | Distinguishes direct conversions from parameter-dependent calculations. |
| Health | 3 | Description, intro, guide | 2 | Educational framing and limitations are important; no medical review credentials are claimed. |
| Food | 1 | Description, intro, guide | 2 | Content is proportionate to the single turkey-thawing tool. Category uses `index, follow`; continue improving useful, unique content as the category grows. |

## Calculator-page inventory

The following inventory records the current source metadata and FAQ/related-link coverage. The shared calculator template supplies the page H1 from the calculator name, input fields, formula, worked example, interpretation, disclaimer, FAQs and related links.

| Calculator slug | SEO title | Meta description | FAQs | Related |
|---|---|---|---:|---:|
| `asphalt-calculator` | Asphalt Calculator (Mix and depth) | Estimate asphalt using paved length, paved width, compacted thickness. Example: 20 ft, 12 ft, 3 in. Review the displayed units and assumptions before use. | 5 | 5 |
| `pool-volume-calculator` | Pool Volume Calculator (Gallons and liters) | Estimate pool volume using pool shape, length / major axis, width / minor axis. Example: rectangle, 30 ft, 15 ft. Check units and assumptions before use. | 5 | 5 |
| `fence-calculator` | Fence Calculator (Posts and pickets) | Estimate fence using fence run length, post spacing, rails per section. Example: 100 ft, 8 ft, 2. Review the displayed units and assumptions before use. | 5 | 5 |
| `sand-calculator` | Sand Calculator (Cubic yards) | Calculate sand using length, width, depth / thickness. Example: 20 ft, 12 ft, 4 in. Check entered units and assumptions before relying on the result. | 5 | 5 |
| `heart-rate-zone-calculator` | Heart Rate Zone Calculator (Training ranges) | Estimate heart rate zone using age, resting heart rate, lower intensity. Example: 35 years, 65 bpm, 60 %. Check units and assumptions before use. | 5 | 2 |
| `concrete-block-calculator` | Concrete Block Calculator (Wall block count) | Estimate concrete block using wall area, block length, block height. Example: 200 sq ft, 16 in, 8 in. The result reflects the values and units you enter. | 5 | 5 |
| `hex-to-rgb` | Hex to RGB Converter (3 or 6 digits) | Convert hex to rgb using hex color. Example: #1E90FF. Review the result and entered values before use. Check the displayed units and assumptions. | 5 | 3 |
| `brick-calculator` | Brick Calculator (Brick quantity) | Estimate brick using wall area, brick length, brick height. Example: 200 sq ft, 8 in, 2.25 in. Review the displayed units and assumptions before use. | 5 | 5 |
| `siding-calculator` | Siding Calculator (Wall coverage) | Estimate siding using wall length, wall height, coverage per unit. Example: 20 ft, 8 ft, 32 sq ft. Review the displayed units and assumptions before use. | 5 | 5 |
| `tank-volume-calculator` | Tank Volume Calculator (Liquid capacity) | Calculate tank volume using tank shape, inside length (rectangular). Example: rectangular, 10 ft. Review the displayed units and assumptions before use. | 5 | 5 |
| `river-rock-calculator` | River Rock Calculator (Bulk volume) | Estimate river rock using area, depth, bulk density. Example: 200 sq ft, 3 in, 100 lb/ft³. Review the displayed units and assumptions before use. | 5 | 5 |
| `board-and-batten-calculator` | Board And Batten Calculator (Batten layout) | Estimate board and batten using wall width, wall height, batten spacing. Example: 20 ft, 8 ft, 16 in. The result reflects the values and units you enter. | 5 | 5 |
| `navy-body-fat-calculator` | Navy Body Fat Calculator (Circumference method) | Estimate navy body fat using equation set, height, neck circumference. Example: men, 70 in, 15 in. Review the displayed units and assumptions before use. | 5 | 2 |
| `prime-factorization-calculator` | Prime Factorization Calculator (Integer factors) | Factor positive integers into prime factors, including repeats. Example: 360 = 2 × 2 × 2 × 3 × 3 × 5. Verify by multiplying the factors back together. | 5 | 5 |
| `insulation-calculator` | Insulation Calculator (Package quantity) | Estimate insulation using insulated area, coverage per package. Example: 400 sq ft, 40 sq ft. Review the displayed units and assumptions before use. | 5 | 5 |
| `rafter-length-calculator` | Rafter Length Calculator (Run and rise) | Calculate rafter length using horizontal run. Example: 12 ft. Review the result and entered values before use. Check the displayed units and assumptions. | 5 | 5 |
| `synthetic-division-calculator` | Synthetic Division Calculator (Polynomial steps) | Perform polynomial division by synthetic division using polynomial coefficients (highest power first). Example: 1, -6, 11, -6. Check all entered values. | 5 | 5 |
| `framing-calculator` | Framing Calculator (Stud count) | Estimate framing using wall length, stud spacing, extra studs allowance. Example: 20 ft, 16 in, 5 %. Review the displayed units and assumptions before use. | 5 | 5 |
| `dbm-to-watts` | dBm to Watts Converter (Power conversion) | Convert dbm to watts using power. Example: 30 dBm. Review the result and entered values before use. Check the displayed units and assumptions. | 5 | 3 |
| `mortar-calculator` | Mortar Calculator (Masonry yield) | Estimate mortar using masonry wall area, masonry unit length, masonry unit height. Example: 200 sq ft, 16 in, 8 in. Check units and assumptions before use. | 5 | 5 |
| `metal-roof-cost-calculator` | Metal Roof Cost Calculator (Material cost) | Estimate metal roof cost using roof / project area, cost per square foot. Example: 1200 sq ft, 8 USD. The result reflects the values and units you enter. | 5 | 5 |
| `simplifying-radicals-calculator` | Simplifying Radicals Calculator (Square root) | Simplify simplifying radicals using positive integer radicand. Example: 72. Check entered units and assumptions before relying on the result. | 5 | 5 |
| `landscape-rock-calculator` | Landscape Rock Calculator (Bed coverage) | Estimate landscape rock using area, depth, bulk density. Example: 200 sq ft, 3 in, 100 lb/ft³. Review the displayed units and assumptions before use. | 5 | 5 |
| `paver-sand-calculator` | Paver Sand Calculator (Bedding layer) | Estimate paver sand using length, width, depth / thickness. Example: 20 ft, 12 ft, 4 in. Check entered units and assumptions before relying on the result. | 5 | 5 |
| `crushed-stone-calculator` | Crushed Stone Calculator (Aggregate volume) | Estimate crushed stone using length, width, depth / thickness. Example: 20 ft, 12 ft, 4 in. Review the displayed units and assumptions before use. | 5 | 5 |
| `roof-truss-calculator` | Roof Truss Calculator (Gable geometry) | Calculate roof truss using overall truss span, truss rise. Example: 24 ft, 36 in. Check entered units and assumptions before relying on the result. | 5 | 5 |
| `fence-post-depth-calculator` | Fence Post Depth Calculator (Embedment depth) | Estimate fence post depth using fence height, local frost depth, post hole diameter. Example: 6 ft, 36 in, 10 in. Check units and assumptions before use. | 5 | 5 |
| `pond-volume-calculator` | Pond Volume Calculator (Water capacity) | Estimate pond volume using pond shape, inside diameter (circular pond). Example: circle, 10 ft. Review the displayed units and assumptions before use. | 5 | 5 |
| `retaining-wall-calculator` | Retaining Wall Calculator (Material volume) | Estimate retaining wall using wall length, exposed wall height. Example: 20 ft, 4 ft. Check entered units and assumptions before relying on the result. | 5 | 5 |
| `foil-calculator` | Foil Calculator (Binomial expansion) | Expand foil using first binomial, a, first binomial, b, second binomial, c. Example: 2, 3, 4. Review the displayed units and assumptions before use. | 5 | 5 |
| `substitution-method-calculator` | Substitution Method Calculator (Equation steps) | Solve substitution method using equation 1: x coefficient, equation 1: y coefficient. Example: 2, 1. Review the displayed units and assumptions before use. | 5 | 5 |
| `lumber-calculator` | Lumber Calculator (Board feet) | Calculate lumber using board length, board width, board thickness. Example: 8 ft, 6 in, 2 in. Review the displayed units and assumptions before use. | 5 | 5 |
| `wainscoting-calculator` | Wainscoting Calculator (Panel coverage) | Estimate wainscoting using wall length, wall height, coverage per unit. Example: 20 ft, 8 ft, 32 sq ft. The result reflects the values and units you enter. | 5 | 5 |
| `snow-load-calculator` | Snow Load Calculator (Roof load) | Estimate snow load using roof plan area, risk-category-specific ground snow load (pg). Example: 1200 sq ft, 30 psf. Check units and assumptions before use. | 5 | 5 |
| `road-base-calculator` | Road Base Calculator (Driveway base) | Estimate road base using length, width, depth / thickness. Example: 20 ft, 12 ft, 4 in. Check entered units and assumptions before relying on the result. | 5 | 5 |
| `rip-rap-calculator` | Rip Rap Calculator (Erosion protection) | Estimate rip rap using area, depth, bulk density. Example: 200 sq ft, 3 in, 100 lb/ft³. Check entered units and assumptions before relying on the result. | 5 | 5 |
| `beam-deflection-calculator` | Beam Deflection Calculator (Center-load estimate) | Estimate beam deflection using beam span, applied load. Example: 12 ft, 500 lb. Check entered units and assumptions before relying on the result. | 5 | 5 |
| `floor-joist-calculator` | Floor Joist Calculator (Joist layout) | Estimate floor joist using joist span, joist spacing, deck / floor length. Example: 12 ft, 16 in, 20 ft. Check units and assumptions before use. | 5 | 5 |
| `deck-stain-calculator` | Deck Stain Calculator (Coats and coverage) | Estimate deck stain using deck area, coverage per gallon, number of coats. Example: 300 sq ft, 250 sq ft/gal, 2. Check units and assumptions before use. | 5 | 5 |
| `square-yards-calculator` | Square Yards Calculator (Area conversion) | Convert square yards using length. Example: 20 ft. Review the result and entered values before use. Check the displayed units and assumptions. | 5 | 5 |
| `beam-load-calculator` | Beam Load Calculator (Uniform-load reactions) | Calculate beam load using beam span, uniform load. Example: 12 ft, 200 lb/ft. Check entered units and assumptions before relying on the result. | 5 | 5 |
| `shiplap-calculator` | Shiplap Calculator (Wall coverage) | Estimate shiplap using wall length, wall height, coverage per unit. Example: 20 ft, 8 ft, 32 sq ft. Review the displayed units and assumptions before use. | 5 | 5 |
| `stone-weight-calculator` | Stone Weight Calculator (Volume and tonnage) | Estimate stone weight using area, depth, bulk density. Example: 200 sq ft, 3 in, 100 lb/ft³. Review the displayed units and assumptions before use. | 5 | 5 |
| `miter-angle-calculator` | Miter Angle Calculator (Joint angle) | Find the equal saw-cut angle from a corner angle. Example: a 90-degree corner uses two 45-degree cuts. Check the entered angle and joint symmetry. | 5 | 5 |
| `elimination-method-calculator` | Elimination Method Calculator (Equation steps) | Solve elimination method using equation 1: x coefficient, equation 1: y coefficient. Example: 2, 1. Review the displayed units and assumptions before use. | 5 | 5 |
| `french-drain-calculator` | French Drain Calculator (Gravel and slope) | Estimate french drain using drain / trench length, pipe slope, trench width. Example: 50 ft, 1 %, 12 in. Check units and assumptions before use. | 5 | 5 |
| `psi-to-gpm` | PSI to GPM Converter (Valve flow estimate) | Estimate psi to gpm using pressure differential across valve, valve flow coefficient (cv). Example: 40 psi, 1. Check units and assumptions before use. | 5 | 3 |
| `million-to-lakh` | Million to Lakh Converter (Indian numbering) | Convert millions to lakhs using 1 million = 10 lakh. Example: 1 million = 10 lakh; 1 crore = 10 million = 100 lakh. Use the converter for any value. | 5 | 3 |
| `turkey-thawing-calculator` | Turkey Thawing Calculator (Weight-based timing) | Estimate turkey thawing using turkey weight, thawing method (1=refrigerator, 2=cold water). Example: 14 lb, 1. Check units and assumptions before use. | 5 | 0 |
| `glycemic-load-calculator` | Glycemic Load Calculator (Carbs and GI) | Estimate glycemic load using total carbohydrate, dietary fiber included in total carbohydrate. Example: 35 g, 5 g. Check units and assumptions before use. | 5 | 2 |

## Issues and recommendations
1. Manually review the one calculator without a related-calculator list and add only genuinely related links if appropriate.
2. Verify the generated HTML for every calculator/category route after a clean production build, including unique H1/title/description and canonical URL.
3. Continue reviewing Food category content quality as the category grows; its `index, follow` directive is now enabled.
4. Keep Blog noindex and excluded from sitemap until real editorial articles are ready.
5. Verify technical/health/food references and claims against their primary sources before adding or expanding citations.
6. Perform a deployed preview crawl and browser QA before production release.

## Audit limitations
This is a source-code audit, not a live-site crawl. Cloudflare redirects/headers, deployed canonical output, mobile rendering, browser console, Core Web Vitals, and live GSC status are not verified here.
