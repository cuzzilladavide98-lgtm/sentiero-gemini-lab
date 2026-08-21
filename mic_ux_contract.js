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

const src=extractFunction('esitoFineGestoVoce');
const ctx={}; vm.createContext(ctx); vm.runInContext(src,ctx);
const f=ctx.esitoFineGestoVoce;
function eq(actual,expected,label){
  if(actual!==expected) throw new Error(`${label}: atteso ${expected}, ottenuto ${actual}`);
  console.log('PASS',label);
}

eq(f(120,false,0,0,false,false,true),'aperta','tocco breve apre e resta aperto');
eq(f(650,false,0,0,false,false,true),'ferma','pressione lunga conserva rilascio=stop');
eq(f(300,false,60,0,false,true,true),'aperta','swipe su conserva fermo');
eq(f(300,true,22,0,false,false,true),'aperta','pointercancel iOS durante salita conserva registrazione');
eq(f(200,false,0,110,true,false,true),'butta','swipe sinistra oltre soglia butta');
eq(f(200,false,0,40,false,false,true),'ferma','movimento laterale non armato non viene scambiato per tap');
eq(f(100,false,0,0,false,false,false),'niente','nessuna registrazione = nessuna azione');

if(!html.includes("bottom:calc(var(--barra-h) + 14px)")) throw new Error('toast non ancorato sopra barra');
if(!html.includes('z-index:80;max-width:84%')) throw new Error('toast non sopra la barra nello stack');
if(html.includes('@media (max-height:700px){.toast{bottom:calc(env(safe-area-inset-bottom,0px) + 22px)}}')) throw new Error('vecchia regola toast sotto barra ancora presente');
console.log('PASS toast sopra barra, anche su schermi corti');

if(!html.includes('id="btn-enso-export"')) throw new Error('export ensō non ha piu un ingresso visibile');
if(!html.includes("_be.onclick=ensoEsporta")) throw new Error('tasto ensō non collegato alla funzione esistente');
console.log('PASS export ensō preservato fuori dal doppio tocco del microfono');
