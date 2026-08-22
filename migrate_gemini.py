from pathlib import Path
import re

ROOT=Path('/mnt/data/SENTIERO_GEMINI_LAB')
p=ROOT/'index.html'
s=p.read_text(encoding='utf-8')

def once(old,new,label=None):
    global s
    c=s.count(old)
    if c!=1:
        raise AssertionError(f'{label or old[:60]}: expected 1, got {c}')
    s=s.replace(old,new,1)

def rx(pattern,repl,label=None,flags=re.S):
    global s
    ns,n=re.subn(pattern,repl,s,count=1,flags=flags)
    if n!=1:
        raise AssertionError(f'{label or pattern[:60]}: expected 1, got {n}')
    s=ns

# ---- LAB identity + origin-isolated storage ---------------------------------
s=s.replace('<title>Sentiero — Diario vocale</title>','<title>Sentiero — Gemini Lab</title>')
s=s.replace('<meta name="apple-mobile-web-app-title" content="Sentiero">','<meta name="apple-mobile-web-app-title" content="Sentiero Lab">')
s=s.replace("const APP_VERSION='v60S.271.1 · 2026-08-20';","const APP_VERSION='v60S.271.1-gemini-lab.1 · 2026-08-21';")

# Every literal localStorage key used by the app gets a LAB namespace. This is
# deliberately scoped to known string literals, not a blind source-wide rename.
keys = [
 'sentiero-v1','sentiero-lingua-','sentiero-registro-v1','sentiero-sfx-v1',
 'sentiero-seal-v1','sentiero-scatola-v1','sentiero-rm-avvisato','sentiero-meteo',
 'sentiero-cielo-pos','sentiero-soglia','sentiero-patto-no','sentiero-perla',
 'sentiero-dono','sentiero-presenza','sentiero-seme','sentiero-snd-v1',
 'sentiero-pre-import','sentiero-onboarded','sentiero-mano'
]
for k in keys:
    s=s.replace("'"+k+"'", "'sentiero-gemini-lab-"+k[len('sentiero-'):] + "'")

# ---- Remove local ML UI/settings/handlers -----------------------------------
rx(r'''<!-- v241: le parole qui le legge chi non sa niente di modelli\..*?(?=\s*<div class="switchrow"><span>Animazioni</span>)''',
   '', 'remove local ML settings rows')
# previous regex can swallow only through second inner div; ensure no orphan IDs later.

s=s.replace("      iaLocale:!!(raw.settings&&raw.settings.iaLocale),   /* il modello che capisce */\n",'')
s=s.replace("      iaScrive:!!(raw.settings&&raw.settings.iaScrive),   /* il modello che scrive */\n",'')
rx(r'''document\.querySelector\('#sw-scrive'\)\.onclick=\(\)=>\{.*?\n\};\ndocument\.querySelector\('#sw-ia'\)\.onclick=\(\)=>\{.*?\n\};\n''','', 'remove local ML handlers')

# Remove MiniLM/Transformers section, keep deterministic pesoLocale immediately after it.
rx(r'''/\* ══════ L'INTELLIGENZA LOCALE \(v240\).*?\nfunction pesoLocale\(testo\)\{''',
'''/* ══════ GEMINI LAB — IL PESO RESTA PRIMA DI TUTTO ═════════════════════════
   I due modelli ML locali sperimentali sono stati rimossi dalla branch LAB.
   La Base conserva le regole deterministiche qui sotto: sono immediate, offline
   e non dipendono da nessun provider. La Generativa aggiunge il giudizio
   semantico nel contratto di distillazione Gemini, dove il campo `peso` resta
   una zona di regressione ad alta criticita. */
function pesoLocale(testo){''', 'remove MiniLM section')

# Remove Qwen/WebLLM engine; observerLineFor Base is simplified below.
rx(r'''/\* ══════ IL MODELLO CHE SCRIVE, DENTRO IL TELEFONO \(v241\).*?\nfunction observerLineFor\(el\)\{''',
'''/* ══════ GEMINI LAB — NESSUN LLM LOCALE NELLA BASE ═════════════════════════
   La Base mostra soltanto `sussurroLocale()`: nessun download, worker o WebGPU.
   La Generativa passa dal layer provider-neutral `aiCall()`. */
function observerLineFor(el){''', 'remove Qwen/WebLLM section')

# Replace non-generative branch inside observerLineFor: deterministic only.
rx(r'''function observerLineFor\(el\)\{\n\s*try\{\n\s*if\(S\.settings&&S\.settings\.obsLine===false\) return;.*?\n\s*if\(!generativa\(\)\)\{.*?\n\s*return;\n\s*\}\n\s*const id=el''',
'''function observerLineFor(el){
  try{
    if(S.settings&&S.settings.obsLine===false) return;
    if(!generativa()){
      const idL=el&&(el.dataset.tid||el.dataset.qid); if(!idL) return;
      const titL=((el.querySelector('.ttl')||{}).textContent||'').trim(); if(!titL) return;
      const pkgL=buildLinePackage(idL,titL);
      let rigaL=''; try{ rigaL=sussurroLocale(pkgL,titL); }catch(_){ rigaL=''; }
      if(!rigaL) return;
      S.obsLines=(S.obsLines||[]).concat([{iso:new Date().toISOString(),task:clampStr(titL,120),riga:rigaL}]).slice(-12);
      save();
      try{ regCantiere('sussurro',{task:titL,riga:rigaL,msg:'locale deterministico'}); }catch(_){}
      try{ _whisper(rigaL); }catch(_){}
      return;
    }
    const id=el''', 'simplify base observer line')

# Remove local ML call sites / render / startup.
s=s.replace('salvaSubito(); render(); iaRipensaUltima();', 'salvaSubito(); render();')
s=s.replace("; salvaSubito(); render(); iaRipensaUltima(); resetCapture();", "; salvaSubito(); render(); resetCapture();")
s=s.replace("    try{ iaRipensaUltima(); }catch(_){}\n",'')
s=s.replace("  document.querySelector('#sw-scrive').classList.toggle('on',!!S.settings.iaScrive);\n",'')
s=s.replace("  document.querySelector('#sw-ia').classList.toggle('on',!!S.settings.iaLocale);\n",'')
rx(r'''/\* l'intelligenza locale si riaccende da sola.*?try\{ if\(S\.settings\.iaScrive\).*?\}catch\(_\)\{\}\s*/\* la Mente Osservatrice''',
   '/* la Mente Osservatrice', 'remove local ML startup')

