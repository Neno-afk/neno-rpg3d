// خصائص السلاح «dagger»: أي شكل مذكور هنا بيتنفذ بطريقة السلاح بدل الطريقة العامة.
export default function make(K, shapes) {
  const {THREE, ELEMENTS, sound, game, scene, fx, P, add, after, glowMat, mesh, drop, show, ring, cracks, zap, strike, area, linger, target, bolt, ray, SPLIT, fan} = K;
  return {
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
          after(0.05, () => { if (foe.state !== 'dead') { game.hit(foe, dmg * 1.9, s.elements, s.color, {keen:true}); fx.burst(s.element, foe.x, 1, foe.z, 14, 3); } area(s, dmg * 0.6, P.x, P.z, 1.7 * s.size, {time:0.2, quiet:true}); });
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
  };
}
