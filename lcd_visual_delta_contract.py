from pathlib import Path
import re, sys
s=(Path(__file__).resolve().parents[1]/'index.html').read_text()
fail=[]
def ok(c,m):
    if not c: fail.append(m)
# Runtime must not activate legacy light overlay.
ok("classList.add('theme-lcd','ink-mondo','ink-giardino')" in s,'LCD prepaint is not theme-lcd')
ok("classList.toggle('theme-lcd',_lcd)" in s,'LCD runtime class missing')
ok("classList.remove('theme-carta')" in s,'legacy paper class not retired')
# Material visual delta: base OLED is #070A09, LCD substrate must be a distinct non-white matte.
m=re.search(r'body\.theme-lcd\s*\{(.*?)\}',s,re.S)
ok(bool(m),'theme-lcd CSS block missing')
if m:
    b=m.group(1)
    ok('--bg:#151612' in b,'LCD graphite substrate missing')
    ok('#F4F1E8' not in b and '#fff' not in b.lower(),'LCD reverted to white/ivory paper')
# Canvas path must be a flat mark path, no halo/ring language in the active LCD star branch.
a=s.find("if(document.body.classList.contains('ink-mondo')&&document.body.classList.contains('theme-lcd'))")
b=s.find('/* la polvere: seme fisso',a)
ok(a>=0 and b>a,'LCD sky branch missing')
if a>=0 and b>a:
    branch=s[a:b]
    ok('UN segno pieno' in branch,'flat star mark contract missing')
    ok('nucleo+6.2' not in branch and 'spk(' not in branch,'OLED halo/spark grammar leaked into LCD sky branch')
if fail:
    print('FAIL'); [print('-',x) for x in fail]; sys.exit(1)
print('PASS: LCD has a material dark-matte visual delta and does not activate legacy Carta')