# ---- Key moved out of state/backups -----------------------------------------
s=s.replace('    apiKey:clampStr(raw.apiKey,300),\n','')
s=s.replace("  apiKey:'',quests:[],diary:[],", "  quests:[],diary:[],")
once("const LS='sentiero-gemini-lab-v1';", "const LS='sentiero-gemini-lab-v1';\nconst GEMINI_KEY_LS='sentiero-gemini-lab-gemini-key';\nlet GEMINI_KEY='';\ntry{ GEMINI_KEY=String(localStorage.getItem(GEMINI_KEY_LS)||'').trim(); }catch(_){}\nfunction setGeminiKey(v){\n  GEMINI_KEY=String(v||'').trim().slice(0,500);\n  try{ if(GEMINI_KEY) localStorage.setItem(GEMINI_KEY_LS,GEMINI_KEY); else localStorage.removeItem(GEMINI_KEY_LS); }catch(_){}\n}\n", 'key storage')
# state references -> dedicated secret variable
s=s.replace('S.apiKey','GEMINI_KEY')
s=s.replace('(S&&GEMINI_KEY)?1:0','GEMINI_KEY?1:0')
# old Anthropic prefix guards are invalid for Gemini and intentionally removed
s=s.replace("GEMINI_KEY&&GEMINI_KEY.startsWith('sk-ant-')", 'GEMINI_KEY')
s=s.replace("!GEMINI_KEY||!GEMINI_KEY.startsWith('sk-ant-')", '!GEMINI_KEY')
s=s.replace("GEMINI_KEY || !GEMINI_KEY.startsWith('sk-ant-')", 'GEMINI_KEY')
s=s.replace("!GEMINI_KEY || !GEMINI_KEY.startsWith('sk-ant-')", '!GEMINI_KEY')

# ---- Generative UI -----------------------------------------------------------
# Remove old download explanation now that local ML is gone.
s= re.sub(r'\s*<p class="note">Cosa scarica, e solo se lo accendi tu:.*?</p>\n','\n',s,count=1,flags=re.S)
s=s.replace('se metti la chiave qui sotto, da quel momento il testo che serve a rispondere viene mandato ad Anthropic, con il tuo account. Togli la chiave e smette.',
            'se metti la chiave qui sotto, da quel momento il testo necessario alla funzione viene mandato direttamente a Google Gemini API con il tuo progetto. Togli la chiave e smette.')
s=s.replace('Senza chiave, <b>Sentiero non manda quello che scrivi né ad Anthropic né a un proprio server</b>',
            'Senza chiave, <b>Sentiero non manda quello che scrivi né a Gemini né a un proprio server</b>')
s=s.replace('<input type="password" id="apikey" placeholder="sk-ant-...">',
            '<input type="password" id="gemini-key" placeholder="Chiave Gemini">')
s=s.replace('Paghi tu il consumo, direttamente ad Anthropic.',
            'Il consumo usa il tuo progetto Gemini e le quote applicate da Google a quel progetto.')
s=s.replace('<p class="note" id="model-note"></p>', '<p class="note" id="model-note"></p>\n        <p class="note" id="gemini-usage-note"></p>')

# Provider-neutral naming and LAB identity.
s=s.replace("function generativa(){ return !!(GEMINI_KEY); }", "function generativa(){ return !!GEMINI_KEY; }")
s=s.replace("function nomeLivello(){ return generativa()?'Sentiero \\u2014 versione Generativa':'Sentiero'; }",
            "function nomeLivello(){ return generativa()?'Sentiero \\u2014 Gemini Lab · Generativa':'Sentiero \\u2014 Gemini Lab'; }")
s=s.replace('askClaude','askDistill')
s=s.replace('callAnthropic','aiCall')

# Replace Anthropic model chains with Gemini routing + JSON schemas.
rx(r'''/\* catene di modelli per livello scelto:.*?const AI_MODELS=AI_CHAINS\.balanced; /\* compatibilità: prova-connessione \*/''', r'''/* ══ GEMINI LAB — MODEL ROUTING + CONTRATTI ═════════════════════════════════
   I task frequenti partono da Flash-Lite; i task che leggono molto contesto,
   devono proteggere `peso`, o vedono immagini partono da 3.6 Flash. La scelta
   Massimo/Bilanciato/Veloce cambia solo l'ordine della catena, non il dominio. */
const AI_CHAINS={
  max:{heavy:['gemini-3.6-flash','gemini-3.5-flash-lite'],cheap:['gemini-3.6-flash','gemini-3.5-flash-lite']},
  balanced:{heavy:['gemini-3.6-flash','gemini-3.5-flash-lite'],cheap:['gemini-3.5-flash-lite','gemini-3.6-flash']},
  fast:{heavy:['gemini-3.5-flash-lite','gemini-3.6-flash'],cheap:['gemini-3.5-flash-lite','gemini-3.6-flash']}
};
const AI_HEAVY_TASKS=new Set(['distill','observer','fruit','ocr','observer-distill']);
function aiModels(task){
  const mode=(S.settings&&S.settings.aiModel)||'balanced';
  const set=AI_CHAINS[mode]||AI_CHAINS.balanced;
  return (AI_HEAVY_TASKS.has(task)?set.heavy:set.cheap).slice();
}
const AI_MODELS=AI_CHAINS.balanced.heavy.slice();

const AI_SCHEMAS={
  distill:{type:'object',additionalProperties:false,properties:{
    diario:{type:'string'},
    quests:{type:'array',items:{type:'object',additionalProperties:false,properties:{id:{type:'string'},titolo:{type:'string'},note:{type:'string'},quando:{type:'string'},ora:{type:'string'},prio:{type:'integer',minimum:1,maximum:3},fatto:{type:'boolean'}},required:['id','titolo','note','quando','ora','prio','fatto']}},
    rituali:{type:'array',items:{type:'object',additionalProperties:false,properties:{titolo:{type:'string'},days:{type:'array',items:{type:'integer',minimum:0,maximum:6}},time:{type:'string'}},required:['titolo','days','time']}},
    letture:{type:'array',items:{type:'object',additionalProperties:false,properties:{id:{type:'string'},stato:{type:'string',enum:['completata','trasformata']},prova:{type:'string'},variante:{type:['string','null']},nuovo_titolo:{type:['string','null']}},required:['id','stato','prova','variante','nuovo_titolo']}},
    menzioni:{type:'array',items:{type:'string'}},
    attriti:{type:'array',items:{type:'object',additionalProperties:false,properties:{id:{type:'string'},frase:{type:'string'}},required:['id','frase']}},
    sguardo:{type:'object',additionalProperties:false,properties:{livello:{type:'integer',minimum:1,maximum:3},segnale:{type:'string'}},required:['livello','segnale']},
    peso:{type:'boolean'},non_eseguibile:{type:'string'}
  },required:['diario','quests','rituali','letture','menzioni','attriti','sguardo','peso','non_eseguibile']},
  fruit:{type:'object',additionalProperties:false,properties:{frutto:{type:'string'}},required:['frutto']},
  observer:{type:'object',additionalProperties:false,properties:{note:{type:'string'},detectedPatterns:{type:'array',items:{type:'string'}},summary:{type:'string'}},required:['note','detectedPatterns','summary']},
  desiderio:{type:'object',additionalProperties:false,properties:{cresta:{type:'array',description:'Esattamente 3 o 4 tappe grandi, in ordine.',items:{type:'string'}},pietra:{type:'string',description:'Una sola prima azione fisica e concreta.'}},required:['cresta','pietra']},
  pietra:{type:'object',additionalProperties:false,properties:{pietra:{type:'string'},compiuto:{type:'boolean'}}},
  sfida:{type:'object',additionalProperties:false,properties:{sfida:{type:'string'}},required:['sfida']},
  seme:{type:'object',additionalProperties:false,properties:{seme:{type:'string'}},required:['seme']},
  terra:{type:'object',additionalProperties:false,properties:{domanda:{type:'string'}},required:['domanda']},
  capitolo:{type:'object',additionalProperties:false,properties:{riga:{type:'string'}},required:['riga']}
};''', 'replace model chains')

