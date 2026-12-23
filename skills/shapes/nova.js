// شكل المهارة «nova»: الدالة بتاخد (المهارة، الضرر). الأدوات من K، والأشكال التانية من shapes.
export default function make(K, shapes) {
  const {THREE, ELEMENTS, sound, game, scene, fx, P, add, after, glowMat, mesh, drop, show, ring, cracks, zap, strike, area, linger, target, bolt, ray, SPLIT, fan} = K;
      return function nova(s, dmg) {
        const at = s.weapon === 'staff' ? target(9) : {x:P.x, z:P.z};
        const go = (x, z, radius, d) => {
          area(s, d, x, z, radius);
          if (s.weapon === 'axe') { cracks(x, z, radius, s.color); game.shake(0.35); }
          linger(s, x, z, radius * 0.7, d);
        };
        const radius = (s.weapon === 'staff' ? 2.6 : 3) * s.size;
        if (s.weapon === 'staff') { zap(P.x, P.z, at.x, at.z, s.color); go(at.x, at.z, radius, dmg); }
        else go(at.x, at.z, radius, dmg);
        if (SPLIT(s)) {
          const side = [-P.fz, P.fx];
          for (const k of [-1, 1]) after(0.18, () => go(at.x + side[0] * k * radius, at.z + side[1] * k * radius, radius * 0.6, dmg));
        }
      };
}
