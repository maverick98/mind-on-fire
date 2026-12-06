import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const require=createRequire(import.meta.url);
const runtime=fs.readFileSync(path.join(process.env.USERPROFILE,'.cache/codex-runtimes/codex-primary-runtime/selected-framework'),'utf8').trim();
const {chromium}=require(path.join(runtime,'dependencies/node/node_modules/playwright'));
const browser=await chromium.launch({channel:'msedge',headless:true});
const context=await browser.newContext({viewport:{width:1365,height:960}}),page=await context.newPage();
const errors=[],failed=[],external=[];
page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)failed.push(r.url());});page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:8791'))external.push(r.url());});
const base='http://127.0.0.1:8791';
async function answer(id,wrong=false){const qs=await page.evaluate(id=>id==='lesson-quiz'?ORIENTATION.lessons[ORIENTATION_DEBUG.state.current].check:ORIENTATION.final,id);for(let i=0;i<qs.length;i++)await page.locator(`#${id} input[name=q${i}][value="${wrong?(qs[i][2]+1)%qs[i][1].length:qs[i][2]}"]`).check();await page.locator(`#${id} button[type=submit]`).click();}
try{
await page.goto(base);await page.waitForSelector('#lesson-title');
await page.evaluate(()=>localStorage.setItem('codex-internals-course-v1',JSON.stringify({sentinel:'preserve'})));
assert(await page.locator('#next').isDisabled());assert(await page.locator('#comfort').isDisabled());
await page.locator('[data-region=new]').click();assert((await page.locator('#region-info').innerText()).includes('separate conversation'));
await answer('lesson-quiz',true);assert((await page.locator('#lesson-quiz .feedback').innerText()).includes('repair'));assert(await page.locator('#next').isDisabled());
await page.locator('#my-note').fill('I can locate the composer.');
for(let step=0;step<9;step++){
assert.equal(await page.locator('.path [aria-current=step]').getAttribute('data-step'),String(step));
await answer('lesson-quiz');assert(!(await page.locator('#comfort').isDisabled()));await page.locator('#comfort').check();assert(!(await page.locator('#next').isDisabled()));
if(step===5){assert.equal(await page.locator('[data-setting]').count(),13);for(let j=0;j<13;j++){await page.locator(`[data-setting="${j}"]`).click();assert((await page.locator('#setting-panel').innerText()).includes('Inspect slowly'));}await page.locator('[data-setting="0"]').click();await page.locator('#lesson').screenshot({path:path.join(root,'validation/orientation-settings.png')});}
if(step===6){for(let j=0;j<5;j++)await page.locator('#flow-next').click();assert((await page.locator('#flow-description').innerText()).startsWith('Stage 6:'));assert(await page.locator('#flow-next').isDisabled());await page.locator('#flow-flat').check();assert(await page.locator('#flow-scene').evaluate(el=>el.classList.contains('flat')));await page.locator('#flow-reset').click();assert((await page.locator('#flow-description').innerText()).startsWith('Stage 1:'));}
if(step<8)await page.locator('#next').click();
}
assert(await page.locator('#bridge').isHidden());await answer('final-quiz',true);assert(await page.locator('#bridge').isHidden());await answer('final-quiz');assert(await page.locator('#bridge').isVisible());
await page.reload();await page.waitForSelector('#lesson-title');assert(await page.locator('#comfort').isChecked());assert(await page.locator('#bridge').isVisible());
await answer('lesson-quiz',true);assert(await page.locator('#bridge').isHidden());await answer('lesson-quiz');await page.locator('#comfort').check();assert(await page.locator('#bridge').isVisible());
await page.goto(base+'/?step=0');await page.waitForSelector('#my-note');assert.equal(await page.locator('#my-note').inputValue(),'I can locate the composer.');
assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('codex-internals-course-v1')).sentinel),'preserve');
await page.locator('#lesson').screenshot({path:path.join(root,'validation/orientation-window.png')});
for(const width of [320,390]){await page.setViewportSize({width,height:844});for(const step of [0,5,6,8]){await page.goto(base+'/?step='+step);await page.waitForSelector('#lesson-title');assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`Overflow ${width} step ${step}`);}}
await page.goto(base+'/advanced.html');await page.waitForSelector('#modules');assert((await page.locator('#main').innerText()).includes('later technical reference'));
assert.equal(errors.length,0,errors.join('\n'));assert.equal(failed.length,0,failed.join('\n'));assert.equal(external.length,0,external.join('\n'));
fs.writeFileSync(path.join(root,'validation/orientation-report.json'),JSON.stringify({date:new Date().toISOString(),passed:true,lessons:9,settingsGroups:13,objectiveQuestions:23,checks:['region map','wrong-answer repair','comfort gate','all lessons','settings groups','flow stepper and flat view','final review','local progress and notes','old record preserved','320/390px layouts','advanced reference entry'],errors,failed,external},null,2));
console.log('Orientation passed: 9 steps, 13 settings groups, quizzes, comfort gate, persistence, mobile layouts.');
}finally{await browser.close();}
