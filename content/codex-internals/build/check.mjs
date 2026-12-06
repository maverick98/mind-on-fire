import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
vm.runInThisContext(fs.readFileSync(path.join(root,'shared/course-data.js'),'utf8'));
vm.runInThisContext(fs.readFileSync(path.join(root,'shared/simulations.js'),'utf8'));
vm.runInThisContext(fs.readFileSync(path.join(root,'shared/model-simulations.js'),'utf8'));
const c=globalThis.COURSE,s=globalThis.COURSE_SIM;
assert.equal(c.lessons.length,50);assert.equal(c.modules.length,10);assert.equal(c.exam.reduce((n,x)=>n+x.marks,0),200);
assert.equal(new Set(c.learningOrder).size,50);
const seen=new Set();for(const id of c.learningOrder){for(const prereq of c.lessons[id-1].prereqs)assert(seen.has(prereq),`Prerequisite ${prereq} must precede ${id}`);seen.add(id);}
for(const d of c.lessons)for(const key of d.readings||[])assert(c.references[key],`Missing reference ${key}`);
for(const m of c.modules){assert.equal(m.quiz.length,8);for(const q of m.quiz){assert(q.answer>=0&&q.answer<q.options.length);assert(new Set(q.options).size===q.options.length);}}
for(const d of c.lessons){
 assert.equal(d.quiz.length,4);assert.equal(d.written.length,2);
 for(const q of d.quiz){assert(q.answer>=0&&q.answer<q.options.length);assert(new Set(q.options).size===q.options.length);}
 for(const x of [d.sim.min,d.sim.value,d.sim.max])assert(Number.isFinite(s.defs[d.id].calc(x)));
 for(let i=0;i<25;i++){const q=s.numeric(d,i*101);assert(Number.isFinite(q.answer));}
 for(const w of d.walk){assert(fs.existsSync(path.join(root,'sources/view',w.src+'.html')));assert(w.excerpt.includes(w.symbol));}
 for(const file of ['lesson.html','source-map.md','lab.md','exercises.md','notes.md'])assert(fs.existsSync(path.join(root,'archive/legacy-v1',`day-${String(d.id).padStart(2,'0')}`,file)));
 assert(d.math.some(m=>m.formula.includes('\\')),`TeX escaping day ${d.id}`);
 for(const m of d.math)assert(!/[\u0000-\u001f]/.test(m.formula),`Unexpected TeX control character day ${d.id}`);
}
const manifest=JSON.parse(fs.readFileSync(path.join(root,'sources/manifest.json'),'utf8'));
for(const file of Object.values(manifest.files)){assert(!file.error);const data=fs.readFileSync(path.join(root,'sources',file.path));assert.equal(crypto.createHash('sha256').update(data).digest('hex'),file.sha256);}
assert(Math.abs(s.defs[5].calc(20)-69.230769)<.00001);
assert(Math.abs(s.defs[23].calc(4)-2.5)<1e-9);
assert(Math.abs(s.defs[29].calc(30)-9.5034)<.001);
assert(Math.abs(s.wilson(16).low-.58398)<.001);
assert.equal(s.defs[17].calc(4),24);
assert.equal(s.defs[32].calc(6),21);
assert.equal(s.defs[42].calc(8),750);
assert.equal(s.defs[44].calc(8),1);
console.log('PASS: 50 lesson structures; 250 daily objective items; 80 module questions; 200 exam marks; generated numeric instances; pinned source hashes; selected analytical results.');
