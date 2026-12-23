import re
root='/home/claude/rpg3d/site/'
def patch(f, pairs):
    s=open(root+f,encoding='utf-8').read()
    for a,b in pairs:
        assert s.count(a)==1, (f,a)
        s=s.replace(a,b)
    open(root+f,'w',encoding='utf-8').write(s)

patch('data.js',[("export const BASE =","""/* تطور السلاح: يفتح بخبرة السلاح، وتقدر تبدّل الاختيار في أي وقت. */
export const EVO_LEVELS = [3, 5];
const INFUSE = {id:'element', name:'نصل العنصر', desc:'ضرباتك بتاخد عنصر مهارة الخانة 1'};
export const EVOLUTIONS = {
  sword: [
    [{id:'crescent', name:'نصل طائر', desc:'الضربة التالتة تطلق هلال بيخترق'}, {id:'dancer', name:'راقص السيف', desc:'ضرب أسرع 30% والتالتة لفة كاملة'}],
    [INFUSE, {id:'execute', name:'الإعدام', desc:'ضرر مضاعف على العدو اللي دمه تحت 25%'}]],
  axe: [
    [{id:'quake', name:'زلزال', desc:'الضربة التالتة تشق الأرض وتصعق اللي حواليك'}, {id:'whirl', name:'دوامة', desc:'كل ضربة لفة كاملة حواليك'}],
    [INFUSE, {id:'frenzy', name:'تعطش للدم', desc:'كل قتلة تسرّع ضربك 5 ثواني (لحد 3 مرات)'}]],
  staff: [
    [{id:'missile', name:'قذيفة سحر', desc:'الضربة العادية تطلق كورة بتطارد من بعيد'}, {id:'well', name:'نبع المانا', desc:'كل ضربة تصيب ترجّع 4 مانا'}],
    [INFUSE, {id:'repeat', name:'صدى السحر', desc:'30% المهارة تتكرر تاني ببلاش'}]],
};

export const BASE =""")])

patch('engine.js',[
 ("game.hit(e, dmg, [s.element], s.color, {keen:s.runes.includes('keen')});","game.hit(e, dmg, s.plain ? [] : [s.element], s.color, {keen:s.runes.includes('keen')});"),
 ("if (s.element === 'volt' && from) {","if (s.element === 'volt' && !s.plain && from) {"),
 ("  return {\n    cast(s, power) {","""  return {
    /* مقذوف من الضربة العادية (تطور السلاح) */
    shot: bolt, later: after, cracks,
    cast(s, power) {"""),
])

patch('game.js',[
 ("masteryLevel, MASTERY_BONUS, BASE,","masteryLevel, MASTERY_BONUS, EVOLUTIONS, EVO_LEVELS, BASE,"),
 ("skillOf as buildSkill, makeKey, randomKey, dropKey, combos}","skillOf as buildSkill, makeKey, randomKey, dropKey, combos, WEAPON_STYLE}"),
 ("depth:1, best:1, mastery:{},","depth:1, best:1, mastery:{}, evo:{},"),
 ("'depth','best','mastery'];","'depth','best','mastery','evo'];"),
 ("const need = () =>","""if (!P.evo || typeof P.evo !== 'object') P.evo = {};
/* التطور شغال لو اخترته والخبرة وصلتله */
const evoOn = id => EVOLUTIONS[P.equip.weapon].some((pair, tier) => masteryLevel(P.mastery[P.equip.weapon]) >= EVO_LEVELS[tier] && (P.evo[P.equip.weapon] || [])[tier] === id && pair.some(o => o.id === id));
const evoWaiting = () => EVOLUTIONS[P.equip.weapon].filter((pair, tier) => masteryLevel(P.mastery[P.equip.weapon]) >= EVO_LEVELS[tier] && !(P.evo[P.equip.weapon] || [])[tier]).length;
const infusion = () => evoOn('element') ? skillOf(P.slots[0]).element : null;
const need = () =>"""),
 # appearance
 ("""  for (const n of weapon.parts) addPart(weapon.from, n);
}""","""  const first = hero.gear.length;
  for (const n of weapon.parts) addPart(weapon.from, n);
  hero.blade = hero.gear.slice(first);
  // السلاح المتطور بينوّر بلون تطوره
  const element = infusion(), evolved = EVOLUTIONS[P.equip.weapon].some(pair => pair.some(o => evoOn(o.id)));
  const glow = element ? ELEMENTS[element].color : evolved ? '#ffd84a' : null;
  if (glow) for (const part of hero.blade) part.material.emissive.set(glow).multiplyScalar(element ? 0.45 : 0.22);
}"""),
 # attack
 (s if False else "let cds = {}, time = 0,","let frenzy = 0, frenzyT = 0;\nlet cds = {}, time = 0,"),
])

