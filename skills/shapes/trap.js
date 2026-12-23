// شكل المهارة «trap»: الدالة بتاخد (المهارة، الضرر). الأدوات من K، والأشكال التانية من shapes.
export default function make(K, shapes) {
  const {THREE, ELEMENTS, sound, game, scene, fx, P, add, after, glowMat, mesh, drop, show, ring, cracks, zap, strike, area, linger, target, bolt, ray, SPLIT, fan} = K;
      return function trap(s, dmg) {
        const style = {sword:{r:2.4, throw:false}, axe:{r:3.4, throw:false}, staff:{r:2.6, throw:true}}[s.weapon];
        const at = style.throw ? target(9) : {x:P.x, z:P.z};
        const spots = SPLIT(s) ? [[0, 0], [1.8, 0.8], [-1.8, 0.8]] : [[0, 0]];
        for (const [dx, dz] of spots) {
          const p = game.inside(at.x + dx, at.z + dz), radius = style.r * s.size;
          const m = mesh(new THREE.OctahedronGeometry(s.weapon === 'axe' ? 0.55 : 0.35), s.color);
          let t = 10, arm = 0.45, fired = false;
          add({update(dt) {
            t -= dt; arm -= dt;
            m.position.set(p.x, 0.5 + Math.sin(t * 6) * 0.1, p.z); m.rotation.y += dt * 4;
            if (Math.random() < dt * 8) fx.burst(s.element, p.x, 0.2, p.z, 1, 0.3, 0.6);
            if (s.runes.includes('pull')) for (const e of game.alive()) { const d = Math.hypot(p.x - e.x, p.z - e.z); if (d < 4 && d > 0.3) game.move(e, (p.x - e.x) / d * 1.2 * dt, (p.z - e.z) / d * 1.2 * dt); }
            fired = arm <= 0 && game.alive().some(e => Math.hypot(e.x - p.x, e.z - p.z) < 1.2 + e.r);
            if (!fired && t > 0) return true;
            area(s, dmg, p.x, p.z, radius); linger(s, p.x, p.z, radius * 0.7, dmg); game.shake(0.2);
            return false;
          }, end() { drop(m); }});
        }
      };
}
