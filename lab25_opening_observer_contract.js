const fs=require('fs'),assert=require('assert'),path=require('path');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');

// The real observer note seen in the 24/08 video must no longer be a 2.6 s amber splash.
assert(!h.includes("if(_oss){ testo=_oss.note; durata=2.6"),'real Observer content must not replace the short opening ritual');
assert(!h.includes("setTimeout(function(){ _segnaVista(_oss); }, 2600)"),'Observer must not be marked read by a blind 2.6 s timer');
assert(h.includes("mostraVoceBanner(ult.note,'osservatrice',{ref:ult.id})"),'opening Observer must be handed to persistent in-app banner');
assert(h.includes("let testo=F.s, durata=1.9;"),'opening ritual should stay short and generic');

// Banner is now a small FIFO so an Observer note cannot be overwritten by a later Perla/Dono.
assert(h.includes("const a=Array.isArray(x)?x:(x?[x]:[])"),'banner storage must migrate old single-object state into a queue');
assert(h.includes('q.push(x); _voceBannerSalva(q);'),'new messages must enqueue rather than overwrite unread content');
assert(h.includes('const q=_voceBannerCoda(); const x=q.shift()||null;'),'X must dismiss only the current message');
assert(h.includes("if(q.length) renderVoceBanner(q[0]);"),'next queued message must appear after dismissal');

// A real observation gets its own visual identity and a truthful read receipt.
assert(h.includes("x.tipo==='osservatrice'?'L\\u2019Osservatrice'"),'Observer banner identity missing');
assert(h.includes('voce-banner.osservatrice'),'Observer banner style missing');
assert(h.includes('quandoDavveroVisibile(el,1600'),'Observer read receipt must depend on real visibility');
assert(h.includes("_voceBannerSegnaOsservatrice(x);                  /* una X esplicita conta come lettura/decisione */"),'explicit dismissal must count as read');
assert(h.includes('body.theme-lcd .voce-banner.osservatrice{border-color:rgba(120,154,142,.48);background:#171A17}'),'LCD Observer banner needs matte jade treatment');

console.log('PASS: Lab 25 opening Observer content is persistent, queued, dismissible and no longer a fleeting amber splash');
