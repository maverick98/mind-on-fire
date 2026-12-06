'use strict';
(()=>{
 const root=new URL(COURSE_VIEW.prefix,location.href),archive=new URL('archive/legacy-v1/',root);
 const rootItems=/^(sources|shared|examples|my_resources|resource-notes|reading-notes)\//;
 const rootPages=/^(model-atlas|papers|materials|coverage-audit|resource-labs|supplement-[\w-]+)\.html$/;
 function repair(){for(const el of document.querySelectorAll('[href],[src]'))for(const attr of ['href','src']){
  const raw=el.getAttribute(attr);if(!raw||raw.startsWith('#')||/^[a-z]+:/i.test(raw))continue;
  const u=new URL(raw,location.href);if(!u.href.startsWith(archive.href))continue;
  const relative=u.pathname.slice(archive.pathname.length);
  if(rootItems.test(relative)||rootPages.test(relative))el.setAttribute(attr,new URL(relative+u.search+u.hash,root).href);
 }}
 const banner=document.createElement('aside');banner.className='callout';banner.innerHTML=`<b>Earlier course archive</b><p>These are earlier topics and their original progress record. <a href="${root}index.html">Continue the active course</a> · <a href="${archive}preserved-work.html">Preserved notes &amp; progress backup</a></p>`;document.querySelector('main').prepend(banner);
 repair();new MutationObserver(repair).observe(document.querySelector('main'),{childList:true,subtree:true});
})();
