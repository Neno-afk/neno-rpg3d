def load(p): return open(p).read()
def patch(p,pairs):
    s=load(p)
    for a,b in pairs:
        assert s.count(a)==1,(p,a); s=s.replace(a,b)
    open(p,'w').write(s)
patch('site/parts.js',[
("""  const [shape, element, list = ''] = String(key).split('.');""","""  const [body, lv] = String(key).split('@');   // @N = مستوى المهارة
  const level = Math.max(1, parseInt(lv, 10) || 1);
  const [shape, element, list = ''] = body.split('.');"""),
("return {key, shape, element, runes, weapon,","return {key, shape, element, runes, weapon, level,"),
("name:[s.name, ELEMENTS[element].adj, ...runes.map(r => RUNES[r].adj)].join(' '),","name:[s.name, ELEMENTS[element].adj, ...runes.map(r => RUNES[r].adj)].join(' ') + (level > 1 ? ` · مستوى ${level}` : ''),"),
("dmg:s.dmg * w.dmg * mul('dmg'),","dmg:s.dmg * w.dmg * mul('dmg') * (1 + 0.15 * (level - 1)),"),
("export function combos() {","""/* مهارة بتقع من عدو: الحظ بيزود عدد الرونات والمستوى */
export function dropKey(depth, luck) {
  const roll = Math.random() + luck * 0.08, count = roll > 0.85 ? 3 : roll > 0.45 ? 2 : 1;
  const [shape, element] = randomKey().split('.'), pool = Object.keys(RUNES), runes = [];
  while (runes.length < count) runes.push(...pool.splice(Math.floor(Math.random() * pool.length), 1));
  const level = Math.max(1, depth + Math.floor(Math.random() * 3) - 1 + (Math.random() < luck * 0.1 ? 1 : 0));
  return `${makeKey(shape, element, runes)}@${level}`;
}
export function combos() {"""),
])
patch('site/game.js',[
("skillOf as buildSkill, makeKey, randomKey, combos}","skillOf as buildSkill, makeKey, randomKey, dropKey, combos}"),
("kills:0, ppoints:1, pranks:{}, rarity:{},","kills:0, ppoints:1, pranks:{}, rarity:{}, library:[],"),
("'ppoints','pranks','rarity'];","'ppoints','pranks','rarity','library'];"),
("P.slots = DEFAULTS.map((d, i) => buildSkill(P.slots[i]) ? P.slots[i] : d);","""P.slots = DEFAULTS.map((d, i) => buildSkill(P.slots[i]) ? P.slots[i] : d);
P.library = (Array.isArray(P.library) ? P.library : []).filter(k => buildSkill(k));"""),
("function kill(e) {\n","""const LIBRARY_MAX = 24;
let pickups = [];
function dropSkill(x, z, depth) {
  const key = dropKey(depth, stat('luck')), color = buildSkill(key).color;
  const mesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.32), new THREE.MeshBasicMaterial({color}));
  mesh.position.set(x, 0.7, z); scene.add(mesh);
  pickups.push({x, z, key, mesh, t:0});
}
function removePickup(p) { scene.remove(p.mesh); p.mesh.geometry.dispose(); p.mesh.material.dispose(); }
function collect(p) {
  P.library.unshift(p.key);
  if (P.library.length > LIBRARY_MAX) {
    // المكتبة اتملت: شيل أقل مستوى
    const level = k => buildSkill(k).level;
    let worst = P.library.length - 1;
    for (let i = P.library.length - 1; i > 0; i--) if (level(P.library[i]) < level(P.library[worst])) worst = i;
    P.library.splice(worst, 1);
  }
  const sk = buildSkill(p.key);
  say(`مهارة جديدة: ${sk.name}`);
  floating(P.x, 2.8, P.z, 'مهارة!', sk.color, 22);
  sound.loot(); save();
}
function updatePickups(dt) {
  pickups = pickups.filter(p => {
    p.t += dt;
    const d = Math.hypot(P.x - p.x, P.z - p.z);
    if (p.t > 0.6 && d < 3.2 && !dead) { p.x += (P.x - p.x) / (d || 1) * 9 * dt; p.z += (P.z - p.z) / (d || 1) * 9 * dt; }
    p.mesh.position.set(p.x, 0.7 + Math.sin(p.t * 4) * 0.15, p.z); p.mesh.rotation.y += dt * 3;
    if (Math.random() < dt * 9) fx.burst('volt', p.x, 0.5, p.z, 1, 0.6, 0.3);
    if (d < 0.8 && !dead) { collect(p); removePickup(p); return false; }
    return true;
  });
}
function kill(e) {
  if (e.big || Math.random() < 0.09 + 0.01 * stat('luck')) dropSkill(e.x, e.z, P.level);
"""),
("  engine.update(dt);\n  fx.update(dt);\n","  engine.update(dt);\n  updatePickups(dt);\n  fx.update(dt);\n"),
("engine.clear(); enemies.forEach(removeEnemy); enemies = []; cds = {};","engine.clear(); enemies.forEach(removeEnemy); enemies = []; cds = {};\n  pickups.forEach(collect); pickups.forEach(removePickup); pickups = [];"),
# الورشة
("""      '<div class="grid" style="--n:2"><button class="card" data-do="random">مهارة عشوائية</button><button class="card on" data-do="close">جرّبها</button></div>';""",
"""      '<div class="grid" style="--n:2"><button class="card" data-do="random">مهارة عشوائية</button><button class="card on" data-do="close">جرّبها</button></div>' +
      `<h3 class="lib-title">مكتبتك <bdi dir="ltr">${P.library.length} / ${LIBRARY_MAX}</bdi></h3>` +
      (P.library.length ? `<p>دوس على مهارة عشان تحطها في خانة ${editing + 1}. اللي بتقع من الأعداء ليها مستوى أعلى من اللي بتركبها.</p><div class="grid" style="--n:3">${P.library.map(k => { const x = skillOf(k);
        return `<button class="card ${P.slots[editing] === k ? 'on' : ''}" data-do="use" data-id="${k}"><strong style="color:${x.color}">${x.short} ${ELEMENTS[x.element].adj}</strong><span>مستوى ${x.level} · ${x.runes.map(r => RUNES[r].name).join('، ')}</span></button>`; }).join('')}</div>` : '<p>لسه فاضية. اقتل أعداء والمهارات هتقع منهم.</p>');"""),
("  } else if (what === 'edit') {\n    editing = +id;\n","  } else if (what === 'edit') {\n    editing = +id;\n  } else if (what === 'use') {\n    P.slots[editing] = id;\n"),
("hurt, kill, loot, ready:","hurt, kill, loot, dropSkill, get pickups() { return pickups; }, ready:"),
])
patch('site/index.html',[("#load{",".lib-title{margin:12px 0 0;color:var(--gold);font-size:15px}\n#load{")])
