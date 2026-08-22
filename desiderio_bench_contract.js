const fs=require('fs'),assert=require('assert'),path=require('path');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
function section(a,b){const i=h.indexOf(a),j=h.indexOf(b,i);assert(i>0&&j>i,`missing section ${a}`);return h.slice(i,j);}
const ask=section('async function askDesiderioResult(testo,ostacolo)','async function esprimiDesiderio(testo,ostacolo)');
assert(ask.includes("task:'desiderio'")&&ask.includes('schema:AI_SCHEMAS.desiderio'),'Desiderio bench must call the production structured task');
assert(!/S\.desiderio\s*=|S\.quests\s*\.|save\(\)|addDiary\(/.test(ask),'pure Desiderio request helper must not mutate product state');
const prod=section('async function esprimiDesiderio(testo,ostacolo)','async function askPietraResult()');
assert(prod.includes('askDesiderioResult(testo,ostacolo)'),'production Desiderio must reuse the exact tested request helper');
const bench=section('async function eseguiBancoDesiderio()','/* ══ IL FRUTTO DI IERI');
assert(bench.includes('askDesiderioResult(des,ost)'),'manual Desire bench must reuse pure production call');
assert(bench.includes('nessun salvataggio')&&bench.includes('non sono stati salvati'),'bench must say it is read-only');
assert(!/S\.desiderio\s*=|S\.quests\s*\.|save\(\)|addDiary\(/.test(bench),'manual Desire bench must not mutate product state');
assert(h.includes('id="banco-desiderio-txt"')&&h.includes('id="banco-desiderio-ost"')&&h.includes('id="btn-banco-desiderio"'),'Desiderio manual test UI missing');
const seed=section('async function askSemeResult(cand)','function semeScrivi');
assert(seed.includes('silenzio:!t'),'empty successful Seed response must be represented as silence, not transport failure');
assert(!seed.includes("throw new Error('vuoto')"),'empty Seed output must not be mislabeled as an error');
console.log('PASS: Desiderio uses a read-only production-identical structured helper; empty Seed output degrades to local vivaio');
