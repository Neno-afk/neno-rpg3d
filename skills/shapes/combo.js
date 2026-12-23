// شكل المهارة «combo»: الدالة بتاخد (المهارة، الضرر). الأدوات من K، والأشكال التانية من shapes.
export default function make(K, shapes) {
  const {THREE, ELEMENTS, sound, game, scene, fx, P, add, after, glowMat, mesh, drop, show, ring, cracks, zap, strike, area, linger, target, bolt, ray, SPLIT, fan} = K;
      return function combo(s, dmg) {
        const st = {sword:{n:3, gap:0.16, r:1.9, at:1.6}, axe:{n:3, gap:0.28, r:2.3, at:1.8}, staff:{n:3, gap:0.2, r:1.8, at:2.8}, bow:{n:3, gap:0.14, r:1.4, at:3.6}, dagger:{n:5, gap:0.09, r:1.5, at:1.3}}[s.weapon];
        for (let i = 0; i < st.n; i++) after(i * st.gap, () => {
          if (game.dead()) return;
          const a = Math.atan2(P.fz, P.fx), x = P.x + Math.cos(a) * st.at, z = P.z + Math.sin(a) * st.at;
          area(s, dmg * 1.7 / st.n, x, z, st.r * s.size, {time:0.25, quiet:i % 2 === 1});
        });
      };
}
