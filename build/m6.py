root='/home/claude/rpg3d/site/'
def patch(f, pairs):
    s=open(root+f,encoding='utf-8').read()
    for a,b in pairs:
        assert s.count(a)==1, (f,a)
        s=s.replace(a,b)
    open(root+f,'w',encoding='utf-8').write(s)

patch('enemies.js',[
 ("export function pickType(depth) {","""/* قدرات الأعداء المميزين. ضيف واحدة بسطر وطبّق تأثيرها. */
export const AFFIXES = {
  swift:    {name:'سريع',  color:'#ffe94a', speed:1.45},
  armored:  {name:'مدرع',  color:'#aebbe0'},                 // ضرباتك بتقل، لكن الحرق والسم بيعدّوا
  vampire:  {name:'مصاص',  color:'#ff4f7a'},                 // يتعالج لما يضربك
  regen:    {name:'متجدد', color:'#79f29a'},                 // دمه بيرجع إلا لو محروق أو مسموم
  volatile: {name:'متفجر', color:'#ff7a1f'},                 // ينفجر لما يموت
  giant:    {name:'عملاق', color:'#c37bff', hp:1.6, atk:1.3, scale:1.3},
};
export function rollAffixes(type, depth) {
  const boss = TYPES[type].boss;
  if (boss ? depth < 10 : depth < 2 || Math.random() > Math.min(0.06 + 0.02 * depth, 0.3)) return [];
  const pool = Object.keys(AFFIXES).filter(a => !(boss && a === 'giant')), out = [];
  for (let n = depth >= 8 && !boss ? 2 : 1; n > 0; n--) out.push(...pool.splice(Math.floor(Math.random() * pool.length), 1));
  return out;
}
export function pickType(depth) {"""),
 ("""  function create(type, x, z, depth) {
    const t = TYPES[type], src""","""  function create(type, x, z, depth, affixes = []) {
    const t = TYPES[type], src"""),
 ("""    root.scale.setScalar(t.scale);
    root.position.set(x, 0, z);""","""    const mod = (k) => affixes.reduce((m, a) => m * (AFFIXES[a][k] || 1), 1), elite = affixes.length > 0;
    const size = t.scale * mod('scale') * (elite && !t.boss ? 1.08 : 1);
    root.scale.setScalar(size);
    root.position.set(x, 0, z);"""),
 ("""    el.className = t.boss ? 'hpb boss' : 'hpb'; el.innerHTML = '<i></i>'; world.appendChild(el);
    const hp = Math.round(t.hp * (1 + 0.25 * (depth - 1)));""","""    el.className = t.boss ? 'hpb boss' : 'hpb'; el.innerHTML = '<i></i>'; world.appendChild(el);
    let ring = null;
    if (elite) {
      el.classList.add('elite');
      const label = document.createElement('b');
      label.textContent = affixes.map(a => AFFIXES[a].name).join(' · '); label.style.color = AFFIXES[affixes[0]].color; label.dir = 'rtl';
      el.appendChild(label);
      ring = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.85, 6), new THREE.MeshBasicMaterial({color:AFFIXES[affixes[0]].color, transparent:true, opacity:0.85, side:THREE.DoubleSide, depthWrite:false}));
      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.06; root.add(ring);
    }
    const hp = Math.round(t.hp * (1 + 0.25 * (depth - 1)) * (elite && !t.boss ? 1.7 : 1) * mod('hp'));"""),
 ("""r:t.r, speed:t.speed, xp:t.xp,
      atk:Math.round(t.atk * (1 + 0.12 * (depth - 1))),""","""r:t.r * mod('scale'), speed:t.speed * mod('speed'), xp:t.xp * (elite ? 2.5 : 1),
      affixes, elite, size, ringMesh:ring,
      atk:Math.round(t.atk * (1 + 0.12 * (depth - 1)) * mod('atk')),"""),
 ("h:t.boss ? 4.6 : t.scale * 2.5,","h:t.boss ? 4.6 : size * 2.5,"),
 ("""    scene.remove(e.root); e.mats.forEach(m => m.dispose()); e.el.remove();""","""    scene.remove(e.root); e.mats.forEach(m => m.dispose()); e.el.remove();
    if (e.ringMesh) { e.ringMesh.geometry.dispose(); e.ringMesh.material.dispose(); }"""),
 ("""  function update(e, dt, dead) {""","""  /* المتفجر: دايرة تحذير مكان موته وبعدين انفجار */
  function explode(e) {
    const radius = 2.6;
    const mesh = new THREE.Mesh(new THREE.CircleGeometry(radius, 32), new THREE.MeshBasicMaterial({color:'#ff7a1f', transparent:true, opacity:0.25, depthWrite:false}));
    mesh.rotation.x = -Math.PI / 2; mesh.position.set(e.x, 0.07, e.z); scene.add(mesh);
    marks.push({mesh, x:e.x, z:e.z, radius, t:0.9, max:0.9, atk:Math.round(e.atk * 1.2), from:e, always:true});
  }

  function update(e, dt, dead) {"""),
 ("if (m.t > 0 && m.from.state !== 'dead') return true;\n      if (m.from.state !== 'dead') {",
  "const live = m.always || m.from.state !== 'dead';\n      if (m.t > 0 && live) return true;\n      if (live) {"),
 ("return {create, remove, update,","return {create, remove, explode, update,"),
])

