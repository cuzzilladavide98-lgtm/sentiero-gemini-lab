const fs=require('fs'),assert=require('assert'),path=require('path');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const a=h.indexOf("const OBSERVER_SYS="), b=h.indexOf("const OSS_RIGA_PESO",a);
assert(a>0&&b>a);
const p=h.slice(a,b);
assert(/JSON compatto \{\\"note\\":\\"\.\.\.\\"\}/.test(p),
  'Observer prompt must use a minimal one-field structured envelope');
const q=h.indexOf('async function askObserver(digest)');
const z=h.indexOf('/* logica locale base',q);
const f=h.slice(q,z);
assert(f.includes('schema:AI_SCHEMAS.observer'),
  'Observer must use structured output now that response_format follows current Interactions schema');
assert(f.includes('observerOutputSospetto(note)'),
  'Observer must reject meta/prompt leakage before it can reach the person');
assert(h.includes("body.response_format=[{type:'text',mime_type:'application/json',schema:opt.schema}]") ,
  'Interactions response_format must use the current array shape');
assert(h.includes("for(let i=steps.length-1;i>=0;i--)") && h.includes("st.type!=='model_output'"),
  'text extraction must follow the final model_output instead of concatenating the whole timeline');
assert(h.includes("if(mi<chain.length-1){ salti.push(model+':'+schemaTag); break; }"),
  'schema failure on a preferred model must be allowed to fall through to the next model');
console.log('PASS: Observer uses current structured output, final-output extraction, quality gate and model fallback');
