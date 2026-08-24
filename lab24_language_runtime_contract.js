const fs=require('fs'),assert=require('assert'),path=require('path');
const root=path.join(__dirname,'..');
const h=fs.readFileSync(path.join(root,'index.html'),'utf8');
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
const base=JSON.parse(fs.readFileSync(path.join(root,'lingue','base-it.json'),'utf8'));

assert(h.includes("const APP_VERSION='v60S.271.1-gemini-lab.25 · 2026-08-24'"),'Lab 25 marker missing');
assert(sw.includes("sentiero-gemini-lab-271-25"),'Lab 24 SW cache missing');
assert.strictEqual(base.per_versione,'v60S.271.1-gemini-lab.25','base generation mismatch');

// Published base must still be loadable from the app-shell cache when navigator says offline.
assert(h.includes("const url=online?(BASE_ORIGINE+'?g='+encodeURIComponent(_baseGenerazione())):BASE_ORIGINE"),
  'offline base loader must use bare app-shell URL');
assert(h.includes("cache:online?'reload':'force-cache'"),'online base loader must bypass stale static cache while offline can use app shell');
assert(sw.includes("'./lingue/base-it.json'"),'service worker must pre-cache Italian base');

// One linguistic source, but per-job policy.
assert(h.includes('function _lingVoceVeto(t,opt)'),'language policy helper missing');
assert(h.includes("_lingVoceVeto(t,{prescrizione:true,gergo:true,giudizio:true})"),'Fruit must apply reflective voice policy');
assert(h.includes("_lingVoceVeto(s,{prescrizione:true,gergo:true,giudizio:true})"),'Period writing must apply reflective voice policy');
assert(h.includes("_lingVoceVeto(t,{prescrizione:false,gergo:true,giudizio:true})"),'Seed must use genre-specific policy');
assert(h.includes("_lingVoceVeto(riga,{prescrizione:true,gergo:true,giudizio:true})"),'Chapter must apply reflective voice policy');
assert(h.includes("_lingVoceVeto(f,{prescrizione:false,gergo:true,giudizio:true})"),'Challenge must allow imperative while rejecting jargon/judgment');

// Known local violations found during the audit must not survive.
const fruitLocal=h.slice(h.indexOf('function _fLocaleForme'),h.indexOf('function fruttoLocale'));
const chapterLocal=h.slice(h.indexOf('function capitoloRigaLocale'),h.indexOf('const CAPITOLO_SYS'));
assert(!fruitLocal.includes('va bene cosi'),'local Fruit must not use canned consolation');
assert(!chapterLocal.includes('cerca solo di non spezzarsi ai bordi'),'local Chapter must not prescribe');
assert(h.includes("il ritmo compare, poi si interrompe ai bordi"),'neutral Chapter fallback missing');

// Diagnostics must survive midnight: daily counters + previous day + cross-day recent events.
assert(h.includes('d.geminiIeri=_sommaGemini'),'previous-day Gemini summary missing');
assert(h.includes('d.geminiUltimi=tutti.slice(-12)'),'recent Gemini diagnostics must cross day boundary');
assert(h.includes("quando:String(e.t||'').slice(0,19)"),'recent metadata needs timestamp for day boundary diagnosis');
assert(h.includes('ultimoEsito:String((_BASE_ULTIMO_ESITO'),'language-base boot outcome must be visible safely');
assert(h.includes("canale:String((_BASE_ULTIMO_ESITO"),'language-base source channel must be visible safely');

assert(h.includes('aggiornaBaseLinguistica(true)'),'controller handoff must retry published language base');
console.log('PASS: Lab 24 language runtime, SW-handoff retry, offline-base boot and cross-midnight diagnostics contracts');
