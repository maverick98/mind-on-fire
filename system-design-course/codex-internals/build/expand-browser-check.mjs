import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),file=path.join(root,'build/browser-check.mjs');let s=fs.readFileSync(file,'utf8');
if(!s.includes('Model-specific interactions')){
 s=s.replace('i<=30;i++','i<=50;i++').replaceAll('count(),60','count(),100').replaceAll('count(),12','count(),24').replaceAll('i<12;i++','i<24;i++').replaceAll('100/100','200/200').replaceAll('all 30 lessons','all 50 lessons').replaceAll('30 daily quizzes','50 daily quizzes').replaceAll('60-question comprehensive','100-question comprehensive');
 s=s.replace("results.push({day:i,math:true,quizFields:5,interactive:true});",`// Model-specific interactions are exercised in addition to shared controls.
 if(i===32){await page.locator('#query-position').fill('1');await page.locator('#query-position').dispatchEvent('input');assert((await page.locator('#attention-result').innerText()).includes('Future positions have exactly zero weight'));await page.locator('#causal-mask').uncheck();assert((await page.locator('#attention-result').innerText()).includes('Mask removed'));await page.locator('.model-mechanism').screenshot({path:path.join(root,'validation/attention-model.png')});}
 if(i===33){await page.locator('#rotation-angle').fill('90');await page.locator('#rotation-angle').dispatchEvent('input');assert((await page.locator('#rotation-result').innerText()).includes('0.500000'));}
 if(i===37){await page.locator('#train-model').click();assert((await page.locator('#training-result').innerText()).includes('Measured mean loss'));}
 if(i===41){await page.locator('#deployment-mode').selectOption('local');assert((await page.locator('#deployment-data').innerText()).includes('Remote tools'));}
 results.push({day:i,math:true,quizFields:5,interactive:true});`);
 s=s.replace("await page.goto(base+'/sources/view/loop.html#L178');",`await page.goto(base+'/model-atlas.html');await page.locator('#deployment-mode').selectOption('cloud');await page.locator('#deployment-step').click();assert((await page.locator('#deployment-data').innerText()).includes('cloud'));await page.screenshot({path:path.join(root,'validation/inference-atlas.png'),fullPage:true});
await page.goto(base+'/papers.html');assert(await page.locator('.tile').count()>=20);
await page.goto(base+'/sources/view/loop.html#L178');`);
 s=s.replace("'/assessments.html?type=exam'])", "'/assessments.html?type=exam','/day-32/lesson.html','/model-atlas.html','/papers.html'])");
 fs.writeFileSync(file,s);console.log('Expanded browser coverage to models, 50 lessons and 200-mark exam.');
}else console.log('Browser coverage already expanded.');
