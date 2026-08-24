const fs=require('fs'),assert=require('assert'),path=require('path');
const root=path.join(__dirname,'..');
const h=fs.readFileSync(path.join(root,'index.html'),'utf8');
const base=JSON.parse(fs.readFileSync(path.join(root,'lingue','base-it.json'),'utf8'));

assert(h.includes("const APP_VERSION='v60S.271.1-gemini-lab.25 · 2026-08-24'"),'Lab 25 marker missing');
assert.strictEqual(base.per_versione,'v60S.271.1-gemini-lab.25','language base generation mismatch');

// Sussurro LCD: matte dialogue frame, explicitly different from OLED inline styling.
assert(h.includes('body.theme-lcd #obs-whisper{\n  background:#11130F !important;'),'LCD Whisper needs explicit graphite surface');
assert(h.includes("body.theme-lcd #obs-whisper::before{\n  content:'SUSSURRO'"),'LCD Whisper needs persistent identity label');
assert(h.includes('border:1px solid rgba(120,154,142,.72) !important'),'LCD Whisper needs flat jade-ink outline');
assert(h.includes('text-shadow:none !important'),'LCD Whisper must not simulate emission');
assert(h.includes("d.setAttribute('role','status'); d.setAttribute('aria-live','polite')"),'Whisper needs accessible live status');
assert(h.includes("c.style.animationDelay=(80+i*10)+'ms'"),'Whisper character reveal must use faster Lab 24 cadence');
assert(h.includes('},420);\n  }catch(_){}\n}\n/* ══ IL VERDETTO'),'observer-line debounce must be shortened to 420ms');

// Language: internal measurement labels may exist inside engines, but must not be encouraged at the output boundary.
assert(!h.includes('nomina il pattern scomodo'),'observer prompts must not ask for product/analysis jargon');
assert(h.includes("r<0.34?'quasi vuota'"),'Sussurro package should expose natural low-density wording');
assert(h.includes(".replace(/\\bpattern\\b/gi,'andamento')"),'historical model jargon should be safely repairable');
for(const word of ['pattern','trend','plateau','giornata rara','settimana rara','seme piantato']){
  assert(base.lessico_del_sistema.gergo.includes(word),'published language base missing Sussurro boundary: '+word);
}
assert(h.includes('const male=rigaDaButtare(line,[title]);'),'final Sussurro veto must distinguish user title from Sentiero prose');

// Frutto: the pre-fruit state must explain itself and remain skippable.
assert(h.includes('<div class="sg-load-t">CARICAMENTO</div>'),'Fruit pre-screen must say CARICAMENTO');
assert(h.includes('<div class="sg-load-s">il frutto di ieri</div>'),'Fruit pre-screen must identify what is loading');
assert(h.includes('tocca per entrare subito'),'Fruit loading screen must explicitly explain skip gesture');
assert(h.includes('<div class="sg-caricamento" role="status" aria-live="polite"'),'Fruit loading state needs accessible status semantics');
assert(h.includes('body.theme-lcd #frutto-soglia{background:#151612 !important'),'Fruit LCD threshold must share subtractive graphite support');
assert(h.includes('body.theme-lcd #frutto-soglia .sg-caricamento::before{display:none !important}'),'LCD Fruit loading must remove OLED spotlight glow');

// Backup migration: no-base backups must not keep a stale base-attempt clock.
assert(h.includes("baseLingQuando:(raw.baseLing&&typeof raw.baseLing==='object')?((+raw.baseLingQuando)||0):0"),'backup import must reset stale language-base clock when no base exists');
assert(h.includes('S.baseLing=null; S.baseLingQuando=0;'),'invalid saved language base must reset its retry clock');

console.log('PASS: Lab 24 Sussurro LCD/language, Fruit loading and backup-base migration contracts');
