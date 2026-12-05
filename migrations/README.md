# CMS database migrations

The CMS uses additive D1 migrations. They create CMS-owned tables and columns only; they do not update or delete existing website files, calculator records, or calculator logic.

Apply all pending migrations after creating the D1 database and configuring `CMS_DB`:

```bash
npx wrangler d1 migrations apply calculatorshub-cms --remote
```

The current migration sequence is:

1. `0001_cms.sql` — administrators, sessions, page SEO/content overrides, redirects, settings, media metadata and activity logs.
2. `0002_cms_completion.sql` — admin activation/update fields, blog posts, backup metadata and global CMS setting defaults.
3. `0003_editorial_workflows.sql` — category registry, content revisions and scheduled-publication timestamps.
4. `0004_media_checksum.sql` — SHA-256 media checksum and duplicate-upload index.
5. `0005_calculator_category_assignments.sql` — many-to-many calculator/category links, seeded from the unchanged 50-calculator catalog.

For local D1 development, use `--local`. For preview and production, use separate D1 databases and apply migrations separately. Do not manually rerun an already-recorded migration.

## Migration 0003 — editorial workflows

Apply after `0001_cms.sql` and `0002_cms_completion.sql`:

```sh
npx wrangler d1 migrations apply calculatorshub-cms-preview --remote
```

This adds a D1-backed category registry seeded with the five original category records, immutable content revision snapshots, and UTC `scheduled_at` columns for page/blog publication. The five original category slugs are protected from deletion by the CMS API. A Worker Cron Trigger runs every minute and publishes due drafts. The deployment must retain the `CMS_DB` binding and configure the Cron Trigger in `wrangler.jsonc`.

Scheduled items remain `draft` and are excluded from public routes, blog listings, and the sitemap until the Cron handler changes them to `published`. Setting `scheduledAt` to `null` and selecting draft/published cancels or replaces a pending schedule.


### Migration 0004 — Media checksum index

Apply `0004_media_checksum.sql` after migration 0003. It adds a SHA-256 checksum to media metadata and an index used to detect duplicate uploads and replacements.

## 0005 — calculator/category assignments

Creates `calculator_categories` as a many-to-many D1 relationship. It seeds the original 50 calculator-to-category links exactly as declared in the protected `src/data/calculators.json` file. The five original category records and all existing calculator data remain unchanged. New categories can receive additional assignments through the CMS; assignments belonging to the five seeded categories are locked in the CMS.
