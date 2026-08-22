const fs=require('fs'),assert=require('assert'),path=require('path');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const a=h.indexOf("const OBSERVER_SYS="), b=h.indexOf("const OSS_RIGA_PESO",a);
assert(a>0&&b>a);
const p=h.slice(a,b);
assert(p.includes('Rispondi SOLO con la riflessione da mostrare'),
  'Observer prompt must request plain text only');
assert(!p.includes('Formato unico: {"note"'),
  'Observer must not require a one-field JSON envelope');
const q=h.indexOf('async function askObserver(digest)');
const z=h.indexOf('/* logica locale base',q);
const f=h.slice(q,z);
assert(!f.includes('schema:AI_SCHEMAS.observer'),
  'Observer aiCall must not use structured output for a single string');
assert(f.includes("const note=raw.replace"),
  'Observer must accept the model text itself as the note');
assert(h.includes('json=_geminiStructuredJson(text);'),
  'remaining structured tasks must use tolerant parse before schema validation');
console.log('PASS: Observer is plain-text model-owned wording; structured tasks retain schema validation with tolerant parsing');
