// الأعداء: أنواعهم وحركتهم ومهاراتهم. ضيف نوع جديد بسطر في TYPES.
// sk = مهاراته: للعدو العادي {اسم المهارة: أقل عمق تظهر فيه}، وللزعيم {اسم المهارة: المرحلة اللي بتبدأ فيها 1/2/3}
// keep = [أقرب مسافة، أبعد مسافة] للي بيحب يضرب من بعيد. rig:'hum' = شخصية بشرية (بتاخد حركات الفارس)
import * as THREE from 'three';
import {clone as cloneSkinned} from './lib/utils/SkeletonUtils.js';

export const TYPES = {
  minion:  {model:'Skeleton_Minion',  hp:55,  atk:12, speed:2.4, r:0.55, scale:0.95, xp:14, from:1},
  warrior: {model:'Skeleton_Warrior', hp:130, atk:22, speed:1.7, r:0.75, scale:1.15, xp:30, from:1, sk:{lunge:5}},
  rogue:   {model:'Skeleton_Rogue',   hp:42,  atk:11, speed:3.7, r:0.5,  scale:0.9,  xp:18, from:2, sk:{lunge:4}},
  mage:    {model:'Skeleton_Mage',    hp:48,  atk:15, speed:1.9, r:0.55, scale:1,    xp:22, from:3, ranged:true, keep:[4, 8], sk:{volley:3, nova:12}},
  brute:   {name:'جبار', model:'Skeleton_Warrior', hp:300, atk:32, speed:1.25, r:0.95, scale:1.5, xp:48, from:3, sk:{slam:4, leap:7}},
  archer:  {name:'رامي', model:'Skeleton_Mage', hp:38, atk:14, speed:2.4, r:0.55, scale:0.95, xp:24, from:2, ranged:true, keep:[4, 8], sk:{evade:2, volley:6}},
  swarm:   {name:'سرب', model:'Skeleton_Minion', hp:26, atk:8, speed:3.3, r:0.42, scale:0.7, xp:7, from:1},
  bomber:  {name:'مفرقع', model:'Skeleton_Minion', hp:40, atk:30, speed:3.1, r:0.5, scale:0.9, xp:20, from:3, tint:'#ff5a3b', sk:{fuse:3}},
  raider:  {name:'بربري', model:'Barbarian', rig:'hum', hp:190, atk:26, speed:2.0, r:0.8, scale:1.2, xp:36, from:4, sk:{spin:4, lunge:7, leap:9}},
  priest:  {name:'كاهن', model:'Skeleton_Mage', hp:70, atk:12, speed:1.9, r:0.55, scale:1.05, xp:34, from:5, ranged:true, keep:[5, 8], tint:'#59ff9a', sk:{heal:5, volley:8}},
  guard:   {name:'حارس', model:'Knight', rig:'hum', hp:260, atk:28, speed:1.5, r:0.85, scale:1.3, xp:44, from:6, sk:{guard:6, slam:10}},
  assassin:{name:'قاتل', model:'Rogue_Hooded', rig:'hum', hp:80, atk:24, speed:3.3, r:0.5, scale:1.0, xp:40, from:8, sk:{blink:8, lunge:11, knives:12}},
  summoner:{name:'مستدعي', model:'Mage', rig:'hum', hp:110, atk:18, speed:1.9, r:0.6, scale:1.1, xp:46, from:9, ranged:true, keep:[5, 8], sk:{summon:9, volley:10, rain:14}},
  boss:    {name:'قائد العضم', model:'Skeleton_Warrior', hp:1300, atk:30, speed:1.6, r:1.25, scale:1.9,  xp:200, from:5, boss:true,
    sk:{slam:1, lunge:1, spin:2, summon:2, leap:2, wave:3}, lines:['كفاية لعب! يا عضم، تعالوا!', 'دلوقتي هتشوف الوش التاني!']},
  necro:   {name:'ساحر القبور', model:'Skeleton_Mage',  hp:1100, atk:24, speed:1.8, r:1.1, scale:1.85, xp:240, from:10, boss:true, keep:[6, 9],
    sk:{nova:1, volley:1, blink:2, summon:2, rain:2, strike:3}, lines:['الموتى صحيوا... وزهقانين!', 'كفاية مجاملات، الليلة هتبات معانا!']},
  hunter:  {name:'صياد الضلمة', model:'Skeleton_Rogue', hp:1200, atk:30, speed:2.6, r:1.0, scale:1.85, xp:280, from:15, boss:true,
    sk:{rush:1, knives:1, blink:2, mines:2, blades:3}, lines:['كنت بسخّن بس!', 'مفيش مكان تستخبى فيه تاني!']},
  manager: {name:'المدير العام', model:'Knight', rig:'hum', hp:1500, atk:34, speed:1.7, r:1.35, scale:2.1, xp:320, boss:true,
    sk:{guard:1, slam:1, spin:2, summon:2, leap:2, wave:3}, lines:['هنعمل اجتماع طارئ حالاً!', 'الإنذار الأخير... بعده خصم!']},
  king:    {name:'ملك الشياطين', model:'Skeleton_Mage', hp:2600, atk:36, speed:2.0, r:1.4, scale:2.5, xp:600, boss:true, keep:[5, 9],
    sk:{nova:1, volley:1, rain:1, blink:2, summon:2, strike:2, slam:3}, lines:['ما كنتش عايز أوصل للمرحلة دي...', 'خلاص! مفيش رحمة بقى!']},
};
/* الزعما بيتبدلوا: كل خامس عمق واحد */
export const bossFor = depth => ['boss', 'necro', 'hunter', 'manager', 'king'][Math.floor((depth - 1) / 10) % 5];
/* قدرات الأعداء المميزين. ضيف واحدة بسطر وطبّق تأثيرها. */
export const AFFIXES = {
  swift:    {name:'سريع',  color:'#ffe94a', speed:1.45},
  armored:  {name:'مدرع',  color:'#aebbe0'},                 // ضرباتك بتقل، لكن الحرق والسم بيعدّوا
  vampire:  {name:'مصاص',  color:'#ff4f7a'},                 // يتعالج لما يضربك
  regen:    {name:'متجدد', color:'#79f29a'},                 // دمه بيرجع إلا لو محروق أو مسموم
  volatile: {name:'متفجر', color:'#ff7a1f'},                 // ينفجر لما يموت
  giant:    {name:'عملاق', color:'#c37bff', hp:1.6, atk:1.3, scale:1.3},
};
export function rollAffixes(type, depth, extra = 0) {
  const boss = TYPES[type].boss;
  if (boss ? depth < 10 : depth < 2 || Math.random() > Math.min(0.06 + 0.025 * depth, 0.45) + extra) return [];
  const pool = Object.keys(AFFIXES).filter(a => !(boss && a === 'giant')), out = [];
  for (let n = boss ? 1 : depth >= 20 ? 3 : depth >= 8 ? 2 : 1; n > 0; n--) out.push(...pool.splice(Math.floor(Math.random() * pool.length), 1));
  return out;
}
/* كل منطقة ليها خليط أعداء ولون: بتخلي كل بيوم ليه طعم مختلف */
export const BIOME_RULES = [
  // الغابة: سرب ومفرقعات وبرابرة
  {tint:null,      w:{minion:4, warrior:1.2, rogue:2, mage:1.5, swarm:3, bomber:1.5, raider:1.5}},
  // الكهوف: حراس وكهنة ورماة
  {tint:'#7fb6ff', w:{minion:2, warrior:1.5, brute:2.5, mage:2, swarm:1, guard:2, priest:1.5, bomber:1}},
  // الخرايب: قتلة ورماة وجبابرة
  {tint:'#d6b27a', w:{minion:2.5, rogue:2.5, archer:3, mage:1, brute:1.5, swarm:1, assassin:2, raider:1.5}, elite:0.04},
  // المستنقع: مستدعين وكهنة وأسراب
  {tint:'#7fd68a', w:{minion:2, swarm:4, mage:3, rogue:1.5, warrior:1, summoner:2, priest:2, bomber:2}, elite:0.06},
  // القلعة: كل حاجة
  {tint:'#c27aff', w:{warrior:2, brute:2.5, archer:2.5, mage:2, rogue:1.5, guard:2.5, assassin:2.5, summoner:2, priest:1.5, raider:2}, elite:0.1},
];
export function pickType(depth, biome = 0) {
  const rule = BIOME_RULES[biome] || BIOME_RULES[0];
  const open = Object.entries(TYPES).filter(([id, t]) => !t.boss && depth >= t.from && rule.w[id]);
  const weights = open.map(([id]) => rule.w[id]);
  let roll = Math.random() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < open.length; i++) if ((roll -= weights[i]) <= 0) return open[i][0];
  return 'minion';
}

