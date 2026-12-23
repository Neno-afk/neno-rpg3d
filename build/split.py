#!/usr/bin/env python3
"""Split game.js into ES modules. Reads /tmp/game.orig.js, writes site/*.js. Mechanical, no logic changes:
 - shared top-level `let` variables move to one state object ST (ST.x)
 - foes/fx/engine are created in systems.js initSystems()
 - top-level executable statements of each module are wrapped in bindX()
"""
import re, sys, os, json

SRC = open('/tmp/game.orig.js').read()
L = SRC.split('\n')
OUT = '/home/claude/rpg3d/site'

# ---------- libs imports (original lines 1-12) ----------
lib_imports = {}   # name -> (source, kind)  kind: 'ns' | 'named' | 'alias:orig'
for l in L[:13]:
    m = re.match(r"import \* as (\w+) from '(.+)';", l)
    if m: lib_imports[m.group(1)] = (m.group(2), 'ns'); continue
    m = re.match(r"import \{(.+)\} from '(.+)';", l)
    if m:
        for part in m.group(1).split(','):
            part = part.strip()
            if ' as ' in part:
                a, b = [x.strip() for x in part.split(' as ')]
                lib_imports[b] = (m.group(2), 'alias:' + a)
            else:
                lib_imports[part] = (m.group(2), 'named')

# ---------- tokenizer: split text into code / non-code segments ----------
def segments(text):
    """yield (is_code, str). Template literal ${...} contents count as code."""
    out = []; i = 0; n = len(text); buf = ''; stack = []   # stack of states for templates
    def flush(code):
        nonlocal buf
        if buf: out.append((code, buf)); buf = ''
    state = 'code'; tdepth = []   # tdepth: stack of brace depth for ${ in templates
    depth = 0
    while i < n:
        c = text[i]
        if state == 'code':
            if c == '/' and text[i+1:i+2] == '/':
                flush(True); j = text.find('\n', i); j = n if j < 0 else j
                out.append((False, text[i:j])); i = j; continue
            if c == '/' and text[i+1:i+2] == '*':
                flush(True); j = text.find('*/', i+2); j = n if j < 0 else j + 2
                out.append((False, text[i:j])); i = j; continue
            if c in '\'"':
                flush(True); j = i + 1
                while j < n and text[j] != c:
                    j += 2 if text[j] == '\\' else 1
                out.append((False, text[i:j+1])); i = j + 1; continue
            if c == '`':
                flush(True); state = 'tpl'; buf = '`'; i += 1; continue
            if c == '/' and re.match(r'[=(,:;!&|?{}\[]\s*$', ''.join(x[1] for x in out[-3:])[-6:] + buf[-6:]) is not None and text[i+1:i+2] not in ' =*':
                # regex literal
                j = i + 1
                while j < n and text[j] != '/':
                    j += 2 if text[j] == '\\' else 1
                    if j < n and text[j] == '[':
                        while j < n and text[j] != ']': j += 1
                flush(True); j += 1
                while j < n and text[j].isalpha(): j += 1
                out.append((False, text[i:j])); i = j; continue
            if c == '{':
                depth += 1
            if c == '}':
                if tdepth and depth == tdepth[-1]:
                    tdepth.pop(); depth -= 1
                    flush(True); state = 'tpl'; buf = '}'; i += 1
                    # the closing brace belongs to template text
                    continue
                depth -= 1
            buf += c; i += 1; continue
        else:  # template text
            if c == '\\':
                buf += text[i:i+2]; i += 2; continue
            if c == '`':
                buf += c; flush(False); state = 'code'; i += 1; continue
            if c == '$' and text[i+1:i+2] == '{':
                buf += '${'; flush(False); state = 'code'; depth += 1; tdepth.append(depth); i += 2; continue
            buf += c; i += 1; continue
    flush(state == 'code')
    return out

def code_only(text):
    return ''.join(s if code else ' ' * len(s) for code, s in segments(text))

# ---------- chunk scanner ----------
START, END = 14, 1303   # 1-based inclusive, original lines for sections
body_lines = L[START-1:END]
chunks = []   # dict(start, end(1-based), text, kind, names)
i = 0
def depth_delta(line_code):
    d = 0
    for c in line_code:
        if c in '([{': d += 1
        elif c in ')]}': d -= 1
    return d
