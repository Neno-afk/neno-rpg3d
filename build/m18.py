root='/home/claude/rpg3d/site/'
s=open(root+'engine.js',encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(a[:80],s.count(a)); s=s.replace(a,b)
# arrow option in bolt
rep("const wide = opt.wide, geo = opt.orb ? new THREE.IcosahedronGeometry(0.35 * s.size, 0) : new THREE.TorusGeometry(wide, wide * 0.16, 6, 24, Math.PI * 0.8);",
"const wide = opt.wide, geo = opt.arrow ? new THREE.ConeGeometry(0.1 * (opt.thin || 1), 0.95 * (opt.thin ? 0.6 : 1), 5) : opt.orb ? new THREE.IcosahedronGeometry(0.35 * s.size, 0) : new THREE.TorusGeometry(wide, wide * 0.16, 6, 24, Math.PI * 0.8);")
rep("      if (opt.orb) m.rotation.x += dt * 9; else m.rotation.set(","      if (opt.arrow) m.rotation.set(0, -a, -Math.PI / 2); else if (opt.orb) m.rotation.x += dt * 9; else m.rotation.set(")
rep("        strike(s, dmg, e, {x:P.x, z:P.z});\n      }\n      const out","        strike(s, dmg, e, {x:P.x, z:P.z});\n        if (opt.stop) { life = 0; break; }\n      }\n      const out")
rep("      if (opt.orb) boom(); else linger(s, x, z, 1.4 * s.size, dmg);\n      return false;","      if (opt.orb) boom(); else if (!opt.arrow) linger(s, x, z, 1.4 * s.size, dmg);\n      return false;")
rep("      fx.burst(s.element, x, 0.9, z, 2, 0.8, opt.orb ? 0.2 : wide * 0.7);","      if (!opt.arrow || Math.random() < 0.5) fx.burst(s.element, x, 0.9, z, opt.arrow ? 1 : 2, 0.8, opt.orb ? 0.2 : wide * 0.7);")
# orbit/totem style tables
rep("axe:{n:2, r:2.2, speed:3.2, size:0.55}, staff:{n:4, r:3.1, speed:3.6, size:0.3}}[s.weapon];","axe:{n:2, r:2.2, speed:3.2, size:0.55}, staff:{n:4, r:3.1, speed:3.6, size:0.3}, bow:{n:5, r:3.4, speed:4.2, size:0.22}, dagger:{n:2, r:1.8, speed:9, size:0.3}}[s.weapon];")
rep("const gap = {sword:0.5, axe:1.15, staff:0.65}[s.weapon];","const gap = {sword:0.5, axe:1.15, staff:0.65, bow:0.42, dagger:0.35}[s.weapon];")
rep("              else bolt(s, dmg * 0.5, angle, {wide:0.45, speed:13, life:0.65, x:p.x, z:p.z});",
"""              else if (s.weapon === 'bow') bolt(s, dmg * 0.6, angle, {arrow:true, wide:0.4, speed:20, life:0.7, x:p.x, z:p.z});
              else if (s.weapon === 'dagger') { area(s, dmg * 0.7, p.x, p.z, 1.9 * s.size, {time:0.2, quiet:true}); }
              else bolt(s, dmg * 0.5, angle, {wide:0.45, speed:13, life:0.65, x:p.x, z:p.z});""")
rep("let foe = null, bd = s.weapon === 'axe' ? 2.4 * s.size : 8;","let foe = null, bd = s.weapon === 'axe' ? 2.4 * s.size : s.weapon === 'dagger' ? 1.9 * s.size : s.weapon === 'bow' ? 10 : 8;")
# specials
rep("  const SPLIT = s => s.runes.includes('split');","""  const SPLIT = s => s.runes.includes('split');
  /* القوس والخناجر: كل شكل مهارة بيتصرف بطريقته */
  const fan = (s, dmg, base, n, spread, opt) => { for (let i = 0; i < n; i++) bolt(s, dmg, base + (n > 1 ? (i / (n - 1) - 0.5) * spread : 0), opt); };
  const special = {
    bow: {
      wave(s, dmg) { fan(s, dmg * 0.8, Math.atan2(P.fz, P.fx), SPLIT(s) ? 5 : 3, 0.4, {arrow:true, wide:0.42, speed:21, life:0.9}); },
      nova(s, dmg) { const n = SPLIT(s) ? 18 : 12, r = Math.random(); for (let i = 0; i < n; i++) bolt(s, dmg * 0.5, i / n * Math.PI * 2 + r, {arrow:true, wide:0.4, speed:15, life:0.6}); },
      dash(s, dmg) {
        const ox = P.x, oz = P.z;
        for (let k = 0; k < 16; k++) game.move(P, -P.fx * 4.2 / 16, -P.fz * 4.2 / 16);
        zap(ox, oz, P.x, P.z, s.color); fx.burst(s.element, ox, 0.7, oz, 14, 2, 0.4);
        fan(s, dmg * 0.9, Math.atan2(P.fz, P.fx), SPLIT(s) ? 5 : 3, 0.3, {arrow:true, wide:0.42, speed:22, life:0.8});
      },
      rain(s, dmg) {
        const at = target(10), n = Math.round(16 * (SPLIT(s) ? 1.6 : 1));
        for (let i = 0; i < n; i++) after(i * 0.07, () => {
          const x = at.x + (Math.random() - 0.5) * 7, z = at.z + (Math.random() - 0.5) * 5;
          const m = mesh(new THREE.ConeGeometry(0.1, 0.9, 5), s.color);
          show(m, 0.25, (o, k) => { o.position.set(x, 7 * (1 - k) + 0.3, z); o.rotation.set(0, 0, Math.PI); });
          after(0.25, () => { area(s, dmg * 0.75, x, z, 1.1 * s.size, {time:0.22, quiet:true}); if (i % 5 === 0) linger(s, x, z, 1.1 * s.size, dmg); });
        });
      },
      trap(s, dmg) { shapes.trap({...s, weapon:'staff', size:s.size * 0.95}, dmg); },
      orbit(s, dmg) { shapes.orbit(s, dmg); },
      beam(s, dmg) { const base = Math.atan2(P.fz, P.fx); for (const off of SPLIT(s) ? [-0.12, 0, 0.12] : [0]) ray(s, dmg * 1.45, base + off, 14, 0.38 * s.size); },
      totem(s, dmg) { shapes.totem(s, dmg); },
    },
    dagger: {
      wave(s, dmg) { fan(s, dmg * 0.55, Math.atan2(P.fz, P.fx), SPLIT(s) ? 7 : 5, 0.9, {arrow:true, thin:0.8, wide:0.4, speed:16, life:0.28}); },
      nova(s, dmg) {
        const go = d => { area(s, d, P.x, P.z, 2.3 * s.size, {time:0.22}); };
        go(dmg * 0.7); after(0.16, () => { if (!game.dead()) go(dmg * 0.7); }); if (SPLIT(s)) after(0.32, () => { if (!game.dead()) go(dmg * 0.7); });
      },
      dash(s, dmg) {
        const ox = P.x, oz = P.z;
        let foe = null, bd = 8;
        for (const e of game.alive()) { const d = Math.hypot(e.x - P.x, e.z - P.z); if (d < bd) { bd = d; foe = e; } }
        if (foe) {
          const dx = foe.x - P.x, dz = foe.z - P.z, d = Math.hypot(dx, dz) || 1, gap = foe.r + 0.9;
          const to = game.inside(foe.x + dx / d * gap, foe.z + dz / d * gap);
          P.x = to.x; P.z = to.z; P.fx = -dx / d; P.fz = -dz / d;
          zap(ox, oz, P.x, P.z, s.color);
          after(0.05, () => { if (foe.state !== 'dead') { game.hit(foe, dmg * 1.9, [s.element], s.color, {keen:true}); fx.burst(s.element, foe.x, 1, foe.z, 14, 3); } area(s, dmg * 0.6, P.x, P.z, 1.7 * s.size, {time:0.2, quiet:true}); });
        } else {
          for (let k = 0; k < 16; k++) game.move(P, P.fx * 5 / 16, P.fz * 5 / 16);
          zap(ox, oz, P.x, P.z, s.color); area(s, dmg, P.x, P.z, 1.8 * s.size, {time:0.2});
        }
        if (SPLIT(s)) after(0.25, () => { if (!game.dead()) area(s, dmg * 0.8, P.x, P.z, 2.2 * s.size, {time:0.2}); });
      },
      rain(s, dmg) {
        const at = target(7), n = Math.round(12 * (SPLIT(s) ? 1.6 : 1));
        for (let i = 0; i < n; i++) after(i * 0.06, () => {
          const x = at.x + (Math.random() - 0.5) * 3.6, z = at.z + (Math.random() - 0.5) * 3.6;
          const m = mesh(new THREE.ConeGeometry(0.09, 0.6, 5), s.color);
          show(m, 0.2, (o, k) => { o.position.set(x, 5 * (1 - k) + 0.3, z); o.rotation.set(0, 0, Math.PI); });
          after(0.2, () => { area(s, dmg * 0.7, x, z, 0.9 * s.size, {time:0.18, quiet:true}); });
        });
      },
      trap(s, dmg) { shapes.trap({...s, weapon:'sword', size:s.size * 1.1}, dmg); },
      orbit(s, dmg) { shapes.orbit(s, dmg); },
      beam(s, dmg) { const base = Math.atan2(P.fz, P.fx); for (const off of SPLIT(s) ? [-0.3, 0, 0.3] : [0]) ray(s, dmg * 1.3, base + off, 3.6, 0.8 * s.size); },
      totem(s, dmg) { shapes.totem(s, dmg); },
    },
  };""")
rep("      run(1);\n","      run(1);\n",1) if False else None
rep("        shapes[s.shape](s, power * s.dmg * scale);","        (special[s.weapon] && special[s.weapon][s.shape] || shapes[s.shape])(s, power * s.dmg * scale);")
open(root+'engine.js','w',encoding='utf-8').write(s)
