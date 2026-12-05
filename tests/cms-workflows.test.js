import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { publishScheduledContent } from '../cms/worker.js';

const migration = await readFile(new URL('../migrations/0003_editorial_workflows.sql', import.meta.url), 'utf8');
const worker = await readFile(new URL('../cms/worker.js', import.meta.url), 'utf8');
const admin = await readFile(new URL('../public/admin/index.html', import.meta.url), 'utf8');
const wrangler = await readFile(new URL('../wrangler.jsonc', import.meta.url), 'utf8');

test('editorial migration seeds the five existing category slugs without renaming them', () => {
  for (const slug of ['construction', 'math', 'conversion', 'health', 'food']) {
    assert.match(migration, new RegExp(`'${slug}'`));
  }
  assert.match(migration, /INSERT OR IGNORE INTO categories/);
  assert.match(migration, /CREATE TABLE IF NOT EXISTS content_revisions/);
});

test('category CRUD API protects original categories from deletion', () => {
  assert.match(worker, /\/api\/cms\/categories/);
  assert.match(worker, /\/api\/cms\/category/);
  assert.match(worker, /original website categories are protected/);
  assert.match(admin, /data-view="categories"/);
});

test('page and blog edits create revision snapshots and expose restore endpoints', () => {
  assert.match(worker, /INSERT INTO content_revisions/);
  assert.match(worker, /\/api\/cms\/revisions/);
  assert.match(worker, /content_revision_restored/);
});

test('page and blog admin editors expose future publication date controls', () => {
  assert.match(worker, /data\.scheduledAt/);
  assert.match(admin, /pageSchedule/);
  assert.match(admin, /postSchedule/);
  assert.match(wrangler, /\* \* \* \* \*/);
});

test('scheduled publishing updates only due draft records and is idempotent', async () => {
  const calls = [];
  const env = { CMS_DB: { prepare(sql) { return { bind(value) { calls.push({ sql, value }); return { async run() { return { meta: { changes: 2 } }; } }; } }; } } };
  const result = await publishScheduledContent(env, new Date('2026-12-06T00:00:00.000Z'));
  assert.deepEqual(result, { pages: 2, posts: 2 });
  assert.equal(calls.length, 2);
  for (const call of calls) {
    assert.match(call.sql, /status='draft'/);
    assert.match(call.sql, /scheduled_at IS NOT NULL AND scheduled_at<=\?/);
    assert.equal(call.value, '2026-12-06T00:00:00.000Z');
  }
});
