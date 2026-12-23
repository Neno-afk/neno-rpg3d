// شكل المهارة «dash»: الدالة بتاخد (المهارة، الضرر). الأدوات من K، والأشكال التانية من shapes.
export default function make(K, shapes) {
  const {THREE, ELEMENTS, sound, game, scene, fx, P, add, after, glowMat, mesh, drop, show, ring, cracks, zap, strike, area, linger, target, bolt, ray, SPLIT, fan} = K;
      return function dash(s, dmg) {
        const ox = P.x, oz = P.z;
        const length = s.weapon === 'staff' ? 5 : s.weapon === 'axe' ? 3.5 : 4.5;
        for (let k = 0; k < 16; k++) game.move(P, P.fx * length / 16, P.fz * length / 16);
        const lx = P.x - ox, lz = P.z - oz, len2 = lx * lx + lz * lz || 1;
        if (s.weapon === 'staff') {
          area(s, dmg, ox, oz, 2 * s.size);
          area(s, dmg, P.x, P.z, 2 * s.size);
        } else {
          for (let k = 0; k <= 10; k++) fx.burst(s.element, ox + lx * k / 10, 0.7, oz + lz * k / 10, 5, 1.2, 0.3);
          if (s.weapon === 'axe') { area(s, dmg, P.x, P.z, 2.8 * s.size); cracks(P.x, P.z, 2.8 * s.size, s.color); game.shake(0.35); }
          else for (const e of game.alive()) {
            const t = Math.max(0, Math.min(1, ((e.x - ox) * lx + (e.z - oz) * lz) / len2));
            if (Math.hypot(e.x - ox - lx * t, e.z - oz - lz * t) < e.r + 0.9 * s.size) strike(s, dmg, e, {x:ox, z:oz});
          }
        }
        zap(ox, oz, P.x, P.z, s.color);
        if (SPLIT(s)) for (const k of [-1, 1]) bolt(s, dmg, Math.atan2(P.fz, P.fx) + k * Math.PI / 2, {wide:0.6, speed:11, life:0.45});
        for (let k = 0; k <= 3; k++) linger(s, ox + lx * k / 3, oz + lz * k / 3, 0.9, dmg * 0.6);
      };
}
