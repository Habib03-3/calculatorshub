import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { DatabaseSync } from 'node:sqlite';
import { applyCmsToAsset, handleCms, sanitizeCmsHtml } from '../cms/worker.js';

const worker = await readFile(new URL('../cms/worker.js', import.meta.url), 'utf8');
const adminHtml = await readFile(new URL('../public/admin/index.html', import.meta.url), 'utf8');
const calculatorData = JSON.parse(await readFile(new URL('../src/data/calculators.json', import.meta.url), 'utf8'));
const originalCategories = JSON.parse(await readFile(new URL('../src/data/categories.json', import.meta.url), 'utf8'));
const admin = { id: 'admin-1', username: 'admin', role: 'admin' };

function request(url, { method='GET', body, headers={} }={}) {
  return new Request('https://example.test'+url, { method, headers: { Cookie:'ch_cms_session=test-token', ...(method==='GET'?{}:{Origin:'https://example.test'}), ...(body===undefined?{}:{'Content-Type':'application/json'}), ...headers }, body: body===undefined?undefined:JSON.stringify(body) });
}
function baseDb({first, all, run, batch}={}) {
  return {
    prepare(sql) {
      const q={sql,args:[],bind(...args){this.args=args;return this},async first(){if(sql.includes('FROM sessions JOIN admins'))return admin;return first?first(sql,this.args):null},async all(){return all?all(sql,this.args):{results:[]}},async run(){return run?run(sql,this.args):{meta:{changes:1}}}};
      return q;
    },
    async batch(statements){return batch?batch(statements):statements.map(()=>({success:true}))}
  };
}

test('migration 0005 seeds exactly the original 50 calculator-category assignments', async () => {
  const db = new DatabaseSync(':memory:');
  try {
    for (const file of ['0001_cms.sql','0002_cms_completion.sql','0003_editorial_workflows.sql','0004_media_checksum.sql','0005_calculator_category_assignments.sql']) {
      db.exec(await readFile(new URL('../migrations/'+file, import.meta.url), 'utf8'));
    }
    const rows = db.prepare('SELECT calculator_slug,category_id FROM calculator_categories').all();
    assert.equal(rows.length, 50);
    for (const calc of calculatorData) assert.ok(rows.some(r=>r.calculator_slug===calc.slug && r.category_id==='seed-'+calc.categorySlug));
    const cats = db.prepare('SELECT name,slug,description FROM categories ORDER BY slug').all();
    assert.equal(cats.length, 5);
    for (const c of originalCategories) { const row=cats.find(x=>x.slug===c.slug); assert.equal(row.name,c.name); assert.equal(row.slug,c.slug); assert.equal(row.description,c.description); }
    assert.equal(db.prepare('PRAGMA foreign_key_check').all().length, 0);
  } finally { db.close(); }
});

test('category calculator assignment API supports new categories and protects the five original assignments', async () => {
  const batches=[];
  const db=baseDb({first(sql,args){if(sql.includes('SELECT id,slug,status FROM categories'))return {id:'new-category',slug:'home-garden',status:'active'};if(sql.includes('SELECT id,slug FROM categories'))return {id:'new-category',slug:'home-garden'};return null},batch:async statements=>{batches.push(statements);return statements.map(()=>({success:true}))}});
  const save=await handleCms(request('/api/cms/category-calculators',{method:'PUT',body:{categoryId:'new-category',calculatorSlugs:['asphalt-calculator','pool-volume-calculator']}}),{CMS_DB:db});
  assert.equal(save.status,200);
  assert.equal((await save.json()).assigned,2);
  assert.equal(batches.length,1);
  assert.equal(batches[0].length,3);
  const invalid=await handleCms(request('/api/cms/category-calculators',{method:'PUT',body:{categoryId:'new-category',calculatorSlugs:['not-a-calculator']}}),{CMS_DB:db});
  assert.equal(invalid.status,400);
  const originalDb=baseDb({first(sql){if(sql.includes('SELECT id,slug,status FROM categories'))return {id:'seed-construction',slug:'construction',status:'active'};return null}});
  const locked=await handleCms(request('/api/cms/category-calculators',{method:'PUT',body:{categoryId:'seed-construction',calculatorSlugs:[]}}),{CMS_DB:originalDb});
  assert.equal(locked.status,409);
});

