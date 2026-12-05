-- Calculator/category mapping. Existing 50 mappings are copied exactly from the protected static catalog.
CREATE TABLE IF NOT EXISTS calculator_categories (
  calculator_slug TEXT NOT NULL,
  category_id TEXT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (calculator_slug, category_id)
);
CREATE INDEX IF NOT EXISTS calculator_categories_category_idx ON calculator_categories(category_id, calculator_slug);

INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('asphalt-calculator', 'seed-construction');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('pool-volume-calculator', 'seed-construction');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('fence-calculator', 'seed-construction');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('sand-calculator', 'seed-construction');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('heart-rate-zone-calculator', 'seed-health');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('concrete-block-calculator', 'seed-construction');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('hex-to-rgb', 'seed-conversion');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('brick-calculator', 'seed-construction');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('siding-calculator', 'seed-construction');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('tank-volume-calculator', 'seed-construction');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('river-rock-calculator', 'seed-construction');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('board-and-batten-calculator', 'seed-construction');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('navy-body-fat-calculator', 'seed-health');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('prime-factorization-calculator', 'seed-math');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('insulation-calculator', 'seed-construction');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('rafter-length-calculator', 'seed-construction');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('synthetic-division-calculator', 'seed-math');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('framing-calculator', 'seed-construction');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('dbm-to-watts', 'seed-conversion');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('mortar-calculator', 'seed-construction');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('metal-roof-cost-calculator', 'seed-construction');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('simplifying-radicals-calculator', 'seed-math');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('landscape-rock-calculator', 'seed-construction');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('paver-sand-calculator', 'seed-construction');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('crushed-stone-calculator', 'seed-construction');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('roof-truss-calculator', 'seed-construction');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('fence-post-depth-calculator', 'seed-construction');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('pond-volume-calculator', 'seed-construction');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('retaining-wall-calculator', 'seed-construction');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('foil-calculator', 'seed-math');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('substitution-method-calculator', 'seed-math');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('lumber-calculator', 'seed-construction');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('wainscoting-calculator', 'seed-construction');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('snow-load-calculator', 'seed-construction');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('road-base-calculator', 'seed-construction');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('rip-rap-calculator', 'seed-construction');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('beam-deflection-calculator', 'seed-construction');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('floor-joist-calculator', 'seed-construction');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('deck-stain-calculator', 'seed-construction');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('square-yards-calculator', 'seed-construction');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('beam-load-calculator', 'seed-construction');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('shiplap-calculator', 'seed-construction');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('stone-weight-calculator', 'seed-construction');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('miter-angle-calculator', 'seed-construction');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('elimination-method-calculator', 'seed-math');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('french-drain-calculator', 'seed-construction');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('psi-to-gpm', 'seed-conversion');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('million-to-lakh', 'seed-conversion');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('turkey-thawing-calculator', 'seed-food');
INSERT OR IGNORE INTO calculator_categories(calculator_slug, category_id) VALUES ('glycemic-load-calculator', 'seed-health');
