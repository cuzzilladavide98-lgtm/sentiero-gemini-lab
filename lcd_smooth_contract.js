const fs=require('fs'),assert=require('assert'),path=require('path');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
assert(h.includes('if(ts-_ultimoFilo<42) return;'),'LCD visible ink path must run around 24 fps');
assert(!h.includes('if(ts-_ultimoFilo<125) return;'),'legacy 8 fps LCD throttle must be gone');
assert(h.includes("ctx=rctx; frameInterno(ts);"),'OLED rendering path must remain intact');
console.log('PASS: LCD world smoothing raises only the ink cadence; OLED path remains');