/* منحنى الصعوبة: اللاعب بيقوى بالضرب مش بالجمع، فالأعداء لازم يزيدوا أسرع من الخط المستقيم */
export const hpScale = depth => 1 + 0.2 * (depth - 1) + 0.02 * (depth - 1) ** 2;
export const atkScale = depth => 1 + 0.14 * (depth - 1) + 0.004 * (depth - 1) ** 2;


const mats0 = root => { const out = []; root.traverse(o => { if (o.isMesh) out.push(o.material); }); return out; };
/* الشخصيات البشرية معندهاش حركات الهياكل، فبنقابل الأسامي بحركات الفارس */
const HUM_ALIAS = {Death_C_Skeletons:'Death_A', Spawn_Ground_Skeletons:'Cheer'};
const rand = (a, b) => a + Math.random() * (b - a);

export function createEnemies(ctx) {
  const {scene, models, world, P, toonify} = ctx;
  let shots = [], marks = [];

  function animate(e, name, once, duration) {
    name = (e.alias && e.alias[name]) || name;
    const next = e.actions[name];
    if (!next || (e.anim === next && !once)) return;
    for (const a of Object.values(e.actions)) if (a !== next && a.enabled && a.getEffectiveWeight() > 0) a.fadeOut(0.12);
    next.reset();
    next.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat);
    next.clampWhenFinished = !!once;
    next.setEffectiveTimeScale(duration ? next.getClip().duration / duration : 1);
    next.fadeIn(0.12).play();
    e.anim = next;
  }
  function create(type, x, z, depth, affixes = []) {
    const t = TYPES[type], src = models[t.model], hum = t.rig === 'hum';
    const root = cloneSkinned(src.scene);
    toonify(root);
    const tint = t.tint || (ctx.tint && ctx.tint() && !t.boss ? ctx.tint() : null);
    if (tint) for (const m of mats0(root)) m.color.lerp(new THREE.Color(tint), t.tint ? 0.55 : 0.4);
    const mod = (k) => affixes.reduce((m, a) => m * (AFFIXES[a][k] || 1), 1), elite = affixes.length > 0;
    const size = t.scale * mod('scale') * (elite && !t.boss ? 1.08 : 1);
    root.scale.setScalar(size);
    root.position.set(x, 0, z);
    scene.add(root);
    const mixer = new THREE.AnimationMixer(root), actions = {}, mats = [];
    for (const c of (hum ? models.Knight : src).animations) actions[c.name] = mixer.clipAction(c);
    root.traverse(o => { if (o.isMesh) mats.push(o.material); });
    const el = document.createElement('div');
    el.className = t.boss ? 'hpb boss' : 'hpb'; el.innerHTML = '<i></i>'; world.appendChild(el);
    let ring = null;
    if (elite) {
      el.classList.add('elite');
      const label = document.createElement('b');
      label.textContent = affixes.map(a => AFFIXES[a].name).join(' · '); label.style.color = AFFIXES[affixes[0]].color; label.dir = 'rtl';
      el.appendChild(label);
      ring = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.85, 6), new THREE.MeshBasicMaterial({color:AFFIXES[affixes[0]].color, transparent:true, opacity:0.85, side:THREE.DoubleSide, depthWrite:false}));
      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.06; root.add(ring);
    }
    const diff = ctx.difficulty();
    const hp = Math.round(t.hp * diff.hp * hpScale(depth) * (elite && !t.boss ? 1.7 : 1) * (t.boss ? 2.4 : 1) * mod('hp'));
    const skills = Object.entries(t.sk || {}).filter(([, v]) => t.boss || depth >= v).map(([k]) => k), cds = {};
    skills.forEach(k => { cds[k] = rand(1, 3.5); });
    const e = {type, ai:t.ai || type, x, z, root, mixer, actions, mats, el, hp, max:hp, r:t.r * mod('scale'), speed:t.speed * mod('speed') * diff.speed * (t.boss ? 1.12 : 1.25 + Math.min(0.45, 0.01 * (depth - 1))), far:0, rush:0, depth, xp:t.xp * (elite ? 2.5 : 1),
      affixes, elite, size, ringMesh:ring, alias:hum ? HUM_ALIAS : null, caster:t.model === 'Skeleton_Mage' || t.model === 'Mage', skills, sk:t.sk || {}, cds, phase:1, timers:[], guard:0, keep:t.keep || null,
      atk:Math.round(t.atk * (t.boss ? Math.sqrt(diff.atk) * 1.35 : diff.atk) * atkScale(depth) * mod('atk')), big:type === 'warrior', boss:!!t.boss, ranged:!!t.ranged,
      h:t.boss ? 4.6 : size * 2.5, state:'spawn', t:1.3, st:{}, kx:0, kz:0, flash:0, anim:null, moves:0, stuck:0};
    animate(e, 'Spawn_Ground_Skeletons', true, 1.3);
    return e;
  }
  function remove(e) {
    scene.remove(e.root); e.mats.forEach(m => m.dispose()); e.el.remove();
    if (e.ringMesh) { e.ringMesh.geometry.dispose(); e.ringMesh.material.dispose(); }
    dropGuard(e);
    e.root.traverse(o => { if (o.isSkinnedMesh) o.skeleton.dispose(); });
  }
  const drop = m => { scene.remove(m); m.geometry.dispose(); m.material.dispose(); };
  function dropGuard(e) { if (e.guardMesh) { e.root.remove(e.guardMesh); e.guardMesh.geometry.dispose(); e.guardMesh.material.dispose(); e.guardMesh = null; } }

  /* ---------- أدوات الهجوم ---------- */
  const aim = e => Math.atan2(P.z - e.z, P.x - e.x);
  function shoot(e, angle = aim(e), speed = 7.5, o = {}) {
    const mesh = new THREE.Mesh(new THREE.IcosahedronGeometry(o.size || 0.28, 0), new THREE.MeshBasicMaterial({color:o.color || '#ff4fd8'}));
    scene.add(mesh);
    shots.push({mesh, x:e.x, z:e.z, vx:Math.cos(angle) * speed, vz:Math.sin(angle) * speed, life:2.8, atk:Math.round(e.atk * (o.mult || 1)), from:e});
  }
  /* دايرة تحذير على الأرض، وبعد t ثانية بتضرب لو اللاعب جواها */
  function mark(x, z, radius, t, mult, from, o = {}) {
    const mesh = new THREE.Mesh(new THREE.CircleGeometry(radius, 36), new THREE.MeshBasicMaterial({color:o.color || '#ff3b3b', transparent:true, opacity:0.25, depthWrite:false}));
    mesh.rotation.x = -Math.PI / 2; mesh.position.set(x, 0.07, z); scene.add(mesh);
    marks.push({mesh, x, z, radius, t, max:t, atk:Math.round(from.atk * mult), from, small:!!o.small, always:!!o.always});
  }
  const slam = e => mark(e.x, e.z, 3.4, 1.1, 1.4, e);
  /* خط تحذير قبل الاندفاعة */
  function warnLine(e, angle, length = 9) {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(length, 1.6), new THREE.MeshBasicMaterial({color:'#ff3b3b', transparent:true, opacity:0.25, depthWrite:false, side:THREE.DoubleSide}));
    mesh.rotation.set(-Math.PI / 2, 0, -angle); mesh.position.set(e.x + Math.cos(angle) * length / 2, 0.07, e.z + Math.sin(angle) * length / 2); scene.add(mesh);
    marks.push({mesh, line:true, t:0.8, max:0.8, from:e});
  }
  function explode(e) { mark(e.x, e.z, 2.6, 0.9, 1.2, e, {color:'#ff7a1f', always:true}); }
  const later = (e, t, fn) => e.timers.push({t, fn});
  const nearP = (r, min = 0) => { for (let i = 0; i < 12; i++) { const a = Math.random() * 6.28, d = min + Math.random() * r, x = P.x + Math.cos(a) * d, z = P.z + Math.sin(a) * d; if (!ctx.blocked(x, z, 0.3)) return [x, z]; } return [P.x, P.z]; };
  const spawnFree = (e, type, n) => {
    for (let k = 0; k < n; k++) for (let i = 0; i < 10; i++) {
      const a = Math.random() * 6.28, x = e.x + Math.cos(a) * 2, z = e.z + Math.sin(a) * 2;
      if (!ctx.blocked(x, z, 0.6)) { ctx.spawnAt(type, x, z); break; }
    }
  };

  /* ---------- مهارات الأعداء ----------
     cd: إعادة الشحن · min/max: المسافة من اللاعب · wind: وقت التجهيز · tele: تحذير بيطلع أول التجهيز · fire: التنفيذ */
  const SK = {
    volley: {cd:3.6, min:2.5, max:12, wind:0.8, anim:'Spellcast_Shoot', fire(e) { const n = e.phase >= 3 ? 5 : 3, a = aim(e); for (let i = 0; i < n; i++) shoot(e, a + (i - (n - 1) / 2) * 0.24, 7.2); }},
    nova:   {cd:8, min:0, max:9, wind:1, anim:'Spellcast_Raise', tele(e) { ctx.ring(e.x, e.z, 2.4, '#ff4fd8', 0.9); },
      fire(e) { const n = e.boss ? 14 : 10, o = e.moves++ * 0.2; for (let i = 0; i < n; i++) shoot(e, i / n * 6.283 + o, 4.8); if (e.phase >= 3) later(e, 0.5, () => { for (let i = 0; i < n; i++) shoot(e, (i + 0.5) / n * 6.283, 4.8); }); }},
    lunge:  {cd:6, min:2, max:7, wind:0.6, anim:'Idle', tele(e) { e.dir = aim(e); warnLine(e, e.dir, 6); }, fire(e) { e.state = 'charge'; e.t = 0.45; e.struck = false; e.chargeSpeed = 13; animate(e, 'Running_A'); }},
    rush:   {cd:6.5, min:2.5, max:11, wind:0.8, anim:'Idle', tele(e) { e.dir = aim(e); warnLine(e, e.dir, 9); }, fire(e) { e.state = 'charge'; e.t = 0.55; e.struck = false; e.chargeSpeed = 15; animate(e, 'Running_A'); }},
    slam:   {cd:7, min:0, max:4.8, wind:1.1, anim:'1H_Melee_Attack_Chop', tele(e) { slam(e); }, rest:1.2},
    spin:   {cd:6, min:0, max:3.2, wind:0.7, anim:'2H_Melee_Attack_Spin', tele(e) { mark(e.x, e.z, 2.8, 0.7, 1.2, e, {color:'#ffb43b'}); }, rest:0.9},
    rain:   {cd:9, min:0, max:14, wind:1, anim:'Spellcast_Raise', tele(e) { const n = e.phase >= 3 ? 7 : 5; for (let i = 0; i < n; i++) { const [x, z] = i ? nearP(3.6) : [P.x, P.z]; mark(x, z, 1.5, 0.9 + i * 0.18, 1, e, {small:true, color:'#b04dff'}); } }},
    strike: {cd:9, min:0, max:14, wind:0.9, anim:'Spellcast_Shoot', tele(e) { mark(P.x, P.z, 1.3, 0.8, 1.1, e, {small:true, color:'#ffe94a'}); later(e, 0.45, () => mark(P.x, P.z, 1.3, 0.8, 1.1, e, {small:true, color:'#ffe94a'})); later(e, 0.9, () => mark(P.x, P.z, 1.3, 0.8, 1.1, e, {small:true, color:'#ffe94a'})); }},
    mines:  {cd:10, min:0, max:12, wind:0.8, anim:'Spellcast_Raise', tele(e) { for (let i = 0; i < 5; i++) { const [x, z] = nearP(4.5, 0.5); mark(x, z, 1.4, 1.5 + i * 0.1, 1, e, {small:true, color:'#ff6a3b'}); } }},
    knives: {cd:4, min:2.5, max:11, wind:0.5, anim:'Throw', fire(e) { const a = aim(e); for (let i = 0; i < 5; i++) shoot(e, a + (i - 2) * 0.17, 10, {color:'#d8e6ff', size:0.2, mult:0.8}); }},
    leap:   {cd:8, min:3, max:10, wind:0.7, anim:'1H_Melee_Attack_Jump_Chop',
      tele(e) { e.lx = P.x; e.lz = P.z; mark(e.lx, e.lz, 2.3, 1.0, 1.3, e, {color:'#ff6a3b'}); },
      fire(e) { const dx = e.lx - e.x, dz = e.lz - e.z, dd = Math.hypot(dx, dz) || 1; e.dir = Math.atan2(dz, dx); e.state = 'charge'; e.t = 0.28; e.struck = true; e.chargeSpeed = dd / 0.28; }, rest:1.1},
    wave:   {cd:8, min:0, max:11, wind:0.8, anim:'2H_Melee_Attack_Chop',
      tele(e) { const a = aim(e), n = e.phase >= 3 ? 6 : 5; for (let i = 0; i < n; i++) mark(e.x + Math.cos(a) * (2.2 + i * 2.1), e.z + Math.sin(a) * (2.2 + i * 2.1), 1.5, 0.6 + i * 0.2, 1.1, e, {small:true, color:'#ff8a3b'}); }, rest:1.2},
    blades: {cd:7, min:0, max:11, wind:0.6, anim:'Throw', fire(e) { const n = 12, o = e.moves++ * 0.13; for (let i = 0; i < n; i++) shoot(e, i / n * 6.283 + o, 8, {color:'#d8e6ff', size:0.2, mult:0.8}); }},
    summon: {cd:14, min:0, max:14, wind:1, anim:e => e.caster ? 'Spellcast_Summon' : 'Cheer', when:e => ctx.allies().filter(a => a.summoned && a.state !== 'dead').length < 4 && ctx.allies().length < 10,
      tele(e) { ctx.ring(e.x, e.z, 2.4, '#7a4dff', 1); }, fire(e) { spawnFree(e, e.boss ? 'minion' : 'swarm', e.boss ? 2 : 3); }},
    heal:   {cd:7, min:0, max:20, wind:0.9, anim:'Spellcast_Raise', when:e => ctx.allies().some(a => a !== e && a.state !== 'dead' && a.hp < a.max * 0.8 && Math.hypot(a.x - e.x, a.z - e.z) < 7),
      tele(e) { ctx.ring(e.x, e.z, 7, '#59ff9a', 0.9); },
      fire(e) { for (const a of ctx.allies()) if (a !== e && a.state !== 'dead' && Math.hypot(a.x - e.x, a.z - e.z) < 7) { a.hp = Math.min(a.max, a.hp + a.max * 0.25); ctx.fxHeal(a.x, a.z); } }},
    guard:  {cd:10, min:0, max:9, wind:0.5, anim:'Block', when:e => e.guard <= 0, fire(e) { e.guard = e.boss ? 3.5 : 3; guardOn(e); }, rest:0.3},
    blink:  {cd:7, min:3, max:12, wind:0.55, anim:'Idle',
      tele(e) { const a = Math.atan2(P.fz || 1, P.fx || 0) + Math.PI; e.bx = P.x + Math.cos(a) * 1.6; e.bz = P.z + Math.sin(a) * 1.6; if (ctx.blocked(e.bx, e.bz, e.r)) { [e.bx, e.bz] = nearP(2.5, 1.2); } ctx.ring(e.bx, e.bz, 1.2, '#b04dff', 0.55); },
      fire(e) { ctx.blink(e.x, e.z); e.x = e.bx; e.z = e.bz; ctx.blink(e.x, e.z); e.state = 'windup'; e.t = 0.3; animate(e, '1H_Melee_Attack_Chop', true, 0.8); }},
    evade:  {cd:5, min:0, max:3.3, wind:0.15, anim:'Idle', fire(e) { const dx = e.x - P.x, dz = e.z - P.z, d = Math.hypot(dx, dz) || 1; e.kx = dx / d * 15; e.kz = dz / d * 15; e.rested = false; }, rest:0.5},
    fuse:   {cd:99, min:0, max:1.6, wind:0.75, anim:'Taunt', tele(e) { mark(e.x, e.z, 2.6, 0.75, 1, e, {color:'#ff7a1f', always:true}); later(e, 0.76, () => ctx.kill(e)); }, rest:2},
  };
  function guardOn(e) {
    if (e.guardMesh) return;
    e.guardMesh = new THREE.Mesh(new THREE.SphereGeometry(0.95, 14, 10), new THREE.MeshBasicMaterial({color:'#6fa8ff', transparent:true, opacity:0.32, depthWrite:false}));
    e.guardMesh.position.y = 1.1; e.root.add(e.guardMesh);
  }
  /* مرحلة جديدة للزعيم */
  function phaseUp(e) {
    const t = TYPES[e.type];
    e.phase++; e.state = 'rest'; e.t = 1.3; e.anim = null; animate(e, 'Spellcast_Raise', true, 1.2);
    if (t.lines && t.lines[e.phase - 2]) ctx.talk(e, t.lines[e.phase - 2]);
    ctx.ring(e.x, e.z, 4, '#ff5a3b', 0.7);
    for (let i = 0; i < 12; i++) shoot(e, i / 12 * 6.283, 4.2);
    if (e.phase === 2) spawnFree(e, 'minion', 2);
    if (e.phase >= 3) e.speed *= 1.25;
  }

  function update(e, dt, dead) {
    if (e.boss) { e.kx = e.kz = 0; if (e.st.volt) e.st.volt.t = Math.min(e.st.volt.t, 0.25); }
    if (Math.abs(e.kx) + Math.abs(e.kz) > 0.2) {
      ctx.move(e, e.kx * dt, e.kz * dt);
      e.kx *= Math.pow(0.002, dt); e.kz *= Math.pow(0.002, dt);
    }
    for (const k of e.skills) if (e.cds[k] > 0) e.cds[k] -= dt;
    if (e.guard > 0) { e.guard -= dt; if (e.guard <= 0) dropGuard(e); }
    for (let i = e.timers.length - 1; i >= 0; i--) { const tm = e.timers[i]; tm.t -= dt; if (tm.t <= 0) { e.timers.splice(i, 1); if (e.state !== 'dead') tm.fn(); } }
    if (e.state === 'dead') return;
    // الأعداء ما يتكوموش فوق بعض
    if (e.state !== 'spawn') for (const o of ctx.allies()) {
      if (o === e || o.state === 'dead' || o.pvp) continue;
      const ox = e.x - o.x, oz = e.z - o.z, od = Math.hypot(ox, oz), min = (e.r + o.r) * 0.85;
      if (od < min && od > 0.001) { const push = (min - od) * Math.min(1, dt * 5) * (e.boss ? 0 : o.boss ? 1.2 : 0.5); ctx.move(e, ox / od * push, oz / od * push); }
    }
    const dx = P.x - e.x, dz = P.z - e.z, d = Math.hypot(dx, dz) || 1;
    if (e.boss && e.phase < 3 && e.state !== 'spawn' && e.hp < e.max * (e.phase === 1 ? 0.67 : 0.34)) phaseUp(e);
    const slow = e.st.ice || e.st.slow || e.st.earth ? 0.45 : 1;
    // ضد اللعب من بعيد: لو اللاعب فضل بعيد، العدو القريب بيندفع ناحيته، والرماة بيقربوا أكتر
    if (e.state === 'chase' && !e.boss) {
      if (d > (e.keep ? 9.5 : 5.5)) e.far += dt; else e.far = Math.max(0, e.far - dt * 2);
      if (e.far > (e.keep ? 3 : 2.2) && e.rush <= 0) { e.rush = 1.4; e.far = 0; ctx.ring(e.x, e.z, 1.2, '#ffd34a', 0.3); }
    }
    if (e.rush > 0) e.rush -= dt;
    const walk = (dir, name) => {
      animate(e, name);
      const step = e.speed * slow * (e.rush > 0 ? 2.1 : 1) * dt * dir, x = e.x, z = e.z;
      if (dir > 0) { const [ux, uz] = ctx.dir(e, P.x, P.z); ctx.move(e, ux * step, uz * step); }
      else ctx.move(e, dx / d * step, dz / d * step);
      // لو لسه واقف (مش بيتحرك) لفترة، يلف على جنب عشان يفك نفسه
      if (Math.hypot(e.x - x, e.z - z) < Math.abs(step) * 0.35) {
        e.stuck += dt;
        if (e.stuck > 0.35) { e.side = e.side || (Math.random() < 0.5 ? 1 : -1); ctx.move(e, -dz / d * Math.abs(step) * e.side, dx / d * Math.abs(step) * e.side); if (e.stuck > 1.2) { e.side = -e.side; e.stuck = 0; } }
      } else e.stuck = Math.max(0, e.stuck - dt * 2);
    };
    if (e.state === 'spawn') { if (e.t <= 0) e.state = 'chase'; }
    else if (e.st.volt) animate(e, 'Hit_A');
    else if (dead) animate(e, 'Idle');
    else {
      if (!['rest', 'aim', 'charge'].includes(e.state)) e.root.rotation.y = Math.atan2(dx, dz);
      if (e.state === 'chase') {
        const k = e.skills.find(k => { const s = SK[k]; return (!e.boss || e.phase >= e.sk[k]) && e.cds[k] <= 0 && d >= s.min && d <= s.max && (!s.when || s.when(e)); });
        if (k) {
          const s = SK[k];
          e.cds[k] = s.cd * rand(0.85, 1.15) * (e.phase >= 3 ? 0.7 : 1);
          e.state = 'skill'; e.cur = k; e.t = s.wind; e.anim = null;
          { const an = typeof s.anim === 'function' ? s.anim(e) : s.anim; animate(e, an, an !== 'Idle', s.wind + 0.3); }
          if (s.tele) s.tele(e);
        } else if (e.keep) {
          if (d > e.keep[1]) walk(1, 'Walking_A');
          else if (d < e.keep[0] && !ctx.blocked(e.x - dx / d, e.z - dz / d, e.r)) walk(-0.7, 'Walking_A');
          else { e.state = 'cast'; e.t = 0.8; e.anim = null; animate(e, 'Spellcast_Shoot', true, 0.8); }
        } else if (d < e.r + 1) {
          e.state = 'windup'; e.t = Math.max(0.28, (e.type === 'rogue' ? 0.4 : 0.6) - 0.008 * ((e.depth || 1) - 1)); e.moves++;
          animate(e, '1H_Melee_Attack_Chop', true, e.t + 0.5);
        } else walk(1, e.type === 'rogue' || e.type === 'assassin' || e.type === 'bomber' ? 'Running_A' : 'Walking_A');
      } else if (e.state === 'skill' && e.t <= 0) {
        const s = SK[e.cur];
        if (s.fire) s.fire(e);
        if (e.state === 'skill') { e.state = 'rest'; e.t = s.rest || 1; e.anim = null; }
      } else if (e.state === 'windup' && e.t <= 0) {
        if (d < e.r + 1.4) ctx.hurt(e.atk, e);
        e.rested = false; e.state = 'rest'; e.t = e.type === 'rogue' ? 0.6 : 1;
      } else if (e.state === 'cast' && e.t <= 0) { shoot(e); e.state = 'rest'; e.t = 1.6; }
      else if (e.state === 'charge') {
        const step = (e.chargeSpeed || 15) * slow * dt;
        ctx.move(e, Math.cos(e.dir) * step, Math.sin(e.dir) * step);
        if (!e.struck && d < e.r + 0.8) { e.struck = true; ctx.hurt(Math.round(e.atk * 1.3), e); }
        if (e.t <= 0) { e.state = 'rest'; e.t = 0.9; e.anim = null; }
      }
      else if (e.state === 'rest') {
        if (!e.anim || e.anim.loop === THREE.LoopRepeat || e.anim.paused) animate(e, 'Idle');
        if (e.t <= 0) { e.state = 'chase'; e.anim = null; }
      }
    }
    e.root.position.set(e.x, 0, e.z);
  }
  function updateShots(dt) {
    const [bx, bz] = ctx.bounds();
    shots = shots.filter(s => {
      s.life -= dt; s.x += s.vx * dt; s.z += s.vz * dt;
      s.mesh.position.set(s.x, 1, s.z); s.mesh.rotation.x += dt * 8;
      const touched = Math.hypot(P.x - s.x, P.z - s.z) < 0.7;
      if (touched) ctx.hurt(s.atk, s.from);
      // الكور بتخبط في العوايق والحيطان
      if (!touched && s.life > 0 && Math.abs(s.x) < bx && Math.abs(s.z) < bz && !ctx.blockedPoint(s.x, s.z)) return true;
      drop(s.mesh); return false;
    });
    marks = marks.filter(m => {
      m.t -= dt;
      m.mesh.material.opacity = 0.18 + 0.4 * (1 - m.t / m.max);
      const live = m.always || m.from.state !== 'dead';
      if (m.t > 0 && live) return true;
      if (live && !m.line) {
        ctx.slammed(m);
        if (Math.hypot(P.x - m.x, P.z - m.z) < m.radius) ctx.hurt(m.atk, m.from);
      }
      drop(m.mesh); return false;
    });
  }
  function clearShots() { shots.forEach(s => drop(s.mesh)); marks.forEach(m => drop(m.mesh)); shots = []; marks = []; }

  return {create, remove, explode, update, updateShots, clearShots, animate, skillIds:Object.keys(SK), get shots() { return shots.length; }};
}