patch('game.js',[
 ("import {TYPES, pickType, createEnemies} from './enemies.js';","import {TYPES, pickType, rollAffixes, createEnemies} from './enemies.js';"),
 ("""function spawn(type) {""","""function spawn(type, affixes) {"""),
 ("enemies.push(foes.create(type || pickType(P.depth), x, z, P.depth));","""const kind = type || pickType(P.depth);
    enemies.push(foes.create(kind, x, z, P.depth, affixes || rollAffixes(kind, P.depth)));"""),
 ("if (spawn(bossFloor() ? 'boss' : undefined)) spawned++;","if (spawn(bossFloor() ? 'boss' : undefined)) spawned++;"),
 ("base *= damageBonus() * (e.st.void ? 1.25 : 1);","base *= damageBonus() * (e.st.void ? 1.25 : 1) * (e.affixes.includes('armored') ? 0.6 : 1);"),
 ("  if (P.hp > 0 && from) fire('onHurt', from);","""  if (from && from.state !== 'dead' && from.affixes.includes('vampire')) {
    from.hp = Math.min(from.max, from.hp + from.max * 0.12);
    floating(from.x, 2.6, from.z, 'مص!', '#ff4f7a', 18);
  }
  if (P.hp > 0 && from) fire('onHurt', from);"""),
 ("if (Math.random() < (e.big ? 0.3 : 0.08) + 0.012 * stat('luck')) dropSkill(e.x, e.z, P.depth);",
  "if (e.elite && !e.boss) dropSkill(e.x, e.z, P.depth + 1);\n  else if (Math.random() < (e.big ? 0.3 : 0.08) + 0.012 * stat('luck')) dropSkill(e.x, e.z, P.depth);"),
 ("(0.08 + 0.035 * luck) * (e.big ? 2 : 1)) return;","(0.08 + 0.035 * luck) * (e.elite ? 3 : e.big ? 2 : 1)) return;"),
 ("  sound.death();\n","  if (e.affixes.includes('volatile')) foes.explode(e);\n  sound.death();\n"),
 ("    if (e.state === 'dead') continue;\n    foes.update(e, dt, dead);","""    if (e.state === 'dead') continue;
    if (e.affixes.includes('regen') && !e.st.fire && !e.st.poison) e.hp = Math.min(e.max, e.hp + e.max * 0.03 * dt);
    foes.update(e, dt, dead);"""),
 ("const size = TYPES[e.type].scale, k = e.punch * 1.6;","const size = e.size, k = e.punch * 1.6;"),
])
s=open(root+'game.js',encoding='utf-8').read()
if 'TYPES[' not in s: s=s.replace("import {TYPES, pickType,","import {pickType,")
open(root+'game.js','w',encoding='utf-8').write(s)
patch('index.html',[(".hpb i{display:block;height:100%;background:#ef4b55}",""".hpb i{display:block;height:100%;background:#ef4b55}
.hpb.elite{overflow:visible;outline:1px solid #ffd84a}
.hpb b{position:absolute;bottom:100%;left:50%;transform:translateX(-50%);white-space:nowrap;font-size:11px;text-shadow:0 0 3px #000,0 1px 2px #000}""")])
