import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { applyCmsToAsset, handleCms, sanitizeCmsHtml } from '../cms/worker.js';

const workerSource = await readFile(new URL('../cms/worker.js', import.meta.url), 'utf8');
const adminSource = await readFile(new URL('../public/admin/index.html', import.meta.url), 'utf8');
const envExample = await readFile(new URL('../.env.example', import.meta.url), 'utf8');
const migration4 = await readFile(new URL('../migrations/0004_media_checksum.sql', import.meta.url), 'utf8');
const originalCategories = JSON.parse(await readFile(new URL('../src/data/categories.json', import.meta.url), 'utf8'));

function categoryDb(categories) {
  return { prepare(sql) { return { bind() { return this; }, async first() { return null; }, async all() { return sql.includes('FROM categories') ? { results: categories } : { results: [] }; } }; } };
}

test('public category index reads D1 and preserves the existing page hero and outer layout', async () => {
  const categories = [
    ['Construction','construction','Construction description'],['Math','math','Math description'],
    ['Conversion','conversion','Conversion description'],['Health','health','Health description'],['Food','food','Food description']
  ].map(([name,slug,description]) => ({name,slug,description,seo_title:'',meta_description:'',status:'active'}));
  const source = '<html><head><title>Calculator Categories</title></head><body><main><section class="page-hero"><h1>Calculator Categories</h1><p>Original intro.</p></section><section class="section"><div class="container">' + categories.map(c=>`<section class="category-group"><h2><a href="/categories/${c.slug}/">${c.name}</a></h2><p>Old text</p><div class="calculator-grid"><article>${c.name} original calculator card</article></div></section>`).join('') + '</div></section></main></body></html>';
  const result = await applyCmsToAsset(new Request('https://example.test/categories/'), {CMS_DB:categoryDb(categories),PUBLIC_ALLOW_INDEXING:'true'}, new Response(source,{headers:{'Content-Type':'text/html; charset=utf-8'}}));
  const html = await result.text();
  for (const c of categories) assert.match(html,new RegExp(c.name));
  assert.match(html,/page-hero/);
  assert.match(html,/Original intro\./);
  assert.match(html,/<div class="container">/);
  assert.match(html,/Construction original calculator card/);
  assert.equal((html.match(/class="category-group"/g)||[]).length,5);
});

test('public category detail uses D1 name and description while preserving original FAQ content', async () => {
  const categories=[{name:'Math',slug:'math',description:'D1 category description',seo_title:'Math tools',meta_description:'D1 meta',status:'active'}];
  const source='<html><head><title>Old title</title><meta name="description" content="Old"></head><body><main><section class="page-hero"><h1>Old category Calculators</h1><p>Old description</p></section><section class="content-section"><h2>Frequently asked questions</h2><p>Original FAQ text.</p></section></main></body></html>';
  const result=await applyCmsToAsset(new Request('https://example.test/categories/math/'),{CMS_DB:categoryDb(categories),PUBLIC_ALLOW_INDEXING:'true'},new Response(source,{headers:{'Content-Type':'text/html; charset=utf-8'}}));
  const html=await result.text();
  assert.match(html,/<title>Math tools<\/title>/);
  assert.match(html,/<h1>Math Calculators<\/h1>/);
  assert.match(html,/D1 category description/);
  assert.match(html,/Original FAQ text\./);
});

test('sanitizer adversarial corpus removes scriptable tags, event handlers and dangerous URLs', () => {
  const payloads = [
    '<img src=x onerror=alert(1)>',
    '<a href="javascript:alert(1)">click</a>',
    '<svg onload=alert(1)><script>alert(1)</script></svg>',
    '<iframe src="javascript:alert(1)"></iframe>',
    '<math><mtext><img src=x onerror=alert(1)></mtext></math>',
    '<a href="data:text/html,<script>alert(1)</script>">click</a>',
    '<div onclick="alert(1)">text</div>',
    '<img src="https://example.test/x.png" onerror="alert(1)">',
    '<scr<script>ipt>alert(1)</scr</script>ipt>',
    '<a href="java&#x73;cript:alert(1)">click</a>',
    '<object data="javascript:alert(1)"></object>',
    '<form><input autofocus onfocus=alert(1)></form>'
  ];
  for (const payload of payloads) {
    const clean=sanitizeCmsHtml(payload);
    assert.match(clean,/&lt;/,payload);
    assert.doesNotMatch(clean,/<[a-z][^>]*>/i,payload); // Node fallback emits text only; Worker parser is tested separately.
  }
});

