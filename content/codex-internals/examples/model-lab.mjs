/** Original miniature mechanisms. These are NOT OpenAI model weights or production GPT code. */
import {fileURLToPath} from 'node:url';
export function dot(a,b){if(a.length!==b.length)throw Error('dimension mismatch');return a.reduce((s,x,i)=>s+x*b[i],0);}
export function softmax(logits){const m=Math.max(...logits),e=logits.map(x=>Math.exp(x-m)),z=e.reduce((a,b)=>a+b,0);if(!Number.isFinite(z)||z<=0)throw Error('invalid logits');return e.map(x=>x/z);}
export function embed(ids,table){return ids.map(id=>{if(!table[id])throw Error('unknown token');return table[id].slice();});}
export function attention(Q,K,V,{causal=true,queryOffset=0}={}){
 if(!Q.length||!K.length||K.length!==V.length)throw Error('invalid shapes');
 return Q.map((q,i)=>{
  const scores=K.map((k,j)=>causal&&j>i+queryOffset?-Infinity:dot(q,k)/Math.sqrt(q.length));
  const weights=softmax(scores),output=V[0].map((_,d)=>weights.reduce((s,w,j)=>s+w*V[j][d],0));
  return {weights,output};
 });
}
export function cachedAttention(q,k,v,cache){
 const next={K:[...cache.K,k.slice()],V:[...cache.V,v.slice()]};
 return {cache:next,...attention([q],next.K,next.V,{queryOffset:next.K.length-1})[0]};
}
export function layerNorm(x,epsilon=1e-5){const mean=x.reduce((a,b)=>a+b,0)/x.length,variance=x.reduce((s,v)=>s+(v-mean)**2,0)/x.length;return x.map(v=>(v-mean)/Math.sqrt(variance+epsilon));}
export function ropePair(x,angle){return[x[0]*Math.cos(angle)-x[1]*Math.sin(angle),x[0]*Math.sin(angle)+x[1]*Math.cos(angle)];}
export function crossEntropy(logits,target){const p=softmax(logits);if(!Number.isInteger(target)||target<0||target>=p.length)throw Error('invalid target');return -Math.log(p[target]);}
export function logitGradient(logits,target){return softmax(logits).map((p,i)=>p-(i===target?1:0));}
export function trainBigram(tokens,{vocab=4,epochs=120,rate=.15}={}){
 const weights=Array.from({length:vocab},()=>Array(vocab).fill(0)),losses=[];
 for(let epoch=0;epoch<epochs;epoch++){
  let loss=0;
  for(let i=0;i<tokens.length-1;i++){
   const row=weights[tokens[i]],target=tokens[i+1];loss+=crossEntropy(row,target);
   const grad=logitGradient(row,target);for(let j=0;j<vocab;j++)row[j]-=rate*grad[j];
  }
  losses.push(loss/(tokens.length-1));
 }
 return{weights,losses};
}
export function dpoLoss(policyChosen,policyRejected,refChosen,refRejected,beta=.1){const margin=beta*((policyChosen-policyRejected)-(refChosen-refRejected));return Math.max(0,-margin)+Math.log1p(Math.exp(-Math.abs(margin)));}
export function kvBytes({layers,kvHeads,headDim,tokens,batch=1,bytes=2}){return 2*layers*kvHeads*headDim*tokens*batch*bytes;}
export function quantize(values,bits=8){if(!Number.isInteger(bits)||bits<2||bits>16)throw Error('invalid bit width');const qmax=2**(bits-1)-1,scale=Math.max(...values.map(Math.abs))/qmax||1;const integers=values.map(x=>Math.max(-qmax,Math.min(qmax,Math.round(x/scale))));return{scale,integers,restored:integers.map(q=>q*scale)};}
export function speculativeAccept(p,q,u){if(q<=0)throw Error('draft probability must be positive');return u<Math.min(1,p/q);}
export function cosine(a,b){const denom=Math.sqrt(dot(a,a)*dot(b,b));if(!denom)throw Error('zero vector');return dot(a,b)/denom;}
export function retrieve(query,documents,k=2){return documents.map(d=>({...d,score:cosine(query,d.embedding)})).sort((a,b)=>b.score-a.score).slice(0,k);}
export function deployment(kind){
 const modes={hosted:{client:'user device',harness:'local host in this teaching configuration',inference:'configured hosted model provider',tools:'local host and/or connected services',data:'selected request input crosses the provider boundary'},local:{client:'user device',harness:'local host',inference:'local model service on its configured CPU/GPU',tools:'local host and/or connected services',data:'model inference can remain local; remote tools can still transmit data'},cloud:{client:'user browser/app',harness:'cloud execution environment',inference:'configured hosted model provider',tools:'cloud sandbox and/or connected services',data:'request and execution data traverse the configured cloud services'}};
 if(!modes[kind])throw Error('unknown deployment');return modes[kind];
}
export function evidenceLedger(){return{published:'model interface, documented settings and historical papers',observable:'selected model label and reported usage under the host contract',unknown:'exact proprietary parameter count, data mixture, physical GPU allocation and undisclosed serving topology'};}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const X=[[1,0],[0,1],[1,1]];
 const train=trainBigram([0,1,2,3,0,1,2,3,0,1,2,3]);
 console.log(JSON.stringify({causalAttention:attention(X,X,X),training:{firstLoss:train.losses[0],lastLoss:train.losses.at(-1)},kvBytes:kvBytes({layers:24,kvHeads:8,headDim:128,tokens:4096}),hosted:deployment('hosted'),limits:evidenceLedger()},null,2));
}
