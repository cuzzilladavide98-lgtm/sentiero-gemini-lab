from pathlib import Path
import hashlib, json, re, subprocess, sys
ROOT=Path(__file__).resolve().parents[1]
ORIG=Path('/mnt/data')
errors=[]
def ok(cond,msg):
    if not cond: errors.append(msg)

# Baseline immutability / manifest integrity
base=json.loads((ROOT/'MANIFEST-v271.1.json').read_text())
orig_map={
 'index.html':'index(20260821-080021).html','sw.js':'sw(20260821-080019).js','manifest.json':'manifest(9).json',
 'privacy.html':'privacy(10).html','guida.html':'guida(8).html','inizia.html':'inizia(8).html'}
for logical,src in orig_map.items():
    p=ORIG/src
    got=hashlib.sha256(p.read_bytes()).hexdigest()
    exp=base['file'][logical]['sha256']
    ok(got==exp,f'baseline hash mismatch: {logical}')

live='\n'.join((ROOT/f).read_text(errors='ignore') for f in ['index.html','sw.js','privacy.html','guida.html','inizia.html'])
for pat in [r'api\.anthropic\.com',r'sk-ant-',r'callAnthropic',r'\bClaude\b',r'\bAnthropic\b',r'@huggingface',r'huggingface\.co',r'@mlc-ai',r'web-llm',r'Qwen2\.5',r'MiniLM']:
    ok(not re.search(pat,live,re.I),f'forbidden residue: {pat}')
idx=(ROOT/'index.html').read_text()
sw=(ROOT/'sw.js').read_text()
man=json.loads((ROOT/'manifest.json').read_text())
ok("https://generativelanguage.googleapis.com/v1/interactions" in idx,'stable Interactions endpoint missing')
ok("gemini-3.7-flash" in idx and "gemini-3.5-flash-lite" in idx,'model routing missing')
ok("const GEMINI_KEY_LS='sentiero-gemini-lab-gemini-key'" in idx,'dedicated key store missing')
ok('S.apiKey' not in idx,'legacy state key still live')
ok("function jsonExportSenzaSegreti(value,spazi)" in idx,'central export secret filter missing')
ok("jsonExportSenzaSegreti(payloadBackup,2)" in idx,'backup does not use central secret filter')
ok("if(!pesa){ try{ processMastery(out.motore); }catch(_){} }" in idx,'peso client-side mastery guard missing')
ok("if(!pesa) (out.quests||[])" in idx,'peso quest guard missing')
ok("if(!pesa) for(const r of (out.rituali||[]))" in idx,'peso ritual guard missing')
ok("generativelanguage.googleapis.com" in sw,'Gemini SW bypass missing')
ok("keys.filter(k => k.startsWith(LAB_CACHE_PREFIX)" in sw,'SW cache isolation missing')
ok("sentiero-gemini-lab-271-15" in sw,'LAB 15 cache generation missing')
ok('caches.match(e.request)' not in sw,'global cache lookup could cross LAB/mainline')
ok(man.get('name')=='Sentiero — Gemini Lab','manifest LAB identity missing')
ok("gemini-lab.15" in idx,'LAB 15 version marker missing')
ok("function archiviaEnsoCapitolo(c)" in idx,'automatic monthly enso archive missing')
ok('id="btn-enso-export"' not in idx,'manual enso export button still present')
ok("function toggleMicrofono()" in idx and "if(recording) stopRec(); else startRec();" in idx,'tap-only microphone authority missing')
ok('id="btn-altro-mondo"' not in idx and 'id="open-altro"' not in idx and 'id="close-altro"' not in idx,'redundant settings shortcuts still present')
ok('LCD-LAB-OVERRIDES-START' in idx and 'LCD-LAB-OVERRIDES-END' in idx,'LCD isolated override lane missing')
ok("document.body.classList.toggle('ink-mondo',_lcd)" in idx and "document.body.classList.toggle('ink-giardino',_lcd)" in idx,
   'LCD subtractive canvas modes not automatic')
ok('id="sw-inkmondo"' not in idx and 'id="sw-inkgiardino"' not in idx,'obsolete LCD experiment toggles remain')
ok("const LS_PRE_IMPORT='sentiero-gemini-lab-pre-import'" in idx,'pre-import recovery snapshot key missing')
ok("if(!salvaSubito()) throw new Error('persist')" in idx,'transactional import persistence check missing')
ok("Import non riuscito: i dati precedenti sono stati ripristinati" in idx,'transactional import rollback UX missing')
# JS syntax
scripts=re.findall(r'<script(?:\s[^>]*)?>(.*?)</script>',idx,re.S|re.I)
for i,body in enumerate(scripts):
    p=ROOT/'tests'/f'_syntax_{i}.js'; p.write_text(body)
    r=subprocess.run(['node','--check',str(p)],capture_output=True,text=True)
    ok(r.returncode==0,f'JS syntax block {i}: {r.stderr.strip()}')
    p.unlink(missing_ok=True)
r=subprocess.run(['node','--check',str(ROOT/'sw.js')],capture_output=True,text=True)
ok(r.returncode==0,f'SW syntax: {r.stderr.strip()}')

if errors:
    print('FAIL')
    for e in errors: print('-',e)
    sys.exit(1)
print('PASS: static migration checks')
print(f'- {len(orig_map)} baseline hashes match')
print('- no Anthropic/local-ML live residues')
print('- Gemini adapter, secret isolation, peso guards, SW isolation present')
print(f'- {len(scripts)} inline JS blocks + service worker parse correctly')
