import re
root='/home/claude/rpg3d/site/'
s=open(root+'game.js',encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(a[:70],s.count(a)); s=s.replace(a,b)

rep("import {pickType, rollAffixes, bossFor, TYPES, createEnemies} from './enemies.js';","import {pickType, rollAffixes, bossFor, TYPES, createEnemies} from './enemies.js';\nimport {BIOMES, biomeOf, floorOf, kindOf, INTRO, FIRST_BOSS, QUIPS, DEATH_LINES, EVENTS} from './story.js';")

# ---- state
a=s.index("const P = {x:0"); b=s.index("const hardness")
s=s[:a]+r"""const P = {x:0, z:3, fx:0, fz:1, hp:1, mp:1, level:1, xp:0, points:0, potions:2, kills:0, ppoints:0, pranks:{siphon:1}, rarity:{}, library:[], depth:1, best:1, mastery:{}, evo:{}, diff:'hard', coins:0, owned:['sword', 'cloth'],
  equip:{armor:'cloth', head:null, weapon:'sword'}, slots:['wave.ice.', null, null], ranks:{}};
/* المحاولة الحالية (بتتمسح لما تموت) */
const KEPT = ['level','xp','points','kills','equip','slots','ranks','ppoints','pranks','rarity','library','depth','best','mastery','evo','diff','coins','owned'];
const FRESH = JSON.stringify(Object.fromEntries(KEPT.map(k => [k, P[k]])));
/* الحاجات الدائمة بره المحاولة: المجموعة والإحصائيات العامة */
const META_DEFAULT = {col:[], best:1, wins:0, stats:{time:0, deaths:0, bosses:0, potions:0, maxHit:0, kills:0, games:0, runs:0}};
const META = JSON.parse(JSON.stringify(META_DEFAULT));
let hadMeta = false;
try { const m = JSON.parse(localStorage.getItem(SAVE + '-meta')); if (m && typeof m === 'object') { hadMeta = true; Object.assign(META, m); } } catch (e) {}
META.stats = {...META_DEFAULT.stats, ...(META.stats || {})};
if (!Array.isArray(META.col)) META.col = [];
let legacy = null;
try { const d = JSON.parse(localStorage.getItem(SAVE)); if (d && typeof d === 'object') { legacy = d; for (const k of KEPT) if (d[k] !== undefined) P[k] = d[k]; if (d.ppoints === undefined) P.ppoints = d.level || 1; } } catch (e) {}
if (legacy && legacy.owned === undefined) { P.owned = Object.keys(ITEMS); P.coins = 0; }   // حفظ من نسخة قديمة: كل العتاد معاك
if (legacy && !hadMeta && legacy.stats) { META.stats = {...META.stats, ...legacy.stats}; META.best = Math.max(META.best, legacy.best || 1); }
P.stats = META.stats;
P.stats.kills = Math.max(P.stats.kills, P.kills);
const HAD_SAVE = (() => { try { return localStorage.getItem(SAVE) !== null; } catch (e) { return false; } })();
/* إعدادات الجهاز: منفصلة عن التقدم، فلعبة جديدة ما تمسحهاش */
const SET = {muted:false, shake:true};
try { Object.assign(SET, JSON.parse(localStorage.getItem(SAVE + '-settings')) || {}); } catch (e) {}
const saveSettings = () => { try { localStorage.setItem(SAVE + '-settings', JSON.stringify(SET)); } catch (e) {} };
const saveMeta = () => { try { localStorage.setItem(SAVE + '-meta', JSON.stringify(META)); } catch (e) {} };
let sandbox = false;
const save = () => {
  saveMeta();
  if (dead || sandbox) return;
  try { localStorage.setItem(SAVE, JSON.stringify(Object.fromEntries(KEPT.map(k => [k, P[k]])))); } catch (e) {}
};

"""+s[b:]

# slots sanitize after library sanitize
rep("if (!P.evo || typeof P.evo !== 'object') P.evo = {};","""if (!P.evo || typeof P.evo !== 'object') P.evo = {};
if (!Array.isArray(P.owned)) P.owned = Object.keys(ITEMS);
P.slots = [0, 1, 2].map(i => { const k = Array.isArray(P.slots) ? P.slots[i] : null; return k && buildSkill(k) ? k : null; });
if (!P.slots.some(Boolean)) P.slots[0] = 'wave.ice.';""")

# ---- floors
rep("const bossFloor = () => P.depth % 5 === 0;\nconst quota = () => bossFloor() ? 1 : Math.min(6 + P.depth, 18);",
"""let floorKind = 'fight';
const bossFloor = () => floorKind === 'boss';
const quota = () => floorKind === 'boss' ? 1 : floorKind === 'fight' ? Math.min(8 + Math.floor(P.depth / 3), 20) : 0;""")
rep("const [light, back, tint] = MOODS[Math.floor((P.depth - 1) / 5) % MOODS.length];","const [light, back, tint] = MOODS[BIOMES[biomeOf(P.depth)].mood];")
rep("const layoutFor = depth => depth === 1 || depth % 5 === 0 ? -1 : (depth - 2) % LAYOUTS.length;","const layoutFor = depth => kindOf(depth) !== 'fight' || depth === 1 ? -1 : (depth - 2) % LAYOUTS.length;")
rep("  P.x = 0; P.z = 3; P.fx = 0; P.fz = 1;\n  mood();\n  decorate(layoutFor(P.depth));\n}","""  P.x = 0; P.z = 3; P.fx = 0; P.fz = 1;
  dropNpc(); floorKind = kindOf(P.depth); stock = []; eventState = null; nearLock = true;
  mood();
  decorate(layoutFor(P.depth));
  if (floorKind === 'market') { stock = makeStock(); makeNpc('Rogue_Hooded', -3.2, -3.4, 'التاجر'); }
  if (floorKind === 'event') { eventState = {ev:EVENTS[Math.floor(Math.random() * EVENTS.length)], result:null}; makeNpc(eventState.ev.npc, -3.2, -3.4, eventState.ev.title); }
}""")
rep("  P.hp = Math.min(stat('hp'), P.hp + stat('hp') * 0.3); P.mp = stat('mp'); P.potions = Math.min(9, P.potions + 1);\n  say(bossFloor() ? `العمق ${P.depth}: ${TYPES[bossFor(P.depth)].name}!` : `العمق ${P.depth}`);",
"""  P.hp = Math.min(stat('hp'), P.hp + stat('hp') * 0.25); P.mp = stat('mp');
  say(bossFloor() ? `${BIOMES[biomeOf(P.depth)].name}: ${TYPES[bossFor(P.depth)].name}!` : floorKind === 'market' ? 'سوق! التاجر مستنيك' : floorKind === 'event' ? 'حاجة غريبة قدامك…' : `${BIOMES[biomeOf(P.depth)].name} · طابق ${floorOf(P.depth)}`);""")
rep("const most = Math.min(3 + Math.floor(P.depth / 2), 8) + hardness().crowd;","const most = Math.min(3 + Math.floor(P.depth / 4), 8) + hardness().crowd;")
rep("  if (portal) {\n    portal.rotation.y","  if (npc && !panel) npcTalk();\n  if (portal) {\n    portal.rotation.y")

# ---- NPC, market, events, dialogue, reward (inserted before القتال)
npc_code = r"""
/* ---------- شخصيات الطوابق: تاجر وأحداث وحوارات ---------- */
let npc = null, stock = [], eventState = null, nearLock = false, talkState = null, rewardOpts = [], rewardT = 0, quip = '';
function makeNpc(model, x, z, name) {
  const src = models[model] || models.Rogue_Hooded, root = cloneSkinned(src.scene);
  toonify(root); root.scale.setScalar(1.1); root.position.set(x, 0, z); scene.add(root);
  const mixer = new THREE.AnimationMixer(root), idle = src.animations.find(c => c.name === 'Idle');
  if (idle) mixer.clipAction(idle).play();
  const el = document.createElement('div'); el.className = 'npc'; el.textContent = name; world.appendChild(el);
  npc = {root, mixer, el, x, z};
}
function dropNpc() {
  if (!npc) return;
  scene.remove(npc.root); npc.root.traverse(o => { if (o.isMesh) o.material.dispose(); }); npc.el.remove(); npc = null;
}
function npcUpdate(dt) {
  if (!npc) return;
  npc.mixer.update(dt);
  npc.root.rotation.y = Math.atan2(P.x - npc.x, P.z - npc.z);
  const [px, py] = project(npc.x, 3, npc.z); npc.el.style.left = px + 'px'; npc.el.style.top = py + 'px';
}
function npcTalk() {
  const near = Math.hypot(P.x - npc.x, P.z - npc.z) < 2.4;
  if (!near) { nearLock = false; return; }
  if (nearLock || dead) return;
  nearLock = true;
  if (floorKind === 'market') { quip = QUIPS[Math.floor(Math.random() * QUIPS.length)]; openPanel('market'); }
  else if (floorKind === 'event') openPanel('event');
}
/* المخزن: بيتحدد لما تدخل الطابق */
function makeStock() {
  const d = P.depth, luck = stat('luck'), out = [];
  out.push({kind:'potion', name:'جرعة شفا', desc:'ترجّع نص الدم', price:20 + 2 * d});
  for (let i = 0; i < 2; i++) { const key = dropKey(d, luck), sk = buildSkill(key); out.push({kind:'skill', key, name:sk.name, desc:`${sk.how} · ${sk.mp} مانا`, price:40 + 12 * sk.level, color:sk.color}); }
  const unowned = Object.keys(ITEMS).filter(id => !P.owned.includes(id));
  if (unowned.length) { const id = unowned[Math.floor(Math.random() * unowned.length)]; out.push({kind:'item', id, name:ITEMS[id].name, desc:statLine(id), price:(ITEMS[id].slot === 'weapon' ? 110 : 70) + 6 * d}); }
  out.push({kind:'points', name:'نقطة إحصائيات', desc:'تحطها في أي إحصائية', price:80 + 6 * d});
  out.push({kind:'ppoints', name:'نقطة باسيف', desc:'تحطها في أي باسيف', price:80 + 6 * d});
  return out;
}
function buy(i) {
  const o = stock[i];
  if (!o || o.sold) return;
  if (P.coins < o.price) return say('عملاتك مش كفاية');
  P.coins -= o.price; o.sold = true; sound.loot();
  if (o.kind === 'potion') P.potions = Math.min(9, P.potions + 1);
  else if (o.kind === 'skill') addSkill(o.key);
  else if (o.kind === 'item') { P.owned.push(o.id); say(`اشتريت ${o.name}`); }
  else if (o.kind === 'points') P.points++;
  else if (o.kind === 'ppoints') P.ppoints++;
}
/* مهارة جديدة: بتتحط في المكتبة وفي أول خانة فاضية وبتتسجل في المجموعة */
function addSkill(key) {
  P.library.unshift(key);
  const body = key.split('@')[0];
  if (!META.col.includes(body)) META.col.push(body);
  const empty = P.slots.indexOf(null);
  if (empty >= 0) P.slots[empty] = key;
  if (P.library.length > LIBRARY_MAX) {
    const level = k => buildSkill(k).level;
    let worst = P.library.length - 1;
    for (let i = P.library.length - 1; i > 0; i--) if (level(P.library[i]) < level(P.library[worst])) worst = i;
    P.library.splice(worst, 1);
  }
  const sk = buildSkill(key);
  say(`مهارة جديدة: ${sk.name}`); floating(P.x, 2.8, P.z, 'مهارة!', sk.color, 22);
  save();
}
/* أدوات الأحداث */
const eventTools = {
  coins: n => { P.coins = Math.max(0, P.coins + n); floating(P.x, 2.6, P.z, (n >= 0 ? '+' : '') + n + ' عملة', '#ffd84a', 18); },
  hurt: p => { P.hp = Math.max(1, P.hp - stat('hp') * p); floating(P.x, 2.6, P.z, 'أخ!', '#ff6464', 20); },
  heal: p => { P.hp = Math.min(stat('hp'), P.hp + stat('hp') * p); },
  points: n => { P.points += n; }, ppoints: n => { P.ppoints += n; }, potions: n => { P.potions = Math.min(9, P.potions + n); },
  chance: p => Math.random() < p,
  skill: bonus => addSkill(dropKey(P.depth + bonus, stat('luck'))),
  levelUp: () => levelUp(),
  skip: () => { skipFloor = true; },
};
let skipFloor = false;
function chooseEvent(i) {
  const c = eventState.ev.choices[i];
  if (eventState.result !== null) return;
  if (c.cost && P.coins < c.cost) return say('عملاتك مش كفاية');
  if (c.cost) P.coins -= c.cost;
  eventState.result = c.run(eventTools) || '';
  save();
}
function levelUp() {
  P.level++; P.points++; P.ppoints++; P.xp = 0; P.hp = stat('hp'); P.mp = stat('mp');
  say(`مستوى ${P.level}! معاك نقطة إحصائيات ونقطة باسيف`);
}
/* حوار: lines = [{who, text}] */
function talk(lines, done) { talkState = {lines, i:0, done}; openPanel('talk'); }
/* مكافأة الزعيم: اختار مهارة من 3 */
function openReward() {
  rewardOpts = [];
  for (let i = 0; i < 3; i++) rewardOpts.push(dropKey(P.depth + 1, stat('luck') + 1));
  for (const k of rewardOpts) { const body = k.split('@')[0]; if (!META.col.includes(body)) META.col.push(body); }
  save(); openPanel('reward');
}
"""
rep("\n/* ---------- القتال ---------- */",npc_code+"\n/* ---------- القتال ---------- */")

# ---- pickups: collect uses addSkill
a=s.index("function collect(p) {"); b=s.index("function updatePickups")
s=s[:a]+"function collect(p) { addSkill(p.key); sound.loot(); }\n"+s[b:]

# ---- loot: new owned items first
a=s.index("function loot(e) {"); b=s.index("function react(")
s=s[:a]+r"""function loot(e) {
  const luck = stat('luck');
  if (!e.boss && !e.elite) return;
  const roll = Math.random();
  const tier = roll < 0.02 + 0.02 * luck ? 3 : roll < 0.15 + 0.05 * luck ? 2 : 1;
  const fresh = Object.keys(ITEMS).filter(id => !P.owned.includes(id));
  if (fresh.length && Math.random() < 0.6) {
    const id = fresh[Math.floor(Math.random() * fresh.length)];
    P.owned.push(id); floating(e.x, 1.6, e.z, ITEMS[id].name, '#ffd84a', 20); say(`لقيت ${ITEMS[id].name}!`); sound.loot(); return;
  }
  const pool = P.owned.filter(id => (P.rarity[id] || 0) < tier);
  if (!pool.length) return;
  const id = pool[Math.floor(Math.random() * pool.length)], ratio = P.hp / stat('hp');
  P.rarity[id] = tier;
  P.hp = ratio * stat('hp');
  floating(e.x, 1.6, e.z, `${ITEMS[id].name} ${RARITY[tier].name}`, RARITY[tier].color, 20);
  say(`لقيت ${ITEMS[id].name} ${RARITY[tier].name}!`);
  sound.loot();
}
"""+s[b:]

# ---- kill: drops, coins, boss reward
rep("""  if (e.elite && !e.boss) dropSkill(e.x, e.z, P.depth + 1);
  else if (Math.random() < (e.big ? 0.3 : 0.08) + 0.012 * stat('luck')) dropSkill(e.x, e.z, P.depth);
  if (e.boss) {
    for (const k of [-1, 1]) dropSkill(e.x + k, e.z, P.depth + 1);
    P.points += 3; P.ppoints++; say('وقعت الزعيم! نقط زيادة ومهارات');
  }""","""  if (e.elite && !e.boss) dropSkill(e.x, e.z, P.depth + 1);
  const coins = Math.round((2 + 0.35 * P.depth) * (e.boss ? 14 : e.elite ? 3 : e.big ? 1.6 : 1) * (1 + 0.05 * stat('luck')));
  if (!e.summoned) { P.coins += coins; floating(e.x, 1.2, e.z, '+' + coins, '#ffd84a', 15); }
  if (e.boss && !e.summoned) {
    P.points += 3; P.ppoints++; say('وقع الزعيم! اختار مهارة');
    rewardT = 1.5; if (!META.stats.bosses && P.depth === 10) firstBoss = true;
  }""")
rep("let frenzy = 0, frenzyT = 0;","let frenzy = 0, frenzyT = 0, firstBoss = false;")
rep("P.kills++; P.stats.kills++; if (e.boss) P.stats.bosses++;","P.kills++; P.stats.kills++; if (e.boss && !e.summoned) P.stats.bosses++;")
rep("""  while (P.xp >= need()) {
    P.xp -= need(); P.level++; P.points++; P.ppoints++;
    P.hp = stat('hp'); P.mp = stat('mp');
    say(`مستوى ${P.level}! معاك نقطة إحصائيات ونقطة باسيف`);
  }
  if (Math.random() < 0.08 && P.potions < 9)""","""  while (P.xp >= need()) {
    const left = P.xp - need(); levelUp(); P.xp = left;
  }
  if (Math.random() < 0.05 && P.potions < 9)""")
# update: reward timer + npc
rep("  if (panel || menuOn) return;\n","  if (panel || menuOn) return;\n  npcUpdate(dt);\n  if (rewardT > 0) { rewardT -= dt; if (rewardT <= 0) { if (firstBoss) { firstBoss = false; talk(FIRST_BOSS, openReward); } else openReward(); } }\n  if (skipFloor) { skipFloor = false; nextDepth(); }\n")
open(root+'game.js','w',encoding='utf-8').write(s)
