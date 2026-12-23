root='/home/claude/rpg3d/site/'
def patch(f, pairs):
    s=open(root+f,encoding='utf-8').read()
    for a,b in pairs:
        assert s.count(a)==1, (f,a)
        s=s.replace(a,b)
    open(root+f,'w',encoding='utf-8').write(s)

patch('parts.js',[
 ("};\n\n// mask:","""  beam:  {name:'أشعة',    mp:18, cd:3.0, dmg:1.7, by:{sword:'خط رفيع وطويل', axe:'شعاع عريض قصير', staff:'شعاع مستمر بيلف معاك'}},
  totem: {name:'تعويذة',  mp:26, cd:8.0, dmg:0.75, by:{sword:'حارس بيرمي هلالات', axe:'حارس بيخبط الأرض', staff:'حارس بيرمي كور بتطارد'}},
};

// mask:"""),
 ("};\n\nexport const RUNES","""  light:  {name:'نور', adj:'النور',  color:'#fff0a0', alt:'#ffffff', mask:2, up:2,    drag:3,   size:1.2,  glow:true,  wave:'triangle', freq:660},
};

export const RUNES"""),
 ("};\n\nexport const WEAPON_STYLE","""  chain:  {name:'تسلسل',  adj:'المتسلسلة', desc:'تنط لعدو تاني',       mp:1.2},
  reap:   {name:'حصاد',   adj:'الحاصدة',  desc:'ضرر أكتر على الجريح', mp:1.15},
  drain:  {name:'استنزاف', adj:'المستنزفة', desc:'كل إصابة ترجّع مانا', mp:1.1},
};

export const WEAPON_STYLE"""),
])

patch('data.js',[("  {id:'black',","  {id:'eclipse', has:'void', by:'light',  name:'كسوف',      color:'#fff0a0', text:'ظل + نور: انفجار كبير'},\n  {id:'black',")])

