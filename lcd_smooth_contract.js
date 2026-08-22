const fs=require('fs'),assert=require('assert'),path=require('path');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
assert(h.includes('if(ts-_ultimoAnelloLCD<15) return;'),'LCD enso arc path must run at display cadence');
assert(!h.includes('disegnaFilo(ts);'),'legacy spiral renderer must not be used by LCD');
assert(h.includes('disegnaAnelloLCD(ts);'),'LCD must render the OLED progress geometry as pigment');
assert(h.includes('rctx.arc(C,C,R,A0,A0+ARCO,false)'),'LCD closed state must use the same A0/ARCO/R geometry as OLED');
assert(h.includes("if(ok&&document.body.classList.contains('theme-lcd')) requestAnimationFrame(vita);"),
  'active LCD sky must synchronize to requestAnimationFrame');
assert(h.includes("const poolN=lcdInk?Math.min(260,POOL.length):POOL.length;"),
  'LCD moving layer must use a lighter particle budget');
assert(h.includes("if(lcdInk){\n          /* punto pieno: nessun gradiente radiale"),
  'LCD moving stars must render as flat pigment points');
assert(h.includes('if(!lcdInk&&mQ>0.02)'),
  'voice nucleus glow must remain OLED-only');
assert(h.includes("else if(p.k===1){\n          const f=p.cr?p.r*10:p.r*5.5; scr.drawImage"),
  'OLED sprite/diffraction path must remain intact');
console.log('PASS: LCD world is rAF-synchronized and moving stars are pigment-only; OLED sprite glow remains isolated');