s=open(root+'game.js',encoding='utf-8').read()
a=s.index('function attack() {'); b=s.index('const fx = createFx(scene);')
s=s[:a]+"""function attack() {
  if (dead || !running || cds.attack > 0) return;
  const w = ITEMS[P.equip.weapon];
  const speed = (evoOn('dancer') ? 0.7 : 1) * (1 - 0.15 * frenzy);
  cds.attack = w.cd * speed;
  sound.swing();
  const missile = evoOn('missile');
  aim(missile ? 8 : w.reach + 2);
  const third = combo % 3 === 2, power = third ? 1.7 : 1, reach = w.reach * (third ? 1.25 : 1);
  play(w.anim[combo++ % w.anim.length], true, w.cd * speed * 0.95);
  const element = infusion(), color = element ? ELEMENTS[element].color : '#cfe8ff';
  // البرق بيصعق في الضربة التالتة بس، عشان العدو ما يتشلش على طول
  const elements = element && (element !== 'volt' || third) ? [element] : [];
  const bolt = {element:element || 'void', plain:!element, color:element ? color : '#b9a4ff', runes:[], size:0.55};
  if (missile) {
    const base = Math.atan2(P.fz, P.fx);
    for (const off of third ? [-0.4, 0, 0.4] : [0]) engine.shot({...bolt, plain:!elements.length}, stat('atk') * 0.9, base + off, {orb:true, homing:true, speed:11, life:0.9});
    return;
  }
  const round = evoOn('whirl') || (third && evoOn('dancer'));
  const half = round ? Math.PI : w.arc * Math.PI / 360, face = Math.atan2(-P.fz, P.fx);
  ring(P.x, P.z, reach, third ? '#ffd84a' : color, third ? 0.3 : 0.2, 0, half * 2, face - half);
  let landed = false;
  for (const e of alive()) {
    const dx = e.x - P.x, dz = e.z - P.z, d = Math.hypot(dx, dz);
    let a = Math.atan2(dz, dx) - Math.atan2(P.fz, P.fx);
    a = Math.atan2(Math.sin(a), Math.cos(a));
    if (d > reach + e.r || (Math.abs(a) > half && d >= 1)) continue;
    const finish = evoOn('execute') && e.hp < e.max * 0.25 ? (e.boss ? 1.5 : 2) : 1;
    hit(e, stat('atk') * power * finish, elements, element ? color : '#ffffff');
    if (third) { e.kx = dx / (d || 1) * 11; e.kz = dz / (d || 1) * 11; freeze = 0.05; }
    landed = true; shake = third ? 0.22 : 0.1; sound.hit(); fx.burst(element || 'volt', e.x, 1.1, e.z, 6, 4);
  }
  if (landed && evoOn('well')) P.mp = Math.min(stat('mp'), P.mp + 4);
  if (third && evoOn('crescent')) engine.shot({...bolt, element:element || 'ice', color, size:1}, stat('atk') * 1.2, Math.atan2(P.fz, P.fx), {wide:0.9, speed:13, life:0.7});
  if (third && evoOn('quake')) {
    ring(P.x, P.z, 3.4, '#ffd84a', 0.4); engine.cracks(P.x, P.z, 3.4, '#ffd84a'); fx.burst('volt', P.x, 0.4, P.z, 30, 7, 1.5);
    for (const e of alive()) if (Math.hypot(e.x - P.x, e.z - P.z) < 3.4 + e.r) hit(e, stat('atk') * 0.8, ['volt'], '#ffd84a');
    shake = 0.35;
  }
}
"""+s[b:]
open(root+'game.js','w',encoding='utf-8').write(s)

