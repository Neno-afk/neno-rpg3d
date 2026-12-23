// شكل المهارة «beam»: الدالة بتاخد (المهارة، الضرر). الأدوات من K، والأشكال التانية من shapes.
export default function make(K, shapes) {
  const {THREE, ELEMENTS, sound, game, scene, fx, P, add, after, glowMat, mesh, drop, show, ring, cracks, zap, strike, area, linger, target, bolt, ray, SPLIT, fan} = K;
      return function beam(s, dmg) {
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
      };
}
