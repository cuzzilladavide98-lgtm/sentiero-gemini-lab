const fs=require('fs');
const vm=require('vm');
const path=require('path');
const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');

function extractFunction(name){
  const start=html.indexOf('function '+name+'(');
  if(start<0) throw new Error('funzione non trovata: '+name);
  let i=html.indexOf('{',start), depth=0;
  for(;i<html.length;i++){
    if(html[i]==='{') depth++;
    else if(html[i]==='}'){
      depth--;
      if(depth===0) return html.slice(start,i+1);
    }
  }
  throw new Error('funzione non chiusa: '+name);
}
function ok(cond,label){ if(!cond) throw new Error(label); console.log('PASS',label); }
function eq(actual,expected,label){ if(actual!==expected) throw new Error(`${label}: atteso ${expected}, ottenuto ${actual}`); console.log('PASS',label); }

const src=extractFunction('esitoFineGestoVoce');
const ctx={}; vm.createContext(ctx); vm.runInContext(src,ctx);
const f=ctx.esitoFineGestoVoce;
eq(f(120,false,0,0,false,false,true),'aperta','primo tap lascia la registrazione aperta');
eq(f(650,false,0,0,false,false,true),'ferma','pressione lunga conserva rilascio=stop');
eq(f(300,false,60,0,false,true,true),'aperta','swipe su conserva hands-free');
eq(f(300,true,22,0,false,false,true),'aperta','pointercancel iOS durante salita non perde la registrazione');
eq(f(200,false,0,110,true,false,true),'butta','swipe sinistra oltre soglia butta');
eq(f(200,false,0,40,false,false,true),'ferma','movimento laterale non armato non viene scambiato per tap');
eq(f(100,false,0,0,false,false,false),'niente','nessuna registrazione = nessuna azione');

const startHold=extractFunction('_startHold');
ok(startHold.includes('if(recording&&!_holdActive)'), 'secondo contatto usa recording come autorita di stop');
ok(startHold.indexOf('if(recording&&!_holdActive)') < startHold.indexOf('if(_holdActive) return'), 'stop viene deciso prima di aprire un nuovo gesto');
ok(startHold.includes('stopRec();'), 'secondo contatto chiama stopRec direttamente');
ok(!startHold.includes('if(_fermo){'), 'stop non dipende piu dal flag fragile _fermo');

ok(html.includes('aria-label="Ferma il microfono">ferma</button>'), 'controllo FERMA visibile durante la registrazione');
ok(/if\(bf\) bf\.onclick=function\(e\)[\s\S]{0,320}stopRec\(\);/.test(html), 'controllo FERMA chiude davvero il riconoscitore');
ok(html.includes("micBtn.addEventListener('click',function(e){") && html.includes('if(e&&e.detail) return;'), 'VoiceOver/tastiera hanno la stessa semantica start-stop');

ok(html.includes("bottom:calc(var(--barra-h) + 14px)"), 'toast ancorato sopra barra');
ok(html.includes('z-index:80;max-width:84%'), 'toast sopra la barra nello stack');
ok(!html.includes('@media (max-height:700px){.toast{bottom:calc(env(safe-area-inset-bottom,0px) + 22px)}}'), 'vecchia regola toast sotto barra assente');
