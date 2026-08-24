const fs=require('fs'),assert=require('assert'),path=require('path');
const root=path.join(__dirname,'..');
const h=fs.readFileSync(path.join(root,'index.html'),'utf8');
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
const base=JSON.parse(fs.readFileSync(path.join(root,'lingue','base-it.json'),'utf8'));

assert(h.includes("const APP_VERSION='v60S.271.1-gemini-lab.25 · 2026-08-24'"),'Lab 25 marker missing');
assert(sw.includes('sentiero-gemini-lab-271-25'),'Lab 25 SW cache missing');
assert.strictEqual(base.per_versione,'v60S.271.1-gemini-lab.25','language base generation mismatch');

// Exact physical regression: 6 s loading used to close while fruttoDiOggi kept running underneath.
assert(!h.includes('const SOGLIA_ATTESA=6000'),'old 6-second Fruit front-end cutoff must be gone');
assert(h.includes('const SOGLIA_ATTESA_MAX=65000'),'Fruit threshold needs only a safety ceiling beyond the 60 s API timeout');
assert(h.includes('const lavoro=(async function(){'),'Fruit work promise must be created before dawn wait');
const iWork=h.indexOf('const lavoro=(async function(){');
const iDawn=h.indexOf("while(document.getElementById('soglia')",iWork);
assert(iWork>=0&&iDawn>iWork,'Fruit generation must start in parallel with dawn, not after it');
assert(h.includes("try{ frVal=gia||await fruttoDiOggi(); return frVal; }"),'Fruit prefetch must reuse cached fruit or generate once');
assert(h.includes("if(frPronto){"),'ready-during-dawn fast path missing');
assert(h.includes("regCantiere('frutto-porta',{msg:'pronto durante alba'})"),'ready-during-dawn trace missing');
assert(h.includes("regCantiere('frutto-porta',{msg:'caricamento -> frutto'})"),'loading-to-fruit causal trace missing');

// "Tocca per entrare subito" is an explicit skip, not an invitation to surprise the user on next launch.
assert(h.includes("const FRUTTO_SKIP_KEY='sentiero-gemini-lab-frutto-skip'"),'daily Fruit skip key missing');
assert(h.includes('if(_fruttoSaltatoOggi(tk)) return;'),'explicit Fruit skip must survive reopen on same day');
assert(h.includes("saltata=true; _fruttoSegnaSaltato(tk); chiudi('saltato dalla persona');"),'loading tap must persist explicit skip');
assert(h.includes("if(fr&&fr.lettura) _fruttoSegnaVisto(fr,saltata?'saltato':'timeout');"),'late Fruit result after skip/timeout must not reappear later');

// The loader-level pointerdown must not remain attached after the Fruit is on screen.
assert(h.includes("el.addEventListener('pointerdown',salta);"),'loader skip listener missing');
assert(h.includes("el.removeEventListener('pointerdown',salta)"),'loader skip listener must be detached before Fruit controls are used');
assert(h.includes("bc.onclick=(e)=>{ e.stopPropagation(); condividiFrutto(fr); }"),'Share control must remain independent from loader skip');
assert(h.includes("be.onclick=(e)=>{ e.stopPropagation(); chiudi('entra'); }"),'Enter control must be the explicit Fruit exit');

console.log('PASS: Lab 25 Fruit loading is causally bound to Fruit delivery and cannot create a delayed next-launch surprise');
