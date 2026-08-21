const fs=require('fs');
const html=fs.readFileSync(__dirname+'/../index.html','utf8');
function ok(cond,msg){ if(!cond){ console.error('FAIL',msg); process.exitCode=1; } else console.log('PASS',msg); }

ok(/if\(m==='max'\) return \{lato:2200,q:\.90\}/.test(html) && /if\(m==='fast'\) return \{lato:1400,q:\.80\}/.test(html) && /return \{lato:1800,q:\.86\}/.test(html),'preparazione foto differenziata: Max 2200/.90, Bilanciato 1800/.86, Veloce 1400/.80');
ok(/createImageBitmap\(file,\{imageOrientation:'from-image'\}\)/.test(html),'orientamento EXIF richiesto quando supportato');
ok(/cv\.toDataURL\('image\/jpeg',_op\.q\)/.test(html),'immagine inviata come JPEG compresso secondo profilo');
ok(html.includes("task:'ocr',media:true,maxOutputTokens:4000,reasoning:'low',timeout:60000,background:((S.settings&&S.settings.aiModel)==='max'),backgroundTimeout:210000,priority:40"),'OCR usa route media con background Max e limite lungo');
ok(/const GEMINI_MEDIA_ENDPOINT='https:\/\/generativelanguage\.googleapis\.com\/v1beta\/interactions'/.test(html),'OCR usa endpoint multimodale documentato v1beta');
ok(/balanced:\{heavy:\['gemini-3.5-flash-lite','gemini-3.7-flash'\]/.test(html),'Bilanciato prova prima Flash-Lite multimodale');
ok(/max:\{heavy:\['gemini-3.7-flash','gemini-3.5-flash-lite'\]/.test(html),'Massimo prova prima 3.7 e poi fallback');
ok(/fast:\{heavy:\['gemini-3.5-flash-lite'\],cheap:\['gemini-3.5-flash-lite'\]\}/.test(html),'Veloce usa una sola strada Flash-Lite');
ok(/user:\[\{type:'text',text:'Trascrivi questa pagina esattamente, senza riassumere\.'\},\s*\{type:'image',mime_type:m\[1\],data:m\[2\],resolution:_ocrMediaResolution\(\)\}\]/s.test(html),'istruzione testuale precede l image block e imposta media resolution');
ok(/return \(\(S\.settings&&S\.settings\.aiModel\)==='fast'\)\?'medium':'high'/.test(html),'OCR usa HIGH in Bilanciato/Massimo e MEDIUM in Veloce');
ok(/non riassumere, mai/i.test(html) && /non correggere l ortografia/i.test(html),'prompt OCR vieta riassunto e correzione invisibile');
ok(/SE UNA PAROLA E DAVVERO ILLEGGIBILE: scrivila come \[\?\]/.test(html),'parola illeggibile resta marcata, non inventata');
ok(/_stAuto=t;[\s\S]{0,220}txt\.value=t/.test(html),'trascrizione automatica viene mostrata nel campo modificabile');
ok(/const testo=String\(txt\.value\|\|''\)\.trim\(\)/.test(html),'Raccogli usa il testo attualmente visibile/editato come verità');
ok(/const orig=daFoto\?\{fonte:'ocr',raw:String\(_stAuto\|\|''\)\}:null/.test(html),'raw conserva separatamente la trascrizione automatica originale');
ok(/_stAbort\.abort\(\)/.test(html),'annullamento interrompe davvero una lettura in corso');
ok(/dataUrl='';\s*\/\* letta: non serve piu a nessuno \*\//.test(html),'data URL foto viene rilasciato appena letto');
ok(/La fotografia non viene conservata/.test(fs.readFileSync(__dirname+'/../privacy.html','utf8')),'privacy dichiara che la fotografia non viene conservata');
if(process.exitCode) process.exit(process.exitCode);
