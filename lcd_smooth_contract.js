const fs=require('fs'),assert=require('assert'),path=require('path');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
assert(h.includes('if(ts-_ultimoFilo<15) return;'),'LCD enso ink path must run at display cadence');
assert(!h.includes('if(ts-_ultimoFilo<42) return;'),'legacy ~24 fps LCD enso throttle must be gone');
assert(!h.includes('if(ts-_ultimoFilo<125) return;'),'legacy ~8 fps LCD throttle must be gone');
assert(h.includes("if(ok&&document.body.classList.contains('theme-lcd')) requestAnimationFrame(vita);"),
  'active LCD sky must synchronize to requestAnimationFrame');
assert(h.includes("else setTimeout(vita,ok?33:1500);"),
  'OLED/idle scheduler must preserve the previous timer path');
assert(h.includes("ctx=rctx; frameInterno(ts);"),'OLED enso rendering path must remain intact');
console.log('PASS: LCD world uses display-synchronized cadence while OLED scheduler remains unchanged');