# Main distillation: structured output and explicit task/reasoning.
s=s.replace("assistantPrefix:'{',max_tokens:1500,temperature:0.2,timeout:45000", "task:'distill',schema:AI_SCHEMAS.distill,maxOutputTokens:1500,reasoning:'medium',timeout:45000,priority:40")
# No need to repair a missing opening brace with structured output, but keep defensive extractor.
s=s.replace("  const full=text.trim().startsWith('{')?text:'{'+text;\n  const _ext=extractJson(full);", "  const _ext=(res.json&&typeof res.json==='object')?res.json:extractJson(text);")

# Generic gate in banco after key migration.
s=s.replace("if(!GEMINI_KEY){ if(note) note.textContent='Serve la chiave.'; return; }", "if(!GEMINI_KEY){ if(note) note.textContent='Serve la chiave Gemini.'; return; }")

# Call-site migrations.
s=s.replace("max_tokens:2600,thinking:1800,effort:SUSSURRO_EFFORT,timeout:75000", "task:'fruit',schema:AI_SCHEMAS.fruit,maxOutputTokens:900,reasoning:'medium',timeout:60000,priority:25")
s=s.replace("assistantPrefix:'{',max_tokens:700,temperature:0.55,timeout:45000", "task:'observer',schema:AI_SCHEMAS.observer,maxOutputTokens:700,reasoning:'medium',timeout:45000,priority:30")
# OCR content shape: Anthropic source -> Interactions API image content.
s=s.replace("user:[{type:'image',source:{type:'base64',media_type:m[1],data:m[2]}},\n          {type:'text',text:'Trascrivi questa pagina.'}],\n    max_tokens:4000, temperature:0, timeout:60000, signal:segnale||undefined",
            "user:[{type:'image',mime_type:m[1],data:m[2]},\n          {type:'text',text:'Trascrivi questa pagina.'}],\n    task:'ocr',maxOutputTokens:4000,reasoning:'low',timeout:60000,priority:40,signal:segnale||undefined")
s=s.replace("max_tokens:2800,thinking:2000,effort:SUSSURRO_EFFORT,timeout:45000,signal:segnale||undefined", "task:'observer-line',maxOutputTokens:600,reasoning:'low',timeout:45000,priority:5,signal:segnale||undefined")
s=s.replace("assistantPrefix:'{',max_tokens:400,temperature:0.4,timeout:45000", "task:'desiderio',schema:AI_SCHEMAS.desiderio,maxOutputTokens:600,reasoning:'medium',timeout:45000,priority:20")
s=s.replace("assistantPrefix:'{',max_tokens:200,temperature:0.4,timeout:45000", "task:'pietra',schema:AI_SCHEMAS.pietra,maxOutputTokens:200,reasoning:'low',timeout:45000,priority:15")
s=s.replace("max_tokens:600,temperature:0.7,timeout:45000", "task:'observer-distill',maxOutputTokens:600,reasoning:'medium',timeout:45000,priority:30")
s=s.replace("assistantPrefix:'{',max_tokens:100,temperature:0.5,timeout:20000", "task:'sfida',schema:AI_SCHEMAS.sfida,maxOutputTokens:100,reasoning:'minimal',timeout:20000,priority:10")
s=s.replace("assistantPrefix:'{',max_tokens:150,temperature:0.8,timeout:25000", "task:'seme',schema:AI_SCHEMAS.seme,maxOutputTokens:150,reasoning:'minimal',timeout:25000,priority:8")
s=s.replace("assistantPrefix:'{', max_tokens:200, temperature:0.9, timeout:25000", "task:'terra',schema:AI_SCHEMAS.terra,maxOutputTokens:200,reasoning:'low',timeout:25000,priority:8")
s=s.replace("assistantPrefix:'{',max_tokens:200,temperature:0.6,timeout:30000", "task:'capitolo',schema:AI_SCHEMAS.capitolo,maxOutputTokens:200,reasoning:'low',timeout:30000,priority:12")

# JSON parsers prefer adapter json but retain defensive local parsers.
s=s.replace('const out=_desJson(res&&res.text);', 'const out=(res&&res.json)||_desJson(res&&res.text);')
s=s.replace('const p=parseLooseJson(res.text);', 'const p=(res&&res.json)||parseLooseJson(res.text);')

# Fruit prompt/contract: Structured Output always returns an object; empty string means silence.
s=s.replace('Se davvero non c\'e nulla che valga la pena dire, rispondi solo SILENZIO.', 'Se davvero non c\'e nulla che valga la pena dire, rispondi con {"frutto":""}.')
# If exact wording differs, parser still accepts legacy SILENZIO.

