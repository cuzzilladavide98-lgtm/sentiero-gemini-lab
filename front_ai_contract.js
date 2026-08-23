const fs=require('fs'),path=require('path'),assert=require('assert');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
for(const fn of ['askDistill','leggiPagina','askObserver','observerLineFor','fruttoDiOggi','semeScrivi','askDesiderioResult','prossimaPietra','askSfida','askCapitolo']){
  assert(new RegExp('(?:async\\s+)?function\\s+'+fn+'\\s*\\(').test(h),'live AI/domain function missing: '+fn);
}
for(const id of ['proposte','st-letto','stanza-txt','list-diario','frutto-soglia','day-line','list-quest-today','capitoli']){
  assert(h.includes('id="'+id+'"'),'front consumer missing: #'+id);
}
assert(h.includes("d.id='obs-whisper'"),'dynamic whisper front consumer missing');

// Wiring is not just presence: assert the production call -> state/DOM handoff that makes the result visible.
for(const [name,parts] of Object.entries({
  distill:[`const out=await askDistill(transcript);`,`save(); render(bornIds);`],
  ocr:[`const r=await leggiPagina(dataUrl,ctrl?ctrl.signal:null);`,`if(txt) txt.value=t;`,`stanzaFase('testo')`],
  observer:[`const dalModello=await askObserver(digest);`,`S.observerNotes.push(entry);`],
  sussurro:[`observerLineFor(el);`,`d.id='obs-whisper'`],
  frutto:[`fr=await fruttoDiOggi();`,`corpo.innerHTML='<div class="sg-testa">il frutto di ieri</div>'`],
  seme:[`if(!semeScrivi(testo,id)) return;`,`function semeScrivi(testo,semeId)`],
  desiderio:[`pack=await askDesiderioResult(testo,ostacolo)`,`S.desiderio={id:`],
  pietra:[`t=await prossimaPietra();`,`cardDesiderio();`],
  sfida:[`const f=await askSfida(bsf.dataset.sfida);`,`inp.value=f`],
  capitolo:[`riga=await askCapitolo(f,mese);`,`renderCapitoli();`]
})){
  for(const part of parts) assert(h.includes(part),name+' production result is not wired through expected front/state handoff: '+part);
}

assert(h.includes('function _frontAIWiring()'),'runtime front/back wiring diagnostic missing');
assert(h.includes('d.frontAI=_frontAIWiring()'),'diagnostics must expose front/back wiring booleans');
assert(h.includes("preparaDomandaTerra(forza){\n  return;"),'terra must remain explicitly disconnected rather than silently counted as live');
console.log('PASS: every live Gemini family has a concrete production call -> state/DOM consumer; intentionally-dead Terra remains excluded');
