const fs=require('fs');
const vm=require('vm');
const path=require('path');
const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
function ok(cond,label){ if(!cond) throw new Error(label); console.log('PASS',label); }
function extractFunction(name){
  const start=html.indexOf('function '+name+'(');
  if(start<0) throw new Error('funzione non trovata: '+name);
  let i=html.indexOf('{',start), depth=0;
  for(;i<html.length;i++){
    if(html[i]==='{') depth++;
    else if(html[i]==='}'){
      depth--; if(depth===0) return html.slice(start,i+1);
    }
  }
  throw new Error('funzione non chiusa: '+name);
}

ok(!html.includes('id="btn-enso-export"'), 'nessun pulsante manuale ensō da ricordare');
ok(!html.includes('_be.onclick=ensoEsporta'), 'nessun handler manuale ensō residuo');
ok(html.includes("const ENSO_DB='sentiero-gemini-lab-enso-v1'"), 'archivio ensō separato in IndexedDB');
ok(html.includes("id:'mese:'+c.mese"), 'archivio mensile usa una chiave deterministica');
ok(html.includes('await archiviaEnsoCapitolo(cap)'), 'chiusura capitolo archivia automaticamente l’ensō');
ok(html.includes('assicuraEnsoCapitolo(c)'), 'render/import rigenera automaticamente un archivio mancante');
ok(html.includes('capitoloEnsoSvg(c)+'), 'ensō mensile compare nel recap Capitolo');
ok(html.includes('non entra nel JSON di backup'), 'archivio derivato non gonfia lo state esportato');

const ctx={Math}; vm.createContext(ctx);
vm.runInContext(extractFunction('_ensoCapColore')+'\n'+extractFunction('_ensoCapAlpha')+'\n'+extractFunction('capitoloEnsoSvg'),ctx);
const c={mese:'2026-07',pietre:[{g:1,p:0,pieno:0,oro:0},{g:2,p:.5,pieno:0,oro:1},{g:3,p:1,pieno:1,oro:2}]};
const svg=ctx.capitoloEnsoSvg(c);
ok(svg.startsWith('<svg class="cap-enso"'), 'renderer mensile produce un ensō SVG');
ok((svg.match(/class="seg"/g)||[]).length===3, 'renderer conserva un segmento per giorno');
ok((svg.match(/class="oro"/g)||[]).length===2, 'renderer conserva i patti d’oro');
