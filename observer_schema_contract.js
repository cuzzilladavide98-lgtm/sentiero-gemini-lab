const fs=require('fs'),assert=require('assert'),path=require('path');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const a=h.indexOf("const OBSERVER_SYS="), b=h.indexOf("const OSS_RIGA_PESO",a);
assert(a>0&&b>a);
const p=h.slice(a,b);
assert(/rispondi SOLO con la riflessione da mostrare/.test(p),
  'Observer must request only the final user-visible line');
assert(!/JSON compatto \{\\"note\\"/.test(p),
  'Observer must not require a pointless one-field JSON envelope');
const q=h.indexOf('async function askObserver(digest)');
const z=h.indexOf('/* logica locale base',q); const f=h.slice(q,z);
assert(!f.includes('schema:AI_SCHEMAS.observer'),
  'Observer must use plain text so Max 3.7 is not lost to one-field schema parsing');
assert(f.includes('observerOutputSospetto(note)'),
  'Observer must reject meta/prompt leakage before it can reach the person');
assert(f.includes("typeof j.note==='string'"),
  'Observer may defensively unwrap legacy JSON without requiring it');
assert(h.includes("body.response_format=[{type:'text',mime_type:'application/json',schema:opt.schema}]") ,
  'Structured output infrastructure must remain for genuinely multi-field tasks');
assert(h.includes("for(let i=steps.length-1;i>=0;i--)"),
  'text extraction must follow the final model_output');
assert(h.includes('_geminiSafeShape(data,text)'),
  'multi-field schema failures must preserve safe structural diagnostics');
console.log('PASS: Observer is plain-text, quality-gated; structured output remains for multi-field tasks');
