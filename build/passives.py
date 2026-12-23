import re
def patch(p,pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,a); s=s.replace(a,b)
    open(p,'w').write(s)

patch('site/data.js',[
("export const PASSIVES = {","// إحصائيات: أرقام ثابتة بتزيد بنقط الإحصائيات.\nexport const STATS = {"),
("export const BASE = {","""// باسيف: تأثير بيشتغل لما يحصل حدث. ضيف واحد جديد بإنك تكتب اسمه ووصفه والحدث:
//   onKill(game, rank, enemy)   لما تقتل عدو
//   onHurt(game, rank, enemy)   لما عدو يضربك
//   damage(game, rank)          يرجّع مضاعف للضرر
export const PASSIVES = {
  siphon: {name:'امتصاص الأرواح', max:5, desc:r => `كل قتلة ترجّع ${8 * r} مانا`,
    onKill:(g, r) => g.mana(8 * r)},
  feast:  {name:'وليمة المحارب', max:5, desc:r => `كل قتلة ترجّع ${3 * r}% من الدم`,
    onKill:(g, r) => g.heal(g.stat('hp') * 0.03 * r)},
  luck:   {name:'حظ الصياد', max:5, desc:r => `حظ ${r}: عتاد نادر أكتر`, add:{luck:1}},
  burst:  {name:'انفجار العضم', max:3, desc:r => `${25 * r}% إن العدو المقتول ينفجر`,
    onKill:(g, r, e) => { if (Math.random() < 0.25 * r) g.explode(e, 3, g.stat('atk') * 1.5, '#ffb04a'); }},
  thorns: {name:'أشواك', max:3, desc:r => `اللي يضربك ياخد ${60 * r}% من ضررك`,
    onHurt:(g, r, e) => g.strike(e, g.stat('atk') * 0.6 * r, '#c9ff6a')},
  rage:   {name:'غضب', max:3, desc:r => `ضرر أكتر ${25 * r}% لما دمك تحت 35%`,
    damage:(g, r) => g.lowHp() ? 1 + 0.25 * r : 1},
};

export const RARITY = [
  {name:'عادي',   color:'#ffffff', mult:1},
  {name:'نادر',   color:'#59c8ff', mult:1.35},
  {name:'ملحمي',  color:'#c37bff', mult:1.75},
  {name:'أسطوري', color:'#ffb52e', mult:2.3},
];

export const BASE = {luck:0, """),
])

