const fs=require('fs'),assert=require('assert'),path=require('path');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
function section(a,b){const i=h.indexOf(a),j=h.indexOf(b,i);assert(i>0&&j>i,`missing ${a}`);return h.slice(i,j);}
const bench=section('async function eseguiBancoVoci()','let _bancoDesiderioInCorso=false');
assert(bench.includes("_bancoCard('Capitolo'"),'read-only voice bench must expose Capitolo');
assert(bench.includes('capitoloCandidati(S,todayKey().slice(0,7))'),'Capitolo bench must use real product candidate gate');
assert(bench.includes('capitoloFotografia(S,mese)')&&bench.includes('askCapitolo(f,mese)'),'Capitolo bench must reuse real digest/generator path');
assert(bench.includes('(non testato: nessun mese reale da rilegare)'),'absence of a real month must not trigger Gemini');
assert(!/S\.capitoli\s*\.|S\.capitoli\s*=|archiviaEnsoCapitolo\(|save\(\)/.test(bench),'Capitolo bench must not persist chapters or ensō');
console.log('PASS: Capitolo bench is gated by a real month and remains read-only');
