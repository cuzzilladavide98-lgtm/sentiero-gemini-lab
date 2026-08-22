#!/usr/bin/env node
'use strict';
const fs=require('fs'); const vm=require('vm'); const path=require('path'); const assert=require('assert');
const src=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const a=src.indexOf("const GEMINI_ENDPOINT='");
const b=src.indexOf('/* ── Voce dell\'osservatrice',a);
assert(a>=0&&b>a,'Gemini adapter block not found');
const adapter=src.slice(a,b);

function response(status,data,retryAfter=null){
  return {ok:status>=200&&status<300,status,
    headers:{get:(k)=>String(k).toLowerCase()==='retry-after'?retryAfter:null},
    json:async()=>data};
}
function success(text='ok',model='gemini-3.5-flash-lite'){
  return response(200,{model,steps:[{type:'model_output',content:[{type:'text',text}]}],usage:{total_input_tokens:7,total_output_tokens:3,total_thought_tokens:1}});
}
function make(fetchImpl){
  const logs=[]; const calls=[];
  const ctx={console,AbortController,setTimeout,clearTimeout,Math,
    navigator:{onLine:true},window:{AbortController},
    S:{settings:{aiModel:'balanced'}},AI_HEAVY_TASKS:new Set(['distill','observer','fruit','ocr','observer-distill']),_ocrMediaResolution:()=> 'high',
    GEMINI_KEY:'test-key-not-real',
    fetch:async(url,opt)=>{ calls.push({url,opt}); return fetchImpl(url,opt,calls.length); },
    regCantiere:(tipo,dati)=>logs.push({tipo,...dati}),
    aiModels:()=>['gemini-3.5-flash-lite']};
  vm.createContext(ctx);
  vm.runInContext(`${adapter}\nglobalThis.__aiCall=aiCall;`,ctx,{timeout:1000});
  return {ctx,calls,logs,aiCall:ctx.__aiCall};
}
const fruitSchema={type:'object',additionalProperties:false,properties:{frutto:{type:'string'}},required:['frutto']};