# ---- Replace Anthropic-specific network engine with provider-neutral adapter --
rx(r'''function _nomeModello\(m\).*?(?=/\* ── Voce dell'osservatrice sul singolo task)''', r'''const GEMINI_ENDPOINT='https://generativelanguage.googleapis.com/v1beta/interactions';
const AI_MAX_CONCURRENCY=2;
let _aiQueue=[],_aiActive=0,_aiSeq=0;

function _aiPriority(opt){ return Number.isFinite(opt.priority)?opt.priority:10; }
function _aiSleep(ms,signal){ return new Promise((resolve,reject)=>{
  if(signal&&signal.aborted){ reject(Object.assign(new Error('aborted'),{name:'AbortError'})); return; }
  const t=setTimeout(done,ms); function done(){ cleanup(); resolve(); }
  function abort(){ cleanup(); reject(Object.assign(new Error('aborted'),{name:'AbortError'})); }
  function cleanup(){ clearTimeout(t); try{ if(signal) signal.removeEventListener('abort',abort); }catch(_){} }
  try{ if(signal) signal.addEventListener('abort',abort,{once:true}); }catch(_){}
}); }
function _aiRetryDelay(resp,attempt){
  try{ const h=resp&&resp.headers&&resp.headers.get&&resp.headers.get('retry-after');
    const n=Number(h); if(Number.isFinite(n)&&n>=0) return Math.min(8000,n*1000); }catch(_){}
  return Math.min(6000,700*Math.pow(2,attempt)+Math.floor(Math.random()*350));
}
function _geminiText(data){
  const out=[]; for(const st of (data&&data.steps)||[]){
    if(!st||st.type!=='model_output') continue;
    for(const c of st.content||[]) if(c&&c.type==='text'&&typeof c.text==='string') out.push(c.text);
  }
  return out.join('').trim();
}
function _geminiDetail(data){
  try{ return String((data&&data.error&&data.error.message)||data.message||'').slice(0,400); }catch(_){ return ''; }
}
function _geminiQuotaKind(detail){
  const d=String(detail||'');
  return /per day|daily|rpd|requests per day|quota.*day/i.test(d)?'quota':'limite';
}
function _geminiLog(task,res){
  try{ regCantiere('gemini',{task:task||'',model:res.model||'',ms:res.durationMs||0,tin:res.tin||0,tout:res.tout||0,
    salti:res.retries?('retry:'+res.retries):'',msg:res.err?('errore:'+res.err):'ok'}); }catch(_){}
}

/* Provider-neutral entry point. Il dominio passa intenzione + contratto; solo
   questo adapter conosce endpoint, header, response timeline ed errori Google. */
function aiCall(opt){
  opt=opt||{};
  if(!GEMINI_KEY) return Promise.resolve({err:'chiave'});
  if(('onLine' in navigator)&&navigator.onLine===false) return Promise.resolve({err:'offline'});
  if(opt.signal&&opt.signal.aborted) return Promise.resolve({err:'annullata'});
  return new Promise(resolve=>{
    _aiQueue.push({id:++_aiSeq,opt:opt,resolve:resolve,p:_aiPriority(opt)});
    _aiQueue.sort((a,b)=>b.p-a.p||a.id-b.id);
    _aiPump();
  });
}
function _aiPump(){
  while(_aiActive<AI_MAX_CONCURRENCY&&_aiQueue.length){
    const job=_aiQueue.shift();
    if(job.opt.signal&&job.opt.signal.aborted){ job.resolve({err:'annullata'}); continue; }
    _aiActive++;
    _geminiRun(job.opt).then(job.resolve).catch(()=>job.resolve({err:'rete'})).finally(()=>{ _aiActive--; _aiPump(); });
  }
}
async function _geminiRun(opt){
  const task=String(opt.task||'generic'); const started=Date.now(); const chain=opt.models||aiModels(task);
  let retries=0; const salti=[];
  for(let mi=0;mi<chain.length;mi++){
    const model=chain[mi]; let attempt=0;
    while(attempt<3){
      if(opt.signal&&opt.signal.aborted){ const z={err:'annullata',model:model,retries:retries,durationMs:Date.now()-started}; _geminiLog(task,z); return z; }
      const ctrl=('AbortController' in window)?new AbortController():null;
      const to=Math.max(3000,opt.timeout||25000); let timed=false, timer=null, unlink=null;
      if(ctrl){ timer=setTimeout(()=>{ timed=true; try{ ctrl.abort(); }catch(_){} },to); }
      if(opt.signal&&ctrl){ const stop=()=>{ try{ ctrl.abort(); }catch(_){} }; try{ opt.signal.addEventListener('abort',stop,{once:true}); unlink=()=>opt.signal.removeEventListener('abort',stop); }catch(_){} }
      const body={model:model,input:opt.user==null?'':opt.user,store:false};
      if(opt.system) body.system_instruction=String(opt.system);
      const gc={};
      if(Number.isFinite(opt.maxOutputTokens)) gc.max_output_tokens=Math.max(1,Math.round(opt.maxOutputTokens));
      if(opt.reasoning&&['minimal','low','medium','high'].includes(opt.reasoning)) gc.thinking_level=opt.reasoning;
      if(Object.keys(gc).length) body.generation_config=gc;
      if(opt.schema) body.response_format=[{type:'text',mime_type:'application/json',schema:opt.schema}];
      let r=null,data=null;
      try{
        r=await fetch(GEMINI_ENDPOINT,{method:'POST',signal:ctrl?ctrl.signal:undefined,
          headers:{'Content-Type':'application/json','x-goog-api-key':GEMINI_KEY},body:JSON.stringify(body)});
      }catch(e){
        if(timer) clearTimeout(timer); try{ if(unlink) unlink(); }catch(_){}
        if(e&&e.name==='AbortError'){
          const err=(opt.signal&&opt.signal.aborted)?'annullata':(timed?'timeout':'rete');
          const z={err:err,model:model,retries:retries,durationMs:Date.now()-started}; _geminiLog(task,z); return z;
        }
        if(attempt<1){ attempt++; retries++; try{ await _aiSleep(_aiRetryDelay(null,attempt),opt.signal); }catch(_){ return {err:'annullata'}; } continue; }
        const z={err:'rete',model:model,retries:retries,durationMs:Date.now()-started}; _geminiLog(task,z); return z;
      }
      if(timer) clearTimeout(timer); try{ if(unlink) unlink(); }catch(_){}
      try{ data=await r.json(); }catch(_){ data=null; }
      if(r.ok){
        const text=_geminiText(data), u=(data&&data.usage)||{};
        let json=null;
        if(opt.schema){ try{ json=JSON.parse(text); }catch(_){ const z={err:'schema',model:model,retries:retries,durationMs:Date.now()-started,tin:u.total_input_tokens||0,tout:u.total_output_tokens||0}; _geminiLog(task,z); return z; } }
        const z={text:text,json:json,model:(data&&data.model)||model,tin:u.total_input_tokens||0,tout:u.total_output_tokens||0,
          thought:u.total_thought_tokens||0,retries:retries,durationMs:Date.now()-started,salti:salti.length?salti.join(' '):undefined};
        _geminiLog(task,z); return z;
      }
      const detail=_geminiDetail(data);
      if(r.status===401||r.status===403){ const z={err:'chiave',model:model,retries:retries,durationMs:Date.now()-started}; _geminiLog(task,z); return z; }
      if(r.status===404||(r.status===400&&/model|not found|unsupported/i.test(detail))){ salti.push(model+':assente'); break; }
      if(r.status===429){
        if(attempt<1){ attempt++; retries++; try{ await _aiSleep(_aiRetryDelay(r,attempt),opt.signal); }catch(_){ return {err:'annullata'}; } continue; }
        const z={err:_geminiQuotaKind(detail),model:model,retries:retries,durationMs:Date.now()-started}; _geminiLog(task,z); return z;
      }
      if(r.status>=500){
        if(attempt<1){ attempt++; retries++; try{ await _aiSleep(_aiRetryDelay(r,attempt),opt.signal); }catch(_){ return {err:'annullata'}; } continue; }
        const z={err:'occupato',model:model,retries:retries,durationMs:Date.now()-started}; _geminiLog(task,z); return z;
      }
      const z={err:'http '+r.status,model:model,retries:retries,durationMs:Date.now()-started}; _geminiLog(task,z); return z;
    }
  }
  const z={err:'modello',retries:retries,durationMs:Date.now()-started,salti:salti.join(' ')}; _geminiLog(task,z); return z;
}
''', 'replace network engine')

