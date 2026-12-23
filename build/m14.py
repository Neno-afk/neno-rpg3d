root='/home/claude/rpg3d/site/'
s=open(root+'game.js',encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(a[:80],s.count(a)); s=s.replace(a,b)
def cut(a,b,new):
    global s
    i=s.index(a); j=s.index(b,i); s=s[:i]+new+s[j:]

rep("EVOLUTIONS, EVO_LEVELS, BASE, STAT_NAMES} from './data.js';","EVOLUTIONS, EVO_LEVELS, BASE, STAT_NAMES, SLOTS, TIERS, MODS} from './data.js';\nimport {BAG_MAX, uid, makeItem, rollItem, itemStat, describe, score, itemValue, sellValue, buyPrice, itemName, rollDraft, statDesc, pickPassives} from './rpg.js';")
rep("import {BIOMES, biomeOf, floorOf, kindOf, INTRO, FIRST_BOSS, QUIPS, DEATH_LINES, EVENTS} from './story.js';","import {BIOMES, biomeOf, floorOf, kindOf, STORY, INTRO, FIRST_BOSS, QUIPS, DEATH_LINES, EVENTS} from './story.js';")

# ---- state
cut("const P = {x:0","const FRESH",r"""const P = {x:0, z:3, fx:0, fz:1, hp:1, mp:1, level:1, xp:0, points:0, potions:2, kills:0, pranks:{}, pdraft:0, pbonus:{}, library:[], depth:1, best:1, mastery:{}, evo:{}, diff:'hard', coins:0,
  gear:{weapon:makeItem('sword', 0, 1), armor:makeItem('cloth', 0, 1), head:null, boots:null, ring:null, amulet:null}, bag:[],
  equip:{armor:'cloth', head:null, weapon:'sword'}, slots:['wave.ice.', null, null], ranks:{}};
/* المحاولة الحالية (بتتمسح لما تموت) */
const KEPT = ['level','xp','points','kills','slots','ranks','pranks','pdraft','pbonus','library','depth','best','mastery','evo','diff','coins','gear','bag'];
""")
cut("if (legacy && legacy.owned === undefined)","P.stats = META.stats;",r"""
/* حفظ من نسخ قديمة: العتاد القديم بيتحول لقطع، والباسيف القديم بيتلغي وبياخد اختيارات جديدة */
if (legacy && (!legacy.gear || typeof legacy.gear !== 'object')) {
  const eq = legacy.equip || {}, owned = Array.isArray(legacy.owned) ? legacy.owned : Object.keys(ITEMS), rar = legacy.rarity || {};
  P.gear = {weapon:null, armor:null, head:null, boots:null, ring:null, amulet:null}; P.bag = [];
  for (const id of owned) { if (!ITEMS[id]) continue; const it = makeItem(id, Math.min(3, rar[id] || 0), 1); if (eq[ITEMS[id].slot] === id && !P.gear[ITEMS[id].slot]) P.gear[ITEMS[id].slot] = it; else P.bag.push(it); }
  P.pranks = {}; P.pbonus = {}; P.pdraft = Math.min(5, 1 + Math.floor(((legacy.depth || 1) - 1) / 10));
  if (legacy.owned === undefined) P.coins = 0;
}
""")
rep("P.stats = META.stats;\n","""P.stats = META.stats;
if (!P.gear || typeof P.gear !== 'object') P.gear = {};
for (const [slot] of SLOTS) { const it = P.gear[slot]; if (!it || !ITEMS[it.id] || ITEMS[it.id].slot !== slot || !Array.isArray(it.m)) P.gear[slot] = null; }
if (!P.gear.weapon) P.gear.weapon = makeItem('sword', 0, 1);
if (!P.gear.armor) P.gear.armor = makeItem('cloth', 0, 1);
P.bag = (Array.isArray(P.bag) ? P.bag : []).filter(it => it && ITEMS[it.id] && Array.isArray(it.m)).slice(0, BAG_MAX);
for (const k of Object.keys(P.pranks || {})) if (!PASSIVES[k]) delete P.pranks[k];
if (!P.pbonus || typeof P.pbonus !== 'object') P.pbonus = {};
if (!(P.pdraft >= 0)) P.pdraft = 0;
function syncEquip() { P.equip = {}; for (const [slot] of SLOTS) P.equip[slot] = P.gear[slot] ? P.gear[slot].id : null; }
syncEquip();
""")
# stat
cut("function stat(k) {","const skillOf = key =>",r"""const buffs = {};
function stat(k) {
  let flat = (BASE[k] || 0) + (k === 'luck' ? hardness().luck : 0), pct = 0;
  const apply = (s, n) => { flat += ((s.add || {})[k] || 0) * n; pct += ((s.pct || {})[k] || 0) * n; };
  for (const it of Object.values(P.gear)) if (it) { flat += itemStat(it, 'add', k); pct += itemStat(it, 'pct', k); }
  for (const [id, r] of Object.entries(P.ranks)) if (STATS[id]) apply(STATS[id], r);
  for (const id of Object.keys(P.pranks)) if (PASSIVES[id]) apply(PASSIVES[id], 1);
  const pb = P.pbonus[k]; if (pb) { flat += pb.add || 0; pct += pb.pct || 0; }
  for (const b of Object.values(buffs)) if (b.t > 0 && b.m[k]) { flat += b.m[k].add || 0; pct += b.m[k].pct || 0; }
  if (k === 'atk') flat += (P.level - 1) * 2;
  if (k === 'hp') flat += (P.level - 1) * 10;
  if (k === 'atk') pct += masteryLevel(P.mastery[P.equip.weapon]) * MASTERY_BONUS;
  return flat * (1 + pct);
}
""")

# ---- hooks/fire
cut("const hooks = {","/* غنيمة:",r"""let clockT = 0, moved = false;
const PST = {};
const pst = id => PST[id] || (PST[id] = {n:0, t:-99, e:null, c:0, cd:0, w:0, idle:0, ...(PASSIVES[id].init || {})});
const hooks = {
  stat, st:null,
  now: () => clockT, moving: () => moved, pos: () => P, hp: () => P.hp, level: () => P.level, depth: () => P.depth,
  lowHp: () => P.hp < stat('hp') * 0.35,
  mana: x => { if (P.mp < stat('mp')) floating(P.x, 2.9, P.z, '+' + Math.round(x), '#6fb8ff', 18); P.mp = Math.min(stat('mp'), P.mp + x); },
  heal: x => { if (x > 0.5 && P.hp < stat('hp')) floating(P.x, 2.4, P.z, '+' + Math.round(x), '#79f29a', 18); P.hp = Math.min(stat('hp'), P.hp + x); },
  explode: (from, radius, dmg, color) => {
    ring(from.x, from.z, radius, color, 0.4);
    for (const e of alive()) if (Math.hypot(e.x - from.x, e.z - from.z) < radius + e.r) hit(e, dmg, [], color, {np:true});
  },
  strike: (e, dmg, color) => hit(e, dmg, [], color, {np:true}),
  text: (e, t, color) => floating(e.x, 2.7, e.z, t, color, 18),
  buff: (id, t, m) => { buffs[id] = {t, m}; },
  perm: (k, kind, v) => { const b = P.pbonus[k] || (P.pbonus[k] = {}); b[kind] = (b[kind] || 0) + v; },
  later: (t, fn) => engine.later(t, () => { if (!dead) fn(); }),
  coins: n => { P.coins += Math.round(n * (1 + stat('coinmul'))); },
  freeze: (e, t) => { e.st.ice = {t}; },
};
function fire(event, e, a, b) {
  for (const id of Object.keys(P.pranks)) { const p = PASSIVES[id]; if (p && p[event]) { hooks.st = pst(id); p[event](hooks, e, a, b); } }
}
function damageBonus(e) {
  let m = 1;
  for (const id of Object.keys(P.pranks)) { const p = PASSIVES[id]; if (p && p.damage) { hooks.st = pst(id); m *= p.damage(hooks, e); } }
  return m;
}
function hurtMul() {
  let m = 1;
  for (const id of Object.keys(P.pranks)) { const p = PASSIVES[id]; if (p && p.hurtMul) { hooks.st = pst(id); m *= p.hurtMul(hooks); } }
  return m;
}
function resetPassives() { for (const k of Object.keys(PST)) delete PST[k]; for (const k of Object.keys(buffs)) delete buffs[k]; }
""")

# ---- loot -> items
cut("function loot(e) {","function react(",r"""/* عتاد بيقع: بيدخل الشنطة على طول. لو الشنطة مليانة بيتباع تلقائي */
function giveItem(it, x, z) {
  if (P.bag.length >= BAG_MAX) { const c = sellValue(it, false); P.coins += c; say(`الشنطة مليانة: ${itemName(it)} اتباعت بـ ${c}`); return; }
  P.bag.push(it); sound.loot();
  floating(x === undefined ? P.x : x, 1.8, z === undefined ? P.z : z, itemName(it), RARITY[it.r].color, 20);
  say(`لقيت ${itemName(it)}`);
}
function loot(e) {
  const luck = stat('luck');
  const chance = e.boss ? 1 : e.elite ? 0.4 + 0.03 * luck : 0.025 + 0.004 * luck;
  if (Math.random() > chance) return;
  giveItem(rollItem(P.depth, luck + (e.boss ? 3 : e.elite ? 1 : 0), e.boss ? 1 : 0), e.x, e.z);
}
""")

# ---- hit()
rep("  base *= damageBonus() * (e.st.void ? 1.25 : 1) * (e.affixes.includes('armored') ? 0.6 : 1);\n  const crit = Math.random() < stat('crit') + (opt.keen ? 0.25 : 0);\n  const dmg = Math.round(base * (crit ? 2 : 1) * (0.9 + Math.random() * 0.2));",
"  base *= (opt.np ? 1 : damageBonus(e)) * (e.st.void ? 1.25 : 1) * (e.affixes.includes('armored') ? 0.6 : 1);\n  const crit = !opt.np && Math.random() < stat('crit') + (opt.keen ? 0.25 : 0);\n  const dmg = Math.round(base * (crit ? stat('critdmg') : 1) * (0.9 + Math.random() * 0.2));")
rep("  P.hp = Math.min(stat('hp'), P.hp + dmg * stat('leech'));\n  if (e.hp <= 0) kill(e);","  P.hp = Math.min(stat('hp'), P.hp + dmg * stat('leech'));\n  if (!opt.np && !e.fresh) fire('onHit', e, dmg, crit);\n  if (e.hp <= 0 && e.state !== 'dead') kill(e);")
# ---- hurt
rep("  const blow = raw * (from && from.st.light ? 0.65 : 1);","  if (Math.random() < Math.min(0.5, stat('dodge'))) { hurtT = 0.35; floating(P.x, 2.6, P.z, 'تفادي!', '#9ad7ff', 20); return; }\n  const blow = raw * (from && from.st.light ? 0.65 : 1) * hurtMul();")
# ---- kill
rep("(1 + 0.05 * stat('luck')));\n  if (!e.summoned) { P.coins += coins;","(1 + 0.05 * stat('luck')) * (1 + stat('coinmul')));\n  if (!e.summoned) { P.coins += coins;")
rep("    P.points += 3; P.ppoints++; say('وقع الزعيم! اختار مهارة');\n    rewardT = 1.5; if (!META.stats.bosses && P.depth === 10) firstBoss = true;","    P.points += 1; say('وقع الزعيم! اختار مهارة');\n    rewardT = 1.5;")
rep("  fire('onKill', e);\n  loot(e);","  fire('onKill', e);\n  loot(e);")
# ---- levelUp
cut("function levelUp() {","/* حوار:","""function levelUp() {
  P.level++; P.points++; P.xp = 0; P.hp = stat('hp'); P.mp = stat('mp');
  say(`مستوى ${P.level}! ترقية إحصائية جاهزة`);
}
""")
# ---- events tools
rep("  points: n => { P.points += n; }, ppoints: n => { P.ppoints += n; }, potions:","  points: n => { P.points += n; }, have: () => P.coins, item: r => giveItem(rollItem(P.depth, stat('luck'), r)),\n  upgrade: () => { const it = P.gear.weapon; if (!it || it.r >= 3) return false; const n = makeItem(it.id, it.r + 1, Math.max(it.d, P.depth)); n.u = it.u; P.gear.weapon = n; return true; },\n  potions:")
rep("  levelUp: () => levelUp(),\n","")
open(root+'game.js','w',encoding='utf-8').write(s)
