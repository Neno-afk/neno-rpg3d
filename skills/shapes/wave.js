// شكل المهارة «wave»: الدالة بتاخد (المهارة، الضرر). الأدوات من K، والأشكال التانية من shapes.
export default function make(K, shapes) {
  const {THREE, ELEMENTS, sound, game, scene, fx, P, add, after, glowMat, mesh, drop, show, ring, cracks, zap, strike, area, linger, target, bolt, ray, SPLIT, fan} = K;
      return function wave(s, dmg) {
        const base = Math.atan2(P.fz, P.fx);
        for (const off of SPLIT(s) ? [-0.35, 0, 0.35] : [0]) {
          if (s.weapon === 'staff') bolt(s, dmg, base + off * 2, {orb:true, homing:true, speed:8, life:1.6});
          else if (s.weapon === 'axe') bolt(s, dmg, base + off, {wide:1.5 * s.size, speed:7.5, life:1});
          else bolt(s, dmg, base + off, {wide:0.75 * s.size, speed:13, life:0.75});
        }
      };
}