# ---- Error copy and remaining guards ----------------------------------------
s=s.replace("else if(code==='CREDIT') msg='Chiave valida ma credito assente: carica su console.anthropic.com → Billing. Trascritto salvato.';", "else if(code==='CREDIT'||code==='RATE') msg='Gemini non ha quota disponibile adesso. Il trascritto è stato salvato.';")
s=s.replace("if(err==='credito'||err==='limite') return 'Il tuo accesso ad Anthropic non risponde adesso. Riprova piu tardi.';", "if(err==='quota'||err==='limite') return 'La quota Gemini del tuo progetto non risponde adesso. Riprova più tardi.';")
s=s.replace('una chiamata ad Anthropic con effort e pensiero', 'una chiamata generativa con ragionamento controllato')

# Render settings + daily diagnostic.
s=s.replace("document.querySelector('#apikey').value=GEMINI_KEY;", "document.querySelector('#gemini-key').value=GEMINI_KEY;")
insert="""
  try{ const n=document.querySelector('#gemini-usage-note'); if(n){
    const tk=todayKey(), rr=(S.registro||[]).filter(e=>e&&e.tipo==='gemini'&&String(e.t||'').slice(0,10)===tk);
    const ok=rr.filter(e=>e.msg==='ok').length;
    n.textContent=rr.length?('Oggi: '+rr.length+' richieste Gemini · '+ok+' riuscite · '+(rr.length-ok)+' non riuscite'):'Oggi: nessuna richiesta Gemini';
  } }catch(_){}
"""
s=s.replace("  const mdl=(S.settings.aiModel)||'balanced';", insert+"  const mdl=(S.settings.aiModel)||'balanced';")

# Key save/test: one minimal call through the same adapter. Never enters state.
rx(r'''document\.querySelector\('#btn-savekey'\)\.onclick=.*?\n\};\nlet taskMode='ric';''', r'''document.querySelector('#btn-savekey').onclick=()=>{
  setGeminiKey(document.querySelector('#gemini-key').value);
  toast(GEMINI_KEY?'Chiave Gemini salvata sul dispositivo':'Chiave rimossa'); renderSettings();
};
document.querySelector('#btn-testkey').onclick=async()=>{
  const out=document.querySelector('#test-result');
  const field=document.querySelector('#gemini-key').value.trim();
  if(field!==GEMINI_KEY) setGeminiKey(field);
  if(!GEMINI_KEY){ out.textContent='Nessuna chiave Gemini salvata: incollala qui sopra.'; return; }
  out.textContent='Provo la connessione…';
  const r=await aiCall({task:'connection-test',user:'Rispondi soltanto: ok',maxOutputTokens:8,reasoning:'minimal',timeout:15000,priority:60});
  if(!r.err){ out.textContent='✓ Connessione attiva · '+r.model; try{ sAppear(0); }catch(_){} }
  else if(r.err==='chiave') out.textContent='✗ La chiave non è accettata dal progetto Gemini. Ricopiala da Google AI Studio e riprova.';
  else if(r.err==='quota') out.textContent='✗ Quota giornaliera del progetto esaurita. Sentiero Base continua a funzionare.';
  else if(r.err==='limite') out.textContent='✗ Limite temporaneo di richieste. Riprova più tardi: Sentiero Base continua a funzionare.';
  else if(r.err==='modello') out.textContent='✗ I modelli configurati non risultano disponibili per questo progetto.';
  else if(r.err==='offline'||r.err==='rete'||r.err==='timeout') out.textContent='✗ Gemini non è raggiungibile dalla rete in questo momento.';
  else if(r.err==='occupato') out.textContent='✗ Gemini è momentaneamente indisponibile. Riprova più tardi.';
  else out.textContent='✗ Connessione non riuscita ('+r.err+').';
  renderSettings();
};
let taskMode='ric';''', 'replace key handlers')

