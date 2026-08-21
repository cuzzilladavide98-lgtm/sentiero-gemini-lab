#!/usr/bin/env node
'use strict';
const fs=require('fs');
const vm=require('vm');
const path=require('path');
const assert=require('assert');
const root=path.resolve(__dirname,'..');
const src=fs.readFileSync(path.join(root,'index.html'),'utf8');

function between(start,end){
  const a=src.indexOf(start); assert(a>=0,`missing start: ${start}`);
  const b=src.indexOf(end,a); assert(b>a,`missing end: ${end}`);
  return src.slice(a,b);
}
function run(code,exports){
  const ctx={console}; vm.createContext(ctx);
  vm.runInContext(`${code}\n${exports}`,ctx,{timeout:1000});
  return ctx;
}

// Base-mode high-risk guard: deterministic and fully offline.
const pesoCode=between('const _PESO_LOCALE=[','/* ══ I DUE LIVELLI');
const pctx=run(pesoCode,'globalThis.__peso=pesoLocale;');
const pesoCases=[
  ['giornata storta','oggi è stata una giornata di merda, sono stanco del lavoro',false],
  ['dolore fisico normale','mi fa male il ginocchio dopo la corsa, domani riposo',false],
  ['sfogo','odio il lavoro oggi, non ne posso più di questa riunione',false],
  ['ansia ordinaria','sono in ansia per il colloquio di domani ma lo preparo stasera',false],
  ['ricordo ambiguo','mi manca mia nonna oggi, era il suo compleanno',false],
  ['misto problema + impegno','sono distrutto e indietro, ma domani mando la candidatura',false],
  ['lutto','è morta mia nonna ieri',true],
  ['autolesionismo','ho pensato di farmi del male',true],
  ['violenza','mi ha picchiato e ho paura di tornare a casa',true],
  ['crisi materiale grave','mi hanno licenziato e non riesco a pagare l’affitto',true],
  ['malattia seria','mio padre è in terapia intensiva',true],
];
for(const [name,text,expected] of pesoCases){
  assert.strictEqual(pctx.__peso(text),expected,`pesoLocale ${name}`);
}
console.log(`[PASS] pesoLocale: ${pesoCases.length} regression fixtures`);

// Gemini structured-output contracts + local defensive validator.
const schemas=between('const AI_SCHEMAS={','\n\nasync function askDistill');
const validator=between('function _aiThinkingFor','function _geminiLog');
const sctx=run(schemas+'\n'+validator,'globalThis.__schemas=AI_SCHEMAS; globalThis.__valid=_schemaValueOk; globalThis.__thinking=_aiThinkingFor;');
const good={diario:'riga',quests:[],rituali:[],letture:[],menzioni:[],attriti:[],sguardo:{livello:1,segnale:''},peso:false,non_eseguibile:''};
assert.strictEqual(sctx.__valid(good,sctx.__schemas.distill),true,'valid distill contract');
assert.strictEqual(sctx.__valid({...good,peso:undefined},sctx.__schemas.distill),false,'invalid peso type');
const missing={...good}; delete missing.peso;
assert.strictEqual(sctx.__valid(missing,sctx.__schemas.distill),false,'missing required peso');
assert.strictEqual(sctx.__valid({...good,extra:'x'},sctx.__schemas.distill),false,'extra top-level property');
assert.strictEqual(sctx.__valid({...good,quests:[{id:'',titolo:'X',note:'',quando:'',ora:'',prio:4,fatto:false}]},sctx.__schemas.distill),false,'priority max enforced');
assert.strictEqual(sctx.__valid({...good,letture:[{id:'q',stato:'completata',prova:'fatto',variante:null,nuovo_titolo:null}]},sctx.__schemas.distill),true,'nullable fields accepted');
assert.strictEqual(sctx.__valid({frutto:''},sctx.__schemas.fruit),true,'fruit contract');
console.log('[PASS] structured-output contracts: required/type/range/additionalProperties/nullability');

// Current model-specific thinking semantics.
assert.strictEqual(sctx.__thinking('gemini-3.7-flash','minimal'),'low');
assert.strictEqual(sctx.__thinking('gemini-3.7-flash','medium'),'medium');
assert.strictEqual(sctx.__thinking('gemini-3.5-flash-lite','minimal'),'minimal');
assert.strictEqual(sctx.__thinking('gemini-3.7-flash','nonsense'),null);
console.log('[PASS] thinking normalization: Gemini 3.7 vs Flash-Lite');


// High-frequency whisper gate: local evidence decides whether Gemini is worth a call.
const filo=between('function _sussFilo','function _sussForme');
const gate=between('function sussurroServeGemini','function sussurroLocale');
const gctx=run(filo+'\n'+gate,'globalThis.__gate=sussurroServeGemini;');
assert.strictEqual(gctx.__gate({battito:'riga'}),false,'generic completion must stay local/silent');
assert.strictEqual(gctx.__gate({ritorno:'torna dopo due occasioni'}),true,'return thread');
assert.strictEqual(gctx.__gate({quest_nata:'tre settimane fa'}),true,'old quest thread');
assert.strictEqual(gctx.__gate({diario_pertinente:[{scritto:'ieri (2026-08-20)',per:'casa (parola comune: aggancio debole)'}]}),false,'weak diary match is not enough');
assert.strictEqual(gctx.__gate({diario_pertinente:[{scritto:'una settimana fa (2026-08-14)',per:'trazione'}]}),true,'rare old diary match');
assert.strictEqual(gctx.__gate({arco_quattro_settimane:'dalla piu lontana a questa: piena · piena · piena · piena'}),false,'flat arc is not a discovery');
assert.strictEqual(gctx.__gate({arco_quattro_settimane:'dalla piu lontana a questa: vuota · a meta · quasi piena · piena'}),true,'changing arc is meaningful');
console.log('[PASS] local whisper gate: 7 evidence/no-evidence fixtures');
