PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  seo_title TEXT NOT NULL DEFAULT '',
  meta_description TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','inactive')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT OR IGNORE INTO categories(id,name,slug,description,seo_title,meta_description,status)
VALUES
 ('seed-construction','Construction','construction','Estimate building and landscape quantities, including paving materials, masonry units, lumber, insulation, roof geometry and basic beam behavior. Each tool states its units and the limits of its simplified model.','','','active'),
 ('seed-math','Math','math','Solve algebra problems and number-theory tasks with tools that show the operations, intermediate steps and mathematical relationships behind each answer.','','','active'),
 ('seed-conversion','Conversion','conversion','Convert common measurement, color and power values with the relevant relationship shown alongside the result. Check whether a conversion is linear, logarithmic or dependent on a defined reference unit.','','','active'),
 ('seed-health','Health','health','Explore general exercise and body-measurement estimates for education. Results depend on the selected equation and measurement method and should not be treated as diagnosis or individualized medical advice.','','','active'),
 ('seed-food','Food','food','Use food-related planning estimates with clear assumptions and safety reminders. For thawing and handling, follow current government food-safety instructions rather than relying on a time estimate alone.','','','active');
CREATE TABLE IF NOT EXISTS content_revisions (
  id TEXT PRIMARY KEY,
  content_type TEXT NOT NULL CHECK(content_type IN ('page','blog')),
  content_id TEXT NOT NULL,
  snapshot_json TEXT NOT NULL,
  created_by TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(created_by) REFERENCES admins(id) ON DELETE SET NULL
);
CREATE INDEX IF NOT EXISTS content_revisions_lookup_idx ON content_revisions(content_type,content_id,created_at DESC);
ALTER TABLE pages ADD COLUMN scheduled_at TEXT;
ALTER TABLE blog_posts ADD COLUMN scheduled_at TEXT;
CREATE INDEX IF NOT EXISTS pages_schedule_idx ON pages(status,scheduled_at);
CREATE INDEX IF NOT EXISTS blog_schedule_idx ON blog_posts(status,scheduled_at);