# Backup explicitly strips legacy/new secret-like fields even though GEMINI_KEY is outside state.
s=s.replace("Object.assign({},S,{apiKey:'',_cantiere:diag,_scatola:_sn})", "Object.assign({},S,{apiKey:undefined,geminiKey:undefined,_cantiere:diag,_scatola:_sn})")
s=s.replace('dentro apiKey', 'dentro la vecchia apiKey')
s=s.replace("toast('Backup pronto. La chiave non e dentro: si riscrive a mano');", "toast('Backup pronto. La chiave Gemini non è dentro: si riscrive a mano');")

# ---- 21 Aug web re-verification + contract hardening -------------------------
# Gemini 3.7 Flash became GA on 13 Aug; use it for heavy work. 3.5 Flash-Lite
# remains the cheap/high-throughput path. Interactions is supported on stable v1.
s=s.replace("'gemini-3.6-flash'", "'gemini-3.7-flash'")
s=s.replace("https://generativelanguage.googleapis.com/v1beta/interactions", "https://generativelanguage.googleapis.com/v1/interactions")

# Remove provider-era regime documentation that no longer describes live code.
rx(r'''/\* ══ v149: IL REGIME DEL MODELLO.*?═+ \*/''',
'''/* ══ GEMINI LAB — UN SOLO ADAPTER, DUE FAMIGLIE DI LAVORO ═══════════════════
   Il sampling non viene inviato: sui Gemini 3.x recenti temperature/top_p/top_k
   sono deprecati. Il ragionamento si esprime soltanto come `thinking_level`.
   3.7 Flash non accetta `minimal`: l'adapter lo promuove a `low` se diventa
   fallback di un task economico. */''', 'replace legacy model-regime comment')

# Model-aware thinking normalization + local schema validation. Structured output
# is a wire contract, not a reason to trust the network blindly.
needle="""function _geminiQuotaKind(detail){
  const d=String(detail||'');
  return /per day|daily|rpd|requests per day|quota.*day/i.test(d)?'quota':'limite';
}
"""
add=needle+r'''function _aiThinkingFor(model,requested){
  let r=['minimal','low','medium','high'].includes(requested)?requested:null;
  if(model==='gemini-3.7-flash'&&r==='minimal') r='low';
  return r;
}
function _schemaTypeOk(v,t){
  if(t==='null') return v===null;
  if(t==='array') return Array.isArray(v);
  if(t==='object') return !!v&&typeof v==='object'&&!Array.isArray(v);
  if(t==='integer') return Number.isInteger(v);
  if(t==='number') return typeof v==='number'&&Number.isFinite(v);
  if(t==='string') return typeof v==='string';
  if(t==='boolean') return typeof v==='boolean';
  return true;
}
function _schemaValueOk(v,sc){
  if(!sc||typeof sc!=='object') return true;
  const types=Array.isArray(sc.type)?sc.type:(sc.type?[sc.type]:[]);
  if(types.length&&!types.some(t=>_schemaTypeOk(v,t))) return false;
  if(sc.enum&&Array.isArray(sc.enum)&&!sc.enum.includes(v)) return false;
  if(typeof v==='number'){
    if(Number.isFinite(sc.minimum)&&v<sc.minimum) return false;
    if(Number.isFinite(sc.maximum)&&v>sc.maximum) return false;
  }
  if(Array.isArray(v)){
    if(Number.isFinite(sc.minItems)&&v.length<sc.minItems) return false;
    if(Number.isFinite(sc.maxItems)&&v.length>sc.maxItems) return false;
    if(sc.items&&!v.every(x=>_schemaValueOk(x,sc.items))) return false;
  }
  if(v&&typeof v==='object'&&!Array.isArray(v)){
    const props=sc.properties||{};
    if(Array.isArray(sc.required)&&sc.required.some(k=>!(k in v))) return false;
    if(sc.additionalProperties===false&&Object.keys(v).some(k=>!(k in props))) return false;
    for(const k of Object.keys(props)) if(k in v&&!_schemaValueOk(v[k],props[k])) return false;
  }
  return true;
}
'''
assert needle in s
s=s.replace(needle,add,1)
s=s.replace("if(opt.reasoning&&['minimal','low','medium','high'].includes(opt.reasoning)) gc.thinking_level=opt.reasoning;",
            "{ const tl=_aiThinkingFor(model,opt.reasoning); if(tl) gc.thinking_level=tl; }")
s=s.replace("if(opt.schema){ try{ json=JSON.parse(text); }catch(_){ const z={err:'schema'",
            "if(opt.schema){ try{ json=JSON.parse(text); if(!_schemaValueOk(json,opt.schema)) throw new Error('schema'); }catch(_){ const z={err:'schema'")

# Error semantics are provider-neutral at call sites.
s=s.replace("    if(e==='credito') throw new Error('CREDIT');\n",'')
s=s.replace("    if(e==='limite') throw new Error('RATE');", "    if(e==='limite'||e==='quota') throw new Error('RATE');")
s=s.replace("    if(e==='offline'||e==='rete') throw new TypeError('rete');", "    if(e==='timeout') throw Object.assign(new Error('TIMEOUT'),{name:'AbortError'});\n    if(e==='schema') throw new Error('bad');\n    if(e==='offline'||e==='rete') throw new TypeError('rete');")
s=s.replace("else if(code==='CREDIT'||code==='RATE') msg='Gemini non ha quota disponibile adesso. Il trascritto è stato salvato.';\n    else if(code==='MODEL')",
            "else if(code==='RATE') msg='Gemini non ha quota disponibile adesso. Il trascritto è stato salvato.';\n    else if(code==='MODEL')")
s=s.replace("    else if(code==='RATE') msg='Troppe richieste ravvicinate: riprova tra un minuto. Trascritto salvato.';\n",'')
s=s.replace('/* v212 — I CREDITI FINITI SENZA SAPERLO.', '/* v212 — LA RETE GENERATIVA CHE CADE SENZA SAPERLO.')

# Structured callers consume the parsed object from the adapter; permissive
# parsing remains only as a backward/defensive fallback where useful.
s=s.replace("  const testo=scrostaProtocollo(res.text);\n  if(/^silenzio[.!…]?$/i.test(testo)) return {silenzio:true,perche:'scelto',meta:meta};\n  let riga='';",
            "  const testo=scrostaProtocollo(res.text);\n  let riga=(res.json&&typeof res.json.frutto==='string')?res.json.frutto.trim():'';\n  if(!riga&&/^silenzio[.!…]?$/i.test(testo)) return {silenzio:true,perche:'scelto',meta:meta};")
