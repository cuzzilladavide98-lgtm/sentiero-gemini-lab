const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const src=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const a=src.indexOf("const GEMINI_ENDPOINT='");
const b=src.indexOf('/* ── Voce dell\'osservatrice',a);
assert(a>=0&&b>a,'adapter block');
const adapter=src.slice(a,b);
function resp(status,data){ return {ok:status>=200&&status<300,status,headers:{get:()=>null},json:async()=>data}; }
const calls=[],logs=[];
const ctx={console,AbortController,setTimeout,clearTimeout,Math,navigator:{onLine:true},window:{AbortController},
  S:{settings:{aiModel:'max'}},AI_HEAVY_TASKS:new Set(['distill','observer','fruit','ocr','observer-distill']),_ocrMediaResolution:()=> 'high',
  GEMINI_KEY:'key',regCantiere:(tipo,d)=>logs.push({tipo,...d}),aiModels:()=>['gemini-3.7-flash'],
  fetch:async(url,opt)=>{ calls.push({url,opt});
    if(opt.method==='POST'&&/\/interactions$/.test(url)) return resp(200,{id:'bg_123',model:'gemini-3.7-flash',status:'completed',steps:[{type:'model_output',content:[{type:'text',text:'pagina letta'}]}],usage:{total_input_tokens:123,total_output_tokens:12,total_thought_tokens:7}});
    if(opt.method==='DELETE') return resp(204,{});
    throw new Error('unexpected '+opt.method+' '+url);
  }};
vm.createContext(ctx); vm.runInContext(adapter+'\nglobalThis.__aiCall=aiCall;',ctx,{timeout:1000});
(async()=>{
  const r=await ctx.__aiCall({task:'ocr',media:true,models:['gemini-3.7-flash'],background:true,backgroundTimeout:210000,user:[{type:'text',text:'x'},{type:'image',mime_type:'image/jpeg',data:'AA==',resolution:'high'}],reasoning:'low'});
  assert(!r.err); assert.strictEqual(r.text,'pagina letta'); assert.strictEqual(r.background,true); assert.strictEqual(r.deleted,true);
  assert.strictEqual(calls.length,2); assert.strictEqual(calls[0].url,'https://generativelanguage.googleapis.com/v1beta/interactions');
  const body=JSON.parse(calls[0].opt.body); assert.strictEqual(body.background,true); assert.strictEqual(body.store,true); assert.strictEqual(body.generation_config.thinking_level,'medium');
  assert(/\/interactions\/bg_123$/.test(calls[1].url)); assert.strictEqual(calls[1].opt.method,'DELETE');
  assert.strictEqual(logs.at(-1).background,1); assert.strictEqual(logs.at(-1).deleted,1);
  console.log('PASS: Max OCR uses background store=true and deletes the interaction after retrieval');
})().catch(e=>{ console.error(e.stack||e); process.exit(1); });
