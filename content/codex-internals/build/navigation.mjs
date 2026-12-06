const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
/** Compatibility addresses forward to one home; they never render another course map. */
export function homeRedirect(target){
 if(!['index.html','../index.html'].includes(target))throw Error('Unexpected course-home target');
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Opening the course home</title><link rel="canonical" href="${escape(target)}"><meta name="robots" content="noindex"><script>const destination=new URL(${JSON.stringify(target)},location.href);destination.search=location.search;destination.hash=location.hash;location.replace(destination.href);</script><noscript><meta http-equiv="refresh" content="0;url=${escape(target)}"></noscript></head><body><p>The course has one home: the root <code>index.html</code>.</p><p><a href="${escape(target)}">Open the course home</a></p></body></html>`;
}
