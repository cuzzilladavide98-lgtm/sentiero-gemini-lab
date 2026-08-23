const fs=require('fs'),assert=require('assert'),path=require('path');
const root=path.join(__dirname,'..');
const h=fs.readFileSync(path.join(root,'index.html'),'utf8');
const base=JSON.parse(fs.readFileSync(path.join(root,'lingue','base-it.json'),'utf8'));
const en=fs.readFileSync(path.join(root,'lingue','en.json'),'utf8');

assert(h.includes("gemini-lab.24"),'Lab 24 version missing');
assert(h.includes("BASE_ORIGINE+'?g='+encodeURIComponent(_baseGenerazione())"),
       'language base fetch must be generation-addressed');
assert(h.includes("setTimeout(function(){ try{ const _u=aggiornaBaseLinguistica()"),
       'published language base must be checked at startup');
assert(h.includes("prescrizione:(j&&j.lessico_del_giudizio&&j.lessico_del_giudizio.prescrizione)||[]"),
       'prescription lexicon must survive external-base projection');
assert(h.includes("gergo:(j&&j.lessico_del_sistema&&j.lessico_del_sistema.gergo)||[]"),
       'system jargon must survive external-base projection');
assert(h.includes('function _lingVoceVeto(t,opt)'),
       'cross-family language policy helper must exist');
assert(h.includes("_lingVoceVeto(nostro,{prescrizione:true,gergo:true,giudizio:true})"),
       'final reflective gate must use language-base policy');
assert(h.includes("d.baseLingua={"),'safe diagnostics must expose language-base provenance');
assert(Array.isArray(base.lessico_del_giudizio.prescrizione)&&base.lessico_del_giudizio.prescrizione.length>=10,
       'published base needs prescription contract');
assert(base.lessico_del_sistema&&Array.isArray(base.lessico_del_sistema.gergo)&&base.lessico_del_sistema.gergo.length>=10,
       'published base needs system-jargon contract');
assert.strictEqual(base.per_versione,'v60S.271.1-gemini-lab.24','published base generation must match HTML');
assert(!/Anthropic|Claude/.test(JSON.stringify(base)),'published Italian base must not contain legacy provider wording');
assert(!/Anthropic|Claude/.test(en),'live language package must not contain legacy provider wording');

// Evaluate the two self-contained matcher helpers: exact phrase boundaries matter.
function fn(name){
  const s=h.indexOf('function '+name+'('); assert(s>=0,name+' missing');
  let b=h.indexOf('{',s),depth=0,q=null,esc=false;
  for(let i=b;i<h.length;i++){
    const c=h[i];
    if(q){ if(esc){esc=false;continue;} if(c==='\\'){esc=true;continue;} if(c===q)q=null; continue; }
    if(c==='"'||c==="'"||c==='`'){q=c;continue;}
    if(c==='{')depth++; else if(c==='}'&&--depth===0)return h.slice(s,i+1);
  }
  throw new Error('unterminated '+name);
}
const vm=require('vm'),ctx={}; vm.createContext(ctx);
vm.runInContext(fn('_lingEsc')+'\n'+fn('_lingHit'),ctx);
assert.strictEqual(ctx._lingHit('formale',['male']),'','substring must not trigger lexicon veto');
assert.strictEqual(ctx._lingHit('male',['male']),'male','whole word should match');
assert.strictEqual(ctx._lingHit('prova   a fare',['prova a']),'prova a','multiword lexicon should tolerate whitespace');
console.log('PASS: linguistic base is generation-safe, boot-loaded, provider-current and shared by local/generative voice gates');
