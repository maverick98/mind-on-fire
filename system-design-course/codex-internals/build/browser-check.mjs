import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const require=createRequire(import.meta.url);
const {chromium}=require('C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1201-1055-0_26.1201.1055.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright');
const browser=await chromium.launch({channel:'msedge',headless:true});
const context=await browser.newContext({viewport:{width:1365,height:960},acceptDownloads:true});
const page=await context.newPage();
const errors=[],badResponses=[],external=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)badResponses.push(r.url()+': '+r.status());});page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:8791')&&!r.url().startsWith('data:'))external.push(r.url());});
const base='http://127.0.0.1:8791';fs.mkdirSync(path.join(root,'validation'),{recursive:true});
const results=[];
try{
for(let i=1;i<=50;i++){
 await page.goto(`${base}/day-${String(i).padStart(2,'0')}/lesson.html`);
 await page.waitForFunction(()=>document.querySelectorAll('mjx-container').length>=2);
 assert.equal(await page.locator('#daily-quiz fieldset').count(),5);
 assert.equal(await page.locator('#stack .slab').count(),5);
 assert.equal(await page.locator('mjx-merror,[data-mml-node="merror"]').count(),0,`Math error day ${i}`);
 const old=await page.locator('#sim-y').innerText();
 await page.locator('#sim-range').evaluate(el=>{el.value=el.max;el.dispatchEvent(new Event('input'));});
 const next=await page.locator('#sim-y').innerText();assert(next.length>0);
 await page.locator('#trace-next').click();assert((await page.locator('#trace-description').innerText()).startsWith('Stage 2:'));
 await page.locator('#flat-mode').check();assert(await page.locator('#space').evaluate(el=>el.classList.contains('flat')));
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`Desktop overflow day ${i}`);
 // Model-specific interactions are exercised in addition to shared controls.
 if(i===32){await page.locator('#query-position').fill('1');await page.locator('#query-position').dispatchEvent('input');assert((await page.locator('#attention-result').innerText()).includes('Future positions have exactly zero weight'));await page.locator('#causal-mask').uncheck();assert((await page.locator('#attention-result').innerText()).includes('Mask removed'));await page.locator('.model-mechanism').screenshot({path:path.join(root,'validation/attention-model.png')});}
 if(i===33){await page.locator('#rotation-angle').fill('90');await page.locator('#rotation-angle').dispatchEvent('input');assert((await page.locator('#rotation-result').innerText()).includes('0.500000'));}
 if(i===37){await page.locator('#train-model').click();assert((await page.locator('#training-result').innerText()).includes('Measured mean loss'));}
 if(i===41){await page.locator('#deployment-mode').selectOption('local');assert((await page.locator('#deployment-data').innerText()).includes('Remote tools'));}
 results.push({day:i,math:true,quizFields:5,interactive:true});
 if(i%5===0)console.log('Smoke checked day',i);
}
await page.goto(base+'/day-01/lesson.html');await page.waitForFunction(()=>document.querySelectorAll('mjx-container').length>=2);
await page.screenshot({path:path.join(root,'validation/day-01-desktop.png')});
await page.locator('#interactive').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(root,'validation/day-01-interactive.png')});
await page.locator('#space').screenshot({path:path.join(root,'validation/day-01-3d.png')});
async function answerDaily(correct){
 const data=await page.evaluate(()=>{const day=COURSE.lessons[COURSE_VIEW.id-1],seed=day.id*127+COURSE_DEBUG.state.days[day.id].attempts.length*101+17;return [...day.quiz,COURSE_SIM.numeric(day,seed)];});
 for(let i=0;i<data.length;i++){const f=page.locator('#daily-quiz fieldset').nth(i),q=data[i];if(q.type==='numeric')await f.locator('input').fill(String(correct?q.answer:q.answer+123));else await f.locator(`input[value="${correct?q.answer:(q.answer+1)%q.options.length}"]`).check();}
 await page.locator('#daily-quiz button[type=submit]').click();
}
await answerDaily(false);assert(await page.locator('#repair-content .repair').count()===1);assert((await page.locator('#repair-content').innerText()).includes('Likely misconception'));
await page.getByRole('button',{name:'Start another practice attempt'}).click();await answerDaily(false);assert((await page.locator('#repair-content').innerText()).includes('Added repair session R01'));
await page.locator('#adaptive').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(root,'validation/adaptive-repair.png')});
await page.reload();assert.equal(await page.evaluate(()=>COURSE_DEBUG.state.days[1].attempts.length),2);
await answerDaily(true);assert.equal(await page.evaluate(()=>COURSE_DEBUG.state.days[1].attempts.at(-1).score),100);
const transfer=await page.evaluate(()=>{const ds=COURSE_DEBUG.state.days[1];return COURSE_SIM.numeric(COURSE.lessons[0],ds.transfer?.seed??(53+ds.attempts.length*97+31));});
await page.locator('#transfer-quiz input').fill(String(transfer.answer));await page.locator('#transfer-quiz button[type=submit]').click();assert(await page.evaluate(()=>COURSE_DEBUG.state.days[1].transfer.passed));
await page.locator('#written-0').fill('My explanation distinguishes context projection from OS authorization and includes a counterexample.');
await page.locator('#written-1').fill('The generated report is not proof; I need a specification, tool evidence and independent validation.');await page.locator('#written-reviewed').check();
assert(await page.evaluate(()=>COURSE_DEBUG.ready(1)));
await page.locator('#notes-input').fill('<script>inert notebook text</script>');await page.reload();assert.equal(await page.locator('#notes-input').inputValue(),'<script>inert notebook text</script>');
await page.goto(base+'/assessments.html?module=1');assert.equal(await page.locator('#module-quiz fieldset').count(),8);
const mq=await page.evaluate(()=>COURSE.modules[0].quiz);for(let i=0;i<mq.length;i++)await page.locator('#module-quiz fieldset').nth(i).locator(`input[value="${mq[i].answer}"]`).check();await page.locator('#module-quiz button[type=submit]').click();assert.equal(await page.evaluate(()=>COURSE_DEBUG.state.modules[1].at(-1).score),100);
await page.reload();for(let i=0;i<mq.length;i++)await page.locator('#module-quiz fieldset').nth(i).locator(`input[value="${(mq[i].answer+1)%mq[i].options.length}"]`).check();await page.locator('#module-quiz button[type=submit]').click();assert(await page.evaluate(()=>COURSE_DEBUG.state.reviewQueue.some(x=>x.reason==='module 1 quiz')));
await page.goto(base+'/assessments.html?type=comprehensive');assert.equal(await page.locator('#comprehensive-quiz fieldset').count(),100);
for(const f of await page.locator('#comprehensive-quiz fieldset').all()){const num=f.locator('input[type=number]');if(await num.count())await num.fill('0');else await f.locator('input[type=radio]').first().check();}
await page.locator('#comprehensive-quiz button[type=submit]').click();assert.equal(await page.locator('#comprehensive-quiz .feedback:not([hidden])').count(),100);
assert(await page.evaluate(()=>COURSE_DEBUG.state.reviewQueue.length>0));
assert((await page.evaluate(()=>COURSE_DEBUG.recommendation().label)).startsWith('Repair Day'));
const assignedDay=await page.evaluate(()=>COURSE_DEBUG.state.reviewQueue[0].dayId);
await page.goto(`${base}/day-${String(assignedDay).padStart(2,'0')}/lesson.html#adaptive`);
assert((await page.locator('#repair-content').innerText()).includes('Assigned by comprehensive quiz'));
await answerDaily(true);
const assignedTransfer=await page.evaluate(()=>{const day=COURSE.lessons[COURSE_VIEW.id-1],ds=COURSE_DEBUG.state.days[day.id];return COURSE_SIM.numeric(day,ds.transfer?.seed??(day.id*53+ds.attempts.length*97+31));});
await page.locator('#transfer-quiz input').fill(String(assignedTransfer.answer));await page.locator('#transfer-quiz button[type=submit]').click();
await page.locator('#written-0').fill('Fresh explanation after assigned repair: I traced the mechanism and distinguished its state and authority boundaries.');await page.locator('#written-1').fill('Fresh counterexample after assigned repair: I checked the model assumptions and the limits of source and runtime evidence.');await page.locator('#written-reviewed').check();assert(await page.evaluate(id=>COURSE_DEBUG.ready(id),assignedDay));
await page.goto(base+'/assessments.html?type=exam');assert.equal(await page.locator('#exam-form textarea').count(),24);
assert.equal(await page.locator('.exam-review:visible').count(),0);
for(let i=0;i<24;i++)await page.locator('#exam-'+i).fill('Demonstration response for browser validation; this is a synthetic test draft, not a learner submission.');
await page.locator('#exam-form button[type=submit]').click();assert.equal(await page.locator('.exam-review:visible').count(),24);
const marks=await page.evaluate(()=>COURSE.exam.map(x=>x.marks));for(let i=0;i<24;i++)await page.locator(`[data-mark="${i}"]`).fill(String(marks[i]));assert((await page.locator('#exam-result').innerText()).includes('200/200'));
const downloadEvent=page.waitForEvent('download');await page.locator('#export-record').click();const download=await downloadEvent;assert.equal(download.suggestedFilename(),'codex-learning-record.json');
await page.goto(base+'/model-atlas.html');await page.locator('#deployment-mode').selectOption('cloud');await page.locator('#deployment-step').click();assert((await page.locator('#deployment-data').innerText()).includes('cloud'));await page.screenshot({path:path.join(root,'validation/inference-atlas.png'),fullPage:true});
await page.goto(base+'/papers.html');assert(await page.locator('.tile').count()>=20);
await page.goto(base+'/sources/view/loop.html#L178');assert.equal(await page.locator('#L178').count(),1);
await page.setViewportSize({width:320,height:850});
for(const url of ['/','/day-01/lesson.html','/assessments.html?module=1','/assessments.html?type=exam','/day-32/lesson.html','/model-atlas.html','/papers.html']){await page.goto(base+url);await page.waitForTimeout(250);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`Mobile overflow ${url}`);}
await page.goto(base+'/day-01/lesson.html');await page.waitForFunction(()=>document.querySelectorAll('mjx-container').length>=2);await page.screenshot({path:path.join(root,'validation/day-01-mobile.png')});
assert.deepEqual(errors,[]);assert.deepEqual(badResponses,[]);assert.deepEqual(external,[]);
const report={status:'passed',timestamp:new Date().toISOString(),browser:'headless Microsoft Edge via Playwright',desktop:'1365×960',mobile:'320×850',lessons:results.length,checks:['MathJax rendered on all 50 lessons','50 daily quizzes: five objective fields each','simulation controls and 3D step/flat controls','desktop overflow checks on all 50 lessons','mobile checks on index, day 1, module quiz and final exam','wrong answer feedback and repeated-low-score repair insertion','local progress and notes persistence','numerical transfer and explicit written self-review','module grading and 100-question comprehensive grading','comprehensive mistakes create targeted day repairs and change the recommended path','exam answer persistence, rubric reveal and provisional self-marks','learning record download and source line anchors','no page errors, failed HTTP responses or external runtime requests'],errors,badResponses,external};
fs.writeFileSync(path.join(root,'validation/browser-report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
}catch(error){await page.screenshot({path:path.join(root,'validation/failure.png')});fs.writeFileSync(path.join(root,'validation/browser-failure.json'),JSON.stringify({error:String(error),errors,badResponses,external},null,2));throw error;}finally{await browser.close();}
