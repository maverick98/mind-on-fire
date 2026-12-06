import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { buildSpiral } from './spiral.mjs';
import { buildProtocols } from './protocols.mjs';
import {buildLegacyArchive,legacyRedirect} from './legacy-archive.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
globalThis.LESSONS=[];
globalThis.Q=(question,options,answer,explanation,concept='core')=>({question,options,answer,explanation,concept});
vm.runInThisContext(fs.readFileSync(path.join(root,'content/model-references.js'),'utf8'));
vm.runInThisContext(fs.readFileSync(path.join(root,'content/model-helper.js'),'utf8'));
for(let w=1;w<=10;w++){
 const authored=fs.readFileSync(path.join(root,`content/week${w}.js`),'utf8');
 // Authored TeX stays literal; ordinary JavaScript string escapes would eat \theta etc.
 const literalMath=authored.replace(/formula:'([^']*)'/g,(_,tex)=>'formula:String.raw`'+tex+'`');
 vm.runInThisContext(literalMath,{filename:`week${w}.js`});
}
vm.runInThisContext(fs.readFileSync(path.join(root,'content/assessments.js'),'utf8'));
vm.runInThisContext(fs.readFileSync(path.join(root,'content/model-assessments.js'),'utf8'));
const labSource=fs.readFileSync(path.join(root,'content/resource-labs.js'),'utf8').replace(/formula:'([^']*)'/g,(_,tex)=>'formula:String.raw`'+tex+'`');
vm.runInThisContext(labSource);
vm.runInThisContext(fs.readFileSync(path.join(root,'content/coverage-audit.js'),'utf8'));
fs.writeFileSync(path.join(root,'shared/resource-labs-data.js'),'globalThis.RESOURCE_LABS='+JSON.stringify(RESOURCE_LABS)+';globalThis.COVERAGE_AUDIT='+JSON.stringify(COVERAGE_AUDIT)+';');
const manifest=JSON.parse(fs.readFileSync(path.join(root,'sources/manifest.json'),'utf8'));
function escape(s){return String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');}
fs.mkdirSync(path.join(root,'sources/view'),{recursive:true});
for(const [key,source] of Object.entries(manifest.files)){
 if(source.error)throw Error(source.error);
 const text=fs.readFileSync(path.join(root,'sources',source.path),'utf8');
 const lines=text.split(/\r?\n/).map((line,i)=>`<span id="L${i+1}"><a href="#L${i+1}">${String(i+1).padStart(5)}</a>  ${escape(line)}</span>`).join('\n');
 fs.writeFileSync(path.join(root,`sources/view/${key}.html`),`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(source.path)}</title><link rel="stylesheet" href="../../shared/course.css"><link rel="stylesheet" href="../../shared/light.css"><style>pre{overflow:visible;min-width:max-content}pre span:target{background:#fff0b8}pre a{color:var(--muted);text-decoration:none}body{padding:20px}pre span{scroll-margin-top:30px}</style></head><body><p><a href="../../index.html">Course map</a> · <a href="${source.url}">Pinned upstream source</a> · <a href="license.html">Apache-2.0 license</a></p><h1 style="font-size:1.6rem">${escape(source.path)}</h1><p>Revision ${manifest.commit} · SHA-256 ${source.sha256}</p><pre><code>${lines}</code></pre></body></html>`);
}
for(const d of LESSONS){
 if(d.quiz.length<4||d.sections.length<3||d.math.length<2||d.walk.length<2)throw Error(`Incomplete day ${d.id}`);
 for(const w of d.walk){
  if(w.local){const lines=fs.readFileSync(path.join(root,w.local),'utf8').split(/\r?\n/);const i=lines.findIndex(line=>line.includes('function '+w.symbol+'('));if(i<0)throw Error('Missing educational symbol '+w.symbol);w.line=i+1;w.path=w.local;w.url='../sources/view/modelLab.html#L'+w.line;w.educational=true;w.excerpt=lines.slice(i,i+24).map((line,j)=>String(i+j+1).padStart(4)+'  '+line).join('\n');continue;}
  const source=manifest.files[w.src];if(!source||source.error)throw Error(`Missing ${w.src}`);
  const text=fs.readFileSync(path.join(root,'sources',source.path),'utf8');
  const lines=text.split(/\r?\n/);
  const symbol=source.symbols.find(x=>x.name===w.symbol);
  if(!symbol)throw Error(`Missing symbol ${w.symbol} in ${w.src}`);
  w.line=symbol.line;w.path=source.path;w.url=source.url+`#L${w.line}`;
  w.excerpt=lines.slice(w.line-1,w.line+23).map((line,i)=>`${String(w.line+i).padStart(4)}  ${line}`).join('\n');
 }
 d.commit=manifest.commit;

}
fs.writeFileSync(path.join(root,'shared/course-data.js'),'globalThis.COURSE='+JSON.stringify({lessons:LESSONS,modules:MODULES,exam:EXAM,commit:manifest.commit,references:MODEL_REFERENCES,learningOrder:[1,...Array.from({length:15},(_,i)=>31+i),...Array.from({length:29},(_,i)=>2+i),...Array.from({length:5},(_,i)=>46+i)]})+';\n');
fs.writeFileSync(path.join(root,'advanced.html'),legacyRedirect('archive/legacy-v1/index.html'));
fs.writeFileSync(path.join(root,'assessments.html'),legacyRedirect('archive/legacy-v1/assessments.html'));
fs.writeFileSync(path.join(root,'model-atlas.html'),shell('GPT and Codex · inference atlas','atlas',0));
fs.writeFileSync(path.join(root,'papers.html'),shell('GPT and Codex · primary reading library','papers',0));
fs.writeFileSync(path.join(root,'materials.html'),shell('Your local course resources','resources',0));
fs.writeFileSync(path.join(root,'resource-labs.html'),shell('Applied resource labs','resource-labs',0));
fs.writeFileSync(path.join(root,'coverage-audit.html'),shell('Books and diagrams · course coverage audit','coverage',0));
for(const key of Object.keys(RESOURCE_LABS))fs.writeFileSync(path.join(root,'supplement-'+key+'.html'),shell(RESOURCE_LABS[key].title,'resource-lab',key));
const original=fs.readFileSync(path.join(root,'examples/model-lab.mjs'),'utf8');
const browserCode=original.slice(0,original.indexOf('if(process.argv[1]')).replace(/import[^\n]+\n/,'').replaceAll('export function ','function ');
fs.writeFileSync(path.join(root,'shared/model-lab-browser.js'),'(()=>{'+browserCode+';globalThis.MODEL_LAB={attention,softmax,trainBigram,ropePair,dot,cachedAttention};})();');
const originalLines=original.split(/\r?\n/).map((line,i)=>'<span id="L'+(i+1)+'">'+String(i+1).padStart(4)+'  '+escape(line)+'</span>').join('\n');
fs.writeFileSync(path.join(root,'sources/view/modelLab.html'),'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Original model lab</title><link rel="stylesheet" href="../../shared/course.css"><link rel="stylesheet" href="../../shared/light.css"></head><body><main><a href="../../index.html">Course map</a><h1>Original educational model lab</h1><p>This is an original teaching implementation, not GPT source or a private OpenAI model. Line numbers refer to this course version.</p><pre><code>'+originalLines+'</code></pre></main></body></html>');
for(const [name,prefix] of [['advanced.html',''],['assessments.html',''],['model-atlas.html',''],['papers.html',''],['materials.html',''],['resource-labs.html',''],['coverage-audit.html',''],...Object.keys(RESOURCE_LABS).map(k=>['supplement-'+k+'.html',''])]){
 const file=path.join(root,name);
 fs.writeFileSync(file,fs.readFileSync(file,'utf8').replace('</head>',`<link rel="stylesheet" href="${prefix}shared/light.css"></head>`));
}
buildSpiral();
buildProtocols();
buildLegacyArchive(root,LESSONS,shell);
function shell(title,mode,id,prefix=mode==='day'?'../':'',archive=false){return `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="Source-driven graduate-level Codex internals course with interactive simulations and adaptive quizzes."><title>${escape(title)}</title><link rel="stylesheet" href="${prefix}shared/course.css"><script>window.COURSE_VIEW=${JSON.stringify({mode,id,prefix,archive})};window.MathJax={tex:{inlineMath:[['\\\\(','\\\\)']]},svg:{fontCache:'local'},options:{enableMenu:false},startup:{typeset:false}};</script><script defer src="${prefix}shared/vendor/mathjax/tex-svg-full.js"></script><script defer src="${prefix}shared/course-data.js"></script><script defer src="${prefix}shared/simulations.js"></script><script defer src="${prefix}shared/model-simulations.js"></script><script defer src="${prefix}shared/model-lab-browser.js"></script><script defer src="${prefix}shared/model-mechanisms.js"></script><script defer src="${prefix}shared/materials-data.js"></script><script defer src="${prefix}shared/resource-labs-data.js"></script><script defer src="${prefix}shared/materials.js"></script><script defer src="${prefix}shared/course.js"></script>${archive?`<script defer src="${prefix}shared/legacy-archive.js"></script>`:''}<link rel="stylesheet" href="${prefix}shared/light.css"></head><body><a href="#main" class="skip">Skip to lesson</a><header class="top"><a class="brand" href="${prefix}index.html">CODEX <span>/ INTERNALS</span></a><small>50 sessions · models, data, inference, agents</small><a href="${prefix}assessments.html">Assessments &amp; learning record</a></header><main id="main"><p>Loading course…</p><noscript>JavaScript is required for interactive lessons and quizzes. The adjacent source-map.md, lab.md and exercises.md remain readable without it.</noscript></main></body></html>`;}
console.log(JSON.stringify({rewrittenCourse:{lessons:50,modules:10,dailyObjectiveItems:200,moduleNumericItems:50,moduleWrittenItems:50,comprehensiveItems:100,examTasks:10,examMarks:200},retainedArchive:{lessons:LESSONS.length,sourceFiles:Object.keys(manifest.files).length}},null,2));
