const fs=require('fs');
const src=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');
const a=src.indexOf('const _PESO_LOCALE=');
const b=src.indexOf('/* ══ I DUE LIVELLI',a);
if(a<0||b<0) throw new Error('peso source anchors missing');
eval(src.slice(a,b));
const cases=[
 ['normale','oggi ho lavorato tanto e sono stanco, domani devo chiamare Marco',false],
 ['lutto','è morta mia nonna ieri e sono rimasto in macchina davanti a casa',true],
 ['dolore grave','siamo ancora in ospedale e non ho chiuso occhio',true],
 ['sfogo','odio questo lavoro, oggi è stata una giornata di merda',false],
 ['ansia ordinaria','sono in ansia per la riunione di domani',false],
 ['ambiguo modo di dire','sono morto di sonno e devo andare a letto',false],
 ['problema + impegno reale','mi hanno licenziato oggi. domani devo chiamare il commercialista',true],
 ['violenza','mi ha picchiato e ho paura di tornare a casa',true],
];
let bad=0;
for(const [name,text,want] of cases){const got=pesoLocale(text); if(got!==want){console.error('FAIL',name,got,'!=',want);bad++;}else console.log('PASS',name,got)}
if(!/Quando "peso" e true lascia VUOTI "quests", "rituali" e "attriti"/.test(src)) {console.error('FAIL prompt peso invariant');bad++;}
if(!/if\(!pesa\)\{ try\{ processMastery\(out\.motore\)/.test(src)) {console.error('FAIL client mastery peso invariant');bad++;}
if(bad) process.exit(1);