patch('engine.js',[
 ("""  function strike(s, dmg, e, from) {
""","""  function strike(s, dmg, e, from) {
    if (s.runes.includes('reap') && e.hp < e.max * 0.4) dmg *= 1.5;
    if (s.runes.includes('drain')) game.mana(2);
"""),
 ("    if (e.state === 'dead' && s.runes.includes('boom')","""    if (s.runes.includes('chain')) {
      const next = game.alive().find(o => o !== e && Math.hypot(o.x - e.x, o.z - e.z) < 4.5);
      if (next) { zap(e.x, e.z, next.x, next.z, s.color); game.hit(next, dmg * 0.4, [s.element], s.color); }
    }
    if (e.state === 'dead' && s.runes.includes('boom')"""),
 ("let x = P.x, z = P.z, a = angle, life = opt.life;","let x = opt.x === undefined ? P.x : opt.x, z = opt.z === undefined ? P.z : opt.z, a = angle, life = opt.life;"),
 ("""  const SPLIT = s => s.runes.includes('split');""","""  /* خط ضرر من اللاعب في اتجاه معين */
  function ray(s, dmg, angle, length, width) {
    const dx = Math.cos(angle), dz = Math.sin(angle), x = P.x, z = P.z;
    for (const [w, color, opacity] of [[width * 1.8, s.color, 0.6], [width * 0.6, '#ffffff', 0.9]]) {
      const m = mesh(new THREE.PlaneGeometry(length, w), color, opacity);
      m.rotation.set(-Math.PI / 2, 0, -angle); m.position.set(x + dx * length / 2, 0.9, z + dz * length / 2);
      show(m, 0.24, (o, k) => { o.material.opacity = opacity * (1 - k); o.scale.y = 1 - k * 0.6; });
    }
    for (let i = 1; i <= 6; i++) fx.burst(s.element, x + dx * length * i / 6, 0.9, z + dz * length * i / 6, 3, 1.5, width / 2);
    for (const e of game.alive()) {
      const t = (e.x - x) * dx + (e.z - z) * dz;
      if (t > -0.3 && t < length + e.r && Math.abs((e.x - x) * dz - (e.z - z) * dx) < e.r + width) strike(s, dmg, e, {x, z});
    }
  }
  const SPLIT = s => s.runes.includes('split');"""),
 ("""    nova(s, dmg) {""","""    beam(s, dmg) {
      const style = {sword:{len:8, w:0.45, n:1, d:1}, axe:{len:5, w:1.4, n:1, d:1.15}, staff:{len:7, w:0.65, n:5, d:0.34}}[s.weapon];
      const offsets = SPLIT(s) ? [-0.4, 0, 0.4] : [0];
      for (let i = 0; i < style.n; i++) {
        const fire = () => {
          if (game.dead()) return;
          const base = Math.atan2(P.fz, P.fx);
          for (const off of offsets) {
            ray(s, dmg * style.d, base + off, style.len, style.w * s.size);
            if (i === 0) for (let k = 1; k <= 3; k++) linger(s, P.x + Math.cos(base + off) * style.len * k / 3, P.z + Math.sin(base + off) * style.len * k / 3, 0.9, dmg * 0.6);
          }
          if (s.weapon === 'axe') game.shake(0.3);
        };
        if (i === 0) fire(); else after(i * 0.18, fire);
      }
    },
    totem(s, dmg) {
      const gap = {sword:0.5, axe:1.15, staff:0.65}[s.weapon];
      for (const [ox, oz] of SPLIT(s) ? [[1.2, 0], [-1.2, 0.8], [-1.2, -0.8]] : [[1.2, 0]]) {
        const p = game.inside(P.x + P.fx * ox - P.fz * oz, P.z + P.fz * ox + P.fx * oz);
        const post = mesh(new THREE.CylinderGeometry(0.14, 0.26, 1, 6), s.color, 0.75), head = mesh(new THREE.OctahedronGeometry(0.34 * s.size), s.color, 0.95);
        post.position.set(p.x, 0.5, p.z);
        let t = 6, wait = 0.3;
        actors.push({update(dt) {
          t -= dt; wait -= dt;
          head.position.set(p.x, 1.4 + Math.sin(t * 4) * 0.1, p.z); head.rotation.y += dt * 5;
          if (Math.random() < dt * 8) fx.burst(s.element, p.x, 1.4, p.z, 1, 0.5, 0.2);
          if (wait <= 0) {
            let foe = null, bd = s.weapon === 'axe' ? 2.4 * s.size : 8;
            for (const e of game.alive()) { const d = Math.hypot(e.x - p.x, e.z - p.z) - e.r; if (d < bd) { bd = d; foe = e; } }
            if (foe) {
              wait = gap;
              const angle = Math.atan2(foe.z - p.z, foe.x - p.x);
              if (s.weapon === 'axe') { area(s, dmg * 1.2, p.x, p.z, 2.4 * s.size, {time:0.35}); cracks(p.x, p.z, 2.4 * s.size, s.color); }
              else if (s.weapon === 'staff') bolt(s, dmg * 0.6, angle, {orb:true, homing:true, speed:10, life:1.2, x:p.x, z:p.z});
              else bolt(s, dmg * 0.5, angle, {wide:0.45, speed:13, life:0.65, x:p.x, z:p.z});
            }
          }
          return t > 0 && !game.dead();
        }, end() { drop(post); drop(head); }});
      }
    },
    nova(s, dmg) {"""),
])

patch('game.js',[
 ("  dead: () => dead,\n});","  dead: () => dead,\n  mana: x => { P.mp = Math.min(stat('mp'), P.mp + x); },\n});"),
 ("['nova','rain','trap','orbit'].includes","['nova','rain','trap','orbit','totem'].includes"),
 ("if (found.id === 'black')","if (found.id === 'eclipse') { delete e.st.void; burstAt(3.2, 'light'); e.hp -= base; for (const o of around(3.2)) hit(o, base * 1.1, [], found.color); freeze = 0.08; shake = 0.35; }\n  if (found.id === 'black')"),
 ("    if (el === 'void') e.st.void = {t:3};","    if (el === 'void') e.st.void = {t:3};\n    if (el === 'light') e.st.light = {t:4};"),
 ("const d = Math.max(1, Math.round(raw - stat('def')));","// المنوّر (عنصر النور) ضربته أضعف\n  const d = Math.max(1, Math.round(raw * (from && from.st.light ? 0.65 : 1) - stat('def')));"),
])
