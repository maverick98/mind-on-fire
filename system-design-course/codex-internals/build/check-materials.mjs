import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';import assert from 'node:assert/strict';import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
for(const file of ['course-data.js','materials-data.js','resource-labs-data.js'])vm.runInThisContext(fs.readFileSync(path.join(root,'shared',file),'utf8'));
const expected=path.resolve(root,'my_resources');assert.equal(MATERIALS.files.length,180);assert.equal(Object.keys(MATERIALS.curatedAssignments).length,33);let tasks=0;
for(const r of MATERIALS.files){const p=path.resolve(r.absolutePath);assert(p.startsWith(expected+path.sep));assert(!r.relativePath.split('/').some(x=>x.toLowerCase()==='bits'));assert(fs.existsSync(p));assert.equal(fs.statSync(p).size,r.bytes);assert(Array.isArray(r.outline));}
const ids=new Set(MATERIALS.files.map(x=>x.id));
for(const [id,assignments] of Object.entries(MATERIALS.curatedAssignments)){assert(COURSE.lessons[+id-1]);for(const a of assignments){tasks++;assert(ids.has(a.id));const r=MATERIALS.files.find(x=>x.id===a.id);if(a.pdfPage)assert(a.pdfPage>=1&&a.pdfPage<=r.pages);assert(!r.duplicateOf);}}
assert.equal(tasks,58);assert.equal(Object.keys(RESOURCE_LABS).length,3);for(const lab of Object.values(RESOURCE_LABS)){assert.equal(lab.quiz.length,5);assert(lab.math.length>=2);for(const key of lab.resources)assert(ids.has(MATERIALS.resourceKeys[key]));for(const q of lab.quiz)assert(q.answer>=0&&q.answer<q.options.length);}
assert.equal(COVERAGE_AUDIT.rag.length,8);assert.equal(COVERAGE_AUDIT.books.length,11);assert.equal(COVERAGE_AUDIT.compression.length,5);
const mislabeled=MATERIALS.files.find(x=>x.name.startsWith('8.Chain-of-Thought'));assert(mislabeled.duplicateOf);assert(mislabeled.displayTitle.includes('LoRA'));
console.log('PASS: 180 in-scope resources; 58 assignments / 33 lessons; valid PDF anchors; 3 five-question labs; 11-book / 8-stage / 5-technique audit; mislabeled duplicate correctly classified.');
