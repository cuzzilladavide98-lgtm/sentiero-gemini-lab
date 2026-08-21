const fs=require('fs');
const vm=require('vm');
const assert=require('assert');
const path=require('path');
const root=path.resolve(__dirname,'..');
const idx=fs.readFileSync(path.join(root,'index.html'),'utf8');
const start=idx.indexOf("const EXPORT_SECRET_FIELDS=");
const end=idx.indexOf("\nconst DAYS_IT=",start);
assert(start>=0 && end>start,'export scrubber not found in live index');
const snippet=idx.slice(start,end);
const ctx={};
vm.createContext(ctx);
vm.runInContext(snippet+`\nthis.runExport=(v)=>jsonExportSenzaSegreti(v,2);`,ctx);
const source={
  diary:[{text:'posso scrivere geminiKey nel diario senza perdere questa frase'}],
  apiKey:'legacy-secret',
  geminiKey:'new-secret',
  nested:{anthropicKey:'old-secret',aiKey:'another-secret',providerKey:'x',inputTokens:17,model:'gemini'},
  settings:{voice:true}
};
const out=JSON.parse(ctx.runExport(source));
assert.strictEqual(out.apiKey,undefined);
assert.strictEqual(out.geminiKey,undefined);
assert.strictEqual(out.nested.anthropicKey,undefined);
assert.strictEqual(out.nested.aiKey,undefined);
assert.strictEqual(out.nested.providerKey,undefined);
assert.strictEqual(out.nested.inputTokens,17);
assert.strictEqual(out.diary[0].text,source.diary[0].text);

const importStart=idx.indexOf("document.querySelector('#import-file').onchange=e=>");
const importEnd=idx.indexOf("/* ======================================================================\n   AVVIO",importStart);
assert(importStart>=0 && importEnd>importStart,'import handler not found');
const importBlock=idx.slice(importStart,importEnd);
assert(!importBlock.includes('setGeminiKey('),'import handler must not overwrite the locally stored Gemini key');
assert(importBlock.includes("La chiave Gemini è rimasta al suo posto"),'import UX must state same-device key persistence');
console.log('PASS: export strips secret fields; import does not touch local Gemini key');
