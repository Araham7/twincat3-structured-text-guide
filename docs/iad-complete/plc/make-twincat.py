#!/usr/bin/env python3
"""Makes one TwinCAT file for every object of IAD-IO.st and IAD-Program.st in the folder TwinCAT. Run it after every change. MIT License."""
import re, uuid, pathlib
here = pathlib.Path(__file__).parent; out = here / 'TwinCAT'; out.mkdir(exist_ok=True)
src = '\n'.join((here / f).read_text(encoding='utf-8') for f in ('IAD-IO.st', 'IAD-Program.st'))

def new(name, file):  # a file that exists keeps its Id, so TwinCAT sees the same object
    m = re.search(r'Id="\{([^}]+)\}"', file.read_text(encoding='utf-8')) if file.exists() else None
    return m[1] if m else uuid.uuid5(uuid.NAMESPACE_URL, 'iad/' + name)


START = re.compile(r"^(?:TYPE (\w+)|VAR_GLOBAL[^/\n]*// (\w+)|(FUNCTION_BLOCK|FUNCTION|PROGRAM) (\w+))", re.M); IMPL = '// ---------- Implementation ----------'
L = src.split('\n'); at = []; pos = 0
for i, l in enumerate(L):
    m = START.match(l)
    if m: at.append((i, m))
names = set()
for k, (i, m) in enumerate(at):
    a = i
    while a and re.match(r"^(\{attribute|// (?!-{10}|=))", L[a - 1]): a -= 1
    b = at[k + 1][0] if k + 1 < len(at) else len(L)
    if k + 1 < len(at):
        while re.match(r"^(\{attribute|//)", L[b - 1]) or not L[b - 1].strip():
            b -= 1
    text = '\n'.join(L[a:b]).strip('\n'); kind, name = ('DUT', m[1]) if m[1] else ('GVL', m[2]) if m[2] else ('POU', m[4]); assert name not in names, name; names.add(name)
    esc = lambda t: t.replace(']]>', ']]]]><![CDATA[')
    f = out / f'{name}.Tc{kind}'
    if kind == 'POU':
        d, _, impl = text.partition(IMPL); body = f'<Declaration><![CDATA[{esc(d.strip(chr(10)))}]]></Declaration>\n    <Implementation>\n      <ST><![CDATA[{esc(impl.strip(chr(10)))}]]></ST>\n    </Implementation>'; extra = ' SpecialFunc="None"'
    else: body = f'<Declaration><![CDATA[{esc(re.sub(r"  // " + name + r"$", "", text, flags=re.M) if kind == "GVL" else text)}]]></Declaration>'; extra = ''
    f.write_text(f'\ufeff<?xml version="1.0" encoding="utf-8"?>\n<TcPlcObject Version="1.1.0.1">\n  <{kind} Name="{name}" Id="{{{new(name, f)}}}"{extra}>\n    {body}\n  </{kind}>\n</TcPlcObject>\n', encoding='utf-8', newline='\r\n')
for f in out.glob('*.Tc*'):
    if f.stem not in names: f.unlink()
print(len(names), 'files')
