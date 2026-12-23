import re,os
L=open('/tmp/engine.orig.js').read().split('\n')
def idx(pat,start=0):
    for i in range(start,len(L)):
        if re.match(pat,L[i]): return i
    raise Exception(pat)
i_help=idx(r'  let actors')
i_spec=idx(r'  const special = \{')
i_shapes=idx(r'  const shapes = \{')
i_ret=idx(r'  return \{',i_shapes)
# --- kit
help_lines=L[i_help+1:i_spec]
# fan/SPLIT sit before special: ok
body='\n'.join(help_lines).replace('actors.push(','add(')
names=re.findall(r'^  (?:function|const) (\w+)',body,re.M)
kit=f"""// أدوات مشتركة لكل المهارات (مؤثرات، ضرر، مقذوفات). الأشكال في shapes/ والأسلحة في special/ بتستخدمها عن طريق K.
import * as THREE from 'three';
import {{ELEMENTS}} from '../parts.js';
import {{sound}} from '../fx.js';

export function createKit(game) {{
  const {{scene, fx, P}} = game;
  let actors = [], timers = [];
  const add = a => actors.push(a);
{body}
  return {{
    THREE, ELEMENTS, sound, game, scene, fx, P, add,
    {', '.join(names)},
    /* دورة الحياة بتتنادى من المحرك */
    step(dt) {{
      const due = [];
      timers = timers.filter(x => (x.t -= dt) > 0 || (due.push(x), false));
      due.forEach(x => x.fn());
      const current = actors; actors = [];
      const kept = current.filter(a => a.update(dt) || (a.end(), false));
      actors = kept.concat(actors);
    }},
    reset() {{ actors.forEach(a => a.end()); actors = []; timers = []; }},
    count() {{ return actors.length; }},
  }};
}}
"""
kit=kit.replace("  const after = (t, fn) => timers.push({t, fn});","  const after = (t, fn) => timers.push({t, fn});")
os.makedirs('skills/shapes',exist_ok=True);os.makedirs('skills/special',exist_ok=True)
open('skills/kit.js','w').write(kit)
KN=['THREE','ELEMENTS','sound','game','scene','fx','P','add']+names
destr='const {'+', '.join(KN)+'} = K;'
# --- shapes
shape_ids=[];i=i_shapes+1
while i<i_ret-1:
    m=re.match(r'    (\w+)\(s, dmg\) \{(.*)$',L[i])
    if not m: i+=1;continue
    j=i
    if not L[i].rstrip().endswith('},') or L[i].strip()==m.group(1)+'(s, dmg) {':
        while not re.match(r'    \},$',L[j]): j+=1
    chunk=L[i:j+1]
    chunk=[c.replace('actors.push(','add(') for c in chunk]
    chunk[0]=chunk[0].replace(m.group(1)+'(s, dmg) {','return function '+m.group(1)+'(s, dmg) {',1)
    chunk[-1]=re.sub(r'\},$','};',chunk[-1])
    sid=m.group(1);shape_ids.append(sid)
    open(f'skills/shapes/{sid}.js','w').write(f"// شكل المهارة «{sid}»: الدالة بتاخد (المهارة، الضرر). الأدوات من K، والأشكال التانية من shapes.\nexport default function make(K, shapes) {{\n  {destr}\n"+'\n'.join('  '+c if c.strip() else c for c in chunk)+"\n}\n")
    i=j+1
# --- special
weapons=[];i=i_spec+1
while i<i_shapes:
    m=re.match(r'    (\w+): \{$',L[i])
    if m:
        j=i+1
        while not re.match(r'    \},$',L[j]): j+=1
        w=m.group(1);weapons.append(w)
        inner=L[i+1:j]
        open(f'skills/special/{w}.js','w').write(f"// خصائص السلاح «{w}»: أي شكل مذكور هنا بيتنفذ بطريقة السلاح بدل الطريقة العامة.\nexport default function make(K, shapes) {{\n  {destr}\n  return {{\n"+'\n'.join(x.replace('actors.push(','add(') for x in inner)+"\n  };\n}\n")
        i=j
    i+=1
# --- registry
imp=[f"import {s} from './shapes/{s}.js';" for s in shape_ids]+[f"import {w}Special from './special/{w}.js';" for w in weapons]
reg=f"""// سجل المهارات: كل شكل/سلاح ليه سطر هنا. إضافة شكل جديد = ملف في shapes/ + سطر واحد.
{chr(10).join(imp)}

export const SHAPE_MAKERS = {{ {', '.join(shape_ids)} }};
export const SPECIAL_MAKERS = {{ {', '.join(w+': '+w+'Special' for w in weapons)} }};

export function buildSkills(K) {{
  const shapes = {{}}, special = {{}};
  for (const id in SHAPE_MAKERS) shapes[id] = SHAPE_MAKERS[id](K, shapes);
  for (const w in SPECIAL_MAKERS) special[w] = SPECIAL_MAKERS[w](K, shapes);
  return {{shapes, special}};
}}
"""
open('skills/index.js','w').write(reg)
# --- engine
eng=f"""// محرك المهارات: بيجمع الأدوات (skills/kit) والأشكال (skills/shapes) وخصائص الأسلحة (skills/special) ويشغّل المهارة.
import {{sound}} from './fx.js';
import {{createKit}} from './skills/kit.js';
import {{buildSkills}} from './skills/index.js';

export function createEngine(game) {{
  const {{fx, P}} = game;
  const K = createKit(game);
  const {{shapes, special}} = buildSkills(K);
  const {{after, bolt, cracks}} = K;

  return {{
    /* مقذوف من الضربة العادية (تطور السلاح) */
    shot: bolt, later: after, cracks, shapeIds: Object.keys(shapes), specialIds: Object.keys(special),
    cast(s, power) {{
      const run = scale => {{
        sound.cast(s.element);
        fx.burst(s.element, P.x, 0.8, P.z, 14, 2.5, 0.4);
        (special[s.weapon] && special[s.weapon][s.shape] || shapes[s.shape])(s, power * s.dmg * scale);
      }};
      run(1);
      if (s.runes.includes('echo')) after(0.55, () => {{ if (!game.dead()) run(0.6); }});
    }},
    update: dt => K.step(dt),
    clear: () => K.reset(),
    get count() {{ return K.count(); }},
  }};
}}
"""
open('engine.js','w').write(eng)
print(shape_ids,weapons,names)
