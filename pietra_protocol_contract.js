const fs=require('fs'),assert=require('assert'),path=require('path');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
function section(a,b){const i=h.indexOf(a),j=h.indexOf(b,i);assert(i>0&&j>i);return h.slice(i,j);}
assert(h.includes('Restituisci SOLO uno dei due formati: `COMPIUTO`'),'Pietra discriminated text protocol prompt missing');
const parse=section('function _pietraParse(txt)','async function askPietraResult()');
assert(parse.includes("/^COMPIUTO[.!]?$/i")&&parse.includes("/^PIETRA\\s*:\\s*(.+)$/i"),'Pietra parser must accept only COMPIUTO or PIETRA');
assert(parse.includes('_nParole(p)>9'),'Pietra parser must enforce 9-word local ceiling');
const ask=section('async function askPietraResult()','async function prossimaPietra()');
assert(!ask.includes('schema:AI_SCHEMAS.pietra'),'Pietra request must not force JSON');
assert(ask.includes('_pietraParse(res.text)'),'Pietra must validate the plain-text discriminated union locally');
console.log('PASS: Pietra uses a strict COMPIUTO/PIETRA text protocol with local validation');
