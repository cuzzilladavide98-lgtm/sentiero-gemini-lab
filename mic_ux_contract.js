const fs=require('fs');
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

const toggle=extractFunction('toggleMicrofono');
const start=extractFunction('startRec');
const stop=extractFunction('stopRec');
const judge=extractFunction('giudicaClick');

ok(toggle.includes('if(recording) stopRec(); else startRec();'), 'tap usa recording come unica autorita start/stop');
ok(html.includes("micBtn.addEventListener('click',function(e){") && html.includes('toggleMicrofono();'), 'tocco fisico usa click semantico del button');
ok(!/micBtn\.addEventListener\(['\"]pointer(?:down|move|up|cancel)/.test(html), 'microfono non ascolta piu eventi pointer');
ok(!html.includes('function _startHold(') && !html.includes('function _endHold(') && !html.includes('function _muoviHold('), 'vecchia macchina hold/swipe rimossa');
ok(!html.includes('function esitoFineGestoVoce(') && !html.includes('function buttaRegistrazione('), 'nessun interprete gesto voce residuo');

ok(start.includes('if(recording) return;'), 'start non apre una seconda sessione concorrente');
ok(/if\(rec\)\{ const _vecchio=rec; rec=null;[\s\S]{0,180}_vecchio\.abort\(\)/.test(start), 'ogni nuovo uso scarta un riconoscitore stale');
ok(start.includes('rec=new SR();'), 'ogni sessione crea un nuovo SpeechRecognition');
ok(/if\(rec\)\{[\s\S]{0,100}const _chiudo=rec; rec=null;/.test(stop), 'stop sgancia subito il riconoscitore globale');
ok(stop.includes('_chiudo.stop()') && stop.includes('_chiudo.abort()'), 'stop ha fallback abort se Safari rifiuta stop');
ok(html.includes('aria-label="Ferma il microfono">ferma</button>'), 'controllo FERMA visibile durante la registrazione');
ok(/if\(bf\) bf\.onclick=function\(e\)[\s\S]{0,300}stopRec\(\);/.test(html), 'FERMA chiama direttamente stopRec');

ok(judge.includes("closest('#mic,#btn-fermo')") && judge.includes('return true;'), 'arbitro storico non puo vetoare tap microfono dopo pointercancel Safari');
ok(!html.includes('scorri il dito a sinistra e la registrazione'), 'istruzione swipe-left obsoleta rimossa');

ok(html.includes('bottom:calc(var(--barra-h) + 14px)'), 'toast ancorato sopra barra');
ok(html.includes('z-index:80;max-width:84%'), 'toast sopra la barra nello stack');
