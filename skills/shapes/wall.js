// شكل المهارة «wall»: الدالة بتاخد (المهارة، الضرر). الأدوات من K، والأشكال التانية من shapes.
export default function make(K, shapes) {
  const {THREE, ELEMENTS, sound, game, scene, fx, P, add, after, glowMat, mesh, drop, show, ring, cracks, zap, strike, area, linger, target, bolt, ray, SPLIT, fan} = K;
      return function wall(s, dmg) {
        const st = {sword:{dist:3.2, len:4.5}, axe:{dist:3.2, len:6}, staff:{dist:5.5, len:5}, bow:{dist:4.5, len:7}, dagger:{dist:2.6, len:3.5}}[s.weapon];
        const a = Math.atan2(P.fz, P.fx), len = st.len * s.size, g = game.inside(P.x + Math.cos(a) * st.dist, P.z + Math.sin(a) * st.dist);
        const perp = a + Math.PI / 2, n = Math.max(3, Math.round(len / 0.9)), w = len / n;
        /* حائط حقيقي: قطع بتطلع من الأرض وبتسد الطريق قدام الأعداء واللاعب */
        const blocks = [], undo = [];
        for (let i = 0; i < n; i++) {
          const k = (i + 0.5) / n * len - len / 2, x = g.x + Math.cos(perp) * k, z = g.z + Math.sin(perp) * k;
          const m = mesh(new THREE.BoxGeometry(w * 0.96, 1, 0.75), i % 2 ? s.color : ELEMENTS[s.element].alt, 0.85);
          m.rotation.y = -perp; m.position.set(x, 0, z);
          blocks.push({m, h:1.5 + Math.random() * 0.7, x, z});
          if (Math.hypot(x - P.x, z - P.z) > 1.4) undo.push(game.solid(x, z, 0.62));
          fx.burst(s.element, x, 0.2, z, 4, 1.5, 0.4);
        }
        let t = 3.4, tick = 0.2;
        add({update(dt) {
          t -= dt; tick -= dt;
          const up = Math.min(1, (3.4 - t) / 0.25), down = Math.min(1, t / 0.3), grow = Math.min(up, down);
          for (const b of blocks) { b.m.scale.y = Math.max(0.01, b.h * grow); b.m.position.y = b.m.scale.y / 2; b.m.material.opacity = 0.85 * Math.min(1, t * 2); if (Math.random() < dt * 3) fx.burst(s.element, b.x, b.h, b.z, 1, 0.6, 0.3); }
          if (tick <= 0) {
            tick = 0.4;
            for (const e of game.alive()) {
              const dx = e.x - g.x, dz = e.z - g.z, along = dx * Math.cos(perp) + dz * Math.sin(perp), across = -dx * Math.sin(perp) + dz * Math.cos(perp);
              if (Math.abs(along) < len / 2 + e.r && Math.abs(across) < 1.1 + e.r) strike(s, dmg * 0.33, e, {x:g.x - Math.cos(a), z:g.z - Math.sin(a)});
            }
          }
          return t > 0;
        }, end() { undo.forEach(f => f()); blocks.forEach(b => drop(b.m)); }});
      };
}
