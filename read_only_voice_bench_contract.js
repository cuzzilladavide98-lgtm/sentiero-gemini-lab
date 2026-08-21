const fs=require('fs'),assert=require('assert'),path=require('path');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const a=h.indexOf('async function eseguiBancoVoci()'); const b=h.indexOf('/* ══ IL FRUTTO DI IERI',a); assert(a>0&&b>a);
const x=h.slice(a,b);
assert(x.includes('askObserver(buildObserverDigest())'),'bench must exercise observer');
assert(x.includes('scriviFrutto(S,todayKey())'),'bench must exercise fruit');
assert(!/observerNotes\s*\.|observerNotes\s*=|frutti\s*\.|frutti\s*=|addDiary\(|S\.quests\s*=/.test(x),'bench must not persist product outputs');
console.log('PASS: extra Gemini voice bench is read-only for product state');
