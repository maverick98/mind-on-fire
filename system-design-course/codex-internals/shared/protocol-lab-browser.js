(()=>{/** Original deterministic teaching subsets. No transport, OAuth, LLM or full conformance implementation. */
const MCP_VERSION='2026-07-28';
const A2A_VERSION='1.0';
const TERMINAL=new Set(['COMPLETED','FAILED','CANCELED','REJECTED']);
const EDGES={SUBMITTED:['WORKING','CANCELED','REJECTED','FAILED'],WORKING:['INPUT_REQUIRED','AUTH_REQUIRED','COMPLETED','FAILED','CANCELED'],INPUT_REQUIRED:['WORKING','CANCELED','FAILED'],AUTH_REQUIRED:['WORKING','CANCELED','FAILED']};
function validateMessage(message){
 if(!message||typeof message.messageId!=='string'||!message.messageId||message.role!=='ROLE_USER'||!Array.isArray(message.parts)||!message.parts.length)throw Error('invalid teaching Message');
 for(const p of message.parts)if(!p||['text','raw','url','data'].filter(k=>Object.hasOwn(p,k)).length!==1||typeof p.text!=='string')throw Error('teaching subset accepts text-only Parts with one content field');
 return true;
}
function createAgentLab(){
 const tasks=new Map(),receipts=new Map(),chunks=new Map();let next=0;
 function owned(id,principal){const task=tasks.get(id);if(!task||task.owner!==principal)throw Error('task unavailable');return task;}
 function snapshot(t){const{owner,...wire}=t;return structuredClone(wire);}
 return{
 admit(message,principal='coordinator'){
 validateMessage(message);if(!principal)throw Error('principal required');
 const key=JSON.stringify([principal,message.messageId]),fingerprint=JSON.stringify(message),prior=receipts.get(key);
 if(prior){if(prior.fingerprint!==fingerprint)throw Error('messageId reused with changed content');return snapshot(owned(prior.taskId,principal));}
 let t;if(message.taskId){t=owned(message.taskId,principal);if(TERMINAL.has(t.status.state.replace('TASK_STATE_','')))throw Error('terminal task cannot restart');if(message.contextId&&message.contextId!==t.contextId)throw Error('context mismatch');}
 else{next++;t={id:'task-'+next,contextId:message.contextId||'context-1',owner:principal,status:{state:'TASK_STATE_SUBMITTED'},artifacts:[],history:[]};tasks.set(t.id,t);}
 t.history.push(structuredClone(message));receipts.set(key,{taskId:t.id,fingerprint});return snapshot(t);
 },
 step(id,state,principal='coordinator'){
 const t=owned(id,principal),old=t.status.state.replace('TASK_STATE_','');if(!(EDGES[old]||[]).includes(state))throw Error('teaching transition not allowed: '+old+' → '+state);
 t.status={state:'TASK_STATE_'+state};return snapshot(t);
 },
 cancel(id,principal='coordinator'){const t=owned(id,principal),s=t.status.state.replace('TASK_STATE_','');if(s==='CANCELED')return snapshot(t);if(TERMINAL.has(s))throw Error('task not cancelable');t.status={state:'TASK_STATE_CANCELED'};return snapshot(t);},
 append(id,artifactId,text,deliveryKey,principal='coordinator'){
 const t=owned(id,principal);if(t.status.state!=='TASK_STATE_WORKING')throw Error('teaching append requires working');
 if(typeof text!=='string'||!artifactId||!deliveryKey)throw Error('invalid chunk');
 const key=JSON.stringify([id,artifactId,deliveryKey]),prior=chunks.get(key);if(prior!==undefined){if(prior!==text)throw Error('delivery key changed content');return snapshot(t);}
 let a=t.artifacts.find(a=>a.artifactId===artifactId);if(!a){a={artifactId,name:'review-findings',parts:[{text:''}]};t.artifacts.push(a);}a.parts[0].text+=text;chunks.set(key,text);return snapshot(t);
 },
 get(id,principal='coordinator'){return snapshot(owned(id,principal));}
 };
}
function mcpRequest(method,params={},id=1){return{jsonrpc:'2.0',id,method,params:{...params,_meta:{'io.modelcontextprotocol/protocolVersion':MCP_VERSION,'io.modelcontextprotocol/clientInfo':{name:'course-client',version:'0.1.0'},'io.modelcontextprotocol/clientCapabilities':{}}}};}
function createNotesDispatcher(){
 const metadata={resultType:'complete'},notes='Study note: distinguish a tool proposal from an observed result.';
 function dispatch(request,{scope='notes:read'}={}){
 const fail=(code,message)=>({jsonrpc:'2.0',id:request?.id??null,error:{code,message}}),result=value=>({jsonrpc:'2.0',id:request.id,result:{...metadata,...value}});
 if(!request||request.jsonrpc!=='2.0'||!Object.hasOwn(request,'id')||typeof request.method!=='string')return fail(-32600,'invalid teaching request');
 if(request.params?._meta?.['io.modelcontextprotocol/protocolVersion']!==MCP_VERSION)return fail(-32022,'unsupported teaching protocol version');
 if(!request.params?._meta?.['io.modelcontextprotocol/clientCapabilities'])return fail(-32602,'capability metadata missing');
 if(request.method==='server/discover')return result({supportedVersions:[MCP_VERSION],capabilities:{tools:{},resources:{},prompts:{}}});
 if(scope!=='notes:read')return fail(-32000,'teaching scope denied');
 if(request.method==='tools/list')return result({tools:[{name:'notes_read',description:'Read the allowlisted study note',inputSchema:{type:'object',properties:{id:{type:'string'}},required:['id'],additionalProperties:false}}]});
 if(request.method==='resources/list')return result({resources:[{uri:'notes://study',name:'Study notes',mimeType:'text/plain'}]});
 if(request.method==='prompts/list')return result({prompts:[{name:'review_notes',description:'Review supplied notes against evidence'}]});
 if(request.method==='tools/call'){
 if(request.params.name!=='notes_read')return fail(-32602,'unknown tool');
 const args=request.params.arguments;if(!args||typeof args.id!=='string'||Object.keys(args).some(k=>k!=='id'))return result({isError:true,content:[{type:'text',text:'expected one string id'}]});
 return result({isError:args.id!=='study',content:[{type:'text',text:args.id==='study'?notes:'document unavailable'}]});
 }
 if(request.method==='resources/read')return request.params.uri==='notes://study'?result({contents:[{uri:'notes://study',mimeType:'text/plain',text:notes}]}):fail(-32602,'resource unavailable');
 if(request.method==='prompts/get')return request.params.name==='review_notes'?result({messages:[{role:'user',content:{type:'text',text:'Review the supplied notes and cite concrete evidence.'}}]}):fail(-32602,'prompt unavailable');
 return fail(-32601,'method outside teaching subset');
 }
 return{dispatch};
}
function pollModel(active,interval,runtime=63){if(!Number.isFinite(active)||active<1||!Number.isFinite(interval)||interval<=0||!Number.isFinite(runtime)||runtime<0)throw Error('invalid polling model');return{pollRate:active/interval,meanDelay:interval/2,actualDelay:Math.ceil(runtime/interval)*interval-runtime};}
function retryModel(q,k=3){if(!Number.isFinite(q)||q<0||q>1||!Number.isInteger(k)||k<1)throw Error('invalid retry model');return{success:1-q**k,attempts:Array.from({length:k},(_,i)=>q**i).reduce((a,b)=>a+b,0)};}
function descriptionCost(total,selected,tokens=50){if(!Number.isInteger(total)||!Number.isInteger(selected)||selected<0||selected>total||tokens<0)throw Error('invalid description model');return{all:total*tokens,selected:selected*tokens,saved:(total-selected)*tokens};}
function seriesSuccess(p,n){if(p<0||p>1||!Number.isInteger(n)||n<1)throw Error('invalid series model');return p**n;}
function a2aCard(){return{name:'Course Review Specialist',description:'Review a supplied study-note diff; teaching card only',version:'0.1.0',supportedInterfaces:[{url:'https://review.example.invalid/rpc',protocolBinding:'JSONRPC',protocolVersion:A2A_VERSION}],capabilities:{streaming:true,pushNotifications:false},defaultInputModes:['text/plain'],defaultOutputModes:['text/plain'],skills:[{id:'review-patch',name:'Review patch',description:'Return evidence-grounded findings without applying edits',tags:['review']}]};}
function a2aSend(id='rpc-1',messageId='message-1'){return{jsonrpc:'2.0',id,method:'SendMessage',params:{message:{messageId,role:'ROLE_USER',parts:[{text:'Review the supplied study-notes diff; do not apply it.'}]}}};}
function a2aTrace(){
 const task={id:'task-1',contextId:'context-1',status:{state:'TASK_STATE_SUBMITTED'}},wrap=(id,result)=>({jsonrpc:'2.0',id,result});
 const status=state=>({statusUpdate:{taskId:task.id,contextId:task.contextId,status:{state:'TASK_STATE_'+state}}});
 const initial={...a2aSend(),method:'SendStreamingMessage'},followup={...a2aSend('rpc-2','message-2'),method:'SendStreamingMessage'};
 followup.params.message={...followup.params.message,taskId:task.id,contextId:task.contextId,parts:[{text:'Target revision: teaching-baseline.'}]};
 const chunk=(text,append,lastChunk)=>wrap('rpc-2',{artifactUpdate:{taskId:task.id,contextId:task.contextId,artifact:{artifactId:'review-1',parts:[{text}]},append,lastChunk}});
 return[
 ['Agent Card','Inspect the advertised binding, version and streaming capability.',a2aCard()],
 ['Start stream','The client sends SendStreamingMessage; following responses are SSE data bodies.',initial],
 ['Task admitted','The stream reports work identity, not review success.',wrap('rpc-1',{task})],
 ['Input required','An interruption ends this stream; the task remains nonterminal.',wrap('rpc-1',status('INPUT_REQUIRED'))],
 ['Follow-up stream','A new streaming RPC supplies input to the same active task.',followup],
 ['Working','The second RPC stream reports progress.',wrap('rpc-2',status('WORKING'))],
 ['First chunk','Begin one identified artifact; task success is still unresolved.',chunk('Finding: ',false,false)],
 ['Last chunk','Finish the artifact, which is different from finishing the task.',chunk('verify evidence.',true,true)],
 ['Completed','A terminal status ends the second stream.',wrap('rpc-2',status('COMPLETED'))]
 ];
}
;globalThis.PROTOCOL_MODEL={createAgentLab,EDGES,TERMINAL,mcpRequest,createNotesDispatcher,pollModel,retryModel,descriptionCost,seriesSuccess,a2aCard,a2aSend,a2aTrace};})();