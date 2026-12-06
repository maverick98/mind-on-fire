import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import crypto from 'node:crypto';import {createRequire} from 'node:module';import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),archive=path.join(root,'archive/legacy-v1');
const manifest=JSON.parse(fs.readFileSync(path.join(archive,'preservation-manifest.json')));
const sha=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
for(const r of manifest.legacy.filter(r=>!r.path.endsWith('/lesson.html')))assert.equal(sha(path.join(archive,r.path)),r.sha256,r.path);
for(const r of [...manifest.currentNotes,...manifest.resources])assert.equal(sha(path.join(root,r.path)),r.sha256,r.path);
for(let id=1;id<=50;id++){const day=`day-${String(id).padStart(2,'0')}`;assert(!fs.existsSync(path.join(root,day)));assert(fs.existsSync(path.join(root,'learn',day,'lesson.html')));}
const runtime=fs.readFileSync(path.join(process.env.USERPROFILE,'.cache/codex-runtimes/codex-primary-runtime/selected-framework'),'utf8').trim();
const {chromium}=createRequire(import.meta.url)(path.join(runtime,'dependencies/node/node_modules/playwright'));
const browser=await chromium.launch({channel:'msedge',headless:true}),context=await browser.newContext({acceptDownloads:true}),page=await context.newPage(),base='http://127.0.0.1:8791',errors=[],failed=[];
page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)failed.push(r.url());});
try{
 await page.goto(base+'/');await page.waitForSelector('#recommendation');
 const records=await page.evaluate(()=>{
  const old={version:1,days:{1:{attempts:[],transfer:null,writtenReviewed:false,notes:'legacy note preserved'}},modules:{},comprehensive:null,exam:{drafts:{},marks:{}}};
  const current=JSON.parse(localStorage.getItem('codex-window-to-internals-v2'));current.days[1].notes='current note preserved';
  const values={'codex-internals-course-v1':JSON.stringify(old),'codex-window-to-internals-v2':JSON.stringify(current),'codex-window-orientation-v1':JSON.stringify({sentinel:'orientation preserved'})};
  for(const [k,v]of Object.entries(values))localStorage.setItem(k,v);return values;
 });
 for(let id=1;id<=50;id++){
  await page.goto(`${base}/day-${String(id).padStart(2,'0')}/lesson.html?from=bookmark#notes`);
  await page.waitForFunction(()=>!!globalThis.COURSE_DEBUG);assert(page.url().includes('/archive/legacy-v1/'));assert(page.url().endsWith('?from=bookmark#notes'));
  assert.equal(await page.locator('aside').innerText().then(t=>t.includes('Earlier course archive')),true);
  const links=await page.locator('a[href]').evaluateAll(els=>els.map(a=>a.href).filter(h=>h.startsWith(location.origin)&&!h.includes('#')));
  for(const link of new Set(links)){const res=await context.request.head(link);assert(res.ok(),`Broken archived link ${link}: ${res.status()}`);}
 }
 await page.goto(base+'/advanced.html');await page.waitForURL('**/archive/legacy-v1/index.html');await page.waitForFunction(()=>!!globalThis.COURSE_DEBUG);
 assert.equal(await page.evaluate(()=>COURSE_DEBUG.state.days[1].notes),'legacy note preserved');
 await page.goto(base+'/assessments.html?module=1');await page.waitForURL('**/archive/legacy-v1/assessments.html?module=1');
 await page.goto(base+'/learn/day-01/lesson.html');await page.waitForFunction(()=>!!globalThis.SPIRAL_DEBUG);
 assert.equal(await page.evaluate(()=>SPIRAL_DEBUG.state.days[1].notes),'current note preserved');
 await page.goto(base+'/archive/legacy-v1/preserved-work.html');
 const waiting=page.waitForEvent('download');await page.click('#backup-progress');const download=await waiting;const downloaded=JSON.parse(fs.readFileSync(await download.path(),'utf8'));assert.deepEqual(downloaded.records,records);
 assert.deepEqual(await page.evaluate(keys=>Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)])),Object.keys(records)),records);
 assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);
 const report={passed:true,activeLessons:50,archivedLessons:50,resourcesVerified:manifest.resources.length,legacyFilesVerified:manifest.legacy.length-50,currentNotesVerified:manifest.currentNotes.length,checks:['No root day folders','Exact ZIP checked during migration','All resource SHA-256 hashes unchanged','All Markdown and custom legacy files unchanged','Current notes unchanged','50 archived lesson viewers and local links','Old HTTP bookmarks retain query and fragment','Legacy home and assessments aliases','Separate old and new browser notes','All three raw browser records export without mutation'],errors,failed};
 fs.writeFileSync(path.join(root,'validation/archive-report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
}finally{await browser.close();}
