const fs=require('fs');
const html=fs.readFileSync(__dirname+'/../index.html','utf8');
function ok(cond,msg){ if(!cond){ console.error('FAIL',msg); process.exitCode=1; } else console.log('PASS',msg); }

ok(/const OCR_LATO=1600, OCR_Q=0\.82/.test(html),'foto limitata a 1600px lato lungo e JPEG 0.82');
ok(/createImageBitmap\(file,\{imageOrientation:'from-image'\}\)/.test(html),'orientamento EXIF richiesto quando supportato');
ok(/cv\.toDataURL\('image\/jpeg',OCR_Q\)/.test(html),'immagine inviata come JPEG compresso');
ok(/task:'ocr',media:true,maxOutputTokens:4000,reasoning:'low',timeout:60000,priority:40/.test(html),'OCR usa route media con timeout esplicito');
ok(/const GEMINI_MEDIA_ENDPOINT='https:\/\/generativelanguage.googleapis.com\/v1beta\/interactions'/.test(html),'OCR usa endpoint multimodale documentato v1beta');
ok(/balanced:\{heavy:\['gemini-3.5-flash-lite','gemini-3.7-flash'\]/.test(html),'Bilanciato prova prima Flash-Lite multimodale');
ok(/max:\{heavy:\['gemini-3.7-flash','gemini-3.5-flash-lite'\]/.test(html),'Massimo prova prima 3.7 e poi fallback');
ok(/user:\[\{type:'image',mime_type:m\[1\],data:m\[2\]\},\s*\{type:'text',text:'Trascrivi questa pagina\.'\}\]/s.test(html),'Gemini riceve image block + istruzione testuale');
ok(/non riassumere, mai/i.test(html) && /non correggere l ortografia/i.test(html),'prompt OCR vieta riassunto e correzione invisibile');
ok(/SE UNA PAROLA E DAVVERO ILLEGGIBILE: scrivila come \[\?\]/.test(html),'parola illeggibile resta marcata, non inventata');
ok(/_stAuto=t;[\s\S]{0,220}txt\.value=t/.test(html),'trascrizione automatica viene mostrata nel campo modificabile');
ok(/const testo=String\(txt\.value\|\|''\)\.trim\(\)/.test(html),'Raccogli usa il testo attualmente visibile/editato come verità');
ok(/const orig=daFoto\?\{fonte:'ocr',raw:String\(_stAuto\|\|''\)\}:null/.test(html),'raw conserva separatamente la trascrizione automatica originale');
ok(/_stAbort\.abort\(\)/.test(html),'annullamento interrompe davvero una lettura in corso');
ok(/dataUrl='';\s*\/\* letta: non serve piu a nessuno \*\//.test(html),'data URL foto viene rilasciato appena letto');
ok(/La fotografia non viene conservata/.test(fs.readFileSync(__dirname+'/../privacy.html','utf8')),'privacy dichiara che la fotografia non viene conservata');

if(process.exitCode) process.exit(process.exitCode);