patch('game.js',[
 # staff repeat
 ("  engine.cast(s, stat('atk') * stat('power'));\n}","""  engine.cast(s, stat('atk') * stat('power'));
  if (evoOn('repeat') && Math.random() < 0.3) engine.later(0.6, () => { if (!dead) engine.cast(s, stat('atk') * stat('power') * 0.7); });
}"""),
 # kill
 ("if (masteryLevel(P.mastery[weapon]) > before) say(`خبرة ال${ITEMS[weapon].name} بقت ${masteryLevel(P.mastery[weapon])}`);",
  "const now = masteryLevel(P.mastery[weapon]);\n  if (now > before) say(EVO_LEVELS.includes(now) ? `تطور جديد لل${WEAPON_STYLE[weapon].name}! افتح العتاد` : `خبرة ال${WEAPON_STYLE[weapon].name} بقت ${now}`);\n  if (evoOn('frenzy')) { frenzy = Math.min(3, frenzy + 1); frenzyT = 5; }"),
 ("hurtT -= dt; dodgeCd -= dt;","hurtT -= dt; dodgeCd -= dt; frenzyT -= dt; if (frenzyT <= 0) frenzy = 0;"),
 ("spawned = 0; slain = 0; spawnT = 1.2; cds = {};","spawned = 0; slain = 0; spawnT = 1.2; cds = {}; frenzy = 0;"),
 # blade particles
 ("  flames.forEach((f, i) =>","""  const element = !panel && infusion();
  if (element && hero.blade.length && Math.random() < dt * 14) { hero.blade[0].getWorldPosition(v); fx.burst(element, v.x, v.y + 0.25, v.z, 1, 0.5, 0.25); }
  flames.forEach((f, i) =>"""),
 # hud badge
 ("['ppts', P.ppoints]])","['ppts', P.ppoints], ['evos', evoWaiting()]])"),
 # panel
 ("""<div class="grid" style="--n:3">${cols}</div>`;""","""${evoCards()}<div class="grid" style="--n:3">${cols}</div>`;"""),
 ("function drawPanel() {","""function evoCards() {
  const weapon = P.equip.weapon, kills = P.mastery[weapon] || 0, lv = masteryLevel(kills);
  return EVOLUTIONS[weapon].map((pair, tier) => {
    const need = EVO_LEVELS[tier], open = lv >= need;
    return `<h3 class="lib-title">تطور ${WEAPON_STYLE[weapon].name} ${tier + 1}${open ? '' : ` · باقي ${4 * need * need - kills} قتلة`}</h3><div class="grid" style="--n:2">${pair.map(o =>
      `<button class="card ${open && (P.evo[weapon] || [])[tier] === o.id ? 'on' : ''} ${open ? '' : 'locked'}" data-do="evo" data-id="${o.id}" data-tier="${tier}"><strong>${o.name}</strong><span>${o.desc}</span></button>`).join('')}</div>`;
  }).join('');
}
function drawPanel() {"""),
 ("  } else if (what === 'edit') {","""  } else if (what === 'evo') {
    const tier = +b.dataset.tier, weapon = P.equip.weapon;
    if (masteryLevel(P.mastery[weapon]) < EVO_LEVELS[tier]) return;
    (P.evo[weapon] = P.evo[weapon] || [])[tier] = id;
  } else if (what === 'edit') {"""),
 ("  save(); drawPanel(); $('box').scrollTop = scroll;","""  if (['evo','use','shape','element','rune','random'].includes(what)) { dress(); hero.mixer.update(0); }
  save(); drawPanel(); $('box').scrollTop = scroll;"""),
])
patch('index.html',[
 ('<button data-tab="gear">العتاد</button>','<button data-tab="gear">العتاد<span class="badge" id="evos"></span></button>'),
 (".lib-title{",".card.locked{opacity:.45}\n.lib-title{"),
])
