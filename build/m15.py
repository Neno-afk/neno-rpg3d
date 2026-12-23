root='/home/claude/rpg3d/site/'
s=open(root+'game.js',encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(a[:80],s.count(a)); s=s.replace(a,b)
def cut(a,b,new):
    global s
    i=s.index(a); j=s.index(b,i); s=s[:i]+new+s[j:]

# ---- market
cut("function makeStock() {","/* مهارة جديدة:",r"""function makeStock() {
  const d = P.depth, luck = stat('luck'), out = [];
  out.push({kind:'potion', name:'جرعة شفا', desc:'ترجّع نص الدم', price:20 + 2 * d});
  for (let i = 0; i < 2; i++) { const key = dropKey(d, luck), sk = buildSkill(key); out.push({kind:'skill', key, name:sk.name, desc:`${sk.how} · ${sk.mp} مانا`, price:40 + 12 * sk.level, color:sk.color}); }
  for (let i = 0; i < 3; i++) { const it = rollItem(d, luck + 1, i === 0 ? 1 : 0); out.push({kind:'item', it, name:itemName(it), desc:describe(it).join('، '), price:buyPrice(it), color:RARITY[it.r].color}); }
  out.push({kind:'points', name:'ترقية إحصائية', desc:'اختار 1 من 4 ترقيات', price:70 + 6 * d});
  return out;
}
function buy(i) {
  const o = stock[i];
  if (!o || o.sold) return;
  if (P.coins < o.price) return say('عملاتك مش كفاية');
  if (o.kind === 'item' && P.bag.length >= BAG_MAX) return say('الشنطة مليانة');
  P.coins -= o.price; o.sold = true; sound.loot();
  if (o.kind === 'potion') P.potions = Math.min(9, P.potions + 1);
  else if (o.kind === 'skill') addSkill(o.key);
  else if (o.kind === 'item') { P.bag.push(o.it); say(`اشتريت ${o.name}`); }
  else if (o.kind === 'points') P.points++;
}
function sellItem(u, market) {
  const i = P.bag.findIndex(x => x.u === u);
  if (i < 0) return;
  const c = sellValue(P.bag[i], market); P.coins += c; P.bag.splice(i, 1); sound.loot(); say(`${market ? 'بعت' : 'رميت'} ب ${c} عملة`);
}
function wear(u) {
  const i = P.bag.findIndex(x => x.u === u);
  if (i < 0) return;
  const it = P.bag[i], slot = ITEMS[it.id].slot, old = P.gear[slot], ratio = P.hp / stat('hp');
  P.bag.splice(i, 1); if (old) P.bag.push(old);
  P.gear[slot] = it; syncEquip(); P.hp = Math.max(1, ratio * stat('hp')); P.mp = Math.min(P.mp, stat('mp'));
  dress(); hero.mixer.update(0);
}
""")
# ---- draft helpers (before القتال marker)
rep("\n/* ---------- القتال ---------- */","""
/* ---------- اختيارات: ترقية إحصائية (1 من 4) وباسيف (1 من 3) ---------- */
let draft = null, draftRolls = 0, ppickOpts = [];
const calm = () => !!portal || floorKind === 'market' || floorKind === 'event';
const rerollCost = () => 4 + 3 * draftRolls + Math.floor(P.depth / 3);
function openLevelUp() { if (!draft) { draft = rollDraft(stat('luck')); draftRolls = 0; } openPanel('levelup'); }
function openPassivePick() { if (!ppickOpts.length) ppickOpts = pickPassives(Object.keys(P.pranks)); if (!ppickOpts.length) { P.pdraft = 0; return; } openPanel('ppick'); }
function autoDrafts() {
  if (dead || sandbox || panel || menuOn) return;
  if (P.pdraft > 0) openPassivePick();
  else if (P.points > 0 && calm()) openLevelUp();
}

/* ---------- القتال ---------- */""")
# ---- update loop
rep("  if (skipFloor) { skipFloor = false; nextDepth(); }\n","  if (skipFloor) { skipFloor = false; nextDepth(); }\n  clockT += dt; for (const b of Object.values(buffs)) b.t -= dt; fire('tick', dt);\n  if (!dead) { P.hp = Math.min(stat('hp'), P.hp + stat('hpregen') * dt); for (const e of enemies) if (e.amp > 0) e.amp -= dt; }\n  autoDrafts(); if (panel) return;\n")
rep("    if (ml > 1) { mx /= ml; mz /= ml; }\n","    if (ml > 1) { mx /= ml; mz /= ml; }\n    moved = ml > 0.12 && dashT <= 0;\n")
# ---- attack speed, cast
rep("  cds.attack = w.cd * speed;","  speed /= 1 + stat('aspd');\n  cds.attack = w.cd * speed;")
rep("  const speed = (evoOn('dancer') ? 0.7 : 1) * (1 - 0.15 * frenzy);","  let speed = (evoOn('dancer') ? 0.7 : 1) * (1 - 0.15 * frenzy);")
rep("  P.mp -= s.mp; cds['s' + i] = s.cd;","  P.mp -= s.mp; cds['s' + i] = s.cd * (1 - Math.min(0.5, stat('cdr'))); s.size *= stat('area'); fire('onSkill');")
# ---- run/sandbox
rep("  sandbox = false; runOver = false; firstBoss = false; rewardT = 0; talkState = null;\n  enterGame('محاولة جديدة');\n  if (!META.intro) { META.intro = true; saveMeta(); talk(INTRO, null); }",
"  sandbox = false; runOver = false; rewardT = 0; talkState = null; draft = null; ppickOpts = []; resetPassives(); syncEquip();\n  P.pdraft = 1;\n  enterGame('محاولة جديدة');\n  if (STORY && INTRO.length && !META.intro) { META.intro = true; saveMeta(); talk(INTRO, null); }")
rep("  P.owned = Object.keys(ITEMS); P.depth = 1; P.diff = 'normal'; P.coins = 0;","  resetPassives(); draft = null; ppickOpts = []; P.depth = 1; P.diff = 'normal'; P.coins = 0;\n  P.bag = Object.keys(ITEMS).filter(id => ITEMS[id].slot === 'weapon').map(id => makeItem(id, 2, 5)); P.pdraft = 0;\n  P.pranks = Object.fromEntries(pickPassives([], 3).map(id => [id, 1]));")
rep("  P.points = 6; P.ppoints = 3; P.potions = 9;","  P.points = 0; P.potions = 9; syncEquip();")
open(root+'game.js','w',encoding='utf-8').write(s)