s=s.replace("  try{ const j=extractJson(/[\\{\\[]/.test(testo)?testo:'{'+testo+'}'); riga=String((j&&j.frutto)||'').trim(); }catch(_){}",
            "  if(!riga){ try{ const j=extractJson(/[\\{\\[]/.test(testo)?testo:'{'+testo+'}'); riga=String((j&&j.frutto)||'').trim(); }catch(_){} }")
s=s.replace("  const raw=res.text||'';\n  const payload=observerPayloadFromText(raw);",
            "  const raw=res.text||'';\n  const payload=(res.json&&typeof res.json==='object')?res.json:observerPayloadFromText(raw);")
s=s.replace("  const p = parseLooseJson(res.text);\n  const t = clampStr((p&&typeof p.domanda==='string')?p.domanda:'',LIMITS.DOM).trim();",
            "  const p = (res&&res.json)||parseLooseJson(res.text);\n  const t = clampStr((p&&typeof p.domanda==='string')?p.domanda:'',LIMITS.DOM).trim();")

# Anthropic-era effort metadata is dead after the adapter switch.
rx(r'''/\* v155: L'EFFORT E LA LEVA\..*?const SUSSURRO_EFFORT='high';\n''','', 'remove sussurro effort legacy')
s=s.replace(",stop:(res&&res.stop)||undefined,effort:SUSSURRO_EFFORT",'')
s=s.replace(',stop:resL.stop,effort:resL.effort', '')
s=s.replace(',stop:resL&&resL.stop,effort:resL&&resL.effort', '')

# Current model UI must describe the actual routing.
s=s.replace("    max:'Massimo: Opus 5, poi Sonnet 5 se non risponde. La testa più forte per il filo nel tempo. Consigliato per il sussurro.',\n    balanced:'Bilanciato: Sonnet 5, poi Sonnet 4.6. Ottimo equilibrio fra qualità e velocità.',\n    fast:'Veloce: Haiku 4.5. Rapido e leggero, ma legge il passato peggio.'}[mdl];",
"    max:'Massimo: Gemini 3.7 Flash per ogni voce; Flash-Lite resta il ripiego.',\n    balanced:'Bilanciato: 3.7 Flash per distillazione, osservatrice e foto; Flash-Lite per le voci brevi.',\n    fast:'Veloce: Flash-Lite parte per primo; 3.7 Flash resta il ripiego.'}[mdl];")
s=s.replace("toast(b.dataset.model==='max'?'Motore IA: Opus 5':b.dataset.model==='fast'?'Motore IA: Haiku 4.5':'Motore IA: Sonnet 5');",
            "toast(b.dataset.model==='max'?'Motore IA: Gemini 3.7 Flash':b.dataset.model==='fast'?'Motore IA: Flash-Lite':'Motore IA: bilanciato');")

# Remove UI copy that still describes the deleted local downloads, and describe
# live generative capabilities rather than the dead pre-v271 Terra call.
s=s.replace("<b>Quello che l'app scarica</b>: programmi e modelli, che sono file in arrivo, non tue parole in partenza.</p>",
            "<b>Quello che l'app scarica</b>: soltanto i file statici necessari alla PWA; nessun modello IA viene più scaricato sul telefono.</p>")
s=s.replace("la Chiamata a terra scrive la domanda sui tuoi ultimi giorni invece di pescarla da un vivaio; la riga della sera la scrive un modello.",
            "la riga della sera e le altre voci possono essere scritte dal modello; la foto di una pagina viene trascritta con Gemini prima di mostrarti il testo da correggere.")

# The v268 observer architecture is still valid; only its provider name was stale.
s=s.replace('UNA CATENA SOLA, CON CLAUDE E SENZA','UNA CATENA SOLA, CON LA GENERATIVA E SENZA')
s=s.replace('devono proteggere `peso`, o vedono immagini partono da 3.6 Flash.', 'devono proteggere `peso`, o vedono immagini partono da 3.7 Flash.')
s=s.replace('/* v158: la nota diceva «Opus» e «Sonnet» a caso da quattro versioni. Ora dice la catena vera,', '/* Gemini Lab: la nota dice la catena vera,')
s=s.replace('/* v149: end_turn = ha finito di parlare; max_tokens = e stato tagliato */', '/* campo legacy preservato soltanto per leggere vecchi registri */')

# `peso` is a domain safety boundary, not merely a prompt instruction. Even if
# a schema-valid model response incorrectly includes task/mastery deltas while
# setting peso=true, the client refuses to turn a painful entry into actions or
# behavioral judgments.
s=s.replace("        try{ processMastery(out.motore); }catch(_){}   /* il motore: letture, menzioni, attriti, sguardo (sanitizeMotore) */\n        try{ semeRaccolto(); }catch(_){}\n        try{ renderLetture(out.motore); }catch(_){}",
            "        if(!pesa){ try{ processMastery(out.motore); }catch(_){} }   /* un racconto pesante non alimenta attriti/letture/sguardo */\n        try{ semeRaccolto(); }catch(_){}\n        if(!pesa){ try{ renderLetture(out.motore); }catch(_){} }")
s=s.replace("        try{ processMastery(out.motore); }catch(_){}\n        /* out.diario e la forma che la raccolta propone;",
            "        if(!pesa){ try{ processMastery(out.motore); }catch(_){} }\n        /* out.diario e la forma che la raccolta propone;")

# Clean remaining direct prefix / provider copy and comments.
s=s.replace('la firma di Claude, qui di casa','il pensiero generativo, qui di casa')
s=s.replace("console.anthropic.com → Billing", "Google AI Studio")
s=s.replace('Anthropic','Gemini')
s=s.replace('anthropic','gemini')
s=s.replace('Claude','Gemini')
s=s.replace('claude','gemini')
s=s.replace('sk-ant-','')

# Old `if(GEMINI_KEY){` checks are fine; generativa is the semantic helper.
# Remove any now-dead local ML status selectors if a partial HTML row survived.
if any(x in s for x in ['sw-scrive','sw-ia-stato','sw-ia"','iaScrive','iaLocale','SCRIVE_CDN','IA_CDN','WebLLM','Qwen2.5','MiniLM','@huggingface','@mlc-ai']):
    # report exact residues instead of silently writing a half-migration
    leftovers=[x for x in ['sw-scrive','sw-ia-stato','sw-ia"','iaScrive','iaLocale','SCRIVE_CDN','IA_CDN','WebLLM','Qwen2.5','MiniLM','@huggingface','@mlc-ai'] if x in s]
    raise AssertionError('local ML residues after patch: '+repr(leftovers))


