# CalcucalculatorsHubs

CMS-free Astro 5 static website for **CalcucalculatorsHubs**, served from the canonical origin:

https://calcucalculatorshubs.online

The project retains the original 50 calculator records, formulas, calculator/category routes, browser-side search, result sharing, PDF export, contact form, and Cloudflare Worker contact API. No CMS, admin dashboard, database, or migration infrastructure is included.

## Requirements
- Node.js 22 or newer
- npm

## Local development
```bash
npm ci
npm run dev
```

## Tests and production build
```bash
npm test
npm run build
npm run preview
```

## SEO and indexing
- Public pages use absolute HTTPS canonical URLs on `https://calcucalculatorshubs.online`.
- Public pages default to `index, follow`.
- `robots.txt` allows public crawling and advertises `https://calcucalculatorshubs.online/sitemap.xml`.
- `sitemap.xml` includes the homepage, calculator directory, category directory, all category pages, all 50 calculator pages, informational/legal pages, and the public blog index.
- The blog is currently a Coming Soon page. It is indexable because this migration explicitly requests indexing of the public blog index; consider publishing useful articles before prioritizing it in search.
- Private/admin/API paths are not added to the sitemap. The Worker contact endpoint remains `/api/contact`.

## Cloudflare Worker setup (manual dashboard work required)
This archive does not change live DNS, Cloudflare settings, or production deployment.

1. Build the static site with `npm ci && npm run build`.
2. Deploy the Worker only when you are ready, using your normal reviewed release process.
3. Attach `calcucalculatorshubs.online` as a custom domain to the intended Cloudflare Worker and confirm DNS and HTTPS.
4. If using `www.calcucalculatorshubs.online`, configure a Cloudflare redirect rule from `https://www.calcucalculatorshubs.online/*` to `https://calcucalculatorshubs.online/$1` with status 301. Do not route the www hostname to a second origin.
5. Set the Worker variable `ALLOWED_ORIGIN` to `https://calcucalculatorshubs.online`.
6. Store `RESEND_API_KEY` as a Worker secret. For production email, verify a sender domain with Resend and set `RESEND_FROM` to an address on that verified domain.
7. Confirm the apex domain serves the site over HTTPS, test `/api/contact`, `/robots.txt`, and `/sitemap.xml`, then submit the sitemap in Google Search Console.

The Worker uses Workers Static Assets and handles `/api/contact`; no Cloudflare Pages adapter is used. Existing rate limiting and API validation remain in place.

## Contact form
The contact form sends JSON to `/api/contact`. The Worker validates origin, content type, fields, honeypot, and rate limit, then sends email through Resend. The API key remains server-side. Configure the production `ALLOWED_ORIGIN`, `RESEND_API_KEY`, and (if applicable) `RESEND_FROM` values in Cloudflare.

## Calculation scope and limitations
- Calculation logic is centralized in `src/lib/calculations.js`.
- Calculator content, related links, search terms, and research fields are in `src/data/calculators.json`.
- Health, construction, food, and other estimates retain the calculator-specific limitations shown on their pages.
- The calculator formulas were not intentionally changed as part of this branding/domain migration.

## Project structure
```text
src/
  components/       Shared search and calculator cards
  data/              50 calculator records and category content
  layouts/           Shared page shell and SEO metadata
  lib/               Calculation engine and site configuration
  pages/              Home, categories, calculators, legal, blog, robots and sitemap
  styles/             Responsive design system
public/               Logo, favicon, manifest and static assets
tests/               Calculation and Worker regression tests
```

## Verification status
See the migration report delivered with this archive for the commands actually run and any remaining environment limitations. Do not treat historical phase audit results as proof that this migrated archive has passed a clean install, production build, browser QA, or Cloudflare preview.
