import calculatorCatalog from '../src/data/calculators.json' with { type: 'json' };
import categoryCatalog from '../src/data/categories.json' with { type: 'json' };
const SESSION_SECONDS = 60 * 60 * 12;
const CALCULATOR_INDEX = new Map(calculatorCatalog.map(item => [item.slug, item]));
const ORIGINAL_CATEGORY_SLUGS = new Set(['construction','math','conversion','health','food']);
const ORIGINAL_CATEGORY_DATA = new Map(categoryCatalog.map(item => [item.slug, item]));
const encoder = new TextEncoder();
const PAGE_PATHS = ["/", "/calculators/", "/categories/", "/about/", "/contact/", "/privacy/", "/terms/", "/disclaimer/", "/methodology/", "/blog/", "/calculators/asphalt-calculator/", "/calculators/pool-volume-calculator/", "/calculators/fence-calculator/", "/calculators/sand-calculator/", "/calculators/heart-rate-zone-calculator/", "/calculators/concrete-block-calculator/", "/calculators/hex-to-rgb/", "/calculators/brick-calculator/", "/calculators/siding-calculator/", "/calculators/tank-volume-calculator/", "/calculators/river-rock-calculator/", "/calculators/board-and-batten-calculator/", "/calculators/navy-body-fat-calculator/", "/calculators/prime-factorization-calculator/", "/calculators/insulation-calculator/", "/calculators/rafter-length-calculator/", "/calculators/synthetic-division-calculator/", "/calculators/framing-calculator/", "/calculators/dbm-to-watts/", "/calculators/mortar-calculator/", "/calculators/metal-roof-cost-calculator/", "/calculators/simplifying-radicals-calculator/", "/calculators/landscape-rock-calculator/", "/calculators/paver-sand-calculator/", "/calculators/crushed-stone-calculator/", "/calculators/roof-truss-calculator/", "/calculators/fence-post-depth-calculator/", "/calculators/pond-volume-calculator/", "/calculators/retaining-wall-calculator/", "/calculators/foil-calculator/", "/calculators/substitution-method-calculator/", "/calculators/lumber-calculator/", "/calculators/wainscoting-calculator/", "/calculators/snow-load-calculator/", "/calculators/road-base-calculator/", "/calculators/rip-rap-calculator/", "/calculators/beam-deflection-calculator/", "/calculators/floor-joist-calculator/", "/calculators/deck-stain-calculator/", "/calculators/square-yards-calculator/", "/calculators/beam-load-calculator/", "/calculators/shiplap-calculator/", "/calculators/stone-weight-calculator/", "/calculators/miter-angle-calculator/", "/calculators/elimination-method-calculator/", "/calculators/french-drain-calculator/", "/calculators/psi-to-gpm/", "/calculators/million-to-lakh/", "/calculators/turkey-thawing-calculator/", "/calculators/glycemic-load-calculator/", "/categories/construction/", "/categories/math/", "/categories/conversion/", "/categories/health/", "/categories/food/"];