pending_comment = []
while i < len(body_lines):
    line = body_lines[i]; ln = START + i
    if not line.strip():
        i += 1; continue
    # block/line comments at col 0 attach to next chunk
    if line.startswith('//') or (line.startswith('/*') and '*/' in line):
        pending_comment.append((ln, line)); i += 1; continue
    if line.startswith('/*'):
        j = i
        while '*/' not in body_lines[j]: j += 1
        for k in range(i, j+1): pending_comment.append((START+k, body_lines[k]))
        i = j + 1; continue
    # a statement: scan until depth 0 at end of a line and line ends with ; or } (heuristic)
    j = i; depth = 0
    full = ''
    while True:
        seg = body_lines[j]
        full += seg + '\n'
        depth = depth_delta(code_only(full))
        if depth <= 0:
            # statement may continue on next line if next line starts with .method or else/catch/finally
            nxt = body_lines[j+1] if j + 1 < len(body_lines) else ''
            if re.match(r'^(else|catch|finally)\b|^\s+\.', nxt) or re.match(r'^\s*[:?&|+]', nxt):
                j += 1; continue
            break
        j += 1
    text = '\n'.join(c for _, c in pending_comment) + ('\n' if pending_comment else '') + full.rstrip('\n')
    start_ln = pending_comment[0][0] if pending_comment else ln
    chunks.append({'start': ln, 'cstart': start_ln, 'end': START + j, 'text': text, 'code': full.rstrip('\n')})
    pending_comment = []
    i = j + 1
trailing_comments = pending_comment

# classify
for ch in chunks:
    code = ch['code']
    m = re.match(r'^(async )?function\*? ?([\w$]+)', code)
    if m: ch['kind'] = 'fn'; ch['names'] = [m.group(2)]; continue
    m = re.match(r'^(const|let) ', code)
    if m and not re.match(r'^(const|let) [\[{]', code):
        ch['kind'] = m.group(1)
        head = code[len(m.group(0)):]
        hc = code_only(head)
        pieces = []; d = 0; last = 0
        for k, c in enumerate(hc):
            if c in '([{': d += 1
            elif c in ')]}': d -= 1
            elif c == ',' and d == 0:
                pieces.append(head[last:k]); last = k + 1
        pieces.append(head[last:])
        ch['names'] = []; ch['decls'] = []
        for p in pieces:
            mm = re.match(r'\s*([A-Za-z_$][\w$]*)\s*(=\s*(.*?))?;?\s*$', p, re.S)
            if mm:
                ch['names'].append(mm.group(1)); ch['decls'].append((mm.group(1), (mm.group(3) or 'undefined').strip()))
        continue
    ch['kind'] = 'exec'; ch['names'] = []

# ---------- module assignment ----------
BOUNDS = [(14, 17, 'dom'), (18, 103, 'core'), (104, 144, 'scene'), (145, 235, 'room'), (236, 325, 'hero'), (326, 411, 'depth'),
          (412, 539, 'npc'), (540, 842, 'combat'), (843, 947, 'loop'), (948, 1145, 'ui'), (1146, 1243, 'input'), (1244, 1303, 'flow')]
def mod_of(ln):
    for a, b, n in BOUNDS:
        if a <= ln <= b: return n
    raise Exception('no module for line %d' % ln)
for ch in chunks: ch['mod'] = mod_of(ch['start'])

PRIVATE_LETS = {'hadMeta', 'legacy', 'lastBackup', 'backup', 'picked', 'wiping'}
state_init = {}    # shared let name -> init expr
for ch in chunks:
    if ch['kind'] == 'let':
        keep = []
        for nm, init in ch['decls']:
            if nm in PRIVATE_LETS: keep.append((nm, init))
            else: state_init[nm] = init
        ch['private_decls'] = keep
SHARED = set(state_init)
print('shared lets:', len(SHARED), sorted(SHARED), file=sys.stderr)

# systems chunks
SYSTEMS = {'foes', 'fx', 'engine'}
sys_chunks = []
for ch in chunks:
    if ch['kind'] == 'const' and ch['names'] and set(ch['names']) <= SYSTEMS:
        ch['mod'] = 'systems'; sys_chunks.append(ch)

# ---------- shared-let rewriting ----------
ident_cache = {}
def rewrite_state(text, skip=()):
    out = []
    pat = re.compile(r'(?<!get )(?<![\w$.])(' + '|'.join(sorted(map(re.escape, SHARED - set(skip)), key=len, reverse=True)) + r')(?![\w$])(?!:)')
    sus = []
    for code, seg in segments(text):
        if code:
            def rep(m):
                s = m.start(); pre = seg[max(0, s-2):s]
                post = seg[m.end():m.end()+1]
                if re.search(r'[{,]\s*$', seg[:s][-3:]) and post in ',}':
                    sus.append(('shorthand?', m.group(1), seg[max(0, s-20):m.end()+20]))
                return 'ST.' + m.group(1)
            seg = pat.sub(rep, seg)
        out.append(seg)
    return ''.join(out), sus