(async()=>{
  // Success: stable endpoint, header-only key, structured output, model-specific thinking.
  let m=make(async()=>success('{"frutto":"bene"}','gemini-3.7-flash'));
  let r=await m.aiCall({task:'fruit',models:['gemini-3.7-flash'],schema:fruitSchema,user:'x',reasoning:'minimal',maxOutputTokens:20});
  assert.strictEqual(r.err,undefined); assert.strictEqual(r.json.frutto,'bene'); assert.strictEqual(r.attempts,1);
  assert.strictEqual(m.calls.length,1); assert.strictEqual(m.calls[0].url,'https://generativelanguage.googleapis.com/v1/interactions');
  assert.strictEqual(m.calls[0].opt.headers['x-goog-api-key'],'test-key-not-real');
  const body=JSON.parse(m.calls[0].opt.body);
  assert.strictEqual(body.generation_config.thinking_level,'low');
  assert.strictEqual(body.store,false); assert(body.response_format&&typeof body.response_format==='object'&&!Array.isArray(body.response_format)); assert.strictEqual(body.response_format.mime_type,'application/json');
  assert(!m.calls[0].opt.body.includes('test-key-not-real'),'key leaked into request body');
  assert.strictEqual(m.logs.at(-1).api,1);
  console.log('[PASS] adapter success + v1 endpoint + key/header + structured output + 3.7 thinking');

  // Interactions may contain earlier model_output steps; user-visible text follows the final output only.
  m=make(async()=>response(200,{model:'gemini-3.7-flash',steps:[
    {type:'model_output',content:[{type:'text',text:'Wait, internal draft'}]},
    {type:'thought',summary:[{type:'text',text:'summary'}]},
    {type:'model_output',content:[{type:'text',text:'frase finale'}]}
  ],usage:{total_input_tokens:9,total_output_tokens:4,total_thought_tokens:3}}));
  r=await m.aiCall({task:'observer-line',models:['gemini-3.7-flash'],user:'x',reasoning:'low'});
  assert.strictEqual(r.err,undefined); assert.strictEqual(r.text,'frase finale');
  console.log('[PASS] final model_output extraction ignores earlier/meta model output');

  // Structured output: if the final model_output is a stray fragment but an earlier
  // model_output contains a schema-valid JSON object, recover only that validated object.
  m=make(async()=>response(200,{model:'gemini-3.7-flash',steps:[
    {type:'model_output',content:[{type:'text',text:'{"frutto":"bene"}'}]},
    {type:'model_output',content:[{type:'text',text:'trailing fragment'}]}
  ],usage:{total_input_tokens:11,total_output_tokens:6,total_thought_tokens:2}}));
  r=await m.aiCall({task:'fruit',models:['gemini-3.7-flash'],schema:fruitSchema,user:'x'});
  assert.strictEqual(r.err,undefined); assert.strictEqual(r.json.frutto,'bene'); assert(/json-step:1/.test(r.salti||''));
  console.log('[PASS] structured extraction recovers only a schema-valid model_output');

  // A schema miss on the preferred model is a model-level failure: try the next model.
  m=make(async(_u,_o,n)=>n===1?success('{"wrong":true}','gemini-3.7-flash'):success('{"frutto":"bene"}','gemini-3.5-flash-lite'));
  r=await m.aiCall({task:'fruit',models:['gemini-3.7-flash','gemini-3.5-flash-lite'],schema:fruitSchema,user:'x'});
  assert.strictEqual(r.err,undefined); assert.strictEqual(r.json.frutto,'bene'); assert.strictEqual(r.attempts,2); assert(/schema/.test(r.salti));
  console.log('[PASS] schema failure on preferred model falls through to fallback model');

  // Media requests use Google's documented v1beta Interactions endpoint.
  m=make(async()=>success('pagina','gemini-3.5-flash-lite'));
  r=await m.aiCall({task:'ocr',media:true,models:['gemini-3.5-flash-lite'],user:[{type:'image',mime_type:'image/jpeg',data:'AA=='},{type:'text',text:'x'}]});
  assert.strictEqual(r.err,undefined); assert.strictEqual(m.calls[0].url,'https://generativelanguage.googleapis.com/v1beta/interactions');
  console.log('[PASS] media route -> documented v1beta Interactions endpoint');

  // Lab 17: a 429 never retries the SAME model immediately. It enters cooldown.
  m=make(async()=>response(429,{error:{code:'rate_limit_exceeded',message:'rate limit'}},'1'));
  r=await m.aiCall({task:'x',models:['gemini-3.5-flash-lite'],user:'x'});
  assert.strictEqual(r.err,'limite'); assert.strictEqual(r.retries,0); assert.strictEqual(r.attempts,1); assert.strictEqual(m.calls.length,1); assert.strictEqual(r.cooldown,true);
  const before=m.calls.length;
  const r2=await m.aiCall({task:'x',models:['gemini-3.5-flash-lite'],user:'x'});
  assert.strictEqual(r2.err,'limite'); assert.strictEqual(r2.attempts,0); assert.strictEqual(m.calls.length,before);
  console.log('[PASS] 429 => model cooldown; next call is blocked locally with zero network');

  // A model-specific 429 may fall through once to a DIFFERENT model.
  m=make(async(_u,_o,n)=>n===1?response(429,{error:{code:'rate_limit_exceeded',message:'rate limit'}},'1'):success('fallback','gemini-3.5-flash-lite'));
  r=await m.aiCall({task:'x',models:['gemini-3.7-flash','gemini-3.5-flash-lite'],user:'x'});
  assert.strictEqual(r.err,undefined); assert.strictEqual(r.attempts,2); assert.strictEqual(m.calls.length,2); assert(/429/.test(r.salti));
  console.log('[PASS] 429 preferred model => one different-model fallback, no same-model retry');

  // Daily quota: one call, classified from the machine-readable code and put in cooldown.
  m=make(async()=>response(429,{error:{code:'quota_exceeded',message:'daily quota exceeded'}},null));
  r=await m.aiCall({task:'x',models:['gemini-3.5-flash-lite'],user:'x'});
  assert.strictEqual(r.err,'quota'); assert.strictEqual(r.attempts,1); assert.strictEqual(m.calls.length,1); assert.strictEqual(r.cooldown,true);
  console.log('[PASS] daily quota classification + no futile immediate retry');

  // Missing preferred model: fall through to second model without losing attempt accounting.
  m=make(async(_u,opt,n)=>n===1?response(404,{error:{message:'model not found'}}):success('second','gemini-3.5-flash-lite'));
  r=await m.aiCall({task:'x',models:['gemini-3.7-flash','gemini-3.5-flash-lite'],user:'x'});
  assert.strictEqual(r.err,undefined); assert.strictEqual(r.attempts,2); assert.strictEqual(m.calls.length,2); assert(/404/.test(r.salti)); assert.strictEqual(m.logs.at(-1).api,2);
  console.log('[PASS] model fallback + attempt accounting');

  // A model-specific 403 must not be misreported as a dead key if another model can answer.
  m=make(async(_u,_o,n)=>n===1?response(403,{error:{message:'model access denied'}}):success('fallback','gemini-3.5-flash-lite'));
  r=await m.aiCall({task:'ocr',media:true,models:['gemini-3.7-flash','gemini-3.5-flash-lite'],user:'x'});
  assert.strictEqual(r.err,undefined); assert.strictEqual(r.attempts,2); assert(/403/.test(r.salti));
  console.log('[PASS] 403 on preferred model falls through instead of killing valid key');

  // Authentication and schema failures stop safely.
  m=make(async()=>response(401,{error:{message:'invalid key'}}));
  r=await m.aiCall({task:'x',models:['gemini-3.5-flash-lite'],user:'x'}); assert.strictEqual(r.err,'chiave'); assert.strictEqual(m.calls.length,1);
  m=make(async()=>success('{"wrong":true}'));
  r=await m.aiCall({task:'fruit',models:['gemini-3.5-flash-lite'],schema:fruitSchema,user:'x'}); assert.strictEqual(r.err,'schema');
  console.log('[PASS] auth + malformed structured response fail closed');

  // User-aborted request before queueing must not touch the network.
  m=make(async()=>success('never'));
  const c=new AbortController(); c.abort();
  r=await m.aiCall({task:'x',models:['gemini-3.5-flash-lite'],user:'x',signal:c.signal});
  assert.strictEqual(r.err,'annullata'); assert.strictEqual(m.calls.length,0);
  console.log('[PASS] pre-aborted request: zero network calls');

  // Offline mode must preserve Base behavior by returning before network.
  m=make(async()=>success('never')); m.ctx.navigator.onLine=false;
  r=await m.aiCall({task:'x',models:['gemini-3.5-flash-lite'],user:'x'});
  assert.strictEqual(r.err,'offline'); assert.strictEqual(m.calls.length,0);
  console.log('[PASS] offline: zero network calls');
})().catch(e=>{ console.error(e.stack||e); process.exit(1); });
