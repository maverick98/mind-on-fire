'use strict';
document.getElementById('backup-progress').addEventListener('click',()=>{
 try{
  const keys=['codex-internals-course-v1','codex-window-orientation-v1','codex-window-to-internals-v2'];
  const records=Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)]));
  const blob=new Blob([JSON.stringify({exportedAt:new Date().toISOString(),origin:location.origin,format:'codex-course-raw-storage-v1',records},null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='codex-course-all-progress.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  document.getElementById('backup-status').textContent=`Exported ${Object.values(records).filter(v=>v!==null).length} saved records. No records were changed.`;
 }catch(e){document.getElementById('backup-status').textContent='Browser storage unavailable: '+e.message;}
});
