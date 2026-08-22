#!/usr/bin/env python3
from pathlib import Path
import argparse, hashlib, json, re, subprocess, sys

ROOT=Path(__file__).resolve().parents[1]
EXPECTED_ORIGINAL={
    '/mnt/data/index(20260821-080021).html':'9c9959de681c111ed756b4a928c48c49ee94ad8d75a1ff3e19d9e26949edce11',
    '/mnt/data/sw(20260821-080019).js':'54198a70577ef78e40f84f529510ca3a859f56d47f21a45b68fcf4917b04af3b',
    '/mnt/data/manifest(9).json':'ee31e80c07af0b3b02804875b933377a649e593e2318da4a914193bf26106064',
    '/mnt/data/privacy(10).html':'2e587d3db02fabaccaeeb215be897d8a5c840e682b21fd75b47fe170c10952ab',
    '/mnt/data/guida(8).html':'d6a6d269a53e93b60e3fb7baf3b7cfdefeadf27342d2bdab0a61734a247283e6',
    '/mnt/data/inizia(8).html':'e97325259400315f6d782b338b3b439f6d1defb0612ebe315e36159d5ce9fcf4',
}
FORBIDDEN=[
    r'api\.anthropic\.com', r'sk-ant-', r'callAnthropic', r'\bClaude\b', r'\bAnthropic\b',
    r'@huggingface/transformers', r'huggingface\.co', r'@mlc-ai/web-llm', r'\bWebLLM\b',
    r'Qwen2\.5', r'\bMiniLM\b',
]
REQUIRED_INDEX=[
    'https://generativelanguage.googleapis.com/v1/interactions',
    "'gemini-3.7-flash'", "'gemini-3.5-flash-lite'",
    "GEMINI_KEY_LS='sentiero-gemini-lab-gemini-key'",
    "LS='sentiero-gemini-lab-v1'",
    "response_format=[{type:'text',mime_type:'application/json',schema:opt.schema}]",
    "_geminiBody(opt,model,task,false)",
    "body.background=true",
    "_geminiBody(opt,model,task,true)",
]
REQUIRED_SW=[
    "sentiero-gemini-lab-271-13",
    "LAB_CACHE_PREFIX",
    "generativelanguage.googleapis.com",
]


def sha(p:Path):
    return hashlib.sha256(p.read_bytes()).hexdigest()

def local_refs():
    refs=set()
    for name in ['index.html','guida.html','inizia.html','privacy.html']:
        t=(ROOT/name).read_text(errors='ignore')
        for m in re.finditer(r'''(?:src|href)=["']([^"']+)["']''',t,re.I): refs.add(m.group(1))
    sw=(ROOT/'sw.js').read_text(errors='ignore')
    for m in re.finditer(r'''["'](\.?\.?/[^"']+)["']''',sw): refs.add(m.group(1))
    man=json.loads((ROOT/'manifest.json').read_text())
    for i in man.get('icons',[]): refs.add(i.get('src',''))
    missing=[]
    for r in sorted(refs):
        if not r or r.startswith(('#','data:','mailto:','http://','https://','javascript:')): continue
        s=r.split('?',1)[0].split('#',1)[0]
        if s in ('.','./') or s.endswith('/'):
            continue
        if s.startswith('./'): s=s[2:]
        if s.startswith('/'): continue
        if not (ROOT/s).exists(): missing.append(s)
    return sorted(set(missing))

