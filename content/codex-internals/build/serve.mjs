import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const port=Number(process.env.CODEX_COURSE_PORT||8791);
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.md':'text/plain; charset=utf-8','.json':'application/json; charset=utf-8','.rs':'text/plain; charset=utf-8','.svg':'image/svg+xml','.pdf':'application/pdf','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.gif':'image/gif','.txt':'text/plain; charset=utf-8','.docx':'application/vnd.openxmlformats-officedocument.wordprocessingml.document','.pptx':'application/vnd.openxmlformats-officedocument.presentationml.presentation'};
http.createServer((req,res)=>{
 if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return;}
 let name;try{name=decodeURIComponent(new URL(req.url,'http://localhost').pathname);}catch{res.writeHead(400);res.end();return;}
 if(name==='/__course_health'){res.setHeader('Content-Type','application/json');res.end(JSON.stringify({course:'codex-internals-course',version:1}));return;}
 if(/^\/day-(0[1-9]|[1-4][0-9]|50)(?:\/|$)/.test(name)){const u=new URL(req.url,'http://localhost');res.writeHead(302,{Location:'/archive/legacy-v1'+name+u.search});res.end();return;}
 if(name==='/'||name.endsWith('/'))name+='index.html';
 const target=path.resolve(root,'.'+name);
 if(target!==root&&!target.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
 try{
  const info=fs.statSync(target);if(!info.isFile())throw Error('not file');
  const headers={'Content-Type':types[path.extname(target)]||'text/plain; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Accept-Ranges':'bytes'};
  if(req.headers.range){
   const m=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
   if(!m||(!m[1]&&!m[2])){res.writeHead(416,{'Content-Range':`bytes */${info.size}`});res.end();return;}
   const start=m[1]?Number(m[1]):Math.max(0,info.size-Number(m[2])),end=m[1]?(m[2]?Math.min(info.size-1,Number(m[2])):info.size-1):info.size-1;
   if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||start>end||start>=info.size){res.writeHead(416,{'Content-Range':`bytes */${info.size}`});res.end();return;}
   res.writeHead(206,{...headers,'Content-Range':`bytes ${start}-${end}/${info.size}`,'Content-Length':end-start+1});if(req.method==='HEAD')res.end();else fs.createReadStream(target,{start,end}).pipe(res);return;
  }
  res.writeHead(200,{...headers,'Content-Length':info.size});if(req.method==='HEAD')res.end();else fs.createReadStream(target).pipe(res);
 }catch{res.writeHead(404);res.end('Not found');}
}).listen(port,'127.0.0.1',()=>console.log(`Course: http://127.0.0.1:${port}/`));
