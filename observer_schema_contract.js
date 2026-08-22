const fs=require('fs'),assert=require('assert'),path=require('path');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const schema=h.match(/observer:\{type:'object',additionalProperties:false,properties:\{note:\{type:'string'\}\},required:\['note'\]\}/);
assert(schema,'Observer structured contract must require only the model-owned note');
const a=h.indexOf("const OBSERVER_SYS="), b=h.indexOf("const OSS_RIGA_PESO",a);
assert(a>0&&b>a);
const p=h.slice(a,b);
assert(p.includes('Formato unico: {"note":"la riflessione da mostrare"}'),
  'Observer prompt must request note only');
assert(!p.includes('"detectedPatterns"')&&!p.includes('"summary"'),
  'Observer prompt must not ask Gemini to re-decide locally-owned metadata');
assert(h.includes("schemaTag='schema:'+_schemaShape(json)"),'schema failures must retain a value-free structural tag');
console.log('PASS: Observer schema matches the actual model responsibility and schema failures are safely diagnosable');
