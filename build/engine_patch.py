p='site/game.js';s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,a; s=s.replace(a,b)
def cut(a,b,new):
    global s
    i=s.index(a); j=s.index(b,i); s=s[:i]+new+s[j:]
r("import {ITEMS, SKILLS, ELEMENTS, PASSIVES, STATS, RARITY, BASE, STAT_NAMES} from './data.js';",
"""import {ITEMS, PASSIVES, STATS, RARITY, BASE, STAT_NAMES} from './data.js';
import {SHAPES, ELEMENTS, RUNES, skillOf as buildSkill, makeKey, randomKey, combos} from './parts.js';
import {createFx, sound} from './fx.js';
import {createEngine} from './engine.js';""")
r("slots:['wave','nova','dash']","slots:['wave.ice.split', 'nova.fire.linger', 'dash.volt.swift']")
cut("function skillOf(key) {","const need",
"""const skillOf = key => buildSkill(key, P.equip.weapon);
const DEFAULTS = [...P.slots];
P.slots = DEFAULTS.map((d, i) => buildSkill(P.slots[i]) ? P.slots[i] : d);
""")
# hit
r("function hit(e, base, elements, color) {","function hit(e, base, elements, color, opt = {}) {")
r("  base *= damageBonus();\n","  base *= damageBonus() * (e.st.void ? 1.25 : 1);\n")
r("const crit = Math.random() < stat('crit');","const crit = Math.random() < stat('crit') + (opt.keen ? 0.25 : 0);")
r("    if (el === 'void') e.st.void = {t:5, dps:base * 0.12};\n",
"""    if (el === 'void') e.st.void = {t:3};
    if (el === 'poison') e.st.poison = {t:5, dps:Math.min(base * 0.6, (e.st.poison ? e.st.poison.dps : 0) + base * 0.12)};
""")
r("function kill(e) {\n","function kill(e) {\n  sound.death();\n  fx.burst('void', e.x, 1, e.z, 8, 2);\n")
r("say(`لقيت ${ITEMS[id].name} ${RARITY[tier].name}!`);","say(`لقيت ${ITEMS[id].name} ${RARITY[tier].name}!`);\n  sound.loot();")
# attack feel
r("  cds.attack = w.cd;\n","  cds.attack = w.cd;\n  sound.swing();\n")
r("{ hit(e, stat('atk'), [], '#ffffff'); shake = 0.1; }","{ hit(e, stat('atk'), [], '#ffffff'); shake = 0.1; sound.hit(); fx.burst('volt', e.x, 1.1, e.z, 6, 4); }")
# cast
cut("function cast(i) {","function dodge()",
"""const fx = createFx(scene);
const engine = createEngine({
  scene, fx, P, hit, alive,
  heal: x => { P.hp = Math.min(stat('hp'), P.hp + x); },
  move: (o, dx, dz) => move(o, dx, dz, o === P ? 0.45 : o.r),
  inside: (x, z) => ({x:clamp(x, -HALF_X, HALF_X), z:clamp(z, -HALF_Z, HALF_Z)}),
  shake: t => { shake = Math.max(shake, t * 0.6); },
  dead: () => dead,
});
function cast(i) {
  const s = skillOf(P.slots[i]);
  if (dead || !running || panel || !s || cds['s' + i] > 0) return;
  if (P.mp < s.mp) return say('المانا مش كفاية');
  P.mp -= s.mp; cds['s' + i] = s.cd;
  aim(8);
  play(['nova','rain','trap','orbit'].includes(s.shape) ? 'Spellcast_Raise' : 'Spellcast_Shoot', true, 0.45);
  engine.cast(s, stat('atk') * stat('power'));
}
""")
cut("  for (const s of shots) {","  effects = effects.filter","  engine.update(dt);\n  fx.update(dt);\n")
r("enemies.forEach(removeEnemy); enemies = [];","engine.clear(); enemies.forEach(removeEnemy); enemies = []; cds = {};")
r("e.st.ice ? 0.12 : 0), flash + (e.st.ice ? 0.3 : 0));","(e.st.ice ? 0.12 : 0) + (e.st.poison ? 0.22 : 0), flash + (e.st.ice ? 0.3 : 0) + (e.st.void ? 0.28 : 0));")
r("  camera.aspect = W / H; camera.updateProjectionMatrix();\n","  camera.aspect = W / H; camera.updateProjectionMatrix();\n  fx.resize(H * renderer.getPixelRatio());\n")
# hud
cut("  P.slots.forEach((key, i) => {","  cooldown($('dodge')",
"""  P.slots.forEach((key, i) => {
    const sk = skillOf(key), el = $('s' + i);
    set(el, `${sk.short}<small>${ELEMENTS[sk.element].name} · ${sk.mp}</small>`);
    el.style.setProperty('--c', sk.color);
    cooldown(el, cds['s' + i] || 0, sk.cd);
  });
""")
# forge panel
cut("  } else if (panel === 'skills') {","  } else if (panel === 'passives') {",
"""  } else if (panel === 'skills') {
    const sk = skillOf(P.slots[editing]);
    const chip = (act, id, on, label, color) => `<button class="chip ${on ? 'on' : ''}" data-do="${act}" data-id="${id}"${color ? ` style="color:${color}"` : ''}>${label}</button>`;
    box.innerHTML = head('ورشة المهارات') + `<p><bdi dir="ltr">${combos().toLocaleString('en')}</bdi> تركيبة ممكنة</p>` +
      `<div class="grid" style="--n:3">${P.slots.map((k, i) => { const x = skillOf(k);
        return `<button class="card ${i === editing ? 'on' : ''}" data-do="edit" data-id="${i}"><span>خانة ${i + 1}</span><strong style="color:${x.color}">${x.short} ${ELEMENTS[x.element].adj}</strong></button>`; }).join('')}</div>` +
      `<div class="row"><b>الشكل</b>${Object.entries(SHAPES).map(([id, x]) => chip('shape', id, sk.shape === id, x.name)).join('')}</div>` +
      `<div class="row"><b>العنصر</b>${Object.entries(ELEMENTS).map(([id, x]) => chip('element', id, sk.element === id, x.name, x.color)).join('')}</div>` +
      `<div class="row"><b>الرونات ${sk.runes.length}/3</b>${Object.entries(RUNES).map(([id, x]) => chip('rune', id, sk.runes.includes(id), `${x.name}<small>${x.desc}</small>`)).join('')}</div>` +
      `<div class="preview"><strong style="color:${sk.color}">${sk.name}</strong><span>بال${ITEMS[P.equip.weapon].name}: ${sk.how}</span><span>${sk.mp} مانا · ${sk.cd} ثانية</span></div>` +
      '<div class="grid" style="--n:2"><button class="card" data-do="random">مهارة عشوائية</button><button class="card on" data-do="close">جرّبها</button></div>';
""")
cut("  } else if (what === 'pick') {","  } else if (what === 'rank') {",
"""  } else if (what === 'edit') {
    editing = +id;
  } else if (['shape','element','rune','random'].includes(what)) {
    const sk = skillOf(P.slots[editing]);
    let {shape, element, runes} = sk;
    if (what === 'shape') shape = id;
    if (what === 'element') element = id;
    if (what === 'rune') runes = runes.includes(id) ? runes.filter(x => x !== id) : [...runes, id].slice(-3);
    P.slots[editing] = what === 'random' ? randomKey() : makeKey(shape, element, runes);
""")
r("  const b = ev.target.closest('[data-do]');\n  if (!b) return;\n","  const b = ev.target.closest('[data-do]');\n  if (!b) return;\n  const scroll = $('box').scrollTop;\n")
r("  save(); drawPanel();\n});","  save(); drawPanel(); $('box').scrollTop = scroll;\n});")
s=s.replace("fusePick = [], ","editing = 0, ").replace("panel = name; fusePick = []; release();","panel = name; release();")
assert 'fusePick' not in s
r("get view() { return {W, H, S, rotated}; }, hurt, kill, loot};","get view() { return {W, H, S, rotated}; }, hurt, kill, loot, cast, engine, spawn, revive};")
r("addEventListener('resize', resize);\n","""addEventListener('resize', resize);
addEventListener('pointerdown', () => sound.unlock(), true);
$('mute').addEventListener('click', () => { $('mute').textContent = sound.toggle() ? 'صوت: لأ' : 'صوت: آه'; });
""")
open(p,'w').write(s)
h='site/index.html';t=open(h).read()
t=t.replace('<div id="joy">','<button id="mute">صوت: آه</button>\n  <div id="joy">')
t=t.replace("#load{","""#mute{position:absolute;left:12px;top:150px;background:#181a2eb0;border-radius:10px;padding:2px 12px;font-size:12px}
.row{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:8px}
.row>b{font-size:13px;color:var(--gold);min-width:74px;text-align:right}
.chip{background:var(--card);border:2px solid #4b5282;border-radius:10px;padding:3px 10px;font-weight:800;font-size:13px;line-height:1.3}
.chip.on{background:var(--on);border-color:var(--gold)}
.chip small{display:block;font-size:10px;font-weight:600;color:var(--soft)}
.preview{margin:8px 0;line-height:1.5}.preview strong{display:block;font-size:17px}.preview span{display:block;font-size:12px;color:var(--soft)}
#load{""")
open(h,'w').write(t)
d='site/data.js';x=open(d).read()
i=x.index('// kind:'); j=x.index('// إحصائيات')
open(d,'w').write(x[:i]+x[j:])