test('calculator catalog endpoint returns the unchanged 50-item source catalog', async () => {
  const db=baseDb();
  const result=await handleCms(request('/api/cms/calculator-catalog'),{CMS_DB:db});
  const data=await result.json();
  assert.equal(result.status,200);
  assert.equal(data.total,50);
  assert.deepEqual(data.calculators.map(x=>x.slug),calculatorData.map(x=>x.slug));
});

test('database-only and media-only backup exports identify their exact scopes', async () => {
  const db=baseDb({all:async sql=>({results:[]})});
  const database=await handleCms(request('/api/cms/backup?mode=database'),{CMS_DB:db});
  const dbData=await database.json();
  assert.equal(database.status,200);
  assert.equal(dbData.format,'calculatorshub-cms-database-backup-v1');
  assert.ok(Array.isArray(dbData.tables.calculator_categories));
  assert.ok(dbData.includes.includes('D1 records'));
  assert.ok(!dbData.includes.includes('R2 media binaries'));
  const media=await handleCms(request('/api/cms/backup?mode=media'),{CMS_DB:db,CMS_MEDIA:{async get(){return null}}});
  const mediaData=await media.json();
  assert.equal(media.status,200);
  assert.equal(mediaData.format,'calculatorshub-cms-media-backup-v1');
  assert.deepEqual(mediaData.tables.media,[]);
  assert.deepEqual(mediaData.mediaFiles,[]);
});

test('admin screens use server-side paging and filtering for all principal content lists', () => {
  for (const id of ['categoryPager','pagePager','blogPager','redirectPager','mediaPager','userPager','logPager','revisionPager','revContentPager','schedulePager','seoAuditPager']) assert.ok(adminHtml.includes(id),`Missing ${id}`);
  for (const endpoint of ['categories?','pages?','posts?','redirects?','media?','users?','logs?','revisions?','schedules?','seo-audit?']) assert.ok(adminHtml.includes(endpoint),`Missing server-side endpoint ${endpoint}`);
});

test('TinyMCE 8 admin editor exposes visual/source editing, table, image, links and history controls', () => {
  assert.match(adminHtml,/tinymce@8\.11\.1\/tinymce\.min\.js/);
  assert.match(adminHtml,/license_key:'gpl'/);
  assert.match(adminHtml,/plugins:'[^']*code/);assert.match(adminHtml,/plugins:'[^']*table/);assert.match(adminHtml,/plugins:'[^']*image/);
  assert.match(adminHtml,/toolbar:'undo redo[^']*link image table[^']*code'/);
  assert.match(adminHtml,/file_picker_callback/);
  assert.match(adminHtml,/getContent\(\)/);
});

