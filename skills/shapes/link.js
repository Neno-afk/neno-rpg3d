// شكل المهارة «link»: الدالة بتاخد (المهارة، الضرر). الأدوات من K، والأشكال التانية من shapes.
export default function make(K, shapes) {
  const {THREE, ELEMENTS, sound, game, scene, fx, P, add, after, glowMat, mesh, drop, show, ring, cracks, zap, strike, area, linger, target, bolt, ray, SPLIT, fan} = K;
      return function link(s, dmg) {
        const st = {sword:{r0:7, jumps:4, jr:4}, axe:{r0:6, jumps:2, jr:3.5}, staff:{r0:9, jumps:6, jr:5}, bow:{r0:11, jumps:5, jr:6}, dagger:{r0:4, jumps:3, jr:3}}[s.weapon];
        const jumps = st.jumps + (SPLIT(s) ? 2 : 0), hit = new Set();
        let from = {x:P.x, z:P.z}, next = game.alive().map(e => [Math.hypot(e.x - P.x, e.z - P.z), e]).filter(a => a[0] < st.r0).sort((a, b) => a[0] - b[0])[0];
        next = next && next[1];
        for (let i = 0; next && i <= jumps; i++) {
          const target = next, at = from, d = dmg * Math.pow(0.82, i);
          after(i * 0.11, () => { if (game.dead() || target.state === 'dead') return; zap(at.x, at.z, target.x, target.z, s.color); strike(s, d, target, at); });
          hit.add(target); from = {x:target.x, z:target.z};
          next = game.alive().filter(o => !hit.has(o) && Math.hypot(o.x - from.x, o.z - from.z) < st.jr).sort((a, b) => Math.hypot(a.x - from.x, a.z - from.z) - Math.hypot(b.x - from.x, b.z - from.z))[0];
        }
        if (!hit.size) { const a = Math.atan2(P.fz, P.fx); zap(P.x, P.z, P.x + Math.cos(a) * 3, P.z + Math.sin(a) * 3, s.color); }
      };
}
