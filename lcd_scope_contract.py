from pathlib import Path
import re, sys
root=Path(__file__).resolve().parents[1]
s=(root/'index.html').read_text()
fail=[]

def ok(cond,msg):
    if not cond: fail.append(msg)

ok('CSS di base È l’OLED' in s or 'CSS di base E\' l\'OLED' in s or "CSS di base e l'OLED" in s, 'OLED-base design contract comment missing')
ok("document.body.classList.toggle('theme-lcd',_lcd)" in s, 'theme-lcd toggle not driven by uiTheme=carta')
ok("document.body.classList.remove('theme-carta')" in s, 'legacy light theme must be explicitly retired at runtime')
ok("const _lcd=S.settings.uiTheme==='carta';" in s, 'LCD JS guard missing')
ok("document.body.classList.toggle('ink-mondo',_lcd)" in s and "document.body.classList.toggle('ink-giardino',_lcd)" in s,
   'LCD ink modes are not automatic')
ok("sw-inkmondo" not in s and "sw-inkgiardino" not in s, 'obsolete experimental ink toggles still exposed')

start='LCD-LAB-OVERRIDES-START'
end='LCD-LAB-OVERRIDES-END'
ok(start in s and end in s, 'LCD isolated override lane missing')
if start in s and end in s:
    block=s.split(start,1)[1].split(end,1)[0]
    # Ignore comments. Any actual CSS selector in this future lane must include body.theme-lcd.
    clean=re.sub(r'/\*.*?\*/','',block,flags=re.S).strip()
    if clean:
        for selector in re.findall(r'([^{}]+)\{',clean):
            selector=selector.strip()
            if selector.startswith('@'): continue
            for part in selector.split(','):
                ok('body.theme-lcd' in part, f'unscoped LCD selector: {part.strip()}')

if fail:
    print('FAIL')
    for x in fail: print('-',x)
    sys.exit(1)
print('PASS: LCD/OLED isolation contract')
