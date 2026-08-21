const fs=require('fs'), path=require('path'), assert=require('assert');
const idx=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
assert(idx.includes("document.body.classList.toggle('ink-mondo',_lcd)"),'LCD world ink mode must be automatic');
assert(idx.includes("document.body.classList.toggle('ink-giardino',_lcd)"),'LCD garden ink mode must be automatic');
assert(!idx.includes('id="sw-inkmondo"') && !idx.includes('id="sw-inkgiardino"'),'experimental ink toggles must be gone');
const a=idx.indexOf('LCD-LAB-OVERRIDES-START'), b=idx.indexOf('LCD-LAB-OVERRIDES-END',a);
assert(a>=0&&b>a,'LCD override lane missing');
const lane=idx.slice(a,b);
for(const needle of ['box-shadow:none !important','backdrop-filter:none !important','body.theme-lcd','--bg:#151612']){
  assert(lane.includes(needle),'subtractive LCD rule missing: '+needle);
}
assert(idx.includes("document.body.classList.add('theme-lcd','ink-mondo','ink-giardino')"),'prepaint LCD ink classes missing');
assert(!idx.includes("classList.add('theme-carta','ink-mondo'"),'legacy paper theme must not be prepainted');
assert(idx.includes("document.body.classList.remove('theme-carta')"),'runtime must retire legacy paper class');
console.log('PASS: LCD is automatic subtractive/ink mode and OLED remains outside its scoped lane');
assert(lane.includes('body.theme-lcd #mic::before'),'LCD must explicitly flatten microphone halo');
assert(lane.includes('body.theme-lcd .notte-scia'),'LCD must remove violet satellite trail');
assert(lane.includes('body.theme-lcd .terra-scia'),'LCD must remove blue satellite trail');
assert(lane.includes('body.theme-lcd .riv-fx .rs{display:none !important}'),'LCD must remove decorative reveal sparks');
