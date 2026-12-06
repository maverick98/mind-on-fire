import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import{createRequire}from'node:module';
import{fileURLToPath}from'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),runtime=fs.readFileSync(path.join(process.env.USERPROFILE,'.cache/codex-runtimes/codex-primary-runtime/selected-framework'),'utf8').trim();
const{chromium}=createRequire(import.meta.url)(path.join(runtime,'dependencies/node/node_modules/playwright'));
const browser=await chromium.launch({channel:'msedge',headless:true}),page=await browser.newPage({viewport:{width:1365,height:960}}),base='http://127.0.0.1:8791';
try{
await page.goto(base);await page.waitForSelector('#recommendation');assert((await page.locator('#recommendation').innerText()).includes('Lesson 1:'));await page.screenshot({path:path.join(root,'validation/spiral-home.png'),fullPage:true});
for(const id of[1,17,32,49]){await page.goto(base+'/learn/day-'+String(id).padStart(2,'0')+'/lesson.html');await page.waitForSelector('#model-range');await page.locator('#stage-next').click();await page.locator('#animation').screenshot({path:path.join(root,`validation/spiral-lesson-${id}-animation.png`)});}
// Target the two post-regression readiness refinements without repeating the full suite.
await page.goto(base+'/learn/day-01/lesson.html');await page.waitForSelector('#teach-back');
await page.evaluate(()=>{const s=SPIRAL_DEBUG.state.days[1];s.attempts=[{score:100,sequence:1}];s.transfer={passed:true};s.reviewed=true;s.comfortable=true;s.notes='A previously reviewed explanation with sufficient detail.';});
await page.locator('#teach-back').fill('A changed explanation with more than forty characters must be reviewed again.');assert(!(await page.evaluate(()=>SPIRAL_DEBUG.complete(1))));assert(!(await page.locator('#written-reviewed').isChecked()));
await page.evaluate(()=>{const s=SPIRAL_DEBUG.state;s.repairs={};for(const d of SPIRAL.lessons)s.days[d.id]={attempts:[{score:100,sequence:1}],transfer:{passed:true},reviewed:true,comfortable:true,notes:'reviewed'};for(const m of SPIRAL.modules)s.modules[m.id]={score:100,reviewed:true};s.specials={mcp:{ready:true},a2a:{ready:true},comparison:{ready:true}};s.comprehensive={score:100};});assert((await page.evaluate(()=>SPIRAL_DEBUG.recommend().url)).includes('type=exam'));
fs.writeFileSync(path.join(root,'validation/spiral-readiness-report.json'),JSON.stringify({passed:true,checks:['fresh home starts at lesson 1','changed written explanation invalidates self-review','passing comprehensive recommends final exam','3D previews captured in non-flat mode']},null,2));
console.log('PASS: fresh previews and final readiness checks');
}finally{await browser.close();}