patch('site/game.js',[
("PASSIVES, BASE, STAT_NAMES}","PASSIVES, STATS, RARITY, BASE, STAT_NAMES}"),
("kills:0,\n","kills:0, ppoints:1, pranks:{}, rarity:{},\n"),
("'slots','ranks'];","'slots','ranks','ppoints','pranks','rarity'];"),
("if (d) for (const k of KEPT) if (d[k] !== undefined) P[k] = d[k]; }","if (d) { for (const k of KEPT) if (d[k] !== undefined) P[k] = d[k]; if (d.ppoints === undefined) P.ppoints = d.level || 1; } }"),
("  const apply = (s, n) => { flat += ((s.add || {})[k] || 0) * n; pct += ((s.pct || {})[k] || 0) * n; };\n  for (const id of Object.values(P.equip)) if (ITEMS[id]) apply(ITEMS[id], 1);\n  for (const [id, r] of Object.entries(P.ranks)) if (PASSIVES[id]) apply(PASSIVES[id], r);\n",
"""  const apply = (s, n) => { flat += ((s.add || {})[k] || 0) * n; pct += ((s.pct || {})[k] || 0) * n; };
  // الندرة بتكبّر المميزات بس، مش العيوب
  for (const id of Object.values(P.equip)) if (ITEMS[id]) { flat += itemStat(id, 'add', k); pct += itemStat(id, 'pct', k); }
  for (const [id, r] of Object.entries(P.ranks)) if (STATS[id]) apply(STATS[id], r);
  for (const [id, r] of Object.entries(P.pranks)) if (PASSIVES[id]) apply(PASSIVES[id], r);
"""),
("function skillOf(key) {","""function itemStat(id, group, k) {
  const x = (ITEMS[id][group] || {})[k] || 0;
  return x > 0 ? x * RARITY[P.rarity[id] || 0].mult : x;
}
function skillOf(key) {"""),
# hooks
("function hit(e, base, elements, color) {\n  if (e.state === 'dead') return;\n","""const hooks = {
  stat,
  lowHp: () => P.hp < stat('hp') * 0.35,
  mana: x => { if (P.mp < stat('mp')) floating(P.x, 2.9, P.z, '+' + Math.round(x), '#6fb8ff', 18); P.mp = Math.min(stat('mp'), P.mp + x); },
  heal: x => { if (P.hp < stat('hp')) floating(P.x, 2.4, P.z, '+' + Math.round(x), '#79f29a', 18); P.hp = Math.min(stat('hp'), P.hp + x); },
  explode: (from, radius, dmg, color) => {
    ring(from.x, from.z, radius, color, 0.4);
    for (const e of alive()) if (Math.hypot(e.x - from.x, e.z - from.z) < radius + e.r) hit(e, dmg, [], color);
  },
  strike: (e, dmg, color) => hit(e, dmg, [], color),
};
function fire(event, enemy) {
  for (const [id, r] of Object.entries(P.pranks)) if (r && PASSIVES[id] && PASSIVES[id][event]) PASSIVES[id][event](hooks, r, enemy);
}
function damageBonus() {
  return Object.entries(P.pranks).reduce((m, [id, r]) => r && PASSIVES[id] && PASSIVES[id].damage ? m * PASSIVES[id].damage(hooks, r) : m, 1);
}
/* غنيمة: نسخة أندر من قطعة عتاد. الحظ بيزود الفرصة والندرة */
function loot(e) {
  const luck = stat('luck');
  if (Math.random() > (0.12 + 0.04 * luck) * (e.big ? 2 : 1)) return;
  const roll = Math.random();
  const tier = roll < 0.02 + 0.02 * luck ? 3 : roll < 0.15 + 0.05 * luck ? 2 : 1;
  const pool = Object.keys(ITEMS).filter(id => (P.rarity[id] || 0) < tier);
  if (!pool.length) return;
  const id = pool[Math.floor(Math.random() * pool.length)], ratio = P.hp / stat('hp');
  P.rarity[id] = tier;
  P.hp = ratio * stat('hp');
  floating(e.x, 1.6, e.z, `${ITEMS[id].name} ${RARITY[tier].name}`, RARITY[tier].color, 20);
  say(`لقيت ${ITEMS[id].name} ${RARITY[tier].name}!`);
}
function hit(e, base, elements, color) {
  if (e.state === 'dead') return;
  base *= damageBonus();
"""),
("P.level++; P.points++;","P.level++; P.points++; P.ppoints++;"),
("if (P.kills === 10) { P.points += 3; say('خلصت المهمة! معاك 3 نقط زيادة'); }","if (P.kills === 10) { P.points += 3; P.ppoints++; say('خلصت المهمة! معاك نقط زيادة'); }"),
("say(`مستوى ${P.level}! معاك نقطة مهارة`);","say(`مستوى ${P.level}! معاك نقطة إحصائيات ونقطة باسيف`);"),
("function hurt(raw) {","function hurt(raw, from) {"),
("floating(P.x, 2.6, P.z, '-' + d, '#ff6464');\n","floating(P.x, 2.6, P.z, '-' + d, '#ff6464');\n  if (P.hp > 0 && from) fire('hurt'.replace('hurt', 'onHurt'), from);\n"),
("hurt(e.atk);","hurt(e.atk, e);"),
# panels
("  $('pts').hidden = P.points <= 0; set($('pts'), String(P.points));\n","""  for (const [id, n] of [['pts', P.points], ['ppts', P.ppoints]]) { $(id).hidden = n <= 0; set($(id), String(n)); }
"""),
("`<button class=\"card ${P.equip[slot] === id ? 'on' : ''}\" data-do=\"equip\" data-id=\"${id}\"><strong>${it.name}</strong><span>${statLine(it)}</span></button>`",
 "`<button class=\"card ${P.equip[slot] === id ? 'on' : ''}\" data-do=\"equip\" data-id=\"${id}\"><strong style=\"color:${RARITY[P.rarity[id] || 0].color}\">${it.name}${P.rarity[id] ? ' · ' + RARITY[P.rarity[id]].name : ''}</strong><span>${statLine(id)}</span></button>`"),
("  } else {\n    box.innerHTML = head('الباسيف')","""  } else if (panel === 'passives') {
    box.innerHTML = head('الباسيف') + `<p style="color:var(--gold)">نقط باسيف: ${P.ppoints}</p>` +
      `<div class="grid" style="--n:3">${Object.entries(PASSIVES).map(([id, p]) => { const r = P.pranks[id] || 0;
        return `<button class="card ${r ? 'on' : ''}" data-do="prank" data-id="${id}"><strong>${p.name}</strong><span>${p.desc(r || 1)}</span><em>${'●'.repeat(r)}${'○'.repeat(p.max - r)}</em></button>`; }).join('')}</div>` +
      '<div class="grid" style="--n:1"><button class="card" data-do="preset">استرجع النقط</button></div>';
  } else {
    box.innerHTML = head('الإحصائيات')"""),
("نقط متاحة: ${P.points}","نقط إحصائيات: ${P.points}"),
("Object.entries(PASSIVES).map(([id, p]) => { const r = P.ranks[id] || 0;","Object.entries(STATS).map(([id, p]) => { const r = P.ranks[id] || 0;"),
("r < PASSIVES[id].max) { P.ranks","r < STATS[id].max) { P.ranks"),
("  } else if (what === 'reset') {","""  } else if (what === 'prank') {
    const r = P.pranks[id] || 0;
    if (P.ppoints > 0 && r < PASSIVES[id].max) { P.pranks[id] = r + 1; P.ppoints--; }
  } else if (what === 'preset') {
    P.ppoints += Object.values(P.pranks).reduce((a, x) => a + x, 0); P.pranks = {};
  } else if (what === 'reset') {"""),
("get view() { return {W, H, S, rotated}; }, hurt};","get view() { return {W, H, S, rotated}; }, hurt, kill, loot};"),
])
s=open('site/game.js').read()
s=s.replace("fire('hurt'.replace('hurt', 'onHurt'), from)","fire('onHurt', from)")
s=s.replace("  save();\n}\nconst alive","  fire('onKill', e);\n  loot(e);\n  save();\n}\nconst alive")
a=s.index("function statLine(it) {"); b=s.index("function openPanel")
s=s[:a]+"""function statLine(id) {
  const fmt = (group, scale, unit) => Object.keys(ITEMS[id][group] || {}).map(k => {
    const x = Math.round(itemStat(id, group, k) * scale);
    return `${STAT_NAMES[k]} <bdi dir="ltr">${x > 0 ? '+' : ''}${x}${unit}</bdi>`;
  });
  return fmt('add', 1, '').concat(fmt('pct', 100, '%')).join('، ');
}
"""+s[b:]
assert "fire('onKill', e);" in s
open('site/game.js','w').write(s)
patch('site/index.html',[
('<button data-tab="passives">الباسيف<span id="pts"></span></button>','<button data-tab="passives">الباسيف<span class="badge" id="ppts"></span></button><button data-tab="stats">الإحصائيات<span class="badge" id="pts"></span></button>'),
("#pts{",".badge{"),
])
