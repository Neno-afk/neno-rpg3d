import re,os
L=open('/tmp/ui.orig.js').read().split('\n')
# import header (lines starting with import until blank)
imps=[l for l in L if l.startswith('import ')]
def names_of(l):
    m=re.match(r"import \{(.*)\} from '(.*)';",l)
    out=[]
    for part in m.group(1).split(','):
        part=part.strip()
        if not part: continue
        if ' as ' in part: out.append(part.split(' as ')[1])
        else: out.append(part)
    return m.group(2),out,m.group(1)
starts=[(i,re.match(r"  (?:\} else )?if \(ST\.panel === '(\w+)'\) \{",L[i]).group(1)) for i in range(len(L)) if re.match(r"  (?:\} else )?if \(ST\.panel === '(\w+)'\) \{",L[i])]
els=[i for i,l in enumerate(L) if l=='  } else {' and i>starts[-1][0]][0]
starts.append((els,'stats'))
end=max(i for i,l in enumerate(L) if l=='  }' and i>starts[-1][0])
os.makedirs('panels',exist_ok=True)
ids=[]
local_exports={'last','set','cooldown','hud','openPanel','closePanel','evoCards','drawPanel'}
for k,(i,pid) in enumerate(starts):
    j=starts[k+1][0] if k+1<len(starts) else end
    body=[l for l in L[i+1:j]]
    text='\n'.join(body).replace('picked','ST.picked').replace('wiping','ST.wiping')
    text=re.sub(r'ST\.ST\.','ST.',text)
    used=set(re.findall(r'[A-Za-z_$][\w$]*',text))
    head_imps=[]
    for l in imps:
        mod,nm,raw=names_of(l)
        if mod=='./state.js': continue
        keep=[x.strip() for x in raw.split(',') if x.strip() and (x.strip().split(' as ')[-1] in used)]
        if keep: head_imps.append("import {"+', '.join(keep)+"} from '"+mod.replace('./','../',1)+"';")
    ui_used=[x for x in local_exports if x in used]
    if ui_used: head_imps.append("import {"+', '.join(sorted(ui_used))+"} from '../ui.js';")
    head_imps.append("import {ST} from '../state.js';")
    out=f"// لوحة «{pid}»: دالة بتاخد (صندوق اللوحة box، ودالة الترويسة head) وبترسم محتواها.\n"+'\n'.join(head_imps)+f"\n\nexport const id = '{pid}';\nexport default function draw(box, head) {{\n"+'\n'.join(l[2:] if l.startswith('  ') else l for l in body)+"\n}\n"
    out=out.replace('picked','ST.picked').replace('wiping','ST.wiping').replace('ST.ST.','ST.')
    open(f'panels/{pid}.js','w').write(out)
    ids.append(pid)
reg="// سجل اللوحات: لوحة جديدة = ملف في panels/ + سطر هنا.\n"+'\n'.join(f"import p_{p} from './{p}.js';" for p in ids)+"\n\nexport const PANELS = {\n"+''.join(f"  {p}: p_{p},\n" for p in ids)+"};\n"
open('panels/index.js','w').write(reg)
# new ui.js
first=starts[0][0]
new=L[:first]+["  const draw = PANELS[ST.panel];","  if (draw) draw(box, head);"]+L[end+1:]
txt='\n'.join(new)
txt=txt.replace("let picked = 1, wiping = false;\n","")
txt=txt.replace("picked","ST.picked").replace("wiping","ST.wiping").replace("ST.ST.","ST.")
txt=txt.replace("import {ST} from './state.js';","import {ST} from './state.js';\nimport {PANELS} from './panels/index.js';")
open('ui.js','w').write(txt)
print(ids)
