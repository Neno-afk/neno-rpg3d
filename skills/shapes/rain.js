// شكل المهارة «rain»: الدالة بتاخد (المهارة، الضرر). الأدوات من K، والأشكال التانية من shapes.
export default function make(K, shapes) {
  const {THREE, ELEMENTS, sound, game, scene, fx, P, add, after, glowMat, mesh, drop, show, ring, cracks, zap, strike, area, linger, target, bolt, ray, SPLIT, fan} = K;
      return function rain(s, dmg) {
        const at = target(9);
        const style = {sword:{n:10, gap:0.09, r:1, spread:2.8, d:1}, axe:{n:3, gap:0.35, r:2.2, spread:2.2, d:2.6}, staff:{n:14, gap:0.13, r:1.2, spread:4, d:0.85}}[s.weapon];
        const count = Math.round(style.n * (SPLIT(s) ? 1.8 : 1));
        for (let i = 0; i < count; i++) after(i * style.gap, () => {
          const enemies = game.alive().filter(e => Math.hypot(e.x - at.x, e.z - at.z) < style.spread + 1);
          const aim = enemies.length && i % 2 === 0 ? enemies[i / 2 % enemies.length] : null;
          const x = aim ? aim.x : at.x + (Math.random() - 0.5) * style.spread * 2, z = aim ? aim.z : at.z + (Math.random() - 0.5) * style.spread * 2;
          const geo = s.weapon === 'axe' ? new THREE.IcosahedronGeometry(0.55 * s.size, 0) : new THREE.ConeGeometry(0.14, s.weapon === 'sword' ? 1.3 : 0.7, 5);
          const m = mesh(geo, s.color);
          show(m, 0.28, (o, k) => { o.position.set(x + (1 - k) * 1.5, 7 * (1 - k) + 0.3, z); o.rotation.z = Math.PI + 0.2; if (s.weapon === 'axe') o.rotation.x = k * 8; });
          after(0.28, () => {
            area(s, dmg * style.d, x, z, style.r * s.size, {time:0.25, quiet:s.weapon !== 'axe'});
            if (s.weapon === 'axe') { cracks(x, z, style.r, s.color); game.shake(0.3); }
            if (i % 4 === 0) linger(s, x, z, style.r * s.size, dmg);
          });
        });
      };
}
