const fs=require('fs');
const path=require('path');
const root=path.resolve(__dirname,'..');
const s=fs.readFileSync(path.join(root,'index.html'),'utf8');
function ok(c,m){ if(!c){ console.error('FAIL:',m); process.exitCode=1; } }
ok(s.includes('function _aiThinkingForTask(model,task,requested)'), 'model-aware thinking helper missing');
ok(s.includes("if(task==='desiderio') r=(model==='gemini-3.5-flash-lite')?'minimal':'low';"), 'Desire model-aware thinking missing');
ok(s.includes("else if(task==='distill'&&model==='gemini-3.5-flash-lite') r='medium';"), 'Flash-Lite Distill thinking policy missing');
ok(/task:'desiderio',models:\[model\],maxOutputTokens:900/.test(s), 'Desire output margin not raised to 900');
ok(s.includes("task:'distill-recovery',models:['gemini-3.5-flash-lite']"), 'bounded Distill recovery missing');
ok(s.includes("maxOutputTokens:3200,reasoning:'minimal'"), 'Distill recovery margin/thinking missing');
ok(s.includes("res&&res.err==='schema'&&res.model==='gemini-3.5-flash-lite'"), 'Distill recovery not gated to schema failure');
ok(s.includes('schema-recovery-fail'), 'Distill recovery diagnostics tag missing');
ok(s.includes("const mark=fail?'✕ ':skip?'— ':'✓ ';"), 'bench PASS/SKIP/FAIL markers missing');
ok(s.includes("m=r.match(/^T([1-4])\\s*(?::|\\-|\\.|\\))"), 'tolerant Desire label parser missing');
if(!process.exitCode) console.log('PASS: Lab 20 resilience contract');