# rename the shadowing local `level` in addSkill (const level = k => buildSkill(k).level;)
def fix_level_shadow(text):
    if 'const level = k => buildSkill(k).level;' in text:
        text = text.replace('const level = k => buildSkill(k).level;', 'const lvOf = k => buildSkill(k).level;')
        # uses: level(
        text = re.sub(r'(?<![\w$.])level\(', 'lvOf(', text)
    return text

# ---------- build module texts ----------
mods = {}   # mod -> {'decl': [chunk texts], 'exec': [chunk texts]}
declared = {}   # name -> module
suspects = []
def add(mod, kind, text): mods.setdefault(mod, {'decl': [], 'exec': []})[kind].append(text)
for ch in chunks:
    mod = ch['mod']
    text = ch['text']
    text = fix_level_shadow(text)
    if mod == 'systems':
        continue
    if ch['kind'] == 'let':
        # shared lets disappear; private ones stay
        if ch.get('private_decls'):
            comment = '\n'.join(c for c in ch['text'].split('\n')[:-1] if c.startswith(('//', '/*')))
            decl = 'let ' + ', '.join(n + (' = ' + v if v != 'undefined' else '') for n, v in ch['private_decls']) + ';'
            add(mod, 'decl', decl)
            for n, _ in ch['private_decls']: declared[n] = mod
        continue
    text2, sus = rewrite_state(text)
    suspects += [(ch['start'],) + s for s in sus]
    if ch['kind'] == 'exec':
        if mod == 'core': add(mod, 'decl', text2)
        else: add(mod, 'exec', text2)
    else:
        add(mod, 'decl', text2)
        for n in ch['names']: declared[n] = mod

# systems module text
sysdecl = []
for ch in sys_chunks:
    t = fix_level_shadow(ch['text'])
    t, sus = rewrite_state(t); suspects += [(ch['start'],) + s for s in sus]
    # drop leading comments for assignment form, convert `const X = ` -> `X = `
    t = re.sub(r'^(\s*(?:/\*.*?\*/\s*)*)const (foes|fx|engine) = ', lambda m: m.group(1) + m.group(2) + ' = ', t, count=1, flags=re.S)
    sysdecl.append(t)
for n in SYSTEMS: declared[n] = 'systems'
declared['ST'] = 'state'

# ---------- imports + exports per module ----------
all_names = set(declared)
MODULE_ORDER = ['dom', 'core', 'scene', 'room', 'hero', 'depth', 'npc', 'combat', 'loop', 'ui', 'input', 'flow', 'systems']

def used_names(text):
    c = code_only(text)
    found = set()
    for m in re.finditer(r'(?<![\w$.])([A-Za-z_$][\w$]*)(?![\w$])', c):
        found.add(m.group(1))
    # object keys `name:` (no space before colon) are not usages, but harmless false positives
    return found

FALSE_IMPORTS = {('hero', 'local'), ('room', 'set')}
def build_module(name, decl_texts, exec_texts, extra=''):
    body = '\n\n'.join(decl_texts)
    execbody = '\n'.join(exec_texts)
    full_text = body + '\n' + execbody + '\n' + extra
    used = used_names(full_text)
    imports = []
    # libs
    bysrc = {}
    for n in sorted(used):
        if n in lib_imports and n not in declared:
            src, kind = lib_imports[n]
            bysrc.setdefault(src, []).append((n, kind))
    lines = []
    for src, items in bysrc.items():
        ns = [n for n, k in items if k == 'ns']
        named = [(n if k == 'named' else k.split(':')[1] + ' as ' + n) for n, k in items if k != 'ns']
        for n in ns: lines.append("import * as %s from '%s';" % (n, src))
        if named: lines.append("import {%s} from '%s';" % (', '.join(named), src))
    # internal
    bymod = {}
    for n in sorted(used):
        if n in declared and declared[n] != name and (name, n) not in FALSE_IMPORTS and n != 'v':
            bymod.setdefault(declared[n], []).append(n)
    for m in MODULE_ORDER + ['state']:
        if m in bymod: lines.append("import {%s} from './%s.js';" % (', '.join(bymod[m]), m))
    return lines

def export_prefix(text):
    # prefix export to top-level declarations
    return re.sub(r'^(async function |function |const |let )', lambda m: 'export ' + m.group(1), text, flags=re.M) if False else text

def exportify(decl):
    # decl is one chunk (possibly with leading comments); add `export` on the declaration line
    lines = decl.split('\n')
    for k, l in enumerate(lines):
        if re.match(r'^(async function |function |const |let )', l):
            lines[k] = 'export ' + l; break
    return '\n'.join(lines)