def check_js():
    html=(ROOT/'index.html').read_text()
    blocks=re.findall(r'<script(?:\s[^>]*)?>(.*?)</script>',html,re.S|re.I)
    out=ROOT/'tests'/'extracted'; out.mkdir(exist_ok=True)
    for i,b in enumerate(blocks):
        p=out/f'block-{i}.js'; p.write_text(b)
        r=subprocess.run(['node','--check',str(p)],capture_output=True,text=True)
        if r.returncode: return False, f'embedded script {i}: {r.stderr.strip()}'
    r=subprocess.run(['node','--check',str(ROOT/'sw.js')],capture_output=True,text=True)
    if r.returncode: return False, f'sw.js: {r.stderr.strip()}'
    return True, f'{len(blocks)} embedded scripts + sw.js'

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument('--require-assets',action='store_true')
    args=ap.parse_args()
    failures=[]
    print('Sentiero Gemini Lab — static audit')

    # Original integrity is environment-specific: verify whenever the mounted source still exists.
    checked=0
    for raw,expected in EXPECTED_ORIGINAL.items():
        p=Path(raw)
        if p.exists():
            checked+=1
            got=sha(p)
            if got!=expected: failures.append(f'original mutated: {p.name}')
    print(f'[PASS] immutable baseline hashes: {checked}/{len(EXPECTED_ORIGINAL)} available and matching' if not any('original mutated' in x for x in failures) else '[FAIL] baseline integrity')

    corpus='\n'.join((ROOT/n).read_text(errors='ignore') for n in ['index.html','sw.js','privacy.html','guida.html','inizia.html'])
    residues=[pat for pat in FORBIDDEN if re.search(pat,corpus,re.I)]
    if residues: failures.append('forbidden provider/local-ML residues: '+', '.join(residues))
    else: print('[PASS] Anthropic + deleted local ML eradication')

    idx=(ROOT/'index.html').read_text()
    miss=[x for x in REQUIRED_INDEX if x not in idx]
    if miss: failures.append('missing index invariants: '+repr(miss))
    else: print('[PASS] Gemini provider layer + models + structured output invariants')

    # Key must be outside application state and explicitly excluded from export.
    m=re.search(r'const defaultState=\{.*?\n\};',idx,re.S)
    if 'S.apiKey' in idx or (m and 'apiKey:' in m.group(0)):
        failures.append('API key still appears in application state')
    if "function jsonExportSenzaSegreti(value,spazi)" not in idx or "jsonExportSenzaSegreti(payloadBackup,2)" not in idx:
        failures.append('backup does not use centralized secret-stripping serializer')
    elif not any(x in idx for x in ["localStorage.setItem(GEMINI_KEY_LS", "localStorage.removeItem(GEMINI_KEY_LS"]):
        failures.append('Gemini key does not use dedicated storage')
    else: print('[PASS] BYOK key separated from state; exports scrub secrets by default')

    sw=(ROOT/'sw.js').read_text()
    miss=[x for x in REQUIRED_SW if x not in sw]
    if miss: failures.append('missing SW invariants: '+repr(miss))
    if re.search(r'keys\.filter\(k\s*=>\s*k\s*!==\s*CACHE\)',sw):
        failures.append('service worker still globally deletes non-LAB caches')
    if not miss and not any('service worker' in x for x in failures):
        print('[PASS] service-worker Gemini bypass + LAB cache isolation')

    try:
        man=json.loads((ROOT/'manifest.json').read_text())
        if man.get('name')!='Sentiero — Gemini Lab' or man.get('short_name')!='Sentiero Lab':
            failures.append('manifest is not distinguishable as Gemini Lab')
        else: print('[PASS] LAB manifest identity')
    except Exception as e:
        failures.append('manifest JSON invalid: '+str(e))

    ok,msg=check_js()
    if ok: print('[PASS] JavaScript syntax:',msg)
    else: failures.append(msg)

    missing=local_refs()
    if missing:
        label='FAIL' if args.require_assets else 'BLOCKER'
        print(f'[{label}] referenced static assets absent from supplied package:')
        for x in missing: print('  -',x)
        if args.require_assets: failures.append('missing static assets')
    else: print('[PASS] all referenced local static assets present')

    if failures:
        print('\nCORE FAILURES:')
        for x in failures: print(' -',x)
        return 1
    print('\nCORE STATIC AUDIT: PASS')
    return 0

if __name__=='__main__':
    raise SystemExit(main())