test('Worker sanitizer uses HTMLRewriter in production and rejects unsafe URL protocols', () => {
  assert.match(worker,/new HTMLRewriter\(\)/);
  assert.match(worker,/if\(typeof HTMLRewriter==='undefined'\) return sanitizeHtmlFallback\(input\)/);
  assert.match(worker,/blockedTags=new Set\(\['script','style','iframe','object','embed','form'/);
  assert.match(worker,/safeUrl=/);
  assert.match(worker,/value\.startsWith\('\/'\)&&!value\.startsWith\('\/\/'\)/);
  assert.match(worker,/javascript|data|vbscript/);
});

test('media-only restore writes validated R2 objects and commits media metadata in one D1 batch', async () => {
  const png = new Uint8Array([137,80,78,71,13,10,26,10]);
  const id = 'a'.repeat(24);
  const backup = { format:'calculatorshub-cms-media-backup-v1', tables:{media:[{id,object_key:`cms/${id}.png`,filename:'hero.png',content_type:'image/png',size:png.length,alt_text:'Hero',checksum:'',created_at:'2026-12-06 00:00:00',updated_at:'2026-12-06 00:00:00'}]}, mediaFiles:[{object_key:`cms/${id}.png`,content_type:'image/png',bytesBase64:Buffer.from(png).toString('base64')}] };
  const puts=[];let batches=0;
  const db=baseDb({batch:async statements=>{batches++;return statements.map(()=>({success:true}))}});
  const bucket={async get(){return null},async put(key,bytes,opts){puts.push({key,bytes,opts})},async delete(){}};
  const response=await handleCms(request('/api/cms/backup/restore',{method:'POST',body:backup}),{CMS_DB:db,CMS_MEDIA:bucket});
  const result=await response.json();
  assert.equal(response.status,200);
  assert.equal(result.mode,'media-only');
  assert.equal(result.restoredMedia,1);
  assert.equal(puts.length,1);
  assert.equal(batches,1);
});

test('media-only restore rejects malformed file signatures before writing to R2', async () => {
  const id='b'.repeat(24),bytes=new Uint8Array([1,2,3,4]);let puts=0;
  const backup={format:'calculatorshub-cms-media-backup-v1',tables:{media:[{id,object_key:`cms/${id}.png`,filename:'x.png',content_type:'image/png',size:4,alt_text:''}]},mediaFiles:[{object_key:`cms/${id}.png`,content_type:'image/png',bytesBase64:Buffer.from(bytes).toString('base64')}]};
  const response=await handleCms(request('/api/cms/backup/restore',{method:'POST',body:backup}),{CMS_DB:baseDb(),CMS_MEDIA:{async get(){return null},async put(){puts++}}});
  assert.equal(response.status,400);
  assert.equal(puts,0);
});


test('new D1 category detail route renders assigned calculator cards without altering static calculator sources', async () => {
  const category={id:'new-category',name:'Home Garden',slug:'home-garden',description:'Tools for home and garden projects.',seo_title:'',meta_description:'',status:'active'};
  const db={prepare(sql){return {bind(){return this},async first(){if(sql.includes('FROM pages WHERE path'))return null;if(sql.includes('FROM categories WHERE slug=?'))return category;return null},async all(){if(sql.includes('SELECT calculator_slug FROM calculator_categories'))return {results:[{calculator_slug:'asphalt-calculator'}]};if(sql.includes('SELECT name,slug FROM categories'))return {results:[]};if(sql.includes("FROM categories WHERE status='active' ORDER BY name"))return {results:[category]};return {results:[]}}}}};
  const template='<html><head><title>Construction Calculators | CalculatorsHub</title><link rel="canonical" href="https://example.test/categories/construction/"></head><body><main><section class="page-hero"><h1>Construction Calculators</h1><p>Original description.</p><p class="muted">Browse 20 calculators.</p></section><section class="section"><div class="container"><div class="calculator-grid"><a class="calculator-card">Old category item</a></div><section class="content-section"><h2>About construction calculations</h2><div class="faq-list"><details><summary>Question</summary><p>Answer</p></details></div></section><div class="category-related"><div class="inline-links"></div></div></div></section></main></body></html>';
  const assets={async fetch(){return new Response(template,{headers:{'Content-Type':'text/html; charset=utf-8'}})}};
  const result=await applyCmsToAsset(new Request('https://example.test/categories/home-garden/'),{CMS_DB:db,ASSETS:assets},new Response('Not found',{status:404}));
  const html=await result.text();
  assert.equal(result.status,200);
  assert.match(html,/Home Garden Calculators/);
  assert.match(html,/Browse 1 calculators in this category/);
  assert.match(html,/Asphalt Calculator/);
  assert.match(html,/href="\/calculators\/asphalt-calculator\/"/);
  assert.doesNotMatch(html,/Old category item/);
});


test('full backup restoration rejects changes to original category content', async () => {
  const categories=originalCategories.map(c=>({id:'seed-'+c.slug,name:c.name,slug:c.slug,description:c.description,seo_title:'',meta_description:'',status:'active'}));
  categories[0].description+=' altered';
  const tables={admins:[],pages:[],redirects:[],settings:[],media:[],blog_posts:[],categories,content_revisions:[],activity_logs:[],backup_records:[]};
  const response=await handleCms(request('/api/cms/backup/restore',{method:'POST',body:{format:'calculatorshub-cms-backup-v2',tables,mediaFiles:[]}}),{CMS_DB:baseDb(),CMS_MEDIA:{async get(){return null},async put(){}}});
  assert.equal(response.status,409);
  assert.match((await response.json()).error,/protected original category/);
});

test('full backup restoration rejects missing original calculator-category mappings', async () => {
  const categories=originalCategories.map(c=>({id:'seed-'+c.slug,name:c.name,slug:c.slug,description:c.description,seo_title:'',meta_description:'',status:'active'}));
  const tables={admins:[],pages:[],redirects:[],settings:[],media:[],blog_posts:[],categories,content_revisions:[],activity_logs:[],backup_records:[],calculator_categories:[]};
  const response=await handleCms(request('/api/cms/backup/restore',{method:'POST',body:{format:'calculatorshub-cms-backup-v2',tables,mediaFiles:[]}}),{CMS_DB:baseDb(),CMS_MEDIA:{async get(){return null},async put(){}}});
  assert.equal(response.status,400);
  assert.match((await response.json()).error,/missing a protected original calculator\/category assignment/);
});


test('adversarial malformed HTML corpus is escaped by the fail-closed Node fallback', () => {
  const payloads=[
    '<IMG SRC=javascript:alert(1) onerror=alert(2)>',
    '<svg><script>alert(1)</script><a xlink:href="javascript:alert(1)">x</a></svg>',
    '<iframe srcdoc="<script>alert(1)</script>"></iframe><p>safe</p>',
    '<scr<script>ipt>alert(1)</scr</script>ipt><p>ok</p>',
    '<a href="java&#x73;cript:alert(1)" onclick="alert(2)">x</a>',
    '<math><mtext><img src=x onerror=alert(1)></mtext></math>',
    '<form><input autofocus onfocus=alert(1)></form><p>safe</p>',
    '<a href="//evil.example">bad</a><a href="https://good.example">good</a>',
    '<xmp><img src=x onerror=alert(1)></xmp>',
    '<noembed><svg onload=alert(1)></svg></noembed>',
    '<plaintext><script>alert(1)</script>'
  ];
  for(const payload of payloads){const clean=sanitizeCmsHtml(payload);assert.doesNotMatch(clean,/<(?:script|svg|math|iframe|form|img|xmp|noembed|plaintext)\b/i);assert.match(clean,/&lt;/)}
  assert.match(sanitizeCmsHtml(payloads[2]),/&lt;p&gt;safe&lt;\/p&gt;/);
});

test('production HTMLRewriter sanitizer removes unknown and parser-special elements rather than unwrapping their contents', () => {
  const start=worker.indexOf('async function sanitizeHtml(html)');
  const end=worker.indexOf('async function boundedRequest',start);
  const implementation=worker.slice(start,end);
  assert.match(implementation,/new HTMLRewriter\(\)\.on\('\*'/);
  assert.match(implementation,/blockedTags\.has\(tag\)\|\|!allowedTags\.has\(tag\)\)\{element\.remove\(\);return\}/);
  assert.doesNotMatch(implementation,/removeAndKeepContent/);
  for(const tag of ['xmp','plaintext','noembed','noframes','noscript','title'])assert.ok(implementation.includes("'"+tag+"'"),`Missing parser-special tag: ${tag}`);
});

test('media backup export rejects R2 objects whose checksum differs from D1 metadata', async () => {
  const bytes=new Uint8Array([137,80,78,71,13,10,26,10]);
  const id='b'.repeat(24);
  const db=baseDb({all:async sql=>sql.includes('FROM media')?{results:[{id,object_key:`cms/${id}.png`,filename:'x.png',content_type:'image/png',size:bytes.length,alt_text:'',checksum:'0'.repeat(64)}]}:{results:[]}});
  const bucket={async get(){return {async arrayBuffer(){return bytes.buffer}}}};
  const response=await handleCms(request('/api/cms/backup?mode=media'),{CMS_DB:db,CMS_MEDIA:bucket});
  assert.equal(response.status,409);
  assert.match((await response.json()).error,/checksum/);
});

test('media-only restore reports failed R2 compensation instead of claiming rollback succeeded', async () => {
  const png=new Uint8Array([137,80,78,71,13,10,26,10,1]);
  const oldPng=new Uint8Array([137,80,78,71,13,10,26,10,2]);
  const id='c'.repeat(24),key=`cms/${id}.png`;
  const backup={format:'calculatorshub-cms-media-backup-v1',tables:{media:[{id,object_key:key,filename:'x.png',content_type:'image/png',size:png.length,alt_text:'',checksum:'',created_at:null,updated_at:null}]},mediaFiles:[{object_key:key,content_type:'image/png',bytesBase64:Buffer.from(png).toString('base64')}]};
  let putCount=0;
  const bucket={async get(){return {httpMetadata:{contentType:'image/png'},async arrayBuffer(){return oldPng.buffer}}},async put(){putCount++;if(putCount===2)throw new Error('simulated compensation failure')},async delete(){}};
  const db=baseDb({batch:async()=>{throw new Error('simulated D1 batch failure')}});
  const response=await handleCms(request('/api/cms/backup/restore',{method:'POST',body:backup}),{CMS_DB:db,CMS_MEDIA:bucket});
  const result=await response.json();
  assert.equal(response.status,500);
  assert.match(result.error,/compensation was incomplete/);
  assert.equal(result.rollbackFailures[0].key,key);
});