function response(data, status=200, headers={}) {
  return new Response(JSON.stringify(data), {status, headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...headers}});
}
function randomId(bytes=24) {
  const a = new Uint8Array(bytes); crypto.getRandomValues(a);
  return [...a].map(x=>x.toString(16).padStart(2,'0')).join('');
}
async function digest(value) {
  const b = await crypto.subtle.digest('SHA-256', encoder.encode(value));
  return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
}
async function digestBytes(value) { const b=await crypto.subtle.digest('SHA-256',value);return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join(''); }
async function compensateR2(bucket, priorObjects) {
  const failures=[];
  for(const [key,old] of priorObjects){
    try { if(old) await bucket.put(key,old.bytes,{httpMetadata:{contentType:old.contentType}}); else await bucket.delete(key); }
    catch(error) { failures.push({key,error:String(error?.message||'R2 compensation failed').slice(0,160)}); }
  }
  return failures;
}
async function passwordHash(password, salt) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({name:'PBKDF2', hash:'SHA-256', salt:encoder.encode(salt), iterations:210000}, key, 256);
  return [...new Uint8Array(bits)].map(x=>x.toString(16).padStart(2,'0')).join('');
}
function constantTimeEqual(a,b) {
  const left=String(a||''),right=String(b||'');let diff=left.length^right.length;
  const length=Math.max(left.length,right.length);
  for(let i=0;i<length;i++)diff|=(left.charCodeAt(i)||0)^(right.charCodeAt(i)||0);
  return diff===0;
}
function cookieValue(request, name) {
  const raw=request.headers.get('Cookie')||'';
  const match=raw.split(';').map(x=>x.trim()).find(x=>x.startsWith(name+'='));
  if(!match)return '';try{return decodeURIComponent(match.slice(name.length+1))}catch{return ''};
}
function setCookie(value, maxAge=SESSION_SECONDS) {
  return `ch_cms_session=${encodeURIComponent(value)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;
}
function clearCookie() { return 'ch_cms_session=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0'; }
function cleanPath(path) {
  if (!path.startsWith('/') || path.startsWith('//') || path.includes('\\') || /[\r\n?#]/.test(path) || /%(?:2e|2f|5c)/i.test(path)) return null;
  const normalized=path.endsWith('/')?path:path+'/';
  if (normalized.split('/').some(s=>s==='..'||s==='.' )) return null;
  return normalized;
}
// Node-only fallback is deliberately fail-closed: without the Workers HTML5 parser,
// do not attempt to preserve attacker-controlled markup with regular expressions.
function sanitizeHtmlFallback(html) {
  return escapeHtml(String(html || '').slice(0, 500000));
}
async function sanitizeHtml(html) {
  const input=String(html||'').slice(0,500000);
  if(typeof HTMLRewriter==='undefined') return sanitizeHtmlFallback(input);
  const allowedTags=new Set(['p','h1','h2','h3','h4','h5','h6','ul','ol','li','a','strong','b','em','i','blockquote','code','pre','br','hr','div','span','figure','figcaption','img','table','thead','tbody','tr','th','td','sup','sub']);
  const blockedTags=new Set(['script','style','iframe','object','embed','form','input','button','textarea','select','option','svg','math','template','foreignobject','base','meta','link','xmp','plaintext','noembed','noframes','noscript','title']);
  const allowedAttrs=new Set(['class','id','title','alt','width','height','href','src','target','rel','colspan','rowspan','loading','decoding']);
  const safeUrl=(raw,kind)=>{
    const value=String(raw||'').trim();
    if(!value||/[\\\u0000-\u0020\u007f]/.test(value)||value.startsWith('//')||value.includes('\\'))return false;
    if(/^https?:\/\//i.test(value)){try{const u=new URL(value);return ['http:','https:'].includes(u.protocol)&&!!u.hostname}catch{return false}}
    if(kind==='href'&&/^(mailto:|tel:)/i.test(value))return true;
    if(value.startsWith('/')&&!value.startsWith('//'))return true;
    if(kind==='href'&&value.startsWith('#'))return true;
    return false;
  };
  const source=new Response(input,{headers:{'Content-Type':'text/html; charset=utf-8'}});
  const output=await new HTMLRewriter().on('*',{element(element){
    const tag=String(element.tagName||'').toLowerCase();
    // Remove unknown elements with their contents. Unwrapping parser-special raw-text
    // elements (for example xmp/noembed) can turn inert text back into executable HTML.
    if(blockedTags.has(tag)||!allowedTags.has(tag)){element.remove();return}
    for(const [rawName,rawValue] of element.attributes){
      const name=String(rawName||'').toLowerCase();
      if(!allowedAttrs.has(name)){element.removeAttribute(name);continue}
      if((name==='href'||name==='src')&&!safeUrl(rawValue,name))element.removeAttribute(name);
    }
    if(tag==='a'&&element.getAttribute('target')==='_blank')element.setAttribute('rel','noopener noreferrer');
  }}).transform(source);
  return await output.text();
}

async function boundedRequest(request,maxBytes) {
  const declared=Number(request.headers.get('Content-Length')||0);
  if(declared>maxBytes)throw new Error('Request too large');
  if(!request.body)return request;
  const reader=request.body.getReader(),chunks=[];let total=0;
  try {
    while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>maxBytes){await reader.cancel();throw new Error('Request too large')}chunks.push(value)}
  } finally {try{reader.releaseLock()}catch{}}
  const bytes=new Uint8Array(total);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength}
  return new Request(request.url,{method:request.method,headers:request.headers,body:bytes});
}
async function readJson(request,maxBytes=600000) {
  const safe=await boundedRequest(request,maxBytes),raw=await safe.text();
  try { return JSON.parse(raw); } catch { throw new Error('Invalid JSON request.'); }
}
async function getAdmin(request, env) {
  const token=cookieValue(request,'ch_cms_session');
  if(!token || !env.CMS_DB) return null;
  const row=await env.CMS_DB.prepare(
    'SELECT admins.id, admins.username, admins.role FROM sessions JOIN admins ON admins.id=sessions.admin_id WHERE sessions.id_hash=? AND sessions.expires_at>? AND admins.is_active=1'
  ).bind(await digest(token),Math.floor(Date.now()/1000)).first();
  return row||null;
}
async function log(env, admin, action, target='', details='') {
  await env.CMS_DB.prepare('INSERT INTO activity_logs(id,admin_id,action,target,details) VALUES(?,?,?,?,?)')
    .bind(randomId(12),admin?.id||null,action,target,String(details).slice(0,2000)).run();
}
function sameOrigin(request) {
  const origin=request.headers.get('Origin');
  return !!origin && origin===new URL(request.url).origin;
}

function slugify(value) { return String(value||'').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,100); }
function requireRole(admin, roles=['admin']) { return roles.includes(admin.role); }
function validSlug(value) { return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(value||'')) && value.length<=100; }
function safeJson(value, fallback={}) { try { const parsed=JSON.parse(value||'{}'); return parsed&&typeof parsed==='object'?parsed:fallback; } catch { return fallback; } }
function sanitizeText(value,max=50000) { return String(value??'').slice(0,max); }
function listOptions(url, maxSize=100) { const page=Math.max(1,Math.min(100000,Number.parseInt(url.searchParams.get('page')||'1',10)||1)); const pageSize=Math.max(1,Math.min(maxSize,Number.parseInt(url.searchParams.get('pageSize')||'20',10)||20)); return {page,pageSize,offset:(page-1)*pageSize,q:sanitizeText(url.searchParams.get('q')||'',160).trim(),status:sanitizeText(url.searchParams.get('status')||'',30).trim(),from:sanitizeText(url.searchParams.get('from')||'',30),to:sanitizeText(url.searchParams.get('to')||'',30),user:sanitizeText(url.searchParams.get('user')||'',80),action:sanitizeText(url.searchParams.get('action')||'',80)}; }
function pageResult(rows,total,o) { return {items:rows,page:o.page,pageSize:o.pageSize,total:Number(total||0),totalPages:Math.ceil(Number(total||0)/o.pageSize)}; }
function bytesToBase64(bytes){let binary='';for(let i=0;i<bytes.length;i+=0x8000)binary+=String.fromCharCode(...bytes.subarray(i,i+0x8000));return btoa(binary)}
function base64ToBytes(value){if(typeof value!=='string'||value.length>12*1024*1024||!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(value))throw new Error('Invalid media binary encoding.');const binary=atob(value);return Uint8Array.from(binary,c=>c.charCodeAt(0))}

async function cmsApi(request, env, ctx) {
  const url=new URL(request.url), path=url.pathname;
  if(!env.CMS_DB) return response({error:'CMS database is not configured. Bind D1 as CMS_DB.'},503);
  if(request.method!=='GET' && !sameOrigin(request)) return response({error:'Origin verification failed.'},403);

  if(path==='/api/cms/status' && request.method==='GET') {
    const row=await env.CMS_DB.prepare('SELECT COUNT(*) AS count FROM admins').first();
    return response({initialized:Number(row?.count||0)>0});
  }
  if(path==='/api/cms/setup' && request.method==='POST') {
    const setupIp=request.headers.get('CF-Connecting-IP')||'unknown';if(env.CMS_LOGIN_LIMITER&&!(await env.CMS_LOGIN_LIMITER.limit({key:'setup:'+setupIp})).success)return response({error:'Too many setup attempts.'},429);
    const data=await readJson(request);
    if(!env.CMS_SETUP_TOKEN || data.setupToken!==env.CMS_SETUP_TOKEN) return response({error:'Invalid setup token.'},403);
    const count=await env.CMS_DB.prepare('SELECT COUNT(*) AS count FROM admins').first();
    if(Number(count?.count||0)>0) return response({error:'Initial setup is already complete.'},409);
    const username=String(data.username||'').trim();
    const password=String(data.password||'');
    if(!/^[a-zA-Z0-9._-]{3,40}$/.test(username) || password.length<14 || password.length>128)
      return response({error:'Use a 3–40 character username and a password of 14–128 characters.'},400);
    const salt=randomId(16), id=randomId(16), hash=await passwordHash(password,salt);
    const created=await env.CMS_DB.prepare('INSERT INTO admins(id,username,password_hash,password_salt,role) SELECT ?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM admins)')
      .bind(id,username,hash,salt,'admin').run();
    if(Number(created.meta?.changes||0)!==1) return response({error:'Initial setup is already complete.'},409);
    await log(env,{id},'initial_admin_created','admin',username);
    return response({success:true});
  }
  if(path==='/api/cms/recover' && request.method==='POST') {
    const ip=request.headers.get('CF-Connecting-IP')||'unknown';if(env.CMS_LOGIN_LIMITER&&!(await env.CMS_LOGIN_LIMITER.limit({key:'recover:'+ip})).success)return response({error:'Too many recovery attempts.'},429);
    const d=await readJson(request);if(!env.CMS_RECOVERY_TOKEN||!constantTimeEqual(String(d.recoveryToken||''),env.CMS_RECOVERY_TOKEN))return response({error:'Invalid recovery token.'},403);
    const username=String(d.username||'').trim(),password=String(d.newPassword||'');if(!/^[a-zA-Z0-9._-]{3,40}$/.test(username)||password.length<14||password.length>128)return response({error:'Provide a valid username and a new password of 14–128 characters.'},400);
    const row=await env.CMS_DB.prepare('SELECT id FROM admins WHERE username=?').bind(username).first();if(!row)return response({error:'Recovery account was not found.'},404);
    const salt=randomId(16),hash=await passwordHash(password,salt);await env.CMS_DB.prepare("UPDATE admins SET password_hash=?,password_salt=?,role='admin',is_active=1,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(hash,salt,row.id).run();await env.CMS_DB.prepare('DELETE FROM sessions WHERE admin_id=?').bind(row.id).run();await log(env,{id:row.id},'account_recovered',username,'Password reset using the Cloudflare recovery secret.');return response({success:true,message:'Account recovered. Sign in with the new password.'});
  }
  if(path==='/api/cms/login' && request.method==='POST') {
    const ip=request.headers.get('CF-Connecting-IP')||'unknown';
    if(env.CMS_LOGIN_LIMITER && !(await env.CMS_LOGIN_LIMITER.limit({key:ip})).success) return response({error:'Too many login attempts. Wait a minute and try again.'},429);
    const data=await readJson(request), username=String(data.username||'').trim(),password=String(data.password||'');
    const row=await env.CMS_DB.prepare('SELECT * FROM admins WHERE username=?').bind(username).first();
    if(password.length>128)return response({error:'Invalid username or password.'},401);
    const candidate=await passwordHash(password,row?.password_salt||'calculatorshub-invalid-user-dummy-salt');
    if(!row || row.is_active===0 || !constantTimeEqual(candidate,row.password_hash)){await log(env,null,'login_failed',username.slice(0,40),'Invalid credentials or disabled account.');return response({error:'Invalid username or password.'},401);}
    const token=randomId(32), expiry=Math.floor(Date.now()/1000)+SESSION_SECONDS;
    await env.CMS_DB.prepare('INSERT INTO sessions(id_hash,admin_id,expires_at) VALUES(?,?,?)')
      .bind(await digest(token),row.id,expiry).run();
    await log(env,{id:row.id},'login_success',row.username);
    return response({success:true,username:row.username},200,{'Set-Cookie':setCookie(token)});
  }
  if(path==='/api/cms/logout' && request.method==='POST') {
    const token=cookieValue(request,'ch_cms_session');
    if(token){const session=await env.CMS_DB.prepare('SELECT admin_id FROM sessions WHERE id_hash=?').bind(await digest(token)).first();await env.CMS_DB.prepare('DELETE FROM sessions WHERE id_hash=?').bind(await digest(token)).run();if(session)await log(env,{id:session.admin_id},'logout','session');}
    return response({success:true},200,{'Set-Cookie':clearCookie()});
  }

  const admin=await getAdmin(request,env);
  if(path==='/api/cms/me' && request.method==='GET') return admin?response({authenticated:true,user:admin}):response({authenticated:false},401);
  if(!admin) return response({error:'Authentication required.'},401);

  if(path==='/api/cms/categories' && request.method==='GET') {
    const o=listOptions(url), where=[],args=[]; if(o.q){where.push('(name LIKE ? OR slug LIKE ? OR description LIKE ?)');args.push(`%${o.q}%`,`%${o.q}%`,`%${o.q}%`)} if(o.status){where.push('status=?');args.push(o.status)}
    const clause=where.length?' WHERE '+where.join(' AND '):''; const total=await env.CMS_DB.prepare('SELECT COUNT(*) AS n FROM categories'+clause).bind(...args).first();
    const rows=await env.CMS_DB.prepare('SELECT * FROM categories'+clause+' ORDER BY name LIMIT ? OFFSET ?').bind(...args,o.pageSize,o.offset).all();
    return response({categories:rows.results||[],pagination:pageResult([],total?.n,o)});
  }
  if(path==='/api/cms/category' && request.method==='PUT') {
    if(!requireRole(admin,['admin','editor','seo']))return response({error:'Permission denied.'},403);
    const d=await readJson(request),name=sanitizeText(d.name,100).trim(),slug=slugify(d.slug||name),description=sanitizeText(d.description,2000),seoTitle=sanitizeText(d.seoTitle,200).trim(),metaDescription=sanitizeText(d.metaDescription,500).trim(),status=d.status==='inactive'?'inactive':'active';
    if(!name||!validSlug(slug))return response({error:'Category name and valid slug are required.'},400);
    const id=d.id||randomId(12),prior=await env.CMS_DB.prepare('SELECT name,slug,description,status FROM categories WHERE id=?').bind(id).first();
    if(prior&&['construction','math','conversion','health','food'].includes(prior.slug)&&(name!==prior.name||slug!==prior.slug||description!==prior.description||status!==prior.status))return response({error:'The five original website categories are protected. Their names, slugs, descriptions and active status cannot be changed.'},409);
    try{await env.CMS_DB.prepare('INSERT INTO categories(id,name,slug,description,seo_title,meta_description,status,updated_at) VALUES(?,?,?,?,?,?,?,CURRENT_TIMESTAMP) ON CONFLICT(id) DO UPDATE SET name=excluded.name,slug=excluded.slug,description=excluded.description,seo_title=excluded.seo_title,meta_description=excluded.meta_description,status=excluded.status,updated_at=CURRENT_TIMESTAMP').bind(id,name,slug,description,seoTitle,metaDescription,status).run();}
    catch{return response({error:'Category slug is already in use.'},409)}
    await log(env,admin,'category_saved',slug,status);return response({success:true,id,slug});
  }
  if(path.startsWith('/api/cms/categories/') && request.method==='DELETE') {
    if(!requireRole(admin,['admin']))return response({error:'Administrator permission required.'},403);
    const id=path.split('/').pop(),row=await env.CMS_DB.prepare('SELECT slug FROM categories WHERE id=?').bind(id).first();
    if(!row)return response({error:'Category not found.'},404);
    if(['construction','math','conversion','health','food'].includes(row.slug))return response({error:'The five original website categories are protected and cannot be deleted.'},409);
    const marker='/categories/'+row.slug+'/',refs=await Promise.all([env.CMS_DB.prepare('SELECT COUNT(*) AS n FROM pages WHERE path=? OR content_html LIKE ? OR seo_json LIKE ?').bind(marker,'%'+marker+'%','%'+marker+'%').first(),env.CMS_DB.prepare('SELECT COUNT(*) AS n FROM blog_posts WHERE content_html LIKE ? OR seo_json LIKE ?').bind('%'+marker+'%','%'+marker+'%').first(),env.CMS_DB.prepare('SELECT COUNT(*) AS n FROM content_revisions WHERE snapshot_json LIKE ?').bind('%'+marker+'%').first()]);if(refs.some(x=>Number(x?.n||0)>0))return response({error:'This category is referenced by saved pages, blog posts or revision history. Remove or replace those references before deleting it.'},409);
    await env.CMS_DB.prepare('DELETE FROM categories WHERE id=?').bind(id).run();await log(env,admin,'category_deleted',row.slug);return response({success:true});
  }
  if(path==='/api/cms/calculator-catalog' && request.method==='GET') {
    const items=calculatorCatalog.map(c=>({slug:c.slug,name:c.name,category:c.category,categorySlug:c.categorySlug}));
    return response({calculators:items,total:items.length});
  }
  if(path==='/api/cms/category-calculators' && request.method==='GET') {
    const categoryId=sanitizeText(url.searchParams.get('categoryId'),100);
    if(!categoryId)return response({error:'Category ID is required.'},400);
    const category=await env.CMS_DB.prepare('SELECT id,slug FROM categories WHERE id=?').bind(categoryId).first();
    if(!category)return response({error:'Category not found.'},404);
    const rows=await env.CMS_DB.prepare('SELECT calculator_slug FROM calculator_categories WHERE category_id=? ORDER BY calculator_slug').bind(categoryId).all();
    return response({categoryId,calculatorSlugs:(rows.results||[]).map(r=>r.calculator_slug),locked:ORIGINAL_CATEGORY_SLUGS.has(category.slug)});
  }
  if(path==='/api/cms/category-calculators' && request.method==='PUT') {
    if(!requireRole(admin,['admin','editor','seo']))return response({error:'Permission denied.'},403);
    const d=await readJson(request),categoryId=sanitizeText(d.categoryId,100),slugs=Array.isArray(d.calculatorSlugs)?[...new Set(d.calculatorSlugs)]:null;
    if(!categoryId||!slugs||slugs.length>calculatorCatalog.length||slugs.some(slug=>typeof slug!=='string'||!CALCULATOR_INDEX.has(slug)))return response({error:'Choose valid calculator slugs.'},400);
    const category=await env.CMS_DB.prepare('SELECT id,slug,status FROM categories WHERE id=?').bind(categoryId).first();
    if(!category)return response({error:'Category not found.'},404);
    if(ORIGINAL_CATEGORY_SLUGS.has(category.slug))return response({error:'Assignments for the five original categories are protected.'},409);
    const statements=[env.CMS_DB.prepare('DELETE FROM calculator_categories WHERE category_id=?').bind(categoryId),...slugs.map(slug=>env.CMS_DB.prepare('INSERT INTO calculator_categories(calculator_slug,category_id) VALUES(?,?)').bind(slug,categoryId))];
    await env.CMS_DB.batch(statements);
    await log(env,admin,'category_calculators_updated',category.slug,`${slugs.length} assignments`);
    return response({success:true,assigned:slugs.length});
  }
  if(path==='/api/cms/revisions' && request.method==='GET') {
    const type=url.searchParams.get('type'),id=sanitizeText(url.searchParams.get('id'),200);
    if(!['page','blog'].includes(type)||!id)return response({error:'A valid revision type and content ID are required.'},400);
    const o=listOptions(url,100),where=['content_type=?','content_id=?'],args=[type,id];if(o.from){where.push('created_at>=?');args.push(o.from)}if(o.to){where.push('created_at<=?');args.push(o.to+' 23:59:59')}if(o.user){where.push('created_by=?');args.push(o.user)}const clause=where.join(' AND '),rowClause=clause.replaceAll('content_type','r.content_type').replaceAll('content_id','r.content_id').replaceAll('created_at','r.created_at').replaceAll('created_by','r.created_by'),total=await env.CMS_DB.prepare('SELECT COUNT(*) AS n FROM content_revisions WHERE '+clause).bind(...args).first();
    const rows=await env.CMS_DB.prepare('SELECT r.id,r.content_type,r.content_id,r.created_by,r.created_at,a.username AS author FROM content_revisions r LEFT JOIN admins a ON a.id=r.created_by WHERE '+rowClause+' ORDER BY r.created_at DESC LIMIT ? OFFSET ?').bind(...args,o.pageSize,o.offset).all();
    return response({revisions:rows.results||[],pagination:pageResult([],total?.n,o)});
  }
  if(path.startsWith('/api/cms/revisions/') && request.method==='GET') {
    const id=path.split('/').pop(),row=await env.CMS_DB.prepare('SELECT * FROM content_revisions WHERE id=?').bind(id).first();
    if(!row)return response({error:'Revision not found.'},404);
    return response({revision:{...row,snapshot: safeJson(row.snapshot_json)}});
  }
  if(path.startsWith('/api/cms/revisions/') && request.method==='POST') {
    if(!requireRole(admin,['admin','editor']))return response({error:'Editor permission required.'},403);
    const id=path.split('/').pop(),rev=await env.CMS_DB.prepare('SELECT * FROM content_revisions WHERE id=?').bind(id).first();if(!rev)return response({error:'Revision not found.'},404);
    const snap=safeJson(rev.snapshot_json);if(rev.content_type==='page'){
      const current=await env.CMS_DB.prepare('SELECT * FROM pages WHERE path=?').bind(rev.content_id).first();
      if(current)await env.CMS_DB.prepare('INSERT INTO content_revisions(id,content_type,content_id,snapshot_json,created_by) VALUES(?,?,?,?,?)').bind(randomId(12),'page',rev.content_id,JSON.stringify({path:current.path,title:current.title,description:current.description,content_html:current.content_html,seo_json:current.seo_json,status:current.status,scheduled_at:current.scheduled_at}),admin.id).run();
      await env.CMS_DB.prepare('INSERT INTO pages(path,title,description,content_html,seo_json,status,scheduled_at,updated_at) VALUES(?,?,?,?,?,?,?,CURRENT_TIMESTAMP) ON CONFLICT(path) DO UPDATE SET title=excluded.title,description=excluded.description,content_html=excluded.content_html,seo_json=excluded.seo_json,status=excluded.status,scheduled_at=excluded.scheduled_at,updated_at=CURRENT_TIMESTAMP').bind(snap.path,snap.title,snap.description,snap.content_html??null,snap.seo_json||'{}',snap.status==='published'?'published':'draft',snap.scheduled_at||null).run();
    } else {
      const current=await env.CMS_DB.prepare('SELECT * FROM blog_posts WHERE id=?').bind(rev.content_id).first();
      if(current)await env.CMS_DB.prepare('INSERT INTO content_revisions(id,content_type,content_id,snapshot_json,created_by) VALUES(?,?,?,?,?)').bind(randomId(12),'blog',rev.content_id,JSON.stringify(current),admin.id).run();
      await env.CMS_DB.prepare('UPDATE blog_posts SET slug=?,title=?,excerpt=?,content_html=?,status=?,seo_json=?,published_at=?,scheduled_at=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(snap.slug,snap.title,snap.excerpt||'',snap.content_html||'',snap.status==='published'?'published':'draft',snap.seo_json||'{}',snap.published_at||null,snap.scheduled_at||null,rev.content_id).run();
    }
    await log(env,admin,'content_revision_restored',rev.content_id,rev.content_type);return response({success:true});
  }
  if(path==='/api/cms/schedules' && request.method==='GET') {
    const o=listOptions(url),where=[],args=[];if(o.q){where.push('(title LIKE ? OR id LIKE ?)');args.push('%'+o.q+'%','%'+o.q+'%')}if(o.status==='overdue'){where.push("scheduled_at<=? AND status='draft'");args.push(new Date().toISOString())}const base="(SELECT 'page' AS type,path AS id,title,status,scheduled_at,updated_at FROM pages WHERE scheduled_at IS NOT NULL UNION ALL SELECT 'blog' AS type,id,title,status,scheduled_at,updated_at FROM blog_posts WHERE scheduled_at IS NOT NULL) AS scheduled_items",clause=where.length?' WHERE '+where.join(' AND '):'';const total=await env.CMS_DB.prepare('SELECT COUNT(*) AS n FROM '+base+clause).bind(...args).first();const rows=await env.CMS_DB.prepare('SELECT * FROM '+base+clause+' ORDER BY scheduled_at LIMIT ? OFFSET ?').bind(...args,o.pageSize,o.offset).all();return response({schedules:rows.results||[],pagination:pageResult([],total?.n,o)});
  }
  if(path.startsWith('/api/cms/schedules/') && request.method==='PATCH') {
    if(!requireRole(admin,['admin','editor']))return response({error:'Editor permission required.'},403);
    const parts=path.split('/'),type=parts.at(-2);let id=parts.at(-1);try{id=decodeURIComponent(id)}catch{return response({error:'Invalid schedule identifier.'},400)}
    if(!['page','blog'].includes(type))return response({error:'Invalid schedule type.'},400);
    const d=await readJson(request);let when=null;if(d.scheduledAt!==null&&d.scheduledAt!==undefined){const n=Date.parse(d.scheduledAt);if(!Number.isFinite(n)||n<=Date.now())return response({error:'Scheduled publication must be a valid future UTC date.'},400);when=new Date(n).toISOString()}
    const table=type==='page'?'pages':'blog_posts',key=type==='page'?'path':'id',current=await env.CMS_DB.prepare(`SELECT * FROM ${table} WHERE ${key}=?`).bind(id).first();if(!current)return response({error:'Scheduled content not found.'},404);let restoredPreviousPublished=false;
    if(when){await env.CMS_DB.prepare(`UPDATE ${table} SET scheduled_at=?,status='draft',updated_at=CURRENT_TIMESTAMP WHERE ${key}=?`).bind(when,id).run();}
    else {
      const priorRows=await env.CMS_DB.prepare('SELECT snapshot_json FROM content_revisions WHERE content_type=? AND content_id=? ORDER BY created_at DESC LIMIT 100').bind(type,id).all();let priorPublished=null;
      for(const r of(priorRows.results||[])){const snap=safeJson(r.snapshot_json);if(snap.status==='published'){priorPublished=snap;break}}
      await env.CMS_DB.prepare('INSERT INTO content_revisions(id,content_type,content_id,snapshot_json,created_by) VALUES(?,?,?,?,?)').bind(randomId(12),type,id,JSON.stringify(current),admin.id).run();
      if(type==='page'&&priorPublished){await env.CMS_DB.prepare("UPDATE pages SET title=?,description=?,content_html=?,seo_json=?,status='published',scheduled_at=NULL,updated_at=CURRENT_TIMESTAMP WHERE path=?").bind(priorPublished.title,priorPublished.description,priorPublished.content_html??null,priorPublished.seo_json||'{}',id).run();restoredPreviousPublished=true;}
      else if(type==='blog'&&priorPublished){await env.CMS_DB.prepare("UPDATE blog_posts SET slug=?,title=?,excerpt=?,content_html=?,seo_json=?,status='published',published_at=?,scheduled_at=NULL,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(priorPublished.slug,priorPublished.title,priorPublished.excerpt||'',priorPublished.content_html||'',priorPublished.seo_json||'{}',priorPublished.published_at||null,id).run();restoredPreviousPublished=true;}
      else if(type==='page'){const source=await env.ASSETS.fetch(new Request(new URL(id,request.url)));if(source.status===200)await env.CMS_DB.prepare('DELETE FROM pages WHERE path=?').bind(id).run();else await env.CMS_DB.prepare("UPDATE pages SET scheduled_at=NULL,status='draft',updated_at=CURRENT_TIMESTAMP WHERE path=?").bind(id).run();}
      else await env.CMS_DB.prepare("UPDATE blog_posts SET scheduled_at=NULL,status='draft',updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(id).run();
    }
    await log(env,admin,when?'schedule_updated':'schedule_cancelled',id,type);return response({success:true,scheduledAt:when,restoredPreviousPublished});
  }
  if(path==='/api/cms/pages' && request.method==='GET') {
    const o=listOptions(url),rows=await env.CMS_DB.prepare('SELECT * FROM pages ORDER BY path').all(),overrides=new Map((rows.results||[]).map(r=>[r.path,r]));
    const paths=[...PAGE_PATHS],savedPaths=await env.CMS_DB.prepare('SELECT path FROM pages').all();for(const saved of(savedPaths.results||[]))paths.push(saved.path);
    const assetIndex=await env.ASSETS.fetch(new Request(new URL('/sitemap.xml',request.url)));const xml=await assetIndex.text();for(const match of xml.matchAll(/<loc>[^<]*?(\/(?:calculators|categories)\/[^<]+?\/?)<\/loc>/g))paths.push(cleanPath(match[1]));const categoryRoutes=await env.CMS_DB.prepare("SELECT slug FROM categories WHERE status='active'").all();for(const category of(categoryRoutes.results||[]))paths.push('/categories/'+category.slug+'/');
    let unique=[...new Set(paths.filter(Boolean))];if(o.q)unique=unique.filter(p=>p.toLowerCase().includes(o.q.toLowerCase()));if(o.status)unique=unique.filter(p=>(overrides.get(p)?.status||'published')===o.status);const total=unique.length,selected=unique.slice(o.offset,o.offset+o.pageSize);
    const pages=await Promise.all(selected.map(async p=>{const saved=overrides.get(p);if(saved)return {path:p,title:saved.title,description:saved.description,status:saved.status,seo:JSON.parse(saved.seo_json||'{}'),updatedAt:saved.updated_at,hasCustomContent:!!saved.content_html};const asset=await env.ASSETS.fetch(new Request(new URL(p,request.url)));const html=asset.status===200?await asset.text():'';const title=html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]?.replace(/&amp;/g,'&')||p;const description=html.match(/<meta\s+name=["']description["']\s+content=["']([^"']*)/i)?.[1]||'';return {path:p,title,description,status:'published',seo:{},hasCustomContent:false}}));
    return response({pages,pagination:pageResult([],total,o)});
  }
  if(path==='/api/cms/page' && request.method==='GET') {
    const p=cleanPath(url.searchParams.get('path')||'');
    if(!p) return response({error:'Invalid page path.'},400);
    const row=await env.CMS_DB.prepare('SELECT * FROM pages WHERE path=?').bind(p).first();
    const asset=await env.ASSETS.fetch(new Request(new URL(p,request.url)));
    const sourceHtml=asset.status===200?await asset.text():'';
    const originalContentHtml=sourceHtml.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1]||'';
    return response({page:row?{...row,seo:JSON.parse(row.seo_json||'{}'),seo_json:undefined}:null,originalContentHtml});
  }
  if(path==='/api/cms/page' && request.method==='PUT') {
    if(!requireRole(admin,['admin','editor','seo'])) return response({error:'Permission denied.'},403);
    const data=await readJson(request), p=cleanPath(data.path||'');
    if(admin.role==='seo' && data.contentHtml!==undefined) return response({error:'SEO role cannot edit page content.'},403);
    if(p.startsWith('/calculators/')&&data.contentHtml!==undefined&&data.contentHtml!==null)return response({error:'Calculator page content is locked.'},403);
    if(!p||/^\/(admin|api|media|assets)(\/|$)/.test(p)||/\.[a-z0-9]{2,8}$/i.test(p)) return response({error:'Invalid or reserved page path.'},400);
    const title=String(data.title||'').slice(0,200), description=String(data.description||'').slice(0,500), status=data.status==='draft'?'draft':'published';
    if(!title) return response({error:'Page title is required.'},400);
    const seo=data.seo&&typeof data.seo==='object'?data.seo:{};
    if(seo.canonical){try{const canonicalUrl=new URL(String(seo.canonical));if(!['http:','https:'].includes(canonicalUrl.protocol))throw new Error()}catch{return response({error:'Canonical URL must be a valid HTTP or HTTPS URL.'},400)}}
    if(seo.robots&&!/^(index|noindex),\s*(follow|nofollow)$/i.test(String(seo.robots)))return response({error:'Robots must use index/noindex and follow/nofollow.'},400);
    if(seo.metaTags!==undefined&&(!Array.isArray(seo.metaTags)||seo.metaTags.length>20||seo.metaTags.some(t=>!t||!['author','application-name','theme-color','og:type','og:site_name','article:published_time','article:modified_time'].includes(t.key)||!['name','property'].includes(t.kind))))return response({error:'Custom meta tags contain unsupported fields.'},400);
    if(seo.hreflang!==undefined&&(!Array.isArray(seo.hreflang)||seo.hreflang.length>20||seo.hreflang.some(t=>!t||!/^[a-zA-Z]{2,3}(?:-[a-zA-Z0-9]{2,8})*$/.test(t.lang||'')||!/^https:\/\//i.test(t.url||''))))return response({error:'Hreflang entries must contain a valid language code and HTTPS URL.'},400);
    if(seo.jsonLd && (typeof seo.jsonLd!=='string'||seo.jsonLd.length>50000)) return response({error:'Invalid JSON-LD.'},400);
    if(seo.jsonLd) { try { JSON.parse(seo.jsonLd); } catch { return response({error:'JSON-LD must be valid JSON.'},400); } }
    const prior=await env.CMS_DB.prepare('SELECT * FROM pages WHERE path=?').bind(p).first();
    const content=data.contentHtml===undefined?(prior?.content_html??null):(data.contentHtml===null?null:await sanitizeHtml(data.contentHtml||''));
    let scheduledAt=null, finalStatus=status; if(data.scheduledAt){const when=Date.parse(data.scheduledAt);if(!Number.isFinite(when)||when<=Date.now())return response({error:'Scheduled publication must be a valid future date/time.'},400);scheduledAt=new Date(when).toISOString();finalStatus='draft';}
    if(prior)await env.CMS_DB.prepare('INSERT INTO content_revisions(id,content_type,content_id,snapshot_json,created_by) VALUES(?,?,?,?,?)').bind(randomId(12),'page',p,JSON.stringify({path:prior.path,title:prior.title,description:prior.description,content_html:prior.content_html,seo_json:prior.seo_json,status:prior.status,scheduled_at:prior.scheduled_at||null}),admin.id).run();
    if(!prior){const existingAsset=await env.ASSETS.fetch(new Request(new URL(p,request.url)));if(existingAsset.status===200){const original=await existingAsset.text(),readMeta=(key,kind='name')=>original.match(new RegExp(`<meta\\s+${kind}=[\"']${key}[\"']\\s+content=[\"']([^\"']*)`,'i'))?.[1]||'',canonical=original.match(/<link\s+rel=[\"']canonical[\"'][^>]*href=[\"']([^\"']*)/i)?.[1]||'',robots=readMeta('robots')||'index, follow',jsonLd=original.match(/<script\s+type=[\"']application\/ld\+json[\"'][^>]*>([\s\S]*?)<\/script>/i)?.[1]||'';const originalSeo={canonical,robots,ogTitle:readMeta('og:title','property'),ogDescription:readMeta('og:description','property'),ogImage:readMeta('og:image','property'),twitterTitle:readMeta('twitter:title'),twitterDescription:readMeta('twitter:description'),twitterImage:readMeta('twitter:image'),twitterCard:readMeta('twitter:card'),jsonLd};const snapshot={path:p,title:original.match(/<title>([\s\S]*?)<\/title>/i)?.[1]||p,description:readMeta('description'),content_html:p.startsWith('/calculators/')?null:(original.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1]||null),seo_json:JSON.stringify(originalSeo),status:'published',scheduled_at:null};await env.CMS_DB.prepare('INSERT INTO content_revisions(id,content_type,content_id,snapshot_json,created_by) VALUES(?,?,?,?,?)').bind(randomId(12),'page',p,JSON.stringify(snapshot),admin.id).run();}else if(data.contentHtml===undefined)return response({error:'New pages require main-content HTML. Enable content replacement and provide the page content.'},400);}
    if(!prior&&data.contentHtml!==undefined&&!String(content||'').trim())return response({error:'New pages require non-empty main-content HTML.'},400);
    await env.CMS_DB.prepare(`INSERT INTO pages(path,title,description,content_html,seo_json,status,scheduled_at,updated_at)
      VALUES(?,?,?,?,?,?,?,CURRENT_TIMESTAMP) ON CONFLICT(path) DO UPDATE SET title=excluded.title,description=excluded.description,
      content_html=excluded.content_html,seo_json=excluded.seo_json,status=excluded.status,scheduled_at=excluded.scheduled_at,updated_at=CURRENT_TIMESTAMP`)
      .bind(p,title,description,content,JSON.stringify(seo),finalStatus,scheduledAt).run();
    await log(env,admin,scheduledAt?'page_scheduled':'page_saved',p,scheduledAt||finalStatus);
    return response({success:true});
  }
  if(path==='/api/cms/page' && request.method==='DELETE') {
    if(!requireRole(admin,['admin','editor'])) return response({error:'Editor permission required.'},403);
    const p=cleanPath(url.searchParams.get('path')||'');
    if(!p || /^\/(admin|api|media|assets)(\/|$)/.test(p)) return response({error:'Invalid page path.'},400);
    const existing=await env.CMS_DB.prepare('SELECT path FROM pages WHERE path=?').bind(p).first();
    if(!existing) return response({error:'No CMS override exists for this page.'},404);
    await env.CMS_DB.prepare('DELETE FROM pages WHERE path=?').bind(p).run();
    await log(env,admin,'page_override_removed',p,'Static source content, if present, remains unchanged.');
    return response({success:true,restoredStaticSource:true});
  }
  if(path==='/api/cms/redirects' && request.method==='GET') {
    const o=listOptions(url),w=[],a=[];if(o.q){w.push('(source_path LIKE ? OR destination LIKE ?)');a.push('%'+o.q+'%','%'+o.q+'%')}if(o.status){w.push('active=?');a.push(o.status==='active'?1:0)}const c=w.length?' WHERE '+w.join(' AND '):'';const total=await env.CMS_DB.prepare('SELECT COUNT(*) AS n FROM redirects'+c).bind(...a).first();const rows=await env.CMS_DB.prepare('SELECT * FROM redirects'+c+' ORDER BY created_at DESC LIMIT ? OFFSET ?').bind(...a,o.pageSize,o.offset).all();
    return response({redirects:rows.results||[],pagination:pageResult([],total?.n,o)});
  }
  if(path==='/api/cms/redirects' && request.method==='POST') {
    if(!requireRole(admin,['admin','seo'])) return response({error:'SEO manager permission required.'},403);
    const d=await readJson(request), source=cleanPath(d.source||''), dest=String(d.destination||'').trim();
    const code=Number(d.statusCode);
    if(!source||!dest||![301,302].includes(code)) return response({error:'Provide valid source, destination and 301/302 status.'},400);
    let target; try { target=new URL(dest,url.origin); } catch { return response({error:'Invalid destination.'},400); }
    if(target.origin!==url.origin || target.pathname===source) return response({error:'Destination must be same-site and cannot equal source.'},400);
    const allRedirects=await env.CMS_DB.prepare('SELECT source_path,destination FROM redirects WHERE active=1').all();
    const map=new Map((allRedirects.results||[]).filter(r=>r.source_path!==source).map(r=>[r.source_path,r.destination]));
    let cursor=target.pathname.endsWith('/')?target.pathname:target.pathname+'/', seen=new Set([source]);
    for(let i=0;i<12;i++){
      if(seen.has(cursor)) return response({error:'Redirect loop detected.'},400);
      seen.add(cursor);
      const next=map.get(cursor); if(!next) break;
      try { const nextUrl=new URL(next,url.origin); cursor=nextUrl.pathname.endsWith('/')?nextUrl.pathname:nextUrl.pathname+'/'; } catch { break; }
      if(i===11) return response({error:'Redirect chain is too long.'},400);
    }
    const id=randomId(12);
    await env.CMS_DB.prepare('INSERT INTO redirects(id,source_path,destination,status_code,active) VALUES(?,?,?,?,1) ON CONFLICT(source_path) DO UPDATE SET destination=excluded.destination,status_code=excluded.status_code,active=1')
      .bind(id,source,target.pathname+target.search+target.hash,code).run();
    await log(env,admin,'redirect_saved',source,`${code} ${dest}`);
    return response({success:true});
  }
  if(path.startsWith('/api/cms/redirects/') && request.method==='DELETE') {
    if(!requireRole(admin,['admin','seo'])) return response({error:'SEO manager permission required.'},403);
    const id=path.split('/').pop();
    await env.CMS_DB.prepare('DELETE FROM redirects WHERE id=?').bind(id).run();
    await log(env,admin,'redirect_deleted',id);
    return response({success:true});
  }
  if(path==='/api/cms/logs' && request.method==='GET') {
    if(!requireRole(admin,['admin']))return response({error:'Administrator permission required.'},403);
    const o=listOptions(url),w=[],a=[]; if(o.q){w.push('(action LIKE ? OR target LIKE ? OR details LIKE ? OR admin_id IN (SELECT id FROM admins WHERE username LIKE ?))');a.push(`%${o.q}%`,`%${o.q}%`,`%${o.q}%`,`%${o.q}%`)} if(o.action){w.push('action=?');a.push(o.action)} if(o.user){w.push('admin_id=?');a.push(o.user)} if(o.from){w.push('created_at>=?');a.push(o.from)} if(o.to){w.push('created_at<=?');a.push(o.to+' 23:59:59')} const c=w.length?' WHERE '+w.join(' AND '):'';
    const total=await env.CMS_DB.prepare('SELECT COUNT(*) AS n FROM activity_logs'+c).bind(...a).first();
    const rows=await env.CMS_DB.prepare('SELECT l.action,l.target,l.details,l.created_at,a.username FROM activity_logs l LEFT JOIN admins a ON a.id=l.admin_id'+c.replaceAll('admin_id','l.admin_id').replaceAll('created_at','l.created_at').replaceAll('action','l.action').replaceAll('target','l.target').replaceAll('details','l.details')+' ORDER BY l.created_at DESC LIMIT ? OFFSET ?').bind(...a,o.pageSize,o.offset).all();
    return response({logs:rows.results||[],pagination:pageResult([],total?.n,o)});
  }
  if(path==='/api/cms/seo-audit' && request.method==='GET') {
    if(!requireRole(admin,['admin','seo']))return response({error:'SEO Manager or Administrator permission required.'},403);
    const issues=[],records=[],origin=url.origin,overrides=await env.CMS_DB.prepare('SELECT path,title,description,seo_json,status FROM pages').all(),byPath=new Map((overrides.results||[]).map(r=>[r.path,r]));const categoryRows=await env.CMS_DB.prepare("SELECT name,slug,description,seo_title,meta_description,status FROM categories WHERE status='active'").all();const categoryMap=new Map((categoryRows.results||[]).map(c=>[c.slug,c]));const paths=[...new Set([...PAGE_PATHS,...(overrides.results||[]).map(r=>r.path),...(categoryRows.results||[]).map(c=>'/categories/'+c.slug+'/')])];
    for(const p of paths){
      let title='',description='',canonical='',robots='index, follow',ogTitle='',ogDescription='',ogImage='',hasJsonLd=false;
      const saved=byPath.get(p),category=categoryMap.get(p.split('/').filter(Boolean)[1]);
      const asset=await env.ASSETS.fetch(new Request(new URL(p,request.url))),html=asset.status===200?await asset.text():'';
      const meta=(key,kind='name')=>html.match(new RegExp(`<meta\\s+${kind}=["']${key}["'][^>]*content=["']([^"']*)`,'i'))?.[1]||'';
      if(saved){if(saved.status!=='published')continue;title=saved.title;description=saved.description;const seo=safeJson(saved.seo_json);canonical=seo.canonical||html.match(/<link\s+rel=["']canonical["'][^>]*href=["']([^"']*)/i)?.[1]||origin+p;robots=seo.robots||meta('robots')||robots;ogTitle=seo.ogTitle||meta('og:title','property')||title;ogDescription=seo.ogDescription||meta('og:description','property')||description;ogImage=seo.ogImage||meta('og:image','property');hasJsonLd=!!seo.jsonLd||/<script[^>]*application\/ld\+json/i.test(html)}
      else if(p.startsWith('/categories/')&&category){title=category.seo_title||category.name+' Calculators | CalculatorsHub';description=category.meta_description||category.description;canonical=origin+p;robots=meta('robots')||robots;ogTitle=meta('og:title','property')||title;ogDescription=meta('og:description','property')||description;ogImage=meta('og:image','property')||origin+'/assets/calculatorshub-logo.webp';hasJsonLd=true}
      else {if(asset.status!==200)continue;title=html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]||'';description=meta('description');canonical=html.match(/<link\s+rel=["']canonical["'][^>]*href=["']([^"']*)/i)?.[1]||'';robots=meta('robots')||robots;ogTitle=meta('og:title','property');ogDescription=meta('og:description','property');ogImage=meta('og:image','property');hasJsonLd=/<script[^>]*application\/ld\+json/i.test(html)}
      const add=(field,message,severity='warning')=>issues.push({path:p,field,message,severity});
      if(!title.trim())add('title','Missing page title','error');else if(title.length>60)add('title',`Title is ${title.length} characters; review for truncation`);
      if(!description.trim())add('description','Missing meta description','error');else if(description.length>160)add('description',`Description is ${description.length} characters; review for truncation`);
      if(!canonical)add('canonical','Missing canonical URL','error');else{try{const c=new URL(canonical);if(!['http:','https:'].includes(c.protocol))add('canonical','Canonical must use HTTP or HTTPS','error')}catch{add('canonical','Canonical URL is invalid','error')}}
      if(!ogTitle)add('og:title','Missing Open Graph title');if(!ogDescription)add('og:description','Missing Open Graph description');if(!ogImage)add('og:image','Missing Open Graph image');if(!hasJsonLd)add('structured-data','No JSON-LD structured data detected');if(robots.toLowerCase().startsWith('noindex')&&p!=='/blog/')add('robots','Page is set to noindex');records.push({path:p,title,description,canonical,robots});
    }
    const titleGroups=new Map();for(const r of records){const k=r.title.trim().toLowerCase();if(k){if(!titleGroups.has(k))titleGroups.set(k,[]);titleGroups.get(k).push(r.path)}}for(const group of titleGroups.values())if(group.length>1)for(const p of group)issues.push({path:p,field:'title',message:'Duplicate page title: '+group.length+' routes share this title',severity:'warning'});
    const posts=await env.CMS_DB.prepare("SELECT id,slug,title,excerpt,seo_json,status FROM blog_posts WHERE status='published'").all();for(const post of(posts.results||[])){const seo=safeJson(post.seo_json),p='/blog/'+post.slug+'/',title=seo.title||post.title,description=seo.description||post.excerpt||'';if(!title)issues.push({path:p,field:'title',message:'Missing blog title',severity:'error'});if(!description)issues.push({path:p,field:'description',message:'Missing blog meta description',severity:'error'});if(!seo.jsonLd)issues.push({path:p,field:'structured-data',message:'Missing Article JSON-LD structured data',severity:'warning'});}
    const summary={pagesChecked:records.length,blogsChecked:(posts.results||[]).length,issues:issues.length,errors:issues.filter(x=>x.severity==='error').length,warnings:issues.filter(x=>x.severity!=='error').length};const o=listOptions(url),filtered=issues.filter(item=>(!o.q||[item.path,item.field,item.message].some(v=>String(v||'').toLowerCase().includes(o.q.toLowerCase())))&&(!o.status||item.severity===o.status));return response({summary,issues:filtered.slice(o.offset,o.offset+o.pageSize),pagination:pageResult([],filtered.length,o),generatedAt:new Date().toISOString()});
  }
  if(path==='/api/cms/settings' && request.method==='GET') {
    const rows=await env.CMS_DB.prepare('SELECT key,value FROM settings').all();
    return response({settings:Object.fromEntries((rows.results||[]).map(r=>{try{return [r.key,JSON.parse(r.value)]}catch{return [r.key,'']}}))});
  }
  if(path==='/api/cms/settings' && request.method==='PUT') {
    if(!requireRole(admin)) return response({error:'Administrator permission required.'},403);
    const d=await readJson(request);
    for(const [key,value] of Object.entries(d.settings||{})) {
      if(!/^[a-zA-Z0-9_.-]{1,80}$/.test(key)) continue;
      await env.CMS_DB.prepare('INSERT INTO settings(key,value,updated_at) VALUES(?,?,CURRENT_TIMESTAMP) ON CONFLICT(key) DO UPDATE SET value=excluded.value,updated_at=CURRENT_TIMESTAMP')
        .bind(key,JSON.stringify(value).slice(0,10000)).run();
    }
    await log(env,admin,'settings_updated','global');
    return response({success:true});
  }
  if(path==='/api/cms/media' && request.method==='GET') {
    const o=listOptions(url),w=[],a=[];if(o.q){w.push('(filename LIKE ? OR alt_text LIKE ? OR object_key LIKE ?)');a.push(`%${o.q}%`,`%${o.q}%`,`%${o.q}%`)}if(o.status){w.push('content_type=?');a.push(o.status)}const c=w.length?' WHERE '+w.join(' AND '):'';const total=await env.CMS_DB.prepare('SELECT COUNT(*) AS n FROM media'+c).bind(...a).first();const rows=await env.CMS_DB.prepare('SELECT * FROM media'+c+' ORDER BY created_at DESC LIMIT ? OFFSET ?').bind(...a,o.pageSize,o.offset).all();
    return response({media:rows.results||[],pagination:pageResult([],total?.n,o)});
  }
  if(path==='/api/cms/media' && request.method==='POST') {
    if(!requireRole(admin,['admin','editor'])) return response({error:'Editor permission required.'},403);
    if(!env.CMS_MEDIA) return response({error:'R2 bucket is not configured as CMS_MEDIA.'},503);
    if(Number(request.headers.get('Content-Length')||0)>9*1024*1024)return response({error:'Upload request is too large.'},413);
    const uploadRequest=await boundedRequest(request,9*1024*1024),form=await uploadRequest.formData(), file=form.get('file');
    if(!file || typeof file.arrayBuffer!=='function' || file.size>8*1024*1024) return response({error:'Choose a file up to 8 MB.'},400);
    if(!/^image\/(png|jpeg|webp|gif)$/.test(file.type)) return response({error:'Only PNG, JPEG, WebP and GIF images are accepted.'},415);
    const bytes=await file.arrayBuffer(),head=new Uint8Array(bytes.slice(0,12));const valid=file.type==='image/png'?head[0]===137&&head[1]===80&&head[2]===78&&head[3]===71:file.type==='image/jpeg'?head[0]===255&&head[1]===216&&head[2]===255:file.type==='image/gif'?String.fromCharCode(...head.slice(0,3))==='GIF':file.type==='image/webp'?String.fromCharCode(...head.slice(0,4))==='RIFF'&&String.fromCharCode(...head.slice(8,12))==='WEBP':false;if(!valid)return response({error:'The uploaded file contents do not match a supported image format.'},415);
    const checksum=await digestBytes(bytes),duplicate=await env.CMS_DB.prepare('SELECT id,object_key FROM media WHERE checksum=?').bind(checksum).first();if(duplicate)return response({success:true,duplicate:true,id:duplicate.id,url:`/media/${duplicate.object_key}`});
    const id=randomId(12), ext=file.type==='image/jpeg'?'jpg':file.type.split('/')[1];
    const key=`cms/${id}.${ext}`;
    await env.CMS_MEDIA.put(key,bytes,{httpMetadata:{contentType:file.type}});
    await env.CMS_DB.prepare('INSERT INTO media(id,object_key,filename,content_type,size,alt_text,checksum) VALUES(?,?,?,?,?,?,?)')
      .bind(id,key,String(file.name).slice(0,180),file.type,file.size,String(form.get('alt')||'').slice(0,300),checksum).run();
    await log(env,admin,'media_uploaded',key);
    return response({success:true,url:`/media/${key}`,id});
  }
  if(path.startsWith('/api/cms/media/') && request.method==='DELETE') {
    if(!requireRole(admin,['admin','editor'])) return response({error:'Editor permission required.'},403);
    if(!env.CMS_MEDIA) return response({error:'R2 bucket is not configured.'},503);
    const id=path.split('/').pop(), row=await env.CMS_DB.prepare('SELECT object_key FROM media WHERE id=?').bind(id).first();
    if(row) { const marker='/media/'+row.object_key; const checks=await Promise.all([env.CMS_DB.prepare('SELECT COUNT(*) AS n FROM pages WHERE content_html LIKE ? OR seo_json LIKE ?').bind('%'+marker+'%','%'+marker+'%').first(),env.CMS_DB.prepare('SELECT COUNT(*) AS n FROM blog_posts WHERE content_html LIKE ? OR seo_json LIKE ?').bind('%'+marker+'%','%'+marker+'%').first(),env.CMS_DB.prepare('SELECT COUNT(*) AS n FROM content_revisions WHERE snapshot_json LIKE ?').bind('%'+marker+'%').first(),env.CMS_DB.prepare('SELECT COUNT(*) AS n FROM settings WHERE value LIKE ?').bind('%'+marker+'%').first()]);const refs=checks.reduce((n,x)=>n+Number(x?.n||0),0);if(refs)return response({error:'Media is still referenced by saved content or revisions. Replace or remove those references before deleting.',references:refs},409);await env.CMS_MEDIA.delete(row.object_key); await env.CMS_DB.prepare('DELETE FROM media WHERE id=?').bind(id).run(); }
    await log(env,admin,'media_deleted',id);
    return response({success:true});
  }

  if(path==='/api/cms/users' && request.method==='GET') {
    if(!requireRole(admin)) return response({error:'Administrator permission required.'},403);
    const o=listOptions(url),w=[],a=[];if(o.q){w.push('username LIKE ?');a.push('%'+o.q+'%')}if(o.status==='active'||o.status==='disabled'){w.push('is_active=?');a.push(o.status==='active'?1:0)}if(o.status==='admin'||o.status==='editor'||o.status==='seo'){w.push('role=?');a.push(o.status)}const c=w.length?' WHERE '+w.join(' AND '):'';const total=await env.CMS_DB.prepare('SELECT COUNT(*) AS n FROM admins'+c).bind(...a).first();const rows=await env.CMS_DB.prepare('SELECT id,username,role,is_active,created_at,updated_at FROM admins'+c+' ORDER BY created_at LIMIT ? OFFSET ?').bind(...a,o.pageSize,o.offset).all(); return response({users:rows.results||[],pagination:pageResult([],total?.n,o)});
  }
  if(path==='/api/cms/users' && request.method==='POST') {
    if(!requireRole(admin)) return response({error:'Administrator permission required.'},403);
    const d=await readJson(request),username=String(d.username||'').trim(),password=String(d.password||''),role=['admin','editor','seo'].includes(d.role)?d.role:'editor';
    if(!/^[a-zA-Z0-9._-]{3,40}$/.test(username)||password.length<14||password.length>128)return response({error:'Use a valid username and a 14–128 character password.'},400);
    const salt=randomId(16),id=randomId(16),hash=await passwordHash(password,salt);try{await env.CMS_DB.prepare('INSERT INTO admins(id,username,password_hash,password_salt,role) VALUES(?,?,?,?,?)').bind(id,username,hash,salt,role).run()}catch{return response({error:'Username already exists or account could not be created.'},409)}
    await log(env,admin,'user_created',username,role);return response({success:true,id});
  }
  if(path.startsWith('/api/cms/users/') && request.method==='DELETE') {
    if(!requireRole(admin,['admin']))return response({error:'Administrator permission required.'},403);let id=path.split('/').pop();try{id=decodeURIComponent(id)}catch{return response({error:'Invalid user ID.'},400)}if(id===admin.id)return response({error:'You cannot delete your own account while signed in.'},409);const target=await env.CMS_DB.prepare('SELECT id,username,role,is_active FROM admins WHERE id=?').bind(id).first();if(!target)return response({error:'User not found.'},404);if(target.role==='admin'&&target.is_active){const active=await env.CMS_DB.prepare("SELECT COUNT(*) AS n FROM admins WHERE role='admin' AND is_active=1").first();if(Number(active?.n||0)<=1)return response({error:'Cannot delete the last active administrator.'},409)}await env.CMS_DB.prepare('DELETE FROM admins WHERE id=?').bind(id).run();await log(env,admin,'user_deleted',target.username,'Sessions revoked; linked authorship references are retained as null.');return response({success:true});
  }
  if(path.startsWith('/api/cms/users/') && request.method==='PATCH') {
    if(!requireRole(admin))return response({error:'Administrator permission required.'},403);const id=path.split('/').pop(),d=await readJson(request),target=await env.CMS_DB.prepare('SELECT id,username FROM admins WHERE id=?').bind(id).first();if(!target)return response({error:'User not found.'},404);
    if(id===admin.id&&d.is_active===false)return response({error:'You cannot deactivate your own account.'},400);if((d.is_active===false||d.role&&d.role!=='admin')&&target.role==='admin'){const count=await env.CMS_DB.prepare("SELECT COUNT(*) AS n FROM admins WHERE role='admin' AND is_active=1").first();if(Number(count?.n||0)<=1)return response({error:'At least one active administrator must remain.'},400)}
    if(d.role!==undefined){if(!['admin','editor','seo'].includes(d.role))return response({error:'Invalid role.'},400);await env.CMS_DB.prepare('UPDATE admins SET role=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(d.role,id).run()}
    if(d.is_active!==undefined)await env.CMS_DB.prepare('UPDATE admins SET is_active=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(d.is_active?1:0,id).run();
    if(d.password!==undefined){const pw=String(d.password);if(pw.length<14||pw.length>128)return response({error:'Password must be 14–128 characters.'},400);const salt=randomId(16),hash=await passwordHash(pw,salt);await env.CMS_DB.prepare('UPDATE admins SET password_hash=?,password_salt=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(hash,salt,id).run();await env.CMS_DB.prepare('DELETE FROM sessions WHERE admin_id=?').bind(id).run()}
    await log(env,admin,'user_updated',target.username);return response({success:true});
  }
  if(path==='/api/cms/password'&&request.method==='PUT'){
    const d=await readJson(request),row=await env.CMS_DB.prepare('SELECT password_hash,password_salt FROM admins WHERE id=?').bind(admin.id).first();if(await passwordHash(String(d.currentPassword||''),row.password_salt)!==row.password_hash)return response({error:'Current password is incorrect.'},400);const pw=String(d.newPassword||'');if(pw.length<14||pw.length>128)return response({error:'New password must be 14–128 characters.'},400);const salt=randomId(16),hash=await passwordHash(pw,salt);await env.CMS_DB.prepare('UPDATE admins SET password_hash=?,password_salt=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(hash,salt,admin.id).run();await env.CMS_DB.prepare('DELETE FROM sessions WHERE admin_id=?').bind(admin.id).run();await log(env,admin,'password_changed',admin.username);return response({success:true},200,{'Set-Cookie':clearCookie()});
  }
  if(path==='/api/cms/posts'&&request.method==='GET'){const o=listOptions(url),w=[],a=[];if(o.q){w.push('(title LIKE ? OR slug LIKE ? OR excerpt LIKE ?)');a.push(`%${o.q}%`,`%${o.q}%`,`%${o.q}%`)}if(o.status){w.push('status=?');a.push(o.status)}if(o.from){w.push('updated_at>=?');a.push(o.from)}if(o.to){w.push('updated_at<=?');a.push(o.to+' 23:59:59')}const c=w.length?' WHERE '+w.join(' AND '):'';const total=await env.CMS_DB.prepare('SELECT COUNT(*) AS n FROM blog_posts'+c).bind(...a).first();const rows=await env.CMS_DB.prepare('SELECT id,slug,title,excerpt,status,published_at,scheduled_at,created_at,updated_at,seo_json FROM blog_posts'+c+' ORDER BY updated_at DESC LIMIT ? OFFSET ?').bind(...a,o.pageSize,o.offset).all();return response({posts:(rows.results||[]).map(r=>({...r,seo:safeJson(r.seo_json)})),pagination:pageResult([],total?.n,o)})}
  if(path==='/api/cms/post'&&request.method==='GET'){const row=await env.CMS_DB.prepare('SELECT * FROM blog_posts WHERE id=?').bind(url.searchParams.get('id')).first();return row?response({post:{...row,seo:safeJson(row.seo_json)}}):response({error:'Post not found.'},404)}
  if(path==='/api/cms/post'&&request.method==='PUT'){
    if(!requireRole(admin,['admin','editor']))return response({error:'Editor permission required.'},403);
    const d=await readJson(request),id=d.id||randomId(12),title=sanitizeText(d.title,200).trim(),slug=slugify(d.slug||title),excerpt=sanitizeText(d.excerpt,500),content=await sanitizeHtml(d.contentHtml||''),status=d.status==='published'?'published':'draft',seo=d.seo&&typeof d.seo==='object'?d.seo:{};
    let scheduledAt=null,finalStatus=status;if(d.scheduledAt){const when=Date.parse(d.scheduledAt);if(!Number.isFinite(when)||when<=Date.now())return response({error:'Scheduled publication must be a valid future date/time.'},400);scheduledAt=new Date(when).toISOString();finalStatus='draft';}
    const priorPost=await env.CMS_DB.prepare('SELECT * FROM blog_posts WHERE id=?').bind(id).first();if(priorPost)await env.CMS_DB.prepare('INSERT INTO content_revisions(id,content_type,content_id,snapshot_json,created_by) VALUES(?,?,?,?,?)').bind(randomId(12),'blog',id,JSON.stringify(priorPost),admin.id).run();
    if(!title||!validSlug(slug))return response({error:'A title and valid URL slug are required.'},400);
    if(seo.canonical){try{const canonicalUrl=new URL(String(seo.canonical));if(!['http:','https:'].includes(canonicalUrl.protocol))throw new Error()}catch{return response({error:'Canonical URL must be a valid HTTP or HTTPS URL.'},400)}}
    if(seo.robots&&!/^(index|noindex),\s*(follow|nofollow)$/i.test(String(seo.robots)))return response({error:'Robots must use index/noindex and follow/nofollow.'},400);
    if(seo.twitterCard&&!['summary','summary_large_image'].includes(seo.twitterCard))return response({error:'Unsupported Twitter card type.'},400);
    if(seo.hreflang!==undefined&&(!Array.isArray(seo.hreflang)||seo.hreflang.length>20||seo.hreflang.some(t=>!t||!/^[a-zA-Z]{2,3}(?:-[a-zA-Z0-9]{2,8})*$/.test(t.lang||'')||!/^https:\/\//i.test(t.url||''))))return response({error:'Hreflang entries must contain a valid language code and HTTPS URL.'},400);
    if(seo.jsonLd&&(typeof seo.jsonLd!=='string'||seo.jsonLd.length>50000))return response({error:'Invalid JSON-LD.'},400);
    if(seo.jsonLd){try{JSON.parse(seo.jsonLd)}catch{return response({error:'JSON-LD must be valid JSON.'},400)}}
    const old=priorPost,publishedAt=finalStatus==='published'?(old?.published_at||new Date().toISOString()):null;
    try{await env.CMS_DB.prepare('INSERT INTO blog_posts(id,slug,title,excerpt,content_html,status,seo_json,published_at,scheduled_at,created_by,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,CURRENT_TIMESTAMP) ON CONFLICT(id) DO UPDATE SET slug=excluded.slug,title=excluded.title,excerpt=excluded.excerpt,content_html=excluded.content_html,status=excluded.status,seo_json=excluded.seo_json,published_at=excluded.published_at,scheduled_at=excluded.scheduled_at,updated_at=CURRENT_TIMESTAMP').bind(id,slug,title,excerpt,content,finalStatus,JSON.stringify(seo),publishedAt,scheduledAt,admin.id).run()}catch{return response({error:'That blog slug is already in use.'},409)}
    await log(env,admin,scheduledAt?'blog_post_scheduled':'blog_post_saved',slug,scheduledAt||finalStatus);return response({success:true,id,slug});
  }
  if(path.startsWith('/api/cms/posts/')&&request.method==='DELETE'){if(!requireRole(admin,['admin','editor']))return response({error:'Editor permission required.'},403);const id=path.split('/').pop();await env.CMS_DB.prepare('DELETE FROM blog_posts WHERE id=?').bind(id).run();await log(env,admin,'blog_post_deleted',id);return response({success:true})}
  if(path==='/api/cms/backup'&&request.method==='GET'){
    if(!requireRole(admin))return response({error:'Administrator permission required.'},403);
    const mode=['full','database','media'].includes(url.searchParams.get('mode'))?url.searchParams.get('mode'):'full';
    if(mode!=='database'&&!env.CMS_MEDIA)return response({error:'R2 bucket CMS_MEDIA is required for this backup mode.'},503);
    const names=mode==='media'?['media']:['admins','pages','redirects','settings','media','blog_posts','categories','content_revisions','activity_logs','backup_records','calculator_categories'];
    const format=mode==='full'?'calculatorshub-cms-backup-v2':mode==='database'?'calculatorshub-cms-database-backup-v1':'calculatorshub-cms-media-backup-v1';
    const out={format,mode,createdAt:new Date().toISOString(),includes:mode==='full'?['D1 records','safe administrator recovery metadata','R2 media binaries']:mode==='database'?['D1 records','safe administrator recovery metadata','media metadata only; binary objects remain in the configured R2 bucket']:['media metadata','R2 media binaries'],tables:{},mediaFiles:[]};
    for(const name of names){const query=name==='admins'?'SELECT id,username,role,is_active,created_at,updated_at FROM admins':'SELECT * FROM '+name;const rows=await env.CMS_DB.prepare(query).all();out.tables[name]=rows.results||[]}
    if(mode!=='database'){let totalBytes=0;for(const item of out.tables.media){const object=await env.CMS_MEDIA.get(item.object_key);if(!object)throw new Error('Backup aborted: missing R2 object '+item.object_key);const bytes=new Uint8Array(await object.arrayBuffer());if(bytes.byteLength!==Number(item.size))throw new Error('Backup aborted: R2 object size does not match D1 metadata for '+item.object_key);if(item.checksum&&await digestBytes(bytes)!==item.checksum)return response({error:'Backup aborted: R2 object checksum does not match D1 metadata for '+item.object_key},409);totalBytes+=bytes.byteLength;if(totalBytes>40*1024*1024)throw new Error('Media export exceeds the 40 MB single-file limit. Use smaller media batches or Cloudflare-native R2 backup.');out.mediaFiles.push({object_key:item.object_key,content_type:item.content_type,bytesBase64:bytesToBase64(bytes)})}}
    const body=JSON.stringify(out);if(body.length>55*1024*1024)return response({error:'Backup exceeds the supported 55 MB JSON limit. Export media in smaller groups.'},413);
    await log(env,admin,'backup_exported','cms',`${mode}; ${out.tables.media?.length||0} media metadata records; ${out.mediaFiles.length} binaries`);
    return new Response(body,{headers:{'Content-Type':'application/json; charset=utf-8','Content-Disposition':`attachment; filename="calculatorshub-cms-${mode}-backup.json"`,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}})
  }
  if(path==='/api/cms/backup/restore'&&request.method==='POST'){
    if(!requireRole(admin))return response({error:'Administrator permission required.'},403);if(!env.CMS_MEDIA)return response({error:'R2 bucket is required for full restore.'},503);let d;try{d=await readJson(request,60*1024*1024)}catch(e){return response({error:e.message||'Invalid backup.'},413)}
    if(d.format==='calculatorshub-cms-database-backup-v1'){
      if(!d.tables||typeof d.tables!=='object'||!Array.isArray(d.tables.media))return response({error:'Database backup is incomplete or malformed.'},400);
      if(!env.CMS_MEDIA)return response({error:'CMS_MEDIA is required to validate media references before database restore.'},503);
      const mediaFiles=[];try{for(const item of d.tables.media){const object=await env.CMS_MEDIA.get(item.object_key);if(!object)throw new Error('R2 object missing for '+item.object_key);const bytes=new Uint8Array(await object.arrayBuffer());if(bytes.byteLength!==Number(item.size))throw new Error('R2 object size mismatch for '+item.object_key);if(item.checksum&&await digestBytes(bytes)!==item.checksum)throw new Error('R2 object checksum mismatch for '+item.object_key);mediaFiles.push({object_key:item.object_key,content_type:item.content_type,bytesBase64:bytesToBase64(bytes)})}}catch(e){return response({error:'Database-only restore cannot proceed because its media references are not available in the current R2 bucket: '+e.message},409)}
      d.format='calculatorshub-cms-backup-v2';d.mediaFiles=mediaFiles;
    }
    if(d.format==='calculatorshub-cms-media-backup-v1'){
      if(!env.CMS_MEDIA||!d.tables||!Array.isArray(d.tables.media)||!Array.isArray(d.mediaFiles))return response({error:'Media backup is incomplete or R2 is unavailable.'},400);
      if(d.tables.media.length!==d.mediaFiles.length)return response({error:'Media metadata and binary file counts do not match.'},400);
      const byKey=new Map(),prior=new Map();let total=0;try{for(const file of d.mediaFiles){if(!/^cms\/[a-f0-9]{24}\.(png|jpg|jpeg|webp|gif)$/i.test(file.object_key||'')||!/^image\/(png|jpeg|webp|gif)$/.test(file.content_type||'')||byKey.has(file.object_key))throw new Error('Invalid or duplicate media object.');const bytes=base64ToBytes(file.bytesBase64);if(bytes.length>8*1024*1024)throw new Error('A media file exceeds 8 MB.');total+=bytes.length;if(total>40*1024*1024)throw new Error('Media backup exceeds 40 MB.');const head=bytes.subarray(0,12),type=file.content_type,valid=type==='image/png'?head[0]===137&&head[1]===80&&head[2]===78&&head[3]===71:type==='image/jpeg'?head[0]===255&&head[1]===216&&head[2]===255:type==='image/gif'?String.fromCharCode(...head.slice(0,3))==='GIF':type==='image/webp'?String.fromCharCode(...head.slice(0,4))==='RIFF'&&String.fromCharCode(...head.slice(8,12))==='WEBP':false;if(!valid)throw new Error('Media signature does not match declared MIME type.');const meta=d.tables.media.find(m=>m.object_key===file.object_key);if(!meta||! /^[a-f0-9]{24}$/.test(meta.id||'')||file.object_key!==`cms/${meta.id}.${String(file.object_key).split('.').pop()}`||typeof meta.filename!=='string'||meta.filename.length>180||typeof meta.alt_text!=='string'||meta.alt_text.length>300||Number(meta.size)!==bytes.length||meta.content_type!==type)throw new Error('Media metadata does not match binary content.');if(meta.checksum&&meta.checksum!==await digestBytes(bytes))throw new Error('Media checksum mismatch.');byKey.set(file.object_key,{meta,bytes})}}catch(e){return response({error:'Media backup validation failed: '+e.message},400)}if(byKey.size>900)return response({error:'Media-only restore exceeds the 900-record atomic D1 batch limit. Split the media backup into smaller files.'},413);
      try{for(const [key,{bytes,meta}]of byKey){const old=await env.CMS_MEDIA.get(key);prior.set(key,old?{bytes:new Uint8Array(await old.arrayBuffer()),contentType:old.httpMetadata?.contentType||'application/octet-stream'}:null);await env.CMS_MEDIA.put(key,bytes,{httpMetadata:{contentType:meta.content_type}})}const statements=[...d.tables.media.map(m=>env.CMS_DB.prepare('INSERT INTO media(id,object_key,filename,content_type,size,alt_text,checksum,created_at,updated_at) VALUES(?,?,?,?,?,?,?,COALESCE(?,CURRENT_TIMESTAMP),COALESCE(?,CURRENT_TIMESTAMP)) ON CONFLICT(id) DO UPDATE SET object_key=excluded.object_key,filename=excluded.filename,content_type=excluded.content_type,size=excluded.size,alt_text=excluded.alt_text,checksum=excluded.checksum,updated_at=CURRENT_TIMESTAMP').bind(m.id,m.object_key,m.filename,m.content_type,m.size,m.alt_text||'',m.checksum||null,m.created_at||null,m.updated_at||null))];if(statements.length)await env.CMS_DB.batch(statements)}catch(e){const rollbackFailures=await compensateR2(env.CMS_MEDIA,prior);return response({error:rollbackFailures.length?'Media restore failed and R2 compensation was incomplete; manual recovery is required.':'Media restore failed; previous R2 objects were restored.',rollbackFailures,cause:String(e?.message||'Restore error').slice(0,200)},500)}
      await log(env,admin,'media_backup_restored','media',`${byKey.size} objects`);return response({success:true,restoredMedia:byKey.size,mode:'media-only'});
    }
    if(d.format!=='calculatorshub-cms-backup-v2'||!d.tables||typeof d.tables!=='object'||!Array.isArray(d.mediaFiles))return response({error:'Unsupported backup. Use a valid full v2 or database-only backup.'},400);const restoreMode=d.restoreMode==='replace'?'replace':'merge';
    const allowed={admins:['id','username','role','is_active','created_at','updated_at'],pages:['path','title','description','content_html','seo_json','status','scheduled_at','updated_at'],redirects:['id','source_path','destination','status_code','active','created_at','updated_at'],settings:['key','value','updated_at'],media:['id','object_key','filename','content_type','size','alt_text','checksum','created_at','updated_at'],blog_posts:['id','slug','title','excerpt','content_html','status','seo_json','published_at','scheduled_at','created_by','created_at','updated_at'],categories:['id','name','slug','description','seo_title','meta_description','status','created_at','updated_at'],content_revisions:['id','content_type','content_id','snapshot_json','created_by','created_at'],activity_logs:['id','admin_id','action','target','details','created_at'],backup_records:['id','filename','size','created_by','created_at'],calculator_categories:['calculator_slug','category_id','created_at']};
    const tables=d.tables;if(!Array.isArray(tables.calculator_categories))tables.calculator_categories=calculatorCatalog.map(c=>({calculator_slug:c.slug,category_id:'seed-'+c.categorySlug,created_at:null}));for(const [table,cols]of Object.entries(allowed)){if(!Array.isArray(tables[table]))return response({error:`Backup is incomplete: ${table} records are missing.`},400);const rows=tables[table];if(rows.length>5000)return response({error:`Backup has too many ${table} records.`},400);for(const row of rows){if(!row||typeof row!=='object'||Array.isArray(row))return response({error:'Malformed backup record.'},400);if(table==='pages'&&(!cleanPath(row.path)||!String(row.title||'').trim()||!['draft','published'].includes(row.status)))return response({error:'Backup contains an invalid page.'},400);if(table==='blog_posts'&&(!validSlug(row.slug)||!String(row.title||'').trim()||!['draft','published'].includes(row.status)))return response({error:'Backup contains an invalid blog post.'},400);if(table==='categories'&&(!validSlug(row.slug)||!String(row.name||'').trim()||!['active','inactive'].includes(row.status)))return response({error:'Backup contains an invalid category.'},400);if(table==='categories'&&ORIGINAL_CATEGORY_DATA.has(row.slug)){const original=ORIGINAL_CATEGORY_DATA.get(row.slug);if(row.id!=='seed-'+row.slug||row.name!==original.name||row.description!==original.description||row.status!=='active')return response({error:'Backup attempts to change a protected original category.'},409)}if(table==='content_revisions'&&(!['page','blog'].includes(row.content_type)||!row.content_id||typeof row.snapshot_json!=='string'))return response({error:'Backup contains an invalid revision.'},400);if(table==='media'&&(!/^[a-f0-9]{24}$/.test(row.id||'')||!new RegExp('^cms/'+row.id+'\\.(png|jpg|jpeg|webp|gif)$','i').test(row.object_key||'')||!/^image\/(png|jpeg|webp|gif)$/.test(row.content_type||'')||!Number.isInteger(Number(row.size))||Number(row.size)<1||Number(row.size)>8*1024*1024||typeof row.filename!=='string'||row.filename.length>180||typeof row.alt_text!=='string'||row.alt_text.length>300))return response({error:'Backup contains invalid media metadata.'},400);if(table==='admins'&&(!/^[a-zA-Z0-9._-]{3,40}$/.test(row.username||'')||!['admin','editor','seo'].includes(row.role)))return response({error:'Backup contains invalid administrator recovery metadata.'},400);if(table==='calculator_categories'&&(!CALCULATOR_INDEX.has(row.calculator_slug)||!String(row.category_id||'').trim()))return response({error:'Backup contains an invalid calculator/category assignment.'},400)}}
    for(const original of ORIGINAL_CATEGORY_DATA.values()){if(!(tables.categories||[]).some(c=>c.slug===original.slug&&c.id==='seed-'+original.slug))return response({error:'Backup is missing a protected original category: '+original.slug},400)}
    const categoryIds=new Set((tables.categories||[]).map(c=>c.id));for(const row of tables.calculator_categories){if(!categoryIds.has(row.category_id))return response({error:'Backup calculator assignment references a missing category.'},400);const category=(tables.categories||[]).find(c=>c.id===row.category_id);if(category&&ORIGINAL_CATEGORY_SLUGS.has(category.slug)&&row.category_id!=='seed-'+CALCULATOR_INDEX.get(row.calculator_slug).categorySlug)return response({error:'Backup attempts to change an original calculator/category assignment.'},409)}
    for(const calc of calculatorCatalog){if(!tables.calculator_categories.some(row=>row.calculator_slug===calc.slug&&row.category_id==='seed-'+calc.categorySlug))return response({error:'Backup is missing a protected original calculator/category assignment: '+calc.slug},400)}
    const fileByKey=new Map();let totalBytes=0;try{for(const file of d.mediaFiles){if(!/^cms\/[a-f0-9]+\.(png|jpg|jpeg|webp|gif)$/i.test(file.object_key||'')||!/^image\/(png|jpeg|webp|gif)$/.test(file.content_type||'')||fileByKey.has(file.object_key))throw new Error('Invalid or duplicate R2 media object.');const bytes=base64ToBytes(file.bytesBase64);if(bytes.length>8*1024*1024)throw new Error('An R2 media file exceeds 8 MB.');const ext=String(file.object_key).split('.').pop().toLowerCase(),expectedExt=file.content_type==='image/jpeg'?['jpg','jpeg']:[file.content_type.split('/')[1]];if(!expectedExt.includes(ext))throw new Error('R2 media file extension does not match MIME type.');totalBytes+=bytes.length;if(totalBytes>40*1024*1024)throw new Error('Backup media exceeds 40 MB.');const head=bytes.subarray(0,12),type=file.content_type,valid=type==='image/png'?head[0]===137&&head[1]===80&&head[2]===78&&head[3]===71:type==='image/jpeg'?head[0]===255&&head[1]===216&&head[2]===255:type==='image/gif'?String.fromCharCode(...head.slice(0,3))==='GIF':type==='image/webp'?String.fromCharCode(...head.slice(0,4))==='RIFF'&&String.fromCharCode(...head.slice(8,12))==='WEBP':false;if(!valid)throw new Error('Media bytes do not match declared MIME type.');const metadata=(tables.media||[]).find(x=>x.object_key===file.object_key);if(!metadata||Number(metadata.size)!==bytes.length||metadata.content_type!==file.content_type)throw new Error('Media metadata does not match D1 record.');if(metadata.checksum&&metadata.checksum!==await digestBytes(bytes))throw new Error('Media checksum does not match D1 metadata.');fileByKey.set(file.object_key,{file,bytes})}}catch(e){return response({error:'Backup validation failed: '+e.message},400)}
    const metadataKeys=new Set((tables.media||[]).map(x=>x.object_key));if(metadataKeys.size!==fileByKey.size||[...metadataKeys].some(k=>!fileByKey.has(k)))return response({error:'Backup media metadata and R2 binary objects do not match.'},400);
    const statements=[],adminIdMap=new Map();if(restoreMode==='replace'){for(const table of ['blog_posts','content_revisions','activity_logs','pages','redirects','settings','media','calculator_categories','categories','backup_records'])statements.push(env.CMS_DB.prepare(`DELETE FROM ${table}`));}
    for(const row of(tables.admins||[])){const existing=await env.CMS_DB.prepare('SELECT id FROM admins WHERE id=? OR username=?').bind(row.id,row.username).first();if(existing){adminIdMap.set(row.id,existing.id);const role=existing.id===admin.id?'admin':row.role;statements.push(env.CMS_DB.prepare('UPDATE admins SET role=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(role,existing.id));}else{adminIdMap.set(row.id,row.id);const salt=randomId(16),hash=await passwordHash(randomId(32),salt);statements.push(env.CMS_DB.prepare('INSERT INTO admins(id,username,password_hash,password_salt,role,is_active) VALUES(?,?,?,?,?,0)').bind(row.id,row.username,hash,salt,row.role));}}
    for(const [table,cols]of Object.entries(allowed)){if(table==='admins')continue;if(table==='calculator_categories'){for(const row of(tables[table]||[]))statements.push(env.CMS_DB.prepare('INSERT OR IGNORE INTO calculator_categories(calculator_slug,category_id,created_at) VALUES(?,?,COALESCE(?,CURRENT_TIMESTAMP))').bind(row.calculator_slug,row.category_id,row.created_at||null));continue;}for(const original of(tables[table]||[])){const row={...original};if(row.created_by&&adminIdMap.has(row.created_by))row.created_by=adminIdMap.get(row.created_by);if(row.admin_id&&adminIdMap.has(row.admin_id))row.admin_id=adminIdMap.get(row.admin_id);const primary=table==='pages'?'path':table==='settings'?'key':'id';if(!row[primary])continue;const values=cols.map(c=>row[c]??null);const updates=cols.filter(c=>c!==primary).map(c=>`${c}=excluded.${c}`).join(',');statements.push(env.CMS_DB.prepare(`INSERT INTO ${table}(${cols.join(',')}) VALUES(${cols.map(()=>'?').join(',')}) ON CONFLICT(${primary}) DO UPDATE SET ${updates}`).bind(...values))}}
    if(statements.length>900)return response({error:'Backup contains too many records for one atomic D1 restore batch (maximum 900 rows). Export smaller scoped backups or use a maintenance-window migration.'},413);
    const priorObjects=new Map();try{for(const [key,{file,bytes}]of fileByKey){const old=await env.CMS_MEDIA.get(key);priorObjects.set(key,old?{bytes:new Uint8Array(await old.arrayBuffer()),contentType:old.httpMetadata?.contentType||'application/octet-stream'}:null);await env.CMS_MEDIA.put(key,bytes,{httpMetadata:{contentType:file.content_type}})}if(statements.length)await env.CMS_DB.batch(statements)}catch(e){const rollbackFailures=await compensateR2(env.CMS_MEDIA,priorObjects);return response({error:rollbackFailures.length?'Restore failed and R2 compensation was incomplete; manual recovery is required.':'Restore failed; previous R2 objects were restored where applicable.',rollbackFailures,cause:String(e?.message||'Restore error').slice(0,200)},500)}
    let orphanedR2Objects=0,r2CleanupComplete=restoreMode!=='replace';if(restoreMode==='replace'&&typeof env.CMS_MEDIA.list==='function'){try{let cursor;do{const page=await env.CMS_MEDIA.list({prefix:'cms/',cursor});for(const object of(page.objects||[])){if(!fileByKey.has(object.key)){await env.CMS_MEDIA.delete(object.key);orphanedR2Objects++}}cursor=page.truncated?page.cursor:undefined}while(cursor);r2CleanupComplete=true}catch{r2CleanupComplete=false}}
    try{await log(env,admin,'backup_restored','cms',`${statements.length} D1 statements; ${fileByKey.size} R2 objects; mode ${restoreMode}`)}catch{}return response({success:true,restoreMode,restoredRecords:statements.length,restoredMedia:fileByKey.size,orphanedR2Objects,r2CleanupComplete,administratorRecovery:'Existing passwords and active sessions preserved; newly restored accounts are disabled and must be reset by an active administrator.'})
  }
  if(path.startsWith('/api/cms/media/')&&request.method==='PUT'){
    if(!requireRole(admin,['admin','editor']))return response({error:'Editor permission required.'},403);if(!env.CMS_MEDIA)return response({error:'R2 bucket is not configured.'},503);if(Number(request.headers.get('Content-Length')||0)>9*1024*1024)return response({error:'Upload request is too large.'},413);
    const id=path.split('/').pop(),uploadRequest=await boundedRequest(request,9*1024*1024),form=await uploadRequest.formData(),file=form.get('file');if(!file||typeof file.arrayBuffer!=='function'||file.size>8*1024*1024)return response({error:'Choose an image up to 8 MB.'},400);if(!/^image\/(png|jpeg|webp|gif)$/.test(file.type))return response({error:'Only PNG, JPEG, WebP and GIF images are accepted.'},415);
    const row=await env.CMS_DB.prepare('SELECT object_key FROM media WHERE id=?').bind(id).first();if(!row)return response({error:'Media item not found.'},404);const bytes=await file.arrayBuffer(),head=new Uint8Array(bytes.slice(0,12));const valid=file.type==='image/png'?head[0]===137&&head[1]===80&&head[2]===78&&head[3]===71:file.type==='image/jpeg'?head[0]===255&&head[1]===216&&head[2]===255:file.type==='image/gif'?String.fromCharCode(...head.slice(0,3))==='GIF':file.type==='image/webp'?String.fromCharCode(...head.slice(0,4))==='RIFF'&&String.fromCharCode(...head.slice(8,12))==='WEBP':false;if(!valid)return response({error:'Image bytes do not match the declared file type.'},415);
    const checksum=await digestBytes(bytes),duplicate=await env.CMS_DB.prepare('SELECT id FROM media WHERE checksum=? AND id<>?').bind(checksum,id).first();if(duplicate)return response({error:'An identical image already exists in the media library.',duplicateId:duplicate.id},409);await env.CMS_MEDIA.put(row.object_key,bytes,{httpMetadata:{contentType:file.type}});await env.CMS_DB.prepare('UPDATE media SET filename=?,content_type=?,size=?,alt_text=?,checksum=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(String(file.name).slice(0,180),file.type,file.size,String(form.get('alt')||'').slice(0,300),checksum,id).run();await log(env,admin,'media_replaced',id);return response({success:true});
  }
  if(path.startsWith('/api/cms/media/')&&request.method==='PATCH'){if(!requireRole(admin,['admin','editor']))return response({error:'Editor permission required.'},403);const id=path.split('/').pop(),d=await readJson(request),alt=sanitizeText(d.alt_text,300),filename=sanitizeText(d.filename,180),row=await env.CMS_DB.prepare('SELECT id FROM media WHERE id=?').bind(id).first();if(!row)return response({error:'Media item not found.'},404);await env.CMS_DB.prepare('UPDATE media SET alt_text=?,filename=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(alt,filename||'image',id).run();await log(env,admin,'media_updated',id);return response({success:true})}
  if(path.startsWith('/api/cms/redirects/')&&request.method==='PATCH'){if(!requireRole(admin,['admin','seo']))return response({error:'SEO manager permission required.'},403);const id=path.split('/').pop(),d=await readJson(request);if(d.active!==undefined)await env.CMS_DB.prepare('UPDATE redirects SET active=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(d.active?1:0,id).run();await log(env,admin,'redirect_toggled',id,String(d.active));return response({success:true})}
  return response({error:'Not found.'},404);
}
function updateMeta(html, name, attr, value) {
  const escaped=String(value??'').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
  const re=new RegExp(`<meta\\s+${attr}=["']${name}["'][^>]*>`,`i`);
  const tag=`<meta ${attr}="${name}" content="${escaped}">`;
  return re.test(html)?html.replace(re,tag):html.replace('</head>',`${tag}</head>`);
}
async function applyPublicCms(request, env, assetResponse) {
  if(!env.CMS_DB) return assetResponse;
  const url=new URL(request.url),path=cleanPath(url.pathname); if(!path)return assetResponse;
  if(!url.pathname.includes('.')){const redirect=await env.CMS_DB.prepare('SELECT destination,status_code FROM redirects WHERE source_path=? AND active=1').bind(path).first();if(redirect)return Response.redirect(new URL(redirect.destination,url.origin),Number(redirect.status_code));}
  if(path==='/blog/') assetResponse=await addBlogListing(request,env,assetResponse);
  let page=await env.CMS_DB.prepare('SELECT * FROM pages WHERE path=?').bind(path).first();
  if(page&&page.status!=='published') {if(page.scheduled_at){const history=await env.CMS_DB.prepare("SELECT snapshot_json FROM content_revisions WHERE content_type='page' AND content_id=? ORDER BY created_at DESC LIMIT 100").bind(path).all();let previous=null;for(const r of(history.results||[])){const snap=safeJson(r.snapshot_json);if(snap.status==='published'){previous=snap;break}}if(previous)page={...page,...previous,status:'published',scheduled_at:null};else page=null;}else return new Response('Not found',{status:404,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}})}
  if(assetResponse.status===404&&page&&page.status==='published'&&page.content_html){const base=await env.ASSETS.fetch(new Request(new URL('/',request.url),request));if(base.status===200&&(base.headers.get('Content-Type')||'').includes('text/html')){let baseHtml=await base.text();const cleanContent=await sanitizeHtml(page.content_html);baseHtml=baseHtml.replace(/(<main\b[^>]*>)[\s\S]*?(<\/main>)/i,`$1${cleanContent}$2`);assetResponse=new Response(baseHtml,{status:200,headers:base.headers});}}
  if(assetResponse.status===404&&path.startsWith('/categories/')&&path.split('/').filter(Boolean).length===2){const slug=path.split('/').filter(Boolean)[1],category=await env.CMS_DB.prepare("SELECT name,slug,description,seo_title,meta_description,status FROM categories WHERE slug=? AND status='active'").bind(slug).first();if(category){const template=await env.ASSETS.fetch(new Request(new URL('/categories/construction/',request.url),request));if(template.status===200){let generated=await template.text();const categoryTitle=category.seo_title||category.name+' Calculators | CalculatorsHub',categoryDescription=category.meta_description||category.description,categoryCanonical=new URL('/categories/'+category.slug+'/',request.url).href;generated=generated.replace(/<title>[\s\S]*?<\/title>/i,`<title>${escapeHtml(categoryTitle)}</title>`);generated=updateMeta(generated,'description','name',categoryDescription);generated=updateMeta(generated,'og:title','property',categoryTitle);generated=updateMeta(generated,'og:description','property',categoryDescription);generated=updateMeta(generated,'og:url','property',categoryCanonical);generated=updateMeta(generated,'twitter:title','name',categoryTitle);generated=updateMeta(generated,'twitter:description','name',categoryDescription);generated=generated.replace(/<link\s+rel=["']canonical["'][^>]*>/i,`<link rel="canonical" href="${escapeAttr(categoryCanonical)}">`);generated=generated.replace(/<h1[^>]*>[\s\S]*?<\/h1>/i,`<h1>${escapeHtml(category.name)} Calculators</h1>`);const hero=generated.match(/<section class=["']page-hero["'][\s\S]*?<\/section>/i)?.[0];if(hero){const paragraphs=[...hero.matchAll(/<p[^>]*>[\s\S]*?<\/p>/gi)].map(m=>m[0]);if(paragraphs[0])generated=generated.replace(paragraphs[0],`<p>${escapeHtml(category.description)}</p>`);if(paragraphs[1])generated=generated.replace(paragraphs[1],'<p class="muted">No calculators are assigned to this category yet.</p>')}const assignedRows=await env.CMS_DB.prepare('SELECT calculator_slug FROM calculator_categories WHERE category_id=(SELECT id FROM categories WHERE slug=?) ORDER BY calculator_slug').bind(slug).all();const assigned=(assignedRows.results||[]).map(r=>CALCULATOR_INDEX.get(r.calculator_slug)).filter(Boolean);const heroUpdated=generated.match(/<section class=["']page-hero["'][\s\S]*?<\/section>/i)?.[0];if(heroUpdated){const heroParagraphs=[...heroUpdated.matchAll(/<p[^>]*>[\s\S]*?<\/p>/gi)].map(m=>m[0]);if(heroParagraphs[1])generated=generated.replace(heroParagraphs[1],`<p class="muted">Browse ${assigned.length} calculators in this category.</p>`)}const cardHtml=assigned.map(c=>{const icon=c.category==='Construction'?'⌂':c.category==='Math'?'∑':c.category==='Health'?'♡':c.category==='Food'?'♨':'⇄';return `<a class="calculator-card" data-cat="${escapeAttr(c.categorySlug)}" href="/calculators/${encodeURIComponent(c.slug)}/"><span class="card-icon" aria-hidden="true">${icon}</span><span class="card-category">${escapeHtml(c.category)}</span><h3>${escapeHtml(c.name)}</h3><p>${escapeHtml(c.description||'')}</p><span class="card-link">Open calculator <span aria-hidden="true">→</span></span></a>`}).join('');generated=generated.replace(/(<div class=["']calculator-grid["']>)[\s\S]*?(<\/div>)/i,`$1${cardHtml||'<p class="muted">No calculators are assigned to this category yet.</p>'}$2`);generated=generated.replace(/<h2>About [^<]+ calculations<\/h2>/i,`<h2>About ${escapeHtml(category.name.toLowerCase())} calculations</h2>`);generated=generated.replace(/<div class=["']faq-list["']>[\s\S]*?<\/div>/i,`<div class="faq-list"><details><summary>Which calculators are included?</summary><p>${assigned.length?`${assigned.length} calculators are assigned to this category.`:'No calculators have been assigned to this category yet.'}</p></details></div>`);const related=await env.CMS_DB.prepare("SELECT name,slug FROM categories WHERE status='active' AND slug<>? ORDER BY name").bind(slug).all();const relatedLinks=(related.results||[]).map(c=>`<a href="/categories/${encodeURIComponent(c.slug)}/">${escapeHtml(c.name)}</a>`).join('');generated=generated.replace(/(<div class=["']inline-links["']>)[\s\S]*?(<\/div>)/i,`$1${relatedLinks}$2`);generated=updateCategoryBreadcrumb(generated,category,url.origin);assetResponse=new Response(generated,{status:200,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}})}}}
  if(assetResponse.status!==200||!(assetResponse.headers.get('Content-Type')||'').toLowerCase().includes('text/html'))return assetResponse;
  const headers=new Headers(assetResponse.headers);headers.delete('Content-Length');headers.delete('Content-Encoding');headers.delete('ETag');headers.set('Cache-Control','no-store');let html=await assetResponse.text();
  if(path==='/categories/' || path.startsWith('/categories/')) {
    const slug=path.split('/').filter(Boolean)[1]||'';const rows=await env.CMS_DB.prepare("SELECT name,slug,description,seo_title,meta_description,status FROM categories WHERE status='active' ORDER BY name").all();const categories=rows.results||[];
    if(slug){const category=categories.find(c=>c.slug===slug);if(!category)return new Response('Not found',{status:404,headers:{'Cache-Control':'no-store'}});if(category.seo_title){html=html.replace(/<title>[\s\S]*?<\/title>/i,`<title>${escapeHtml(category.seo_title)}</title>`);html=updateMeta(html,'og:title','property',category.seo_title);html=updateMeta(html,'twitter:title','name',category.seo_title)}if(category.meta_description){html=updateMeta(html,'description','name',category.meta_description);html=updateMeta(html,'og:description','property',category.meta_description);html=updateMeta(html,'twitter:description','name',category.meta_description)}const h1=html.match(/<h1[^>]*>[\s\S]*?<\/h1>/i)?.[0];if(h1)html=html.replace(h1,`<h1>${escapeHtml(category.name)} Calculators</h1>`);const intro=html.match(/<section class=[\"']page-hero[\"'][\s\S]*?<p[^>]*>[\s\S]*?<\/p>/i)?.[0];if(intro){const p=intro.match(/<p[^>]*>[\s\S]*?<\/p>/i)?.[0];if(p)html=html.replace(p,`<p>${escapeHtml(category.description)}</p>`);}}
    else {const re=/<section class=["']category-group["'][^>]*>[\s\S]*?<\/section>/gi,existing=new Set(),groups=[];for(const match of html.matchAll(re)){const block=match[0],slug=block.match(/href=["']\/categories\/([^\/"']+)\/?["']/i)?.[1],category=categories.find(c=>c.slug===slug);if(!category)continue;existing.add(category.slug);let updated=block;updated=updated.replace(/<h2[^>]*>[\s\S]*?<\/h2>/i,`<h2><a href="/categories/${encodeURIComponent(category.slug)}/">${escapeHtml(category.name)} calculators</a></h2>`);updated=updated.replace(/<p[^>]*>[\s\S]*?<\/p>/i,`<p>${escapeHtml(category.description)}</p>`);groups.push(updated)}for(const category of categories){if(!existing.has(category.slug)){const assignedRows=await env.CMS_DB.prepare('SELECT calculator_slug FROM calculator_categories WHERE category_id=(SELECT id FROM categories WHERE slug=?) ORDER BY calculator_slug').bind(category.slug).all();const assigned=(assignedRows.results||[]).map(r=>CALCULATOR_INDEX.get(r.calculator_slug)).filter(Boolean);const cards=assigned.map(c=>`<a class="calculator-card" data-cat="${escapeAttr(c.categorySlug)}" href="/calculators/${encodeURIComponent(c.slug)}/"><span class="card-icon" aria-hidden="true">${c.category==='Construction'?'⌂':c.category==='Math'?'∑':c.category==='Health'?'♡':c.category==='Food'?'♨':'⇄'}</span><span class="card-category">${escapeHtml(c.category)}</span><h3>${escapeHtml(c.name)}</h3><p>${escapeHtml(c.description||'')}</p><span class="card-link">Open calculator <span aria-hidden="true">→</span></span></a>`).join('');groups.push(`<section class="category-group"><h2><a href="/categories/${encodeURIComponent(category.slug)}/">${escapeHtml(category.name)} calculators</a></h2><p>${escapeHtml(category.description)}</p><div class="calculator-grid">${cards||'<p class="muted">No calculators are assigned to this category yet.</p>'}</div></section>`);}}let index=0;html=html.replace(re,()=>groups[index++]||'');if(groups.length>index){const closing=html.lastIndexOf('</div></section>');if(closing>=0)html=html.slice(0,closing)+groups.slice(index).join('')+html.slice(closing)}}
  }
  if(page){
    html=html.replace(/<title>[\s\S]*?<\/title>/i,`<title>${escapeHtml(page.title)}</title>`);
    html=updateMeta(html,'description','name',page.description);const seo=safeJson(page.seo_json);
    const canonical=String(seo.canonical||url.origin+path);html=html.replace(/<link\s+rel=["']canonical["'][^>]*>/i,`<link rel="canonical" href="${escapeAttr(canonical)}">`);
    const currentRobots=html.match(/<meta\s+name=["']robots["']\s+content=["']([^"']*)/i)?.[1]||'index, follow';const robots=String(seo.robots||currentRobots);
    html=updateMeta(html,'robots','name',robots);html=updateMeta(html,'googlebot','name',robots);
    if(seo.ogTitle)html=updateMeta(html,'og:title','property',seo.ogTitle);if(seo.ogDescription)html=updateMeta(html,'og:description','property',seo.ogDescription);if(seo.ogImage)html=updateMeta(html,'og:image','property',seo.ogImage);
    if(seo.twitterTitle)html=updateMeta(html,'twitter:title','name',seo.twitterTitle);if(seo.twitterDescription)html=updateMeta(html,'twitter:description','name',seo.twitterDescription);if(seo.twitterImage)html=updateMeta(html,'twitter:image','name',seo.twitterImage);if(seo.twitterCard)html=updateMeta(html,'twitter:card','name',seo.twitterCard);
    if(seo.metaTags&&Array.isArray(seo.metaTags))for(const tag of seo.metaTags.slice(0,20)){if(!tag||!['name','property'].includes(tag.kind)||!['author','application-name','theme-color','og:type','og:site_name','article:published_time','article:modified_time'].includes(tag.key||''))continue;html=updateMeta(html,tag.key,tag.kind,String(tag.content||'').slice(0,500))}
    if(Array.isArray(seo.hreflang))for(const item of seo.hreflang.slice(0,20)){if(item&&/^[a-zA-Z]{2,3}(?:-[a-zA-Z0-9]{2,8})*$/.test(item.lang||'')&&/^https:\/\//i.test(item.url||''))html=html.replace('</head>',`<link rel="alternate" hreflang="${escapeAttr(item.lang)}" href="${escapeAttr(item.url)}"></head>`)}
    if(page.content_html&&!path.startsWith('/calculators/')){const cleanContent=await sanitizeHtml(page.content_html);html=html.replace(/(<main\b[^>]*>)[\s\S]*?(<\/main>)/i,`$1${cleanContent}$2`);}
    if(seo.jsonLd){try{const data=JSON.parse(seo.jsonLd);html=html.replace('</head>',`<script type="application/ld+json">${JSON.stringify(data).replace(/</g,'\\u003c')}</script></head>`)}catch{}}
  }
  const settingRows=await env.CMS_DB.prepare('SELECT key,value FROM settings').all();const settings={};for(const row of(settingRows.results||[])){try{settings[row.key]=JSON.parse(row.value)}catch{settings[row.key]=row.value}}
  if(typeof settings.headerHtml==='string'&&settings.headerHtml){const cleanHeader=await sanitizeHtml(settings.headerHtml);html=html.replace(/(<header\b[^>]*>[\s\S]*?)(<\/header>)/i,`$1${cleanHeader}$2`);}
  if(typeof settings.footerHtml==='string'&&settings.footerHtml){const cleanFooter=await sanitizeHtml(settings.footerHtml);html=html.replace(/(<footer\b[^>]*>[\s\S]*?)(<\/footer>)/i,`$1${cleanFooter}$2`);}
  if(typeof settings.gscVerification==='string'&&settings.gscVerification)html=updateMeta(html,'google-site-verification','name',settings.gscVerification.slice(0,200));
  if(typeof settings.siteName==='string'&&settings.siteName)html=updateMeta(html,'og:site_name','property',settings.siteName);
  if(typeof settings.socialImage==='string'&&settings.socialImage&&!(page&&safeJson(page.seo_json).ogImage))html=updateMeta(html,'og:image','property',settings.socialImage);
  if(Array.isArray(settings.hreflang))for(const item of settings.hreflang.slice(0,20)){if(item&&/^[a-zA-Z]{2,3}(?:-[a-zA-Z0-9]{2,8})*$/.test(item.lang||'')&&/^https:\/\//i.test(item.url||''))html=html.replace('</head>',`<link rel="alternate" hreflang="${escapeAttr(item.lang)}" href="${escapeAttr(item.url)}"></head>`)}
  if(typeof settings.gaMeasurementId==='string'&&/^G-[A-Z0-9]{5,20}$/.test(settings.gaMeasurementId)){const id=settings.gaMeasurementId;html=html.replace('</head>',`<script async src="https://www.googletagmanager.com/gtag/js?id=${id}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${id}');</script></head>`);const csp=headers.get('Content-Security-Policy');if(csp){const add=(directive,values)=>{const re=new RegExp(`(^|;)\\s*${directive}\\s+([^;]*)`,'i');if(re.test(csp))return csp.replace(re,(all,sep,src)=>`${sep}${directive} ${src} ${values}`);return csp+`; ${directive} ${values}`};let next=add('script-src','https://www.googletagmanager.com');next=next.replace(/connect-src ([^;]*)/i,'connect-src $1 https://www.google-analytics.com https://region1.google-analytics.com').replace(/img-src ([^;]*)/i,'img-src $1 https://www.google-analytics.com');headers.set('Content-Security-Policy',next)}}
  if(env.PUBLIC_ALLOW_INDEXING!=='true'){html=updateMeta(html,'robots','name','noindex, nofollow');html=updateMeta(html,'googlebot','name','noindex, nofollow');}
  return new Response(html,{status:assetResponse.status,headers});
}
function escapeHtml(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
function escapeAttr(s){return escapeHtml(s).replace(/"/g,'&quot;');}
function updateCategoryBreadcrumb(html,category,origin){return html.replace(/(<script[^>]*type=["']application\/ld\+json["'][^>]*>)([\s\S]*?)(<\/script>)/i,(all,open,json,close)=>{try{const data=JSON.parse(json);if(Array.isArray(data.itemListElement)&&data.itemListElement.length){const item=data.itemListElement[data.itemListElement.length-1];item.name=category.name;item.item=new URL('/categories/'+category.slug+'/',origin).href;}return open+JSON.stringify(data).replace(/</g,'\\u003c')+close}catch{return all}})}


async function renderBlogPost(request,env,slug){
  let post=await env.CMS_DB.prepare("SELECT * FROM blog_posts WHERE slug=? AND status='published'").bind(slug).first();
  if(!post){const draft=await env.CMS_DB.prepare("SELECT * FROM blog_posts WHERE slug=? AND status='draft' AND scheduled_at IS NOT NULL").bind(slug).first();if(draft){const history=await env.CMS_DB.prepare("SELECT snapshot_json FROM content_revisions WHERE content_type='blog' AND content_id=? ORDER BY created_at DESC LIMIT 100").bind(draft.id).all();for(const r of(history.results||[])){const snap=safeJson(r.snapshot_json);if(snap.status==='published'&&snap.slug===slug){post={...draft,...snap,status:'published'};break}}}}
  if(!post){const history=await env.CMS_DB.prepare("SELECT snapshot_json FROM content_revisions WHERE content_type='blog' AND snapshot_json LIKE ? ORDER BY created_at DESC LIMIT 100").bind(`%\"slug\":\"${slug}\"%`).all();for(const r of(history.results||[])){const snap=safeJson(r.snapshot_json);if(snap.status==='published'&&snap.slug===slug){post=snap;break}}}
  if(!post)return new Response('Not found',{status:404});
  const base=await env.ASSETS.fetch(new Request(new URL('/blog/',request.url),request));if(base.status!==200)return new Response('Blog template unavailable',{status:503});
  const seo=safeJson(post.seo_json),title=seo.title||post.title,description=seo.description||post.excerpt||'',content=await sanitizeHtml(post.content_html||'');let html=await base.text();
  html=html.replace(/<title>[\s\S]*?<\/title>/i,`<title>${escapeHtml(title)} | CalculatorsHub</title>`);html=updateMeta(html,'description','name',description);html=updateMeta(html,'robots','name',String(seo.robots||'index, follow'));html=updateMeta(html,'googlebot','name',String(seo.robots||'index, follow'));
  const canonical=seo.canonical||new URL('/blog/'+post.slug+'/',request.url).href;html=html.replace(/<link\s+rel=["']canonical["'][^>]*>/i,`<link rel="canonical" href="${escapeAttr(canonical)}">`);
  html=updateMeta(html,'og:title','property',seo.ogTitle||title);html=updateMeta(html,'og:description','property',seo.ogDescription||description);if(seo.ogImage)html=updateMeta(html,'og:image','property',seo.ogImage);
  html=updateMeta(html,'twitter:title','name',seo.twitterTitle||title);html=updateMeta(html,'twitter:description','name',seo.twitterDescription||description);if(seo.twitterImage)html=updateMeta(html,'twitter:image','name',seo.twitterImage);if(seo.twitterCard)html=updateMeta(html,'twitter:card','name',seo.twitterCard);
  if(Array.isArray(seo.hreflang))for(const item of seo.hreflang.slice(0,20)){if(item&&/^[a-zA-Z]{2,3}(?:-[a-zA-Z0-9]{2,8})*$/.test(item.lang||'')&&/^https:\/\//i.test(item.url||''))html=html.replace('</head>',`<link rel="alternate" hreflang="${escapeAttr(item.lang)}" href="${escapeAttr(item.url)}"></head>`)}
  const article=`<article class="container blog-article"><p><a href="/blog/">← All articles</a></p><h1>${escapeHtml(post.title)}</h1>${description?`<p>${escapeHtml(description)}</p>`:''}${content}</article>`;
  html=html.replace(/(<main\b[^>]*>)[\s\S]*?(<\/main>)/i,`$1${article}$2`);
  if(seo.jsonLd){try{const data=JSON.parse(seo.jsonLd);html=html.replace('</head>',`<script type="application/ld+json">${JSON.stringify(data).replace(/</g,'\\u003c')}</script></head>`)}catch{}}
  return new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'public, max-age=60'}});
}
async function addBlogListing(request,env,response){if(!env.CMS_DB||response.status!==200||!(response.headers.get('Content-Type')||'').includes('text/html'))return response;const rows=await env.CMS_DB.prepare("SELECT slug,title,excerpt,published_at FROM blog_posts WHERE status='published' ORDER BY published_at DESC LIMIT 100").all();const posts=new Map((rows.results||[]).map(p=>[p.slug,p]));const scheduled=await env.CMS_DB.prepare("SELECT id FROM blog_posts WHERE status='draft' AND scheduled_at IS NOT NULL").all();for(const item of(scheduled.results||[])){const history=await env.CMS_DB.prepare("SELECT snapshot_json FROM content_revisions WHERE content_type='blog' AND content_id=? ORDER BY created_at DESC LIMIT 100").bind(item.id).all();for(const r of(history.results||[])){const snap=safeJson(r.snapshot_json);if(snap.status==='published'&&snap.slug&&!posts.has(snap.slug)){posts.set(snap.slug,{slug:snap.slug,title:snap.title,excerpt:snap.excerpt,published_at:snap.published_at});break}}}const list=[...posts.values()].sort((a,b)=>String(b.published_at||'').localeCompare(String(a.published_at||''))).slice(0,100);if(!list.length)return response;const cards=list.map(p=>`<article><h2><a href="/blog/${encodeURIComponent(p.slug)}/">${escapeHtml(p.title)}</a></h2><p>${escapeHtml(p.excerpt)}</p></article>`).join('');const html=(await response.text()).replace(/(<main\b[^>]*>)/i,`$1<section aria-label="CMS blog posts">${cards}</section>`);const headers=new Headers(response.headers);headers.delete('Content-Length');headers.delete('Content-Encoding');headers.delete('ETag');return new Response(html,{status:response.status,headers})}

export async function handleCms(request, env, ctx) {
  const path=new URL(request.url).pathname;
  if(path.startsWith('/api/cms/')){try{return await cmsApi(request,env,ctx)}catch(error){const message=String(error?.message||'');const status=message==='Request too large'?413:message==='Invalid JSON request.'?400:500;return response({error:status===500?'CMS request failed. Please check the server configuration and logs.':message},status)}}
  if(path==='/robots.txt' && request.method==='GET' && env.CMS_DB){const row=await env.CMS_DB.prepare("SELECT value FROM settings WHERE key='robotsTxt'").first();let body='User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /api/';if(row){try{const v=JSON.parse(row.value);if(typeof v==='string')body=v}catch{}}const sitemapFlag=await env.CMS_DB.prepare("SELECT value FROM settings WHERE key='sitemapEnabled'").first();if(env.PUBLIC_ALLOW_INDEXING!=='true'||(sitemapFlag&&sitemapFlag.value==='false'))body=body.replace(/^Sitemap:.*(?:\n|$)/gim,'');else body=body.replace(/Sitemap:\s*https?:\/\/[^\s]+/i,`Sitemap: ${new URL(request.url).origin}/sitemap.xml`);return new Response(body,{headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}})}
  if(path.startsWith('/blog/')&&path!='/blog/'&&request.method==='GET'&&env.CMS_DB){const slug=path.split('/').filter(Boolean)[1];if(slug)return applyPublicCms(request,env,await renderBlogPost(request,env,slug))}
  if(path==='/sitemap.xml' && request.method==='GET' && env.CMS_DB) {
    if(env.PUBLIC_ALLOW_INDEXING!=='true')return new Response('Sitemap unavailable while indexing is disabled.',{status:404,headers:{'Cache-Control':'no-store'}});
    const sitemapSetting=await env.CMS_DB.prepare("SELECT value FROM settings WHERE key='sitemapEnabled'").first();if(sitemapSetting&&sitemapSetting.value==='false')return new Response('Sitemap disabled',{status:404});
    const rows=await env.CMS_DB.prepare("SELECT path,seo_json FROM pages WHERE status='published'").all();
    const overrides=new Map((rows.results||[]).map(r=>[r.path,JSON.parse(r.seo_json||'{}')]));
    const candidates=[...PAGE_PATHS.filter(p=>p!='/blog/')];for(const row of(rows.results||[]))if(row.path!='/blog/'&&!candidates.includes(row.path))candidates.push(row.path);const activeCategories=await env.CMS_DB.prepare("SELECT slug FROM categories WHERE status='active'").all();const dynamicCategoryPaths=new Set();for(const category of(activeCategories.results||[])){const categoryPath='/categories/'+category.slug+'/';dynamicCategoryPaths.add(categoryPath);if(!candidates.includes(categoryPath))candidates.push(categoryPath)}const paths=[];for(const p of candidates){const override=overrides.get(p);if(dynamicCategoryPaths.has(p)){paths.push(p);continue}if(String(override?.robots||'').toLowerCase().startsWith('noindex'))continue;if(override?.robots) {paths.push(p);continue;}const asset=await env.ASSETS.fetch(new Request(new URL(p,request.url)));if(asset.status!==200)continue;const html=await asset.text();const robots=html.match(/<meta\s+name=["']robots["']\s+content=["']([^"']*)/i)?.[1]||'index,follow';if(!robots.toLowerCase().startsWith('noindex'))paths.push(p);}const posts=await env.CMS_DB.prepare("SELECT slug,seo_json FROM blog_posts WHERE status='published'").all();for(const post of(posts.results||[])){const seo=safeJson(post.seo_json);if(!String(seo.robots||'index,follow').toLowerCase().startsWith('noindex'))paths.push('/blog/'+post.slug+'/');}const scheduled=await env.CMS_DB.prepare("SELECT id FROM blog_posts WHERE status='draft' AND scheduled_at IS NOT NULL").all();for(const item of(scheduled.results||[])){const history=await env.CMS_DB.prepare("SELECT snapshot_json FROM content_revisions WHERE content_type='blog' AND content_id=? ORDER BY created_at DESC LIMIT 100").bind(item.id).all();for(const r of(history.results||[])){const snap=safeJson(r.snapshot_json);if(snap.status==='published'&&snap.slug){const seo=safeJson(snap.seo_json);if(!String(seo.robots||'index,follow').toLowerCase().startsWith('noindex'))paths.push('/blog/'+snap.slug+'/');break}}}const origin=new URL(request.url).origin;const body='<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+[...new Set(paths)].map(p=>'<url><loc>'+origin+p+'</loc></url>').join('')+'</urlset>';
    return new Response(body,{headers:{'Content-Type':'application/xml; charset=utf-8','Cache-Control':'no-store'}});
  }
  if(path==='/admin' || path==='/admin/') return env.ASSETS.fetch(new Request(new URL('/admin/index.html',request.url),request));
  if(path.startsWith('/media/cms/') && env.CMS_MEDIA) {
    const key=path.slice('/media/'.length), obj=await env.CMS_MEDIA.get(key);
    if(!obj) return new Response('Not found',{status:404});
    return new Response(obj.body,{headers:{'Content-Type':obj.httpMetadata?.contentType||'application/octet-stream','Cache-Control':'public, max-age=300','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; sandbox"}});
  }
  return null;
}
export async function applyCmsToAsset(request,env,response) {
  return applyPublicCms(request,env,response);
}

export async function publishScheduledContent(env, now = new Date()) {
  if(!env.CMS_DB) throw new Error('CMS_DB binding is required.');
  const iso=now.toISOString();
  const pages=await env.CMS_DB.prepare("UPDATE pages SET status='published',scheduled_at=NULL,updated_at=CURRENT_TIMESTAMP WHERE status='draft' AND scheduled_at IS NOT NULL AND scheduled_at<=?").bind(iso).run();
  const posts=await env.CMS_DB.prepare("UPDATE blog_posts SET status='published',published_at=COALESCE(published_at,scheduled_at),scheduled_at=NULL,updated_at=CURRENT_TIMESTAMP WHERE status='draft' AND scheduled_at IS NOT NULL AND scheduled_at<=?").bind(iso).run();
  return {pages:pages.meta?.changes||0,posts:posts.meta?.changes||0};
}
export { sanitizeHtmlFallback as sanitizeCmsHtml, sanitizeHtml as sanitizeCmsHtmlAsync, cleanPath as normalizeCmsPath };
