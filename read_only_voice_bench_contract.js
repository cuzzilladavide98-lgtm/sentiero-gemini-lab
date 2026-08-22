const fs=require('fs'),assert=require('assert'),path=require('path');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const a=h.indexOf('async function eseguiBancoVoci()'); const b=h.indexOf('/* ══ IL FRUTTO DI IERI',a); assert(a>0&&b>a);
const x=h.slice(a,b);
assert(x.includes('_observerBenchInput()'),'bench must construct the production-like observer input');
assert(x.includes('askObserver(ob.digest)'),'bench must exercise observer on the locally selected fact');
assert(x.includes('askObserverDistill(pp)'),'bench must exercise observer-distill read-only');
assert(x.includes('periodoPesa'),'observer-distill bench must not analyze a recent peso period');
assert(x.includes('scriviFrutto(S,todayKey())'),'bench may exercise fruit when real prior-day material exists');
assert(x.includes('seminaCandidate(S'),'bench must use the real local Seed candidacy');
assert(x.includes('askSeme(cand)'),'bench must exercise the active Seed Gemini family read-only when candidacy exists');
assert(x.includes('semeFiltro(st,mem,cand.tipo)'),'bench must apply the same local Seed quality contract');
assert(x.includes("(non testato: ieri vuoto)"),'empty yesterday must be labelled not tested, not as a model silence');
assert(x.includes('nessuna chiamata Gemini'),'non-test cases must say that no API call happened');
assert(!/observerNotes\s*\.|observerNotes\s*=|frutti\s*\.|frutti\s*=|addDiary\(|S\.quests\s*=/.test(x),
  'bench must not persist product outputs');
console.log('PASS: extra Gemini voice bench mirrors real inputs, expands coverage and stays read-only');
