// شكل المهارة «trail»: الدالة بتاخد (المهارة، الضرر). الأدوات من K، والأشكال التانية من shapes.
export default function make(K, shapes) {
  const {THREE, ELEMENTS, sound, game, scene, fx, P, add, after, glowMat, mesh, drop, show, ring, cracks, zap, strike, area, linger, target, bolt, ray, SPLIT, fan} = K;
      return function trail(s, dmg) {
        const life = {sword:3, axe:2.5, staff:4, bow:3, dagger:2}[s.weapon], pts = [];
        let t = life, last = null, tick = 0;
        const place = () => {
          const m = mesh(new THREE.CircleGeometry(0.95 * s.size, 20), s.color, 0.4);
          m.rotation.x = -Math.PI / 2; m.position.set(P.x, 0.07, P.z); pts.push({x:P.x, z:P.z, t:1.7, m}); last = {x:P.x, z:P.z};
        };
        add({update(dt) {
          t -= dt; tick -= dt;
          if (t > 0 && (!last || Math.hypot(P.x - last.x, P.z - last.z) > 0.7)) place();
          for (const p of pts) { p.t -= dt; p.m.material.opacity = 0.4 * Math.min(1, p.t); if (Math.random() < dt * 5) fx.burst(s.element, p.x, 0.2, p.z, 1, 0.5, 0.5); }
          if (tick <= 0) { tick = 0.4; for (const p of pts) if (p.t > 0) for (const e of game.alive()) if (Math.hypot(e.x - p.x, e.z - p.z) < 0.95 * s.size + e.r) strike(s, dmg * 0.3, e, {x:p.x, z:p.z}); }
          for (let i = pts.length - 1; i >= 0; i--) if (pts[i].t <= 0) { drop(pts[i].m); pts.splice(i, 1); }
          return t > 0 || pts.length > 0;
        }, end() { pts.forEach(p => drop(p.m)); }});
      };
}
