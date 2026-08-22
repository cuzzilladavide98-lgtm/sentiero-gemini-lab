const fs=require('fs'),assert=require('assert'),path=require('path');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
function section(a,b){const i=h.indexOf(a),j=h.indexOf(b,i);assert(i>0&&j>i);return h.slice(i,j);}
const obs=section('async function askObserver(digest)','/* logica locale base'); assert(!obs.includes('schema:AI_SCHEMAS.observer'));
const seed=section('async function askSemeResult(cand)','function semeScrivi'); assert(!seed.includes('schema:AI_SCHEMAS.seme'));
const fruit=section('async function scriviFrutto(S,tk)','/* ── la carta'); assert(!fruit.includes('schema:AI_SCHEMAS.fruit'));
const sfida=section('async function askSfida(id)','function pattoMark'); assert(!sfida.includes('schema:AI_SCHEMAS.sfida'));
const terra=section('async function askDomandaTerra()','let _terraPreparo'); assert(!terra.includes('schema:AI_SCHEMAS.terra'));
const cap=section('async function askCapitolo(f,mese)','let _capitoliBusy'); assert(!cap.includes('schema:AI_SCHEMAS.capitolo'));
const des=section('async function askDesiderioResult(testo,ostacolo)','async function esprimiDesiderio(testo,ostacolo)');
assert(!des.includes('schema:AI_SCHEMAS.desiderio'),'Desire transport must be text after physical incomplete JSON evidence');
assert(des.includes('_desiderioLiteParse(res.text)'),'Desire text protocol must be reconstructed and judged locally');
const pietra=section('async function askPietraResult()','async function prossimaPietra()');
assert(!pietra.includes('schema:AI_SCHEMAS.pietra'),'Pietra is a one-of-two text protocol, not a genuine multi-field JSON job');
assert(pietra.includes('_pietraParse(res.text)'),'Pietra text must be parsed locally');
const dist=section('async function askDistill(transcript)','/* ══ IL BANCO DEL SUSSURRO');
assert(dist.includes('schema:AI_SCHEMAS.distill'),'multi-field distillation must stay structured');
console.log('PASS: user-facing single/small transports use text plus local judges; genuine multi-field Distill remains structured');
