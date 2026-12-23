root='/home/claude/rpg3d/site/'
e=open(root+'enemies.js',encoding='utf-8').read()
def rep(a,b):
    global e
    assert e.count(a)==1,a[:60]; e=e.replace(a,b)
rep("  boss:    {name:'قائد العضم'","""  brute:   {name:'جبار', model:'Skeleton_Warrior', hp:300, atk:32, speed:1.25, r:0.95, scale:1.5, xp:48, from:3},
  archer:  {name:'رامي', model:'Skeleton_Mage', hp:38, atk:14, speed:2.4, r:0.55, scale:0.95, xp:24, from:2, ranged:true},
  swarm:   {name:'سرب', model:'Skeleton_Minion', hp:26, atk:8, speed:3.3, r:0.42, scale:0.7, xp:7, from:1},
  boss:    {name:'قائد العضم'""")
rep("export function pickType(depth) {\n  const open = Object.entries(TYPES).filter(([, t]) => !t.boss && depth >= t.from);\n  const weights = open.map(([id]) => ({minion:5, warrior:1.2, rogue:2, mage:1.5})[id]);",
"""/* كل منطقة ليها خليط أعداء ولون: بتخلي كل بيوم ليه طعم مختلف */
export const BIOME_RULES = [
  {tint:null,      w:{minion:5, warrior:1.2, rogue:2, mage:1.5, swarm:2.5}},
  {tint:'#7fb6ff', w:{minion:3, warrior:1.5, brute:2.5, mage:2, swarm:1}},
  {tint:'#d6b27a', w:{minion:3, rogue:2.5, archer:3, mage:1, brute:1, swarm:1}, elite:0.04},
  {tint:'#7fd68a', w:{minion:2.5, swarm:4, mage:3, rogue:1.5, warrior:1}, elite:0.06},
  {tint:'#c27aff', w:{warrior:3, brute:2.5, archer:2.5, mage:2, rogue:2}, elite:0.1},
];
export function pickType(depth, biome = 0) {
  const rule = BIOME_RULES[biome] || BIOME_RULES[0];
  const open = Object.entries(TYPES).filter(([id, t]) => !t.boss && depth >= t.from && rule.w[id]);
  const weights = open.map(([id]) => rule.w[id]);""")
# tint on create
rep("    const mod = (k) =>","    if (ctx.tint && !t.boss) for (const m of mats0(root)) m.color.lerp(new THREE.Color(ctx.tint()), 0.4);\n    const mod = (k) =>")
rep("export function createEnemies(ctx) {","const mats0 = root => { const out = []; root.traverse(o => { if (o.isMesh) out.push(o.material); }); return out; };\nexport function createEnemies(ctx) {")
rep("  if (boss ? depth < 10 : depth < 2 || Math.random() > Math.min(0.06 + 0.02 * depth, 0.3) + extra) return [];","  if (boss ? depth < 10 : depth < 2 || Math.random() > Math.min(0.06 + 0.02 * depth, 0.3) + extra) return [];")
open(root+'enemies.js','w',encoding='utf-8').write(e)

s=open(root+'game.js',encoding='utf-8').read()
def rp(a,b):
    global s
    assert s.count(a)==1,a[:60]; s=s.replace(a,b)
rp("import {pickType, rollAffixes, bossFor, TYPES, createEnemies} from './enemies.js';","import {pickType, rollAffixes, bossFor, TYPES, createEnemies, BIOME_RULES} from './enemies.js';")
rp("    const kind = type || pickType(P.depth);\n    enemies.push(foes.create(kind, x, z, P.depth, affixes || rollAffixes(kind, P.depth, hardness().elite)));\n    return true;",
"""    const biome = biomeOf(P.depth), kind = type || pickType(P.depth, biome), extra = (BIOME_RULES[biome].elite || 0) + hardness().elite;
    const packs = kind === 'swarm' ? 3 : 1;
    for (let k = 0; k < packs; k++) enemies.push(foes.create(kind, Math.max(-9, Math.min(9, x + (k - 1) * 0.9)), z + (k % 2) * 0.7, P.depth, affixes || rollAffixes(kind, P.depth, extra)));
    return true;""")
# decor
rp("    solids.push({x, z, r:SOLID_RADIUS[name]});\n  }\n}","""    solids.push({x, z, r:SOLID_RADIUS[name]});
  }
  // زينة المنطقة: حاجات مالهاش تصادم، بتتغير بتغير المنطقة
  const set = BIOME_DECOR[biomeOf(P.depth)], rnd = seeded(P.depth * 7 + 3);
  for (let i = 0; i < set.n; i++) {
    const name = set.names[Math.floor(rnd() * set.names.length)], side = rnd();
    const x = side < 0.5 ? (rnd() < 0.5 ? -1 : 1) * (6.4 + rnd() * 1.8) : (rnd() - 0.5) * 14, z = side < 0.5 ? -5.5 + rnd() * 10 : (rnd() < 0.5 ? -6.6 : 6.4) + (rnd() - 0.5);
    if (!models['d_' + name]) continue;
    const root = models['d_' + name].scene.clone(true);
    root.traverse(o => { if (o.isMesh) { o.material = roomMaterial; o.castShadow = o.receiveShadow = true; } });
    root.position.set(x, 0, z); root.rotation.y = rnd() * 6.28; root.scale.setScalar(set.scale || 1);
    scene.add(root); decor.push(root);
  }
}
const BIOME_DECOR = [
  {names:['floor_tile_small_weeds_A', 'trunk_large_A', 'floor_tile_small_weeds_A'], n:8, scale:1},
  {names:['rubble_half', 'floor_tile_large_rocks', 'floor_tile_small_broken_A'], n:9, scale:1},
  {names:['rubble_half', 'floor_tile_small_broken_A', 'box_small'], n:10, scale:1},
  {names:['floor_tile_small_weeds_A', 'barrel_small_stack', 'rubble_half'], n:9, scale:1},
  {names:['candle_triple', 'candle_triple', 'rubble_half'], n:9, scale:1.3},
];
const seeded = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };""")
open(root+'game.js','w',encoding='utf-8').write(s)