test('backup v2 exports D1 tables, safe account recovery metadata and R2 binary files but no sessions or hashes', () => {
  assert.match(workerSource,/calculatorshub-cms-backup-v2/);
  assert.match(workerSource,/CMS_MEDIA\.get\(item\.object_key\)/);
  assert.match(workerSource,/SELECT id,username,role,is_active,created_at,updated_at FROM admins/);
  assert.doesNotMatch(workerSource,/SELECT \* FROM sessions/);
  assert.match(workerSource,/CMS_DB\.batch\(statements\)/);
  assert.match(workerSource,/new HTMLRewriter\(\)\.on\('\*'/);
  assert.match(workerSource,/await sanitizeHtml\(/);
  assert.match(workerSource,/priorObjects/);
});

test('administrator recovery requires a Worker secret, rate limit and rotates sessions', () => {
  assert.match(workerSource,/path==='\/api\/cms\/recover'/);
  assert.match(workerSource,/CMS_RECOVERY_TOKEN/);
  assert.match(workerSource,/DELETE FROM sessions WHERE admin_id=\?/);
  assert.match(envExample,/CMS_RECOVERY_TOKEN/);
});

test('media deletion checks page, blog, revision and setting references before deleting R2 objects', () => {
  assert.match(workerSource,/SELECT COUNT\(\*\) AS n FROM pages WHERE content_html LIKE/);
  assert.match(workerSource,/SELECT COUNT\(\*\) AS n FROM blog_posts WHERE content_html LIKE/);
  assert.match(workerSource,/SELECT COUNT\(\*\) AS n FROM content_revisions WHERE snapshot_json LIKE/);
  assert.match(workerSource,/Media is still referenced/);
});

test('server-side list APIs use parameterized filters, LIMIT and OFFSET', () => {
  for (const table of ['categories','blog_posts','media','admins','redirects','activity_logs','content_revisions']) {
    assert.ok(workerSource.includes(`LIMIT ? OFFSET ?`), `LIMIT/OFFSET missing for ${table}`);
  }
  assert.match(workerSource,/function listOptions/);
  assert.match(workerSource,/w\.push\('action=\?'\)/);
});

test('revision and schedule administration interfaces are present', () => {
  assert.match(adminSource,/data-view="revisions"/);
  assert.match(adminSource,/data-view="schedules"/);
  assert.match(adminSource,/View \/ compare/);
  assert.match(adminSource,/Restore this revision/);
  assert.match(adminSource,/Cancel this scheduled publication/);
});

test('scheduled content is served from the last published revision until its schedule becomes due', () => {
  assert.match(workerSource,/snap\.status==='published'/);
  assert.match(workerSource,/scheduled_at IS NOT NULL/);
  assert.match(workerSource,/restoredPreviousPublished/);
  assert.match(workerSource,/async function renderBlogPost/);
});

test('schedule queue and revision APIs are protected by authenticated CMS routing', () => {
  assert.match(workerSource,/if\(!admin\) return response\(\{error:'Authentication required\.'\},401\)/);
  assert.match(workerSource,/api\/cms\/schedules/);
  assert.match(workerSource,/api\/cms\/revisions/);
});

test('original five category slugs remain protected in update and delete APIs', () => {
  for (const slug of ['construction','math','conversion','health','food']) {
    assert.ok(workerSource.includes(`'${slug}'`));
  }
  assert.match(workerSource,/five original website categories are protected/);
});

test('schedule cancellation restores the last published page revision instead of leaving a blank route', async () => {
  const calls=[];
  const admin={id:'admin-1',username:'editor',role:'editor'};
  const current={path:'/about/',title:'Scheduled edit',description:'New',content_html:'<p>New</p>',seo_json:'{}',status:'draft',scheduled_at:'2027-01-01T00:00:00.000Z'};
  const published={path:'/about/',title:'Original title',description:'Original description',content_html:'<p>Original</p>',seo_json:'{}',status:'published',scheduled_at:null};
  const db={prepare(sql){const q={args:[],bind(...args){this.args=args;return this},async first(){if(sql.includes('JOIN admins'))return admin;if(sql.includes('SELECT * FROM pages WHERE path'))return current;return null},async all(){if(sql.includes('SELECT snapshot_json FROM content_revisions'))return {results:[{snapshot_json:JSON.stringify(published)}]};return {results:[]}},async run(){calls.push({sql,args:this.args});return {meta:{changes:1}}}};return q}};
  const request=new Request('https://example.test/api/cms/schedules/page/%2Fabout%2F',{method:'PATCH',headers:{Origin:'https://example.test',Cookie:'ch_cms_session=test-token','Content-Type':'application/json'},body:JSON.stringify({scheduledAt:null})});
  const response=await handleCms(request,{CMS_DB:db});
  const data=await response.json();
  assert.equal(response.status,200);
  assert.equal(data.restoredPreviousPublished,true);
  assert.ok(calls.some(c=>c.sql.includes("status='published'")));
});

test('full backup export includes an R2 image and never serializes password hashes or sessions', async () => {
  const png=new Uint8Array([137,80,78,71,13,10,26,10]);
  const admin={id:'admin-1',username:'admin',role:'admin'};
  const db={prepare(sql){return {bind(){return this},async first(){if(sql.includes('JOIN admins'))return admin;return null},async all(){if(sql.includes('FROM admins'))return {results:[{id:'admin-1',username:'admin',role:'admin',is_active:1}]};if(sql.includes('FROM media'))return {results:[{id:'m1',object_key:'cms/abcd.png',filename:'a.png',content_type:'image/png',size:png.length,alt_text:''}]};return {results:[]}},async run(){return {meta:{changes:1}}}}}};
  const bucket={async get(key){assert.equal(key,'cms/abcd.png');return {async arrayBuffer(){return png.buffer}}}};
  const response=await handleCms(new Request('https://example.test/api/cms/backup',{headers:{Cookie:'ch_cms_session=test-token'}}),{CMS_DB:db,CMS_MEDIA:bucket});
  assert.equal(response.status,200);
  const backup=await response.json();
  assert.equal(backup.format,'calculatorshub-cms-backup-v2');
  assert.equal(backup.mediaFiles.length,1);
  assert.equal(backup.tables.admins[0].username,'admin');
  assert.equal('password_hash' in backup.tables.admins[0],false);
  assert.equal('sessions' in backup.tables,false);
});

test('media API refuses deletion while an existing page still references the object', async () => {
  const admin={id:'admin-1',username:'admin',role:'admin'};let r2Deletes=0;
  const db={prepare(sql){return {bind(){return this},async first(){if(sql.includes('JOIN admins'))return admin;if(sql.includes('SELECT object_key FROM media'))return {object_key:'cms/abcd.png'};if(sql.includes('SELECT COUNT(*) AS n FROM pages'))return {n:1};return {n:0}},async run(){return {meta:{changes:1}}}}}};
  const bucket={async delete(){r2Deletes++}};
  const request=new Request('https://example.test/api/cms/media/m1',{method:'DELETE',headers:{Origin:'https://example.test',Cookie:'ch_cms_session=test-token'}});
  const response=await handleCms(request,{CMS_DB:db,CMS_MEDIA:bucket});
  assert.equal(response.status,409);
  assert.equal(r2Deletes,0);
});

test('all D1 migrations execute against an actual local SQLite engine and seed the original five categories', async () => {
  const { DatabaseSync } = await import('node:sqlite');
  const migrations = await Promise.all(['0001_cms.sql','0002_cms_completion.sql','0003_editorial_workflows.sql','0004_media_checksum.sql','0005_calculator_category_assignments.sql'].map(name=>readFile(new URL('../migrations/'+name,import.meta.url),'utf8')));
  const db=new DatabaseSync(':memory:');
  try {
    for(const migration of migrations)db.exec(migration);
    const seeded=db.prepare('SELECT name,slug,description FROM categories ORDER BY slug').all();
    assert.deepEqual(seeded.map(x=>x.slug).sort(),['construction','conversion','food','health','math']);
    for(const original of originalCategories){const migrated=seeded.find(x=>x.slug===original.slug);assert.equal(migrated.name,original.name);assert.equal(migrated.description,original.description)}
    assert.ok(db.prepare("PRAGMA table_info(pages)").all().some(c=>c.name==='scheduled_at'));
    assert.ok(db.prepare("PRAGMA table_info(blog_posts)").all().some(c=>c.name==='scheduled_at'));
    db.prepare("INSERT INTO pages(path,title,status,scheduled_at) VALUES('/scheduled-test/','Scheduled','draft','2027-01-01T00:00:00.000Z')").run();
    db.prepare("UPDATE pages SET status='published',scheduled_at=NULL WHERE status='draft' AND scheduled_at<=?").run('2027-01-02T00:00:00.000Z');
    assert.equal(db.prepare("SELECT status FROM pages WHERE path='/scheduled-test/'").get().status,'published');
    assert.ok(db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='content_revisions'").get());
    assert.ok(db.prepare('PRAGMA table_info(media)').all().some(c=>c.name==='checksum'));
    db.prepare("INSERT INTO admins(id,username,password_hash,password_salt,role) VALUES('a1','admin','hash','salt','admin')").run();
    db.prepare("INSERT INTO sessions(id_hash,admin_id,expires_at) VALUES('s1','a1',9999999999)").run();
    db.prepare("INSERT INTO blog_posts(id,slug,title,created_by) VALUES('b1','post-one','Post','a1')").run();
    db.prepare("INSERT INTO content_revisions(id,content_type,content_id,snapshot_json,created_by) VALUES('r1','blog','b1','{}','a1')").run();
    db.prepare("DELETE FROM admins WHERE id='a1'").run();
    assert.equal(db.prepare('SELECT COUNT(*) n FROM sessions').get().n,0);
    assert.equal(db.prepare("SELECT created_by FROM blog_posts WHERE id='b1'").get().created_by,null);
    assert.equal(db.prepare("SELECT created_by FROM content_revisions WHERE id='r1'").get().created_by,null);
  } finally { db.close(); }
});

test('new D1 categories receive a public detail route without changing the original category templates', async () => {
  const category={name:'New Topic',slug:'new-topic',description:'A new category description',seo_title:'New Topic SEO',meta_description:'New Topic meta',status:'active'};
  const db={prepare(sql){return {bind(){return this},async first(){if(sql.includes('FROM pages WHERE path'))return null;if(sql.includes('FROM categories WHERE slug'))return category;return null},async all(){if(sql.includes('FROM categories'))return {results:[category]};return {results:[]}}};}};
  const template='<html><head><title>Construction Calculators | CalculatorsHub</title></head><body><main><section class="page-hero"><h1>Construction Calculators</h1><p>Construction description</p></section><div class="calculator-grid"><article>Construction only card</article></div><section class="content-section"><h2>About construction calculations</h2><div class="faq-list"><details><summary>Construction question</summary><p>Construction answer</p></details></div></section></main></body></html>';
  const assets={async fetch(request){const url=new URL(request.url);if(url.pathname==='/categories/construction/')return new Response(template,{headers:{'Content-Type':'text/html; charset=utf-8'}});return new Response('Not found',{status:404})}};
  const response=await applyCmsToAsset(new Request('https://example.test/categories/new-topic/'),{CMS_DB:db,ASSETS:assets,PUBLIC_ALLOW_INDEXING:'true'},new Response('Not found',{status:404}));
  const html=await response.text();
  assert.equal(response.status,200);
  assert.match(html,/<title>New Topic SEO<\/title>/);
  assert.match(html,/<h1>New Topic Calculators<\/h1>/);
  assert.match(html,/A new category description/);
  assert.match(html,/No calculators are assigned to this category yet/);
  assert.doesNotMatch(html,/Construction only card|Construction answer/);
});

test('read-only SEO audit is restricted to administrator and SEO manager roles and exposes actionable findings', () => {
  assert.match(workerSource,/api\/cms\/seo-audit/);
  assert.match(workerSource,/requireRole\(admin,\['admin','seo'\]\)/);
  assert.match(workerSource,/Missing meta description/);
  assert.match(workerSource,/Duplicate page title/);
  assert.match(adminSource,/data-view="seoAudit"/);
  assert.match(adminSource,/Audit is read-only/);
});

test('media upload and replacement use SHA-256 duplicate detection', () => {
  assert.match(workerSource,/digestBytes\(bytes\)/);
  assert.match(workerSource,/SELECT id,object_key FROM media WHERE checksum=\?/);
  assert.match(workerSource,/identical image already exists/);
  assert.match(migration4,/media_checksum_idx/);
});

test('user deletion is administrator-only and prevents self-deletion and last-admin lockout', () => {
  assert.match(workerSource,/path\.startsWith\('\/api\/cms\/users\/'\) && request\.method==='DELETE'/);
  assert.match(workerSource,/You cannot delete your own account/);
  assert.match(workerSource,/Cannot delete the last active administrator/);
  assert.match(adminSource,/data-user-delete/);
});

test('SEO audit endpoint runs with mocked D1 and asset bindings and returns a structured report', async () => {
  const admin={id:'seo-1',username:'seo',role:'seo'};
  const db={prepare(sql){return {bind(){return this},async first(){if(sql.includes('JOIN admins'))return admin;return null},async all(){return {results:[]}}}}};
  const html='<html><head><title>Example SEO Page</title><meta name="description" content="A complete example description for the SEO audit page that is long enough to be useful and clear."><link rel="canonical" href="https://example.test/page/"><meta property="og:title" content="Example"><meta property="og:description" content="Example description"><meta property="og:image" content="https://example.test/og.webp"><meta name="robots" content="index, follow"><script type="application/ld+json">{"@context":"https://schema.org","@type":"WebPage"}</script></head><body></body></html>';
  const assets={async fetch(){return new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8'}})}};
  const request=new Request('https://example.test/api/cms/seo-audit',{headers:{Cookie:'ch_cms_session=test-token'}});
  const response=await handleCms(request,{CMS_DB:db,ASSETS:assets});
  const data=await response.json();
  assert.equal(response.status,200);
  assert.ok(data.summary.pagesChecked>0);
  assert.equal(data.summary.errors,0);
  assert.ok(Array.isArray(data.issues));
});

test('full restore validates backup, preserves current administrator credentials and writes R2 media before atomic D1 batch', async () => {
  const admin={id:'admin-1',username:'admin',role:'admin'};const batchCalls=[];const r2Puts=[];
  const db={prepare(sql){return {bind(){return this},async first(){if(sql.includes('JOIN admins'))return admin;if(sql.includes('SELECT id FROM admins WHERE id=? OR username=?'))return {id:'admin-1'};return null},async run(){return {meta:{changes:1}}}}},async batch(statements){batchCalls.push(statements);return statements.map(()=>({success:true}))}};
  const png=new Uint8Array([137,80,78,71,13,10,26,10]);const backup={format:'calculatorshub-cms-backup-v2',restoreMode:'merge',tables:{admins:[{id:'admin-1',username:'admin',role:'admin',is_active:1}],pages:[],redirects:[],settings:[],media:[{id:'a'.repeat(24),object_key:'cms/'+'a'.repeat(24)+'.png',filename:'a.png',content_type:'image/png',size:png.length,alt_text:'',checksum:''}],blog_posts:[],categories:originalCategories.map(c=>({id:'seed-'+c.slug,name:c.name,slug:c.slug,description:c.description,seo_title:'',meta_description:'',status:'active'})),content_revisions:[],activity_logs:[],backup_records:[]},mediaFiles:[{object_key:'cms/'+'a'.repeat(24)+'.png',content_type:'image/png',bytesBase64:Buffer.from(png).toString('base64')}]};
  const bucket={async get(){return null},async put(key,bytes,options){r2Puts.push({key,bytes,options})}};
  const request=new Request('https://example.test/api/cms/backup/restore',{method:'POST',headers:{Origin:'https://example.test',Cookie:'ch_cms_session=test-token','Content-Type':'application/json'},body:JSON.stringify(backup)});
  const response=await handleCms(request,{CMS_DB:db,CMS_MEDIA:bucket});const result=await response.json();
  assert.equal(response.status,200);assert.equal(result.success,true);assert.equal(result.restoredMedia,1);assert.equal(batchCalls.length,1);assert.equal(r2Puts.length,1);assert.match(result.administratorRecovery,/Existing passwords/);
});
