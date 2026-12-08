> **Historical report/checklist:** This file belongs to an earlier project phase. The current source status is documented in `FINAL_REMEDIATION_REPORT.md`, `TECHNICAL_SEO_VERIFICATION.md`, and `REMAINING_ISSUES.md`.

# CalcucalculatorsHubs Rebrand & Domain Migration Report

**Target brand:** CalcucalculatorsHubs  
**Canonical origin:** https://calcucalculatorshubs.online  
**Scope:** Rebranding, static-site SEO/indexing, logo/favicon replacement, sitemap/robots update. No deployment or live Cloudflare/DNS changes were made.

## 1. Branding and assets

- Replaced the old brand name in user-facing site content, page titles, calculator SEO titles, structured data, PDF/share output, contact Worker messages, package metadata, and project documentation.
- Updated the shared header, footer, homepage, About, Contact, legal pages, category pages, calculator pages, and blog index.
- Installed the supplied logo as the main transparent WebP and PNG assets, preserving its original artwork, proportions, and transparency.
- Generated `favicon.ico`, 16×16, 32×32, and 48×48 PNG favicons, an Apple Touch Icon, 192×192 and 512×512 app icons, and `site.webmanifest`.
- Updated HTML references to the new assets.

## 2. Domain and technical SEO

- Set the canonical origin and Astro production site origin to `https://calcucalculatorshubs.online`.
- Shared page layout emits absolute canonical URLs using each page's own path, plus matching `og:url`.
- Updated Open Graph and Twitter metadata, social preview image URLs, organization/WebSite schema, WebPage schema references, and breadcrumb URLs to the new origin and brand.
- Public pages default to `index, follow`; the previous `PUBLIC_ALLOW_INDEXING` build gate was removed from active configuration.
- The blog index is now indexable and included in the sitemap. The 404 page remains `noindex, follow` as a legitimate error-page exclusion.
- `robots.txt` allows public crawling and advertises `https://calcucalculatorshubs.online/sitemap.xml`.
- Sitemap generation includes 65 unique public URLs: homepage, directory pages, 5 category pages, all 50 calculator pages, legal/information pages, and the blog index.
- No old production domain strings were found in active source or project text files during the final scan.
- No `X-Robots-Tag` restriction was found in the project. No CSS, JavaScript, image, or asset crawling block was added.

## 3. Functionality preservation

- The calculation engine file `src/lib/calculations.js` is byte-for-byte unchanged from the supplied archive.
- All 50 calculator records retain their original formula, input definitions, and calculation profile.
- Existing calculation, search, related links, PDF export, result sharing, contact form, and Cloudflare Worker API code paths were retained.
- No CMS, admin dashboard, database, migration, or CMS infrastructure was added.
- The Worker name/package metadata were updated, but no live Worker was deployed.

## 4. Verification actually performed

| Check | Result |
|---|---|
| Calculator inventory | 50 records; 50 unique slugs |
| Category inventory | 5 records; 5 unique slugs |
| Formula/input/profile comparison with supplied ZIP | All 50 unchanged |
| Calculation engine comparison | Byte-for-byte unchanged |
| Sitemap source inventory | 65 URLs; 65 unique |
| Old domain scan | No old-domain matches found |
| Automated tests (`npm test`) | **81 passed, 0 failed** |
| Clean dependency install (`npm ci`) | **Not completed** — command timed out in this environment |
| Offline clean install retry | **Failed** — npm cache lacks `zwitch@2.0.4` (`ENOTCACHED`) |
| Production build (`npm run build`) | **Not completed** — Astro was unavailable because dependencies could not be installed (`astro: not found`, exit 127) |
| Browser/mobile QA | Not run |
| Cloudflare preview / deployment | Not run; intentionally not deployed |

The passing test suite includes the existing independent expected-output checks for all 50 calculator defaults. It does not replace a successful Astro production build or browser QA.

## 5. Manual Cloudflare steps before launch

These steps are documentation only; no account or DNS settings were changed.

1. Add `calcucalculatorshubs.online` as a custom domain on the intended Cloudflare Worker. Confirm the apex DNS record and HTTPS certificate are active.
2. If the `www` hostname will be accepted, create a Cloudflare Redirect Rule:
   - **Incoming URL:** `https://www.calcucalculatorshubs.online/*`
   - **Target URL:** `https://calcucalculatorshubs.online/$1`
   - **Status:** 301 (Permanent)
   - Use the apex host as the only canonical destination and avoid a second Worker/origin for `www`.
3. Set Worker variable `ALLOWED_ORIGIN` to `https://calcucalculatorshubs.online`. The contact Worker checks the request origin.
4. Store `RESEND_API_KEY` as a Worker secret. If sending from a custom address, verify the sending domain with Resend and set `RESEND_FROM` to that verified address.
5. After a successful dependency install and production build, deploy through the normal reviewed Cloudflare release process.
6. Verify `/`, `/robots.txt`, `/sitemap.xml`, representative calculator pages, and `/api/contact` on the live apex domain.
7. Submit `https://calcucalculatorshubs.online/sitemap.xml` in Google Search Console after verifying the domain property.

Do not create guessed DNS records. Use the DNS values Cloudflare provides for the actual Worker custom-domain setup.

## 6. Remaining release blockers

- A network-enabled `npm ci` must complete successfully before the production build can be verified.
- Run `npm run build` after installing dependencies and resolve any build errors.
- Perform desktop and mobile browser QA, including all 50 calculators, contact form behavior, favicon rendering, canonical tags, social metadata, robots, and sitemap output.
- Test the Worker contact API in a Cloudflare preview/staging environment and confirm Resend delivery configuration.
- Configure apex and optional `www` routing manually in Cloudflare.

**Release status: Not approved for deployment yet.** Source changes and automated tests are complete, but dependency installation, production build, browser QA, and Cloudflare preview remain unverified.


## 7. Google Search Console verification follow-up

- Added the exact `google-site-verification` meta tag once to the shared `src/layouts/BaseLayout.astro` `<head>`.
- Verified by source inspection that the token occurs exactly once in `src/` and is placed before the closing `</head>`.
- Re-ran the existing automated test suite after the change: **81 passed, 0 failed**.
- Attempted `npm ci` again, but it timed out in this environment. Therefore Astro production build and rendered homepage HTML verification remain **unverified**. The source-level tag is present, but this is not a claim that the production-rendered HTML has been checked.
