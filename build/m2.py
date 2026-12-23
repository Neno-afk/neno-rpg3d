def load(p): return open(p).read()
s=load('site/game.js')
def r(a,b):
    global s
    assert s.count(a)==1,a; s=s.replace(a,b)
def cut(a,b,new):
    global s
    i=s.index(a); j=s.index(b,i); s=s[:i]+new+s[j:]
r("import {createEngine} from './engine.js';","import {createEngine} from './engine.js';\nimport {TYPES, pickType, createEnemies} from './enemies.js';")
r("library:[],","library:[], depth:1, best:1,")
r("'rarity','library'];","'rarity','library','depth','best'];")
cut("function spawn() {","/* ---------- القتال ---------- */", """const foes = createEnemies({scene, models, world, P, toonify,
  move: (e, dx, dz) => move(e, dx, dz, e.r), blocked,
  hurt: (atk, from) => hurt(atk, from),
  summon: boss => { for (const k of [-1, 1]) enemies.push(foes.create('minion', clamp(boss.x + k * 2, -HALF_X, HALF_X), boss.z, P.depth)); say('الزعيم بينادي على أتباعه!'); },
  slammed: m => { ring(m.x, m.z, m.radius, '#ff5a3b', 0.4); fx.burst('fire', m.x, 0.3, m.z, 30, 7, 1); shake = 0.45; sound.tone('sawtooth', 90, 30, 0.4, 0.14); },
});

/* ---------- العمق ---------- */
let spawned = 0, slain = 0, portal = null;
const bossFloor = () => P.depth % 5 === 0;
const quota = () => bossFloor() ? 1 : Math.min(6 + P.depth, 18);
const MOODS = [['#fff1d8', '#12131f'], ['#cfe6ff', '#0f1a26'], ['#e9d2ff', '#1c1026'], ['#ffd0b0', '#24120f'], ['#d6ffd0', '#0f1f16']];
function mood() {
  const [light, back] = MOODS[Math.floor((P.depth - 1) / 5) % MOODS.length];
  sun.color.set(light); scene.background.set(back);
}
function spawn(type) {
  for (let i = 0; i < 30; i++) {
    const x = (Math.random() - 0.5) * 16, z = (Math.random() - 0.5) * 12;
    if (blocked(x, z, 0.8) || Math.hypot(x - P.x, z - P.z) < 5) continue;
    enemies.push(foes.create(type || pickType(P.depth), x, z, P.depth));
    return true;
  }
  return false;
}
function openPortal() {
  const group = new THREE.Group();
  for (const [r, color, y] of [[1.3, '#6fe0ff', 0.1], [0.85, '#ffffff', 0.14]]) {
    const m = new THREE.Mesh(new THREE.RingGeometry(r * 0.75, r, 6), new THREE.MeshBasicMaterial({color, side:THREE.DoubleSide, transparent:true, opacity:0.9}));
    m.rotation.x = -Math.PI / 2; m.position.y = y; group.add(m);
  }
  group.position.set(0, 0, -5.8); scene.add(group);
  portal = group;
  say('البوابة اتفتحت! ادخلها وانزل أعمق'); sound.loot();
}
function closePortal() {
  if (!portal) return;
  scene.remove(portal); portal.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
  portal = null;
}
/* نضافة الغرفة: عند العمق الجديد أو بعد الموت */
function resetFloor() {
  engine.clear(); foes.clearShots(); closePortal();
  enemies.forEach(foes.remove); enemies = [];
  pickups.forEach(collect); pickups.forEach(removePickup); pickups = [];
  spawned = 0; slain = 0; spawnT = 1.2; cds = {};
  P.x = 0; P.z = 3; P.fx = 0; P.fz = 1;
  mood();
}
function nextDepth() {
  P.depth++; P.best = Math.max(P.best, P.depth);
  resetFloor();
  P.hp = Math.min(stat('hp'), P.hp + stat('hp') * 0.3); P.mp = stat('mp'); P.potions = Math.min(9, P.potions + 1);
  say(bossFloor() ? `العمق ${P.depth}: الزعيم!` : `العمق ${P.depth}`);
  save();
}
function updateDepth(dt) {
  if (dead) return;
  spawnT -= dt;
  const most = Math.min(3 + Math.floor(P.depth / 2), 7);
  if (spawnT <= 0 && spawned < quota() && alive().length < most) {
    if (spawn(bossFloor() ? 'boss' : undefined)) spawned++;
    spawnT = 1.6;
  }
  if (!portal && spawned >= quota() && !alive().length) openPortal();
  if (portal) {
    portal.rotation.y += dt * 1.8;
    if (Math.random() < dt * 14) fx.burst('ice', 0, 0.2, -5.8, 1, 0.6, 1.1);
    if (Math.hypot(P.x, P.z + 5.8) < 1.1) nextDepth();
  }
}

""")
# loot force
r("function loot(e) {\n  const luck = stat('luck');\n  if (Math.random() > (0.12 + 0.04 * luck) * (e.big ? 2 : 1)) return;",
  "function loot(e) {\n  const luck = stat('luck');\n  if (!e.boss && Math.random() > (0.08 + 0.035 * luck) * (e.big ? 2 : 1)) return;")
