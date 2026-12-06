import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
function edit(file,fn){const p=path.join(root,file);fs.writeFileSync(p,fn(fs.readFileSync(p,'utf8')));}
edit('build/build.mjs',s=>{
 const old='<script defer src="${prefix}shared/course.js"></script>';
 if(!s.includes('shared/materials-data.js'))s=s.replace(old,'<script defer src="${prefix}shared/materials-data.js"></script><script defer src="${prefix}shared/resource-labs-data.js"></script><script defer src="${prefix}shared/materials.js"></script>'+old);
 return s;
});
edit('shared/course.js',s=>{
 if(s.includes('COURSE_MATERIALS.readingsFor'))return s;
 s=s.replace('function recommendation(){','function recommendation(){const resourceRepair=COURSE_MATERIALS.recommendation();if(resourceRepair)return resourceRepair;');
 s=s.replace('${readingList(d)}','${COURSE_MATERIALS.readingsFor(d,V.prefix)}${readingList(d)}');
 s=s.replace('S.attach(d);attachTrace(d);','S.attach(d);COURSE_MATERIALS.watchLesson(d);attachTrace(d);');
 s=s.replace('<a href="papers.html">Original papers and official-document library</a>','<a href="papers.html">Original papers and official-document library</a> · <a href="materials.html">Your local resources</a> · <a href="coverage-audit.html">Coverage audit</a>');
 s=s.replace("else renderIndex();","else if(V.mode==='resources')COURSE_MATERIALS.render();else if(V.mode==='resource-labs')COURSE_MATERIALS.renderLabs();else if(V.mode==='resource-lab')COURSE_MATERIALS.renderLab(V.id);else if(V.mode==='coverage')COURSE_MATERIALS.renderCoverage();else renderIndex();");
 return s;
});
console.log('Integrated local reading paths, adaptive reading repair, resource labs and coverage audit.');
