#!/usr/bin/env python3
from pathlib import Path
import json,re,struct
ROOT=Path(__file__).resolve().parents[1]
expected={
'icon-180.png':(180,180),'icon-192.png':(192,192),'icon-512.png':(512,512),
'splash-750x1334.png':(750,1334),'splash-828x1792.png':(828,1792),
'splash-1125x2436.png':(1125,2436),'splash-1170x2532.png':(1170,2532),
'splash-1179x2556.png':(1179,2556),'splash-1290x2796.png':(1290,2796)}
for name,wh in expected.items():
    p=ROOT/name
    b=p.read_bytes()
    assert b[:8]==b'\x89PNG\r\n\x1a\n',f'{name}: not PNG'
    w,h=struct.unpack('>II',b[16:24])
    assert (w,h)==wh,f'{name}: {(w,h)} != {wh}'
idx=(ROOT/'index.html').read_text()
m=re.search(r"const APP_VERSION='([^']+)'",idx)
assert m,'APP_VERSION missing'
app=m.group(1).split('·')[0].strip()
it=json.loads((ROOT/'lingue/base-it.json').read_text())
en=json.loads((ROOT/'lingue/en.json').read_text())
assert it.get('per_versione')==app,(it.get('per_versione'),app)
assert isinstance(en,dict) and {'lingua','locale','nome','scritte','micro','voci'}<=set(en),'English language package malformed'
print(f'PASS: {len(expected)} PNG dimensions + language package generation alignment ({app})')
