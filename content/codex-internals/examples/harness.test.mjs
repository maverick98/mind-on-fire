import test from 'node:test';
import assert from 'node:assert/strict';
import {Harness,ScriptedAdapter,projectContext,saveEvents,loadEvents} from './harness.mjs';
test('denied mutation leaves in-memory workspace unchanged and returns an observation',async()=>{
 const h=new Harness({workspace:{x:'before'}});
 const r=await h.run(new ScriptedAdapter([{type:'tool',name:'set',key:'x',value:'after'}]));
 assert.equal(r.workspace.x,'before');assert.equal(r.events[1].ok,false);assert.equal(r.events[1].error,'permission denied');
});
test('results preserve call identity, including after a recoverable error',async()=>{
 const r=await new Harness({workspace:{x:'42'}}).run(new ScriptedAdapter([{type:'tool',name:'unknown',key:'x'},{type:'tool',name:'read',key:'x'}]));
 assert.equal(r.events[0].id,r.events[1].id);assert.equal(r.events[2].id,r.events[3].id);assert.notEqual(r.events[0].id,r.events[2].id);assert.equal(r.events[3].value,'42');
});
test('nonterminating proposals stop with budget, distinct from final',async()=>{
 const r=await new Harness({budget:3}).run({next:async()=>({type:'tool',name:'read',key:'none'})});
 assert.equal(r.reason,'budget');assert.equal(r.events.length,6);
});
test('pre-cancelled run performs no in-memory write',async()=>{
 const controller=new AbortController();controller.abort();
 const r=await new Harness({workspace:{x:'a'},allow:['set']}).run(new ScriptedAdapter([{type:'tool',name:'set',key:'x',value:'b'}]),{signal:controller.signal});
 assert.equal(r.reason,'cancelled');assert.equal(r.workspace.x,'a');assert.equal(r.events.length,0);
});
test('event load is data-only and does not repeat append effects',async()=>{
 const h=new Harness({workspace:{x:''},allow:['append']});
 const r=await h.run(new ScriptedAdapter([{type:'tool',name:'append',key:'x',value:'!'}]));
 const restored=loadEvents(saveEvents(r.events));assert.deepEqual(restored,r.events);assert.equal(h.workspace.x,'!');
});
test('suffix projection has an explicit cap, can lose early facts and returns independent data',()=>{
 const events=Array.from({length:12},(_,i)=>({type:'result',id:String(i),value:i===0?'critical constraint':i}));
 const p=projectContext(events,8);assert.equal(p.length,8);assert.equal(p.some(e=>e.value==='critical constraint'),false);p[0].value='changed';assert.equal(events[4].value,4);assert.deepEqual(projectContext(events,0),[]);
});
test('unsafe object keys are rejected before mutation',async()=>{
 const r=await new Harness({allow:['set']}).run(new ScriptedAdapter([{type:'tool',name:'set',key:'__proto__',value:'x'}]));assert.equal(r.events[1].error,'invalid key');assert.equal(Object.getPrototypeOf(r.workspace),Object.prototype);
});
test('loader rejects unsupported record shapes',()=>{assert.throws(()=>loadEvents('{"not":"events"}'));assert.throws(()=>loadEvents('[{"type":"execute","id":"x"}]'));});