result = {}
for mod in MODULE_ORDER:
    if mod == 'state': continue
    if mod == 'systems':
        decls = ['export let foes, fx, engine;']
        execs = []
        init = 'export function initSystems() {\n' + '\n'.join('  ' + t.replace('\n', '\n  ') for t in sysdecl) + '\n}'
        imports = build_module(mod, decls, [init])
        result[mod] = '\n'.join(imports) + '\n\n' + '\n'.join(decls) + '\n\n' + init + '\n'
        continue
    info = mods.get(mod, {'decl': [], 'exec': []})
    decls = []
    for d in info['decl']:
        pm = re.match(r'(?s)^(.*?\n)?(let [\w$, =\[\]\.\'"-]+;)$', d)
        # private lets stay un-exported; everything else exported
        first_code = next((l for l in d.split('\n') if re.match(r'^(async function |function |const |let )', l)), '')
        if first_code.startswith('let ') and any(n in PRIVATE_LETS for n in re.findall(r'([\w$]+) =', first_code)):
            decls.append(d)
        else:
            decls.append(exportify(d))
    execs = info['exec']
    extra = ''
    bind = ''
    if execs and mod != 'core':
        bind = 'export function bind_%s() {\n%s\n}' % (mod, '\n'.join('  ' + t.replace('\n', '\n  ') for t in execs))
    imports = build_module(mod, decls, [bind] if bind else [])
    # core executable statements were already placed into decls
    txt = '\n'.join(imports) + '\n\n' + '\n\n'.join(decls) + ('\n\n' + bind if bind else '') + '\n'
    result[mod] = txt

# state.js
state_lines = ['/* حالة اللعبة المشتركة: كل متغير بيتغير ومحتاجينه في أكتر من ملف بيتحط هنا (ST.اسم) */', 'export const ST = {']
for nm, init in state_init.items():
    state_lines.append('  %s: %s,' % (nm, init))
state_lines.append('};')
result['state'] = '\n'.join(state_lines) + '\n'

# entry game.js (original startup part)
entry_src = '\n'.join(L[1303:])
entry_src = entry_src.replace('giveItem, cds, META', 'giveItem, get cds() { return cds; }, META').replace('return {W, H, S, rotated};', 'return {W:W, H:H, S:S, rotated:rotated};')
entry_src, sus = rewrite_state(entry_src); suspects += [(1304,) + s for s in sus]
entry_src = entry_src.replace('const checkContent', 'const checkContent')
bind_calls = ''.join('bind_%s(); ' % m for m in MODULE_ORDER if m not in ('dom', 'core', 'systems') and mods.get(m, {}).get('exec'))
used = used_names(entry_src + bind_calls + 'initSystems()')
lines = []
bysrc = {}
for n in sorted(used):
    if n in lib_imports and n not in declared:
        src, kind = lib_imports[n]; bysrc.setdefault(src, []).append((n, kind))
for src, items in bysrc.items():
    named = [(n if k == 'named' else k.split(':')[1] + ' as ' + n) for n, k in items if k != 'ns']
    for n, k in items:
        if k == 'ns': lines.append("import * as %s from '%s';" % (n, src))
    if named: lines.append("import {%s} from '%s';" % (', '.join(named), src))
bymod = {}
for n in sorted(used):
    if n in declared: bymod.setdefault(declared[n], []).append(n)
for m in MODULE_ORDER + ['state']:
    if m in bymod: lines.append("import {%s} from './%s.js';" % (', '.join(bymod[m]), m))
for m in MODULE_ORDER:
    if m not in ('dom', 'core', 'systems') and mods.get(m, {}).get('exec'):
        lines.append("import {bind_%s} from './%s.js';" % (m, m))
lines.append("import {initSystems} from './systems.js';")
# startup: call init + binds before resize()
entry_src = entry_src.replace('resize();\nload()', 'initSystems();\n' + bind_calls.replace('; ', ';\n') + '\nresize();\nload()', 1)
result['game'] = '\n'.join(lines) + '\n\n' + entry_src

# ---------- write ----------
dest = sys.argv[1] if len(sys.argv) > 1 else OUT
os.makedirs(dest, exist_ok=True)
for name, txt in result.items():
    open(os.path.join(dest, name + '.js'), 'w').write(txt)
    print(name, len(txt.split('\n')), 'lines', file=sys.stderr)
print('SUSPECTS:', file=sys.stderr)
for s in suspects: print('  ', s, file=sys.stderr)
