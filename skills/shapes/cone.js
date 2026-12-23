// شكل المهارة «cone»: الدالة بتاخد (المهارة، الضرر). الأدوات من K، والأشكال التانية من shapes.
export default function make(K, shapes) {
  const {THREE, ELEMENTS, sound, game, scene, fx, P, add, after, glowMat, mesh, drop, show, ring, cracks, zap, strike, area, linger, target, bolt, ray, SPLIT, fan} = K;
      return function cone(s, dmg) {
        const st = {sword:{len:4.2, arc:90, d:1}, axe:{len:3.6, arc:130, d:1.15}, staff:{len:5, arc:70, d:1}, bow:{len:8, arc:34, d:1}, dagger:{len:2.8, arc:150, d:0.9}}[s.weapon];
        const len = st.len * s.size, half = st.arc * Math.PI / 360, base = Math.atan2(P.fz, P.fx);
        const m = mesh(new THREE.CircleGeometry(len, 24, -base - half, half * 2), s.color, 0.5);
        m.rotation.x = -Math.PI / 2; m.position.set(P.x, 0.12, P.z);
        show(m, 0.3, (o, k) => { o.material.opacity = 0.55 * (1 - k); });
        for (let i = 0; i < 10; i++) { const a = base + (Math.random() - 0.5) * half * 2, r = Math.random() * len; fx.burst(s.element, P.x + Math.cos(a) * r, 0.9, P.z + Math.sin(a) * r, 3, 1.5, 0.3); }
        for (const e of game.alive()) {
          const dx = e.x - P.x, dz = e.z - P.z, d = Math.hypot(dx, dz);
          if (d > len + e.r) continue;
          const diff = Math.abs(Math.atan2(Math.sin(Math.atan2(dz, dx) - base), Math.cos(Math.atan2(dz, dx) - base)));
          if (diff < half + 0.2 || d < 1) strike(s, dmg * st.d, e, {x:P.x, z:P.z});
        }
        linger(s, P.x + Math.cos(base) * len * 0.6, P.z + Math.sin(base) * len * 0.6, 1.5 * s.size, dmg);
      };
}
