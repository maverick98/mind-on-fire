// Remap the existing searchable library to the new learning order without editing originals.
'use strict';
(()=>{
const assignments={};for(const d of SPIRAL.lessons)if(d.id>10&&d.readings.length)assignments[d.id]=d.readings.map(({resource,...a})=>a);
MATERIALS.curatedAssignments=assignments;
for(const f of MATERIALS.files)f.assignedLessons=SPIRAL.lessons.filter(d=>d.id>10&&d.readings.some(r=>r.id===f.id)).map(d=>d.id);
COURSE.lessons=SPIRAL.lessons.map(d=>({id:d.id,title:d.title}));
globalThis.MATERIALS_SPIRAL=true;
const updateLinks=()=>document.querySelectorAll('a[href^="day-"]').forEach(a=>{a.setAttribute('href','learn/'+a.getAttribute('href'));if(a.textContent.startsWith('Day '))a.textContent=a.textContent.replace('Day ','Lesson ');});
new MutationObserver(updateLinks).observe(document.body,{childList:true,subtree:true});updateLinks();
})();
