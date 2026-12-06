/** Educational, deterministic harness. No shell, network or real filesystem tools. */
import { fileURLToPath } from 'node:url';
export class Harness {
 constructor({workspace={},allow=['read'],budget=6,contextCap=8}={}){
  if(!Number.isInteger(budget)||budget<1)throw new Error('positive integer budget required');
  if(!Number.isInteger(contextCap)||contextCap<0)throw new Error('nonnegative integer context cap required');
  this.workspace={...workspace};this.allow=new Set(allow);this.budget=budget;this.contextCap=contextCap;this.events=[];
 }
 async run(adapter,{signal}={}){
  for(let step=0;step<this.budget;step++){
   if(signal?.aborted)return this.finish('cancelled');
   const item=await adapter.next(projectContext(this.events,this.contextCap),step);
   if(signal?.aborted)return this.finish('cancelled');
   if(item?.type==='final')return this.finish('final',String(item.text??''));
   const id=`call-${this.events.filter(e=>e.type==='call').length+1}`;
   this.events.push({type:'call',id,item:JSON.parse(JSON.stringify(item??null))});
   let result;
   if(!item||item.type!=='tool'||!['read','set','append'].includes(item.name))result={ok:false,error:'unsupported item/tool'};
   else if(!this.allow.has(item.name))result={ok:false,error:'permission denied'};
   else if(typeof item.key!=='string'||['__proto__','constructor','prototype'].includes(item.key))result={ok:false,error:'invalid key'};
   else if(item.name==='read')result=Object.hasOwn(this.workspace,item.key)?{ok:true,value:this.workspace[item.key]}:{ok:false,error:'missing key'};
   else if(typeof item.value!=='string')result={ok:false,error:'value must be a string'};
   else if(item.name==='set'){this.workspace[item.key]=item.value;result={ok:true,value:item.value};}
   else{this.workspace[item.key]=String(this.workspace[item.key]??'')+item.value;result={ok:true,value:this.workspace[item.key]};}
   this.events.push({type:'result',id,...result});
  }
  return this.finish('budget');
 }
 finish(reason,text=''){return{reason,text,events:structuredClone(this.events),workspace:{...this.workspace}};}
}
export function projectContext(events,cap){if(!Number.isInteger(cap)||cap<0)throw Error('invalid cap');return cap===0?[]:structuredClone(events.slice(-cap));}
export function saveEvents(events){return JSON.stringify(events);}
export function loadEvents(text){const events=JSON.parse(text);if(!Array.isArray(events)||events.some(e=>!e||!['call','result'].includes(e.type)||typeof e.id!=='string'))throw Error('invalid event record');return events;}
export class ScriptedAdapter{constructor(items){this.items=items;}async next(_context,step){return this.items[step]??{type:'final',text:'script complete'};}}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const harness=new Harness({workspace:{answer:'41'},allow:['read','set'],budget:6});
 const result=await harness.run(new ScriptedAdapter([{type:'tool',name:'read',key:'answer'},{type:'tool',name:'set',key:'answer',value:'42'},{type:'tool',name:'read',key:'answer'},{type:'final',text:'Verified the in-memory answer is 42.'}]));
 console.log(JSON.stringify(result,null,2));
}
