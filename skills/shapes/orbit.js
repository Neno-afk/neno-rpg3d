// شكل المهارة «orbit»: الدالة بتاخد (المهارة، الضرر). الأدوات من K، والأشكال التانية من shapes.
export default function make(K, shapes) {
  const {THREE, ELEMENTS, sound, game, scene, fx, P, add, after, glowMat, mesh, drop, show, ring, cracks, zap, strike, area, linger, target, bolt, ray, SPLIT, fan} = K;
      return function orbit(s, dmg) {
        const style = {sword:{n:3, r:2.3, speed:5.5, size:0.28}, axe:{n:2, r:2.2, speed:3.2, size:0.55}, staff:{n:4, r:3.1, speed:3.6, size:0.3}, bow:{n:5, r:3.4, speed:4.2, size:0.22}, dagger:{n:2, r:1.8, speed:9, size:0.3}}[s.weapon];
        const count = style.n + (SPLIT(s) ? 2 : 0), radius = style.r * Math.min(1.4, s.size);
        const orbs = Array.from({length:count}, () => mesh(new THREE.IcosahedronGeometry(style.size * s.size, 0), s.color));
        const ready = new Map();
        let t = 4.5, a = 0, drip = 0;
        add({update(dt) {
          t -= dt; a += style.speed * dt; drip -= dt;
          orbs.forEach((o, i) => {
            const reach = 1.3 + (radius - 1.3) * (0.5 - 0.5 * Math.cos(a * 0.8));
            const b = a + i / count * Math.PI * 2, x = P.x + Math.cos(b) * reach, z = P.z + Math.sin(b) * reach;
            o.position.set(x, 1, z); o.rotation.y = b * 2;
            fx.burst(s.element, x, 0.9, z, Math.random() < 0.6 ? 1 : 0, 0.4, 0.1);
            if (drip <= 0) linger(s, x, z, 0.8, dmg);
            for (const e of game.alive()) {
              if ((ready.get(e) || 0) > t - 0.5 && ready.has(e)) continue;
              if (Math.hypot(e.x - x, e.z - z) > e.r + style.size + 0.3) continue;
              ready.set(e, t);
              if (s.runes.includes('pull')) { e.kx = (P.x - e.x) * 2; e.kz = (P.z - e.z) * 2; }
              strike(s, dmg, e, s.runes.includes('pull') ? null : {x:P.x, z:P.z});
            }
          });
          if (drip <= 0) drip = 1.2;
          return t > 0 && !game.dead();
        }, end() { orbs.forEach(drop); }});
      };
}