# Diagnostics count real HTTP attempts, not only logical AI operations. A retry
# or a model fallback consumes quota too and must therefore remain visible.
s=s.replace("    if(Number.isFinite(e.tout)) v.tout=Math.round(e.tout);",
            "    if(Number.isFinite(e.tout)) v.tout=Math.round(e.tout);\n    if(Number.isFinite(e.api)&&e.api>=0&&e.api<20) v.api=Math.round(e.api);")
s=s.replace("      if(Number.isFinite(dati.tout)) v.tout=Math.round(dati.tout);",
            "      if(Number.isFinite(dati.tout)) v.tout=Math.round(dati.tout);\n      if(Number.isFinite(dati.api)&&dati.api>=0&&dati.api<20) v.api=Math.round(dati.api);")
s=s.replace("salti:res.retries?('retry:'+res.retries):'',msg:res.err?('errore:'+res.err):'ok'});",
            "salti:res.retries?('retry:'+res.retries):'',api:res.attempts||0,msg:res.err?('errore:'+res.err):'ok'});")
s=s.replace("let retries=0; const salti=[];", "let retries=0, apiAttempts=0; const salti=[];")
s=s.replace("r=await fetch(GEMINI_ENDPOINT,{method:'POST'", "apiAttempts++;\n        r=await fetch(GEMINI_ENDPOINT,{method:'POST'")
s=s.replace("_geminiLog(task,z); return z;", "z.attempts=apiAttempts; _geminiLog(task,z); return z;")
s=s.replace("    const ok=rr.filter(e=>e.msg==='ok').length;\n    n.textContent=rr.length?('Oggi: '+rr.length+' richieste Gemini · '+ok+' riuscite · '+(rr.length-ok)+' non riuscite'):'Oggi: nessuna richiesta Gemini';",
            "    const ok=rr.filter(e=>e.msg==='ok').length, api=rr.reduce((n,e)=>n+(Number.isFinite(e.api)?e.api:1),0);\n    n.textContent=rr.length?('Oggi: '+api+' chiamate API Gemini · '+rr.length+' operazioni ('+ok+' riuscite, '+(rr.length-ok)+' fallite)'):'Oggi: nessuna chiamata API Gemini';")


# Remove Anthropic-era paid/free semantics. Base and Generative are feature
# modes now; neither means a Sentiero subscription tier.
s=s.replace("Il marchio del peso lo mette il modello, e lo mette bene: legge il testo e\n   capisce. Ma senza chiave nessuna voce viene marcata MAI, e quindi tutta la\n   protezione della v202 - l'osservatrice che cambia registro, il frutto che non\n   fa il bilancio delle mancanze - non arriva proprio a chi non paga. Cioe alle\n   persone per cui esiste la versione gratuita.",
"Nella Generativa il marchio del peso puo arrivare dal modello, che legge il\n   testo nel suo contesto. In Base quella lettura semantica non esiste, ma la\n   protezione della v202 - l'osservatrice che cambia registro, il frutto che non\n   fa il bilancio delle mancanze - deve continuare ad arrivare lo stesso.")
s=s.replace("Il nome non e cosmetica: decide come l'app parla di se stessa a chi non paga. */",
            "Il nome non e cosmetica: decide come l'app parla di se stessa a chi resta in Base. */")
s=s.replace("Fino alla v212 il livello gratuito aveva un controllo di qualita PIU SEVERO di\n   quello a pagamento.",
            "Fino alla v212 il motore locale aveva un controllo di qualita PIU SEVERO di\n   quello generativo.")
s=s.replace("document.querySelector('#sw-obsline').onclick=()=>{ S.settings.obsLine=!(S.settings.obsLine!==false); save(); renderSettings(); if(S.settings.obsLine&&(!GEMINI_KEY)) toast('La riga sulle spunte sta nella versione Generativa'); };",
            "document.querySelector('#sw-obsline').onclick=()=>{ S.settings.obsLine=!(S.settings.obsLine!==false); save(); renderSettings(); toast(S.settings.obsLine?'Riga sulle spunte attiva':'Riga sulle spunte spenta'); };")


# Local gate for the highest-frequency generative path. The phone decides
# whether a completed task has enough historical evidence to justify a network
# voice; Gemini only writes the line after that decision.
needle="function sussurroLocale(pkg,titolo){"
gate=r"""function sussurroServeGemini(pkg){
  if(!pkg) return false;
  if(_sussFilo(pkg)) return true;
  if(pkg.pietra_del_desiderio||pkg.rientro_da_ferie||pkg.nota_utente||pkg.fuori_piano) return true;
  if(pkg.seme_piantato) return true;
  if(pkg.quest_nata&&pkg.quest_nata!=='oggi'&&pkg.quest_nata!=='ignota') return true;
  if(Array.isArray(pkg.diario_pertinente)&&pkg.diario_pertinente.some(v=>v&&v.scritto&&!/^oggi\\b/.test(v.scritto)&&!/data ignota/.test(v.scritto)&&!/aggancio debole/.test(v.per||''))) return true;
  if(pkg.arco_quattro_settimane){
    const parti=String(pkg.arco_quattro_settimane).split(':').slice(1).join(':').split('·').map(x=>x.trim()).filter(Boolean);
    if(new Set(parti).size>=2) return true;
  }
  return false;
}
"""
assert needle in s
s=s.replace(needle,gate+needle,1)
s=s.replace("      const pkgL=buildLinePackage(id,title);                            /* v151: il pacchetto si tiene: e la prova a carico della riga */\n      try{ nota('spr',Math.min(60000,JSON.stringify(pkgL).length)); }catch(_){}",
"      const pkgL=buildLinePackage(id,title);                            /* v151: il pacchetto si tiene: e la prova a carico della riga */\n      if(!sussurroServeGemini(pkgL)){\n        try{ regCantiere('silenzio',{task:title,msg:'gate locale: nessun filo significativo',pkg:pkgL}); }catch(_){}\n        chiudi(null,0,Date.now()-t0Linea);\n        return;\n      }\n      try{ nota('spr',Math.min(60000,JSON.stringify(pkgL).length)); }catch(_){}",1)

p.write_text(s,encoding='utf-8')
print('patched index.html',len(s))
