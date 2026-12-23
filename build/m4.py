def load(p): return open(p).read()
def patch(p,pairs):
    s=load(p)
    for a,b in pairs:
        assert s.count(a)==1,(p,a); s=s.replace(a,b)
    open(p,'w').write(s)
patch('site/game.js',[
("const flames = [];\n","""const flames = [];
let roomMaterial = null, decor = [], fixedSolids = 0;
// أماكن العوايق لكل شكل غرفة (بعيد عن النص والبوابة)
const LAYOUTS = [
  [[-4.5,-2.5,'pillar_decorated'],[4.5,-2.5,'pillar_decorated'],[-4.5,3,'pillar_decorated'],[4.5,3,'pillar_decorated']],
  [[-5,0,'crates_stacked'],[5,0,'crates_stacked'],[0,-3,'barrel_large']],
  [[-3.2,-2,'barrel_large'],[3.2,1.5,'barrel_small_stack'],[-5.5,3.5,'box_small'],[5.5,-3.5,'box_small']],
  [[-2.8,0.5,'pillar_decorated'],[2.8,0.5,'pillar_decorated']],
];
const SOLID_RADIUS = {pillar_decorated:0.8, crates_stacked:1.1, barrel_large:0.8, barrel_small_stack:0.9, box_small:0.6};
function decorate(index) {
  decor.forEach(m => scene.remove(m)); decor = [];
  solids.length = fixedSolids;
  for (const [x, z, name] of LAYOUTS[index] || []) {
    const root = models['d_' + name].scene.clone(true);
    root.traverse(o => { if (o.isMesh) { o.material = roomMaterial; o.castShadow = o.receiveShadow = true; } });
    root.position.set(x, 0, z);
    if (name === 'pillar_decorated') root.scale.set(0.7, 0.6, 0.7);
    scene.add(root); decor.push(root);
    solids.push({x, z, r:SOLID_RADIUS[name]});
  }
}
"""),
("  const material = new THREE.MeshToonMaterial({map:atlas, gradientMap:gradient});\n","  const material = roomMaterial = new THREE.MeshToonMaterial({map:atlas, gradientMap:gradient});\n"),
("  put('candle_triple', 4, 0, -7); put('rubble_half', -4.5, 0, -7.2);\n","  put('candle_triple', 4, 0, -7); put('rubble_half', -4.5, 0, -7.2);\n  fixedSolids = solids.length;\n"),
("  P.x = 0; P.z = 3; P.fx = 0; P.fz = 1;\n  mood();\n","""  P.x = 0; P.z = 3; P.fx = 0; P.fz = 1;
  mood();
  decorate(layoutFor(P.depth));
"""),
("/* نضافة الغرفة:","const layoutFor = depth => depth === 1 || depth % 5 === 0 ? -1 : (depth - 2) % LAYOUTS.length;\n/* نضافة الغرفة:"),
("  buildRoom(); buildHero(); mood();\n","  buildRoom(); buildHero(); mood(); decorate(layoutFor(P.depth));\n"),
# الجودة
("  renderer.setPixelRatio(Math.min((devicePixelRatio || 1) * S, 1.75));\n  renderer.setSize(W, H, false);\n  camera.aspect = W / H; camera.updateProjectionMatrix();\n  fx.resize(H * renderer.getPixelRatio());\n",
 "  camera.aspect = W / H; camera.updateProjectionMatrix();\n  applyQuality();\n"),
("function resize() {","""/* الجودة: تلقائي بيقلل الدقة والظل لو اللعبة تقيلة */
const QUALITY = [{ratio:1, shadow:true}, {ratio:0.75, shadow:true}, {ratio:0.6, shadow:false}];
const MODES = ['auto', 'high', 'low'], MODE_NAMES = {auto:'تلقائي', high:'عالية', low:'خفيفة'};
let mode = 'auto', level = 0, frames = 0, spent = 0;
try { const m = localStorage.getItem(SAVE + '-quality'); if (MODES.includes(m)) mode = m; } catch (e) {}
if (mode === 'low') level = 2;
function applyQuality() {
  const q = QUALITY[level];
  renderer.setPixelRatio(Math.min((devicePixelRatio || 1) * S, 1.75) * q.ratio);
  renderer.setSize(W, H, false);
  sun.castShadow = q.shadow;
  fx.resize(H * renderer.getPixelRatio());
}
function measure(dt) {
  if (mode !== 'auto' || document.hidden) return;
  frames++; spent += dt;
  if (spent < 4) return;
  if (frames / spent < 38 && level < 2) { level++; applyQuality(); }
  frames = 0; spent = 0;
}
function resize() {"""),
("    const slowed =","    measure(dt);\n    const slowed ="),
("addEventListener('resize', resize);\naddEventListener('pointerdown'","""addEventListener('resize', resize);
$('quality').textContent = 'جودة: ' + MODE_NAMES[mode];
$('quality').addEventListener('click', () => {
  mode = MODES[(MODES.indexOf(mode) + 1) % MODES.length];
  level = mode === 'low' ? 2 : 0; frames = spent = 0;
  $('quality').textContent = 'جودة: ' + MODE_NAMES[mode];
  try { localStorage.setItem(SAVE + '-quality', mode); } catch (e) {}
  applyQuality();
});
addEventListener('pointerdown'"""),
("hurt, hit, kill, loot, dropSkill,","hurt, hit, kill, loot, dropSkill, get quality() { return [mode, level]; }, get solids() { return solids.length; },"),
])
patch('site/enemies.js',[
("const walk = (dir, name) => { animate(e, name); ctx.move(e, dx / d * e.speed * slow * dt * dir, dz / d * e.speed * slow * dt * dir); };",
"""const walk = (dir, name) => {
      animate(e, name);
      const step = e.speed * slow * dt * dir, x = e.x, z = e.z;
      ctx.move(e, dx / d * step, dz / d * step);
      // لو واقف قدام عائق، يلف حواليه
      if (Math.hypot(e.x - x, e.z - z) < Math.abs(step) * 0.5) { e.side = e.side || (Math.random() < 0.5 ? 1 : -1); ctx.move(e, -dz / d * step * e.side, dx / d * step * e.side); }
    };"""),
])
patch('site/index.html',[
('<button id="mute">صوت: آه</button>','<button id="mute">صوت: آه</button>\n  <button id="quality"></button>'),
("#mute{position:absolute;left:12px;top:150px;","#quality{position:absolute;left:84px;top:150px;background:#181a2eb0;border-radius:10px;padding:2px 12px;font-size:12px}\n#mute{position:absolute;left:12px;top:150px;"),
])