r("if (e.big || Math.random() < 0.09 + 0.01 * stat('luck')) dropSkill(e.x, e.z, P.level);",
"""if (Math.random() < (e.big ? 0.3 : 0.08) + 0.012 * stat('luck')) dropSkill(e.x, e.z, P.depth);
  if (e.boss) {
    for (const k of [-1, 1]) dropSkill(e.x + k, e.z, P.depth + 1);
    P.points += 3; P.ppoints++; say('وقعت الزعيم! نقط زيادة ومهارات');
  }""")
r("e.hp = 0; e.state = 'dead'; e.t = 1.6; e.el.remove();\n  animate(e, 'Death_C_Skeletons', true, 1.1);\n  P.kills++; P.xp += e.big ? 30 : 14;",
  "e.hp = 0; e.state = 'dead'; e.t = 1.6; e.el.remove();\n  foes.animate(e, 'Death_C_Skeletons', true, 1.1);\n  if (!e.summoned) slain++;\n  P.kills++; P.xp += Math.round(e.xp * (1 + 0.15 * (P.depth - 1)));")
r("  if (P.kills === 10) { P.points += 3; P.ppoints++; say('خلصت المهمة! معاك نقط زيادة'); }\n","")
r("P.hp -= d; hurtT = 0.7; shake = 0.2;","P.hp -= d; hurtT = 0.7; shake = 0.2;\n  $('flash').animate([{opacity:0.75}, {opacity:0}], {duration:380, easing:'ease-out'});")
cut("function revive() {","function blocked(","""function revive() {
  dead = false; $('dead').hidden = true;
  resetFloor();
  P.hp = stat('hp'); P.mp = stat('mp'); P.potions = Math.max(P.potions, 3);
  hero.current = null; hero.mixer.stopAllAction(); play('Idle');
}
""")
r("    spawnT -= dt;\n    if (spawnT <= 0 && alive().length < 4) { spawn(); spawnT = 2.2; }\n","")
cut("    if (e.state === 'dead') continue;\n    if (Math.abs(e.kx)","  enemies = enemies.filter(e => { if","""    if (e.state === 'dead') continue;
    foes.update(e, dt, dead);
  }
""")
r("enemies = enemies.filter(e => { if (e.state === 'dead' && e.t <= 0) { removeEnemy(e); return false; } return true; });",
  "enemies = enemies.filter(e => { if (e.state === 'dead' && e.t <= 0) { foes.remove(e); return false; } return true; });\n  foes.updateShots(dt);\n  updateDepth(dt);")
r("project(e.x, e.big ? 2.9 : 2.4, e.z)","project(e.x, e.h, e.z)")
r("""  set($('quest').firstChild, P.kills < 10 ? 'اقضي على الهياكل' : 'المهمة خلصت');
  set($('quest').lastChild, `<bdi dir="ltr">${Math.min(P.kills, 10)} / 10</bdi>`);""",
"""  set($('quest').firstChild, `العمق ${P.depth}`);
  set($('quest').lastChild, portal ? 'ادخل البوابة' : bossFloor() ? 'اقضي على الزعيم' : `<bdi dir="ltr">${Math.min(slain, quota())} / ${quota()}</bdi>`);""")
r("  buildRoom(); buildHero();\n","  buildRoom(); buildHero(); mood();\n")
r("hurt, kill, loot, dropSkill,","hurt, kill, loot, dropSkill, resetFloor, nextDepth, get portal() { return portal; }, get foes() { return foes; },")
assert 'removeEnemy' not in s
s=s.replace("\nimport {clone as cloneSkinned}","\nimport {clone as cloneSkinned}")
open('site/game.js','w').write(s)
h=load('site/index.html')
h=h.replace("#load{",""".hpb.boss{width:130px;height:11px;margin-left:-65px;border:2px solid #ffd84a}
#flash{position:absolute;inset:0;pointer-events:none;opacity:0;box-shadow:inset 0 0 90px 30px #e02b3b}
#load{""")
h=h.replace('<div id="msg"','<div id="flash"></div>\n  <div id="msg"')
open('site/index.html','w').write(h)
p=load('build/pack.py')
p=p.replace("'Death_C_Skeletons']","'Death_C_Skeletons','Spellcast_Shoot']").replace("['Skeleton_Minion','Skeleton_Warrior']","['Skeleton_Minion','Skeleton_Warrior','Skeleton_Rogue','Skeleton_Mage']")
open('build/pack.py','w').write(p)
