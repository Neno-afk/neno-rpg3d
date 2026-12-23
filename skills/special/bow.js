// خصائص السلاح «bow»: أي شكل مذكور هنا بيتنفذ بطريقة السلاح بدل الطريقة العامة.
export default function make(K, shapes) {
  const {THREE, ELEMENTS, sound, game, scene, fx, P, add, after, glowMat, mesh, drop, show, ring, cracks, zap, strike, area, linger, target, bolt, ray, SPLIT, fan} = K;
  return {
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
  };
}
