import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
function edit(file,transform){const p=path.join(root,file),s=fs.readFileSync(p,'utf8');fs.writeFileSync(p,transform(s));}
edit('build/build.mjs',s=>{
 if(s.includes('model-references.js'))return s;
 s=s.replace('for(let w=1;w<=6;w++){',`vm.runInThisContext(fs.readFileSync(path.join(root,'content/model-references.js'),'utf8'));
vm.runInThisContext(fs.readFileSync(path.join(root,'content/model-helper.js'),'utf8'));
for(let w=1;w<=10;w++){`);
 s=s.replace("vm.runInThisContext(fs.readFileSync(path.join(root,'content/assessments.js'),'utf8'));","vm.runInThisContext(fs.readFileSync(path.join(root,'content/assessments.js'),'utf8'));\nvm.runInThisContext(fs.readFileSync(path.join(root,'content/model-assessments.js'),'utf8'));");
 s=s.replace('for(const w of d.walk){','for(const w of d.walk){\n  if(w.local){const lines=fs.readFileSync(path.join(root,w.local),\'utf8\').split(/\\r?\\n/);const i=lines.findIndex(line=>line.includes(\'function \'+w.symbol+\'(\'));if(i<0)throw Error(\'Missing educational symbol \'+w.symbol);w.line=i+1;w.path=w.local;w.url=\'../sources/view/modelLab.html#L\'+w.line;w.educational=true;w.excerpt=lines.slice(i,i+24).map((line,j)=>String(i+j+1).padStart(4)+\'  \'+line).join(\'\\n\');continue;}');
 s=s.replace('Read the full local snapshot at ../sources/${w.path}.','Read the full local snapshot at ../${w.educational?\'\':\'sources/\'}${w.path}.');
 s=s.replace('JSON.stringify({lessons:LESSONS,modules:MODULES,exam:EXAM,commit:manifest.commit})',`JSON.stringify({lessons:LESSONS,modules:MODULES,exam:EXAM,commit:manifest.commit,references:MODEL_REFERENCES,learningOrder:[1,...Array.from({length:15},(_,i)=>31+i),...Array.from({length:29},(_,i)=>2+i),...Array.from({length:5},(_,i)=>46+i)]})`);
 s=s.replace("fs.writeFileSync(path.join(root,'assessments.html'),shell('Codex internals · assessments','assessment',0));",`fs.writeFileSync(path.join(root,'assessments.html'),shell('Codex internals · assessments','assessment',0));
fs.writeFileSync(path.join(root,'model-atlas.html'),shell('GPT and Codex · inference atlas','atlas',0));
fs.writeFileSync(path.join(root,'papers.html'),shell('GPT and Codex · primary reading library','papers',0));
const original=fs.readFileSync(path.join(root,'examples/model-lab.mjs'),'utf8');
const browserCode=original.slice(0,original.indexOf('if(process.argv[1]')).replace(/import[^\\n]+\\n/,'').replaceAll('export function ','function ');
fs.writeFileSync(path.join(root,'shared/model-lab-browser.js'),'(()=>{'+browserCode+';globalThis.MODEL_LAB={attention,softmax,trainBigram,ropePair,dot,cachedAttention};})();');
const originalLines=original.split(/\\r?\\n/).map((line,i)=>'<span id="L'+(i+1)+'">'+String(i+1).padStart(4)+'  '+escape(line)+'</span>').join('\\n');
fs.writeFileSync(path.join(root,'sources/view/modelLab.html'),'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Original model lab</title><link rel="stylesheet" href="../../shared/course.css"><link rel="stylesheet" href="../../shared/light.css"></head><body><main><a href="../../index.html">Course map</a><h1>Original educational model lab</h1><p>This is an original teaching implementation, not GPT source or a private OpenAI model. Line numbers refer to this course version.</p><pre><code>'+originalLines+'</code></pre></main></body></html>');`);
 s=s.replace("[['index.html',''],['assessments.html',''],","[['index.html',''],['assessments.html',''],['model-atlas.html',''],['papers.html',''],");
 s=s.replace('30 sessions · source, mathematics, experiments','50 sessions · models, data, inference, agents');
 s=s.replace('<script defer src="${prefix}shared/course.js"></script>','<script defer src="${prefix}shared/model-simulations.js"></script><script defer src="${prefix}shared/model-lab-browser.js"></script><script defer src="${prefix}shared/model-mechanisms.js"></script><script defer src="${prefix}shared/course.js"></script>');
 return s;
});
edit('shared/course.js',s=>{
 if(s.includes('function readingList'))return s;
 s=s.replace('function recommendation(){',`function readingList(d){return d.readings?.length?'<section id="readings"><h2>Original papers and official documentation</h2><p>Read these alongside the derivations. A published technique is not a disclosure that a current GPT uses that exact implementation.</p>'+d.readings.map(k=>{const r=C.references[k];return '<article><h3><a href="'+esc(r.url)+'" target="_blank" rel="noreferrer">'+esc(r.title)+'</a></h3><p>'+esc(r.task)+'</p></article>';}).join('')+'</section>':'';}
function dayNavigation(d){const i=C.learningOrder.indexOf(d.id),before=C.learningOrder[i-1],after=C.learningOrder[i+1];return '<nav class="footer-nav">'+(before?'<a href="../day-'+String(before).padStart(2,'0')+'/lesson.html">← Study folder '+before+'</a>':'<a href="../index.html">← Course map</a>')+'<a href="../assessments.html?module='+Math.ceil(d.id/5)+'">Module quiz</a>'+(after?'<a href="../day-'+String(after).padStart(2,'0')+'/lesson.html">Next study folder '+after+' →</a>':'<a href="../assessments.html?type=comprehensive">Comprehensive quiz →</a>')+'</nav>';}
function recommendation(){`);
 s=s.replace('for(const d of C.lessons){if(!ready(d.id))','for(const id of C.learningOrder){const d=C.lessons[id-1];if(!ready(d.id))');
 s=s.replace('if(d.id%5===0){const m=d.id/5;','const completedModule=C.modules.find(m=>m.days.includes(d.id)&&m.days.every(ready));if(completedModule){const m=completedModule.id;');
 s=s.replace('Thirty source-driven sessions on Codex internals: execution, context, protocols, authority, evaluation and implementation.','Fifty sessions spanning GPT models, training data, inference systems and the Codex agent runtime.');
 s=s.replace('Read the runtime.<br>Explain the mechanism.','Understand the model.<br>Trace the agent.');
 s=s.replaceAll('/30</b>','/${C.lessons.length}</b>');
 s=s.replace('<nav class="jump"><a href="#modules">Lessons</a>','<div class="callout"><b>Where does inference happen?</b><p><a href="model-atlas.html">Explore the hosted / local / cloud deployment atlas</a> · <a href="papers.html">Original papers and official-document library</a></p><p class="hint">Suggested route: folder 1 → model foundations 31–45 → runtime folders 2–30 → integration 46–50. Existing folder IDs and saved progress are preserved.</p></div><nav class="jump"><a href="#modules">Lessons</a>');
 s=s.replace('<section id="source"><h2>Walk the pinned source</h2>','${readingList(d)}<section id="source"><h2>${d.track===\'model\'?\'Walk the original model example and runtime boundary\':\'Walk the pinned source\'}</h2>${d.track===\'model\'?\'<p>The model example is original educational code, not GPT source. The linked Codex symbol shows the integration boundary only.</p>\':\'\'}');
 s=s.replace('Upstream ${esc(w.path)}','${w.educational?\'Original example\':\'Upstream\'} ${esc(w.path)}');
 // Navigation is normalized by build/finalize-models.mjs.
 s=s.replace('moduleId<=6','moduleId<=C.modules.length');
 s=s.replaceAll('Comprehensive quiz · 60 questions','Comprehensive quiz · ${C.lessons.length*2} questions');
 s=s.replaceAll('60 questions covering all 30 lessons.','${C.lessons.length*2} questions covering all ${C.lessons.length} lessons.');
 s=s.replaceAll('12 original tasks · 100 marks · suggested 180 minutes.','${C.exam.length} tasks · ${C.exam.reduce((s,q)=>s+q.marks,0)} marks · suggested 300 minutes across two papers.');
 s=s.replace('Final exam · 100 marks','Final exam · ${C.exam.reduce((s,q)=>s+q.marks,0)} marks');
 s=s.replace('Twelve original applied tasks. Suggested time: 180 minutes;','Two papers of twelve original applied tasks each. Suggested total time: 300 minutes;');
 s=s.replaceAll('180-minute','300-minute').replace('180*60','300*60');
 s=s.replace('}/100. Independent review','}/${C.exam.reduce((s,q)=>s+q.marks,0)}. Independent review');
 s=s.replace('}/12 provisional marks','}/${C.exam.length} provisional marks');
 s=s.replace("else renderIndex();","else if(V.mode==='atlas')COURSE_MODEL.renderAtlas();else if(V.mode==='papers')COURSE_MODEL.renderPapers();else renderIndex();");
 return s;
});
edit('build/check.mjs',s=>s.replace("const c=globalThis.COURSE", "vm.runInThisContext(fs.readFileSync(path.join(root,'shared/model-simulations.js'),'utf8'));\nconst c=globalThis.COURSE").replace('c.lessons.length,30','c.lessons.length,50').replace('c.modules.length,6','c.modules.length,10').replace('n+x.marks,0),100','n+x.marks,0),200').replace('PASS: 30 lesson structures; 150 daily objective items; 48 module questions; 100 exam marks','PASS: 50 lesson structures; 250 daily objective items; 80 module questions; 200 exam marks'));
console.log('Expanded builder, navigation, assessment counts and source handling.');
