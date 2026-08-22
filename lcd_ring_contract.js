const fs=require('fs'),assert=require('assert'),path=require('path');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
assert(h.includes('function disegnaAnelloLCD(ts)'),'LCD needs a dedicated flat progress renderer');
assert(!h.includes('const FILO_GIRI='),'legacy Carta spiral geometry must be removed from the active code');
assert(!h.includes('function disegnaFilo('),'legacy spiral renderer must be removed');
assert(h.includes("const T=(sealed?1:(window._ensoTarget||0));"),'LCD ring must read the same progress target as OLED');
assert(h.includes("rctx.arc(C,C,R,A0,A0+ARCO,false)"),'LCD track/closed ring must share OLED arc geometry');
assert(h.includes("const a1=A0+ARCO*Math.max(0,Math.min(1,p));"),'LCD progress must grow along the same arc');
assert(h.includes('if(sealed){') && h.includes('Nessuna spirale interna'),'sealed LCD must close a single pigment arc, not a spiral');
assert(h.includes('body.theme-lcd #mic.sealed:not(.rec)::after') && h.includes('display:none !important;animation:none !important'),
  'OLED seal wave must be removed in LCD');
assert(h.includes('body.theme-lcd #mic.sealed .fs1'),'seal spark splashes must be removed in LCD');
assert(h.includes('body.theme-lcd #mic.pieno svg{animation:none !important'), 'OLED full-ring bow/breathe must not leak into LCD');
assert(h.includes('ctx=rctx; frameInterno(ts);'),'OLED renderer must remain on the original frameInterno path');
console.log('PASS: LCD keeps OLED progress semantics while subtracting spiral/glow/seal ornaments');
