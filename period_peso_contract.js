const fs=require('fs'),assert=require('assert'),path=require('path');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
function section(a,b){const i=h.indexOf(a),j=h.indexOf(b,i);assert(i>0&&j>i,`missing ${a}`);return h.slice(i,j);}
const p=section('function buildPeriodPackage(){','function observerDistillVeto(t)');
assert(p.includes('pesoDays=new Set'),'period package must derive explicit peso dates');
assert(p.includes('pesoDays.has(k)'),'peso dates must be excluded from behavioural-day windows');
assert(p.includes('e.peso!==true')&&p.includes("slice(0,6)"),'period diary must use the newest safe entries and exclude peso entries');
assert(!p.includes('slice(-6)'),'newest-first diary must never use the oldest six entries');
assert(!p.includes('streak:')&&!p.includes('ultimo_sigillo:'),'period package must not leak global streak/seal metrics across suspended peso days');
const a=section('async function askObserverDistill(pkg)',"let _lastDistill='';");
assert(a.includes('observerDistillVeto(text)'),'observer-distill must pass a local final quality gate');
assert(a.includes('scrostaProtocollo(res.text)'),'observer-distill must strip protocol artifacts before display/save');
const bench=section('async function eseguiBancoVoci()','/* ══ IL FRUTTO DI IERI');
assert(bench.includes('buildPeriodPackage()'),'bench and production must share the same sanitized period builder');
assert(!bench.includes('periodoPesa'),'bench must not maintain a divergent peso rule');
console.log('PASS: period distillation excludes peso days from text and denominators, reads newest safe diary entries, and uses a final quality gate');
