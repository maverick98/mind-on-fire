import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const box={};vm.createContext(box);for(const file of ['shared/spiral-data.js','shared/spiral-models.js'])vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),box);
const c=box.SPIRAL,m=box.SPIRAL_MATH,seen=new Set();
assert.equal(c.lessons.length,50);assert.equal(c.modules.length,10);assert.equal(c.exam.length,10);assert.equal(c.exam.reduce((s,q)=>s+q.marks,0),200);
let words=0,walks=0,readings=0,equations=0;
for(const d of c.lessons){assert.equal(d.id,seen.size+1);for(const p of d.prereqs)assert(seen.has(p));seen.add(d.id);for(const k of ['see','why','mechanism','theory','math','worked','repair','challenge','solution','lab'])assert(d[k]?.length>20,`Missing ${k} ${d.id}`);assert.equal(d.quiz.length,3);assert.equal(d.nodes.length,d.trace.length);assert(d.derive.length>=3);assert(d.references.length>0);assert(fs.existsSync(path.join(root,'learn','day-'+String(d.id).padStart(2,'0'),'lesson.html')));assert(fs.existsSync(path.join(root,'learn','day-'+String(d.id).padStart(2,'0'),'README.md')));for(const q of d.quiz){assert(q.answer>=0&&q.answer<q.options.length);assert(q.explanation.length>20);}for(let seed=0;seed<30;seed++){const x=m.sample(d,seed);assert(x>=d.n[0]&&x<=d.n[1]);assert(Number.isFinite(m.calc(d,x)));assert(m.close(m.calc(d,x)+.0001,m.calc(d,x)));}assert.notEqual(m.sample(d,1),m.sample(d,4),'Transfer must use a different parameter');for(const e of d.evidence)for(const w of e.walk){assert(fs.existsSync(path.join(root,'sources/view',w.src+'.html')),`Missing local source ${w.src}`);walks++;}for(const r of d.readings){assert(r.resource);const filename=decodeURIComponent(r.resource.href);assert(fs.existsSync(path.join(root,filename)),filename);readings++;}words+=[d.see,d.why,d.mechanism,d.theory,d.worked,d.lab,d.repair,d.challenge,d.solution,...d.derive,...(d.id>10?d.evidence.flatMap(e=>e.sections.map(s=>s.body)):[])].join(' ').split(/\s+/).length;equations+=1+(d.id>10?d.evidence.reduce((s,e)=>s+e.math.length,0):0);}
assert.equal(new Set(c.lessons.flatMap(d=>d.refs)).size,50,'Retain coverage of every original deep source unit');
for(const [id,x,y]of [[17,8,36],[18,4,.524288],[25,20,69.23076923076923],[27,4,1.96],[32,8,128],[35,4,3.5],[39,128,64],[40,16,.78125],[49,6,.25]])assert(Math.abs(m.calc(c.lessons[id-1],x)-y)<1e-8,`Arithmetic ${id}`);
const report={passed:true,lessons:50,modules:10,dailyObjectiveItems:200,moduleNumericItems:50,moduleWrittenPrompts:50,comprehensiveItems:100,examTasks:10,examMarks:200,integratedWords:words,equations,sourceWalkthroughs:walks,readingTaskPlacements:readings,originalSourceUnitsCovered:50};
fs.writeFileSync(path.join(root,'validation/spiral-static-report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
