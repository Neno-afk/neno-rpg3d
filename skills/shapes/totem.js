// شكل المهارة «totem»: الدالة بتاخد (المهارة، الضرر). الأدوات من K، والأشكال التانية من shapes.
export default function make(K, shapes) {
  const {THREE, ELEMENTS, sound, game, scene, fx, P, add, after, glowMat, mesh, drop, show, ring, cracks, zap, strike, area, linger, target, bolt, ray, SPLIT, fan} = K;
      return function totem(s, dmg) {
        const gap = {sword:0.5, axe:1.15, staff:0.65, bow:0.42, dagger:0.35}[s.weapon];
        for (const [ox, oz] of SPLIT(s) ? [[1.2, 0], [-1.2, 0.8], [-1.2, -0.8]] : [[1.2, 0]]) {
          const p = game.inside(P.x + P.fx * ox - P.fz * oz, P.z + P.fz * ox + P.fx * oz);
          const post = mesh(new THREE.CylinderGeometry(0.14, 0.26, 1, 6), s.color, 0.75), head = mesh(new THREE.OctahedronGeometry(0.34 * s.size), s.color, 0.95);
          post.position.set(p.x, 0.5, p.z);
          let t = 6, wait = 0.3;
          add({update(dt) {
            t -= dt; wait -= dt;
            head.position.set(p.x, 1.4 + Math.sin(t * 4) * 0.1, p.z); head.rotation.y += dt * 5;
            if (Math.random() < dt * 8) fx.burst(s.element, p.x, 1.4, p.z, 1, 0.5, 0.2);
            if (wait <= 0) {
              let foe = null, bd = s.weapon === 'axe' ? 2.4 * s.size : s.weapon === 'dagger' ? 1.9 * s.size : s.weapon === 'bow' ? 10 : 8;
              for (const e of game.alive()) { const d = Math.hypot(e.x - p.x, e.z - p.z) - e.r; if (d < bd) { bd = d; foe = e; } }
              if (foe) {
                wait = gap;
                const angle = Math.atan2(foe.z - p.z, foe.x - p.x);
                if (s.weapon === 'axe') { area(s, dmg * 1.2, p.x, p.z, 2.4 * s.size, {time:0.35}); cracks(p.x, p.z, 2.4 * s.size, s.color); }
                else if (s.weapon === 'staff') bolt(s, dmg * 0.6, angle, {orb:true, homing:true, speed:10, life:1.2, x:p.x, z:p.z});
                else if (s.weapon === 'bow') bolt(s, dmg * 0.6, angle, {arrow:true, wide:0.4, speed:20, life:0.7, x:p.x, z:p.z});
                else if (s.weapon === 'dagger') { area(s, dmg * 0.7, p.x, p.z, 1.9 * s.size, {time:0.2, quiet:true}); }
                else bolt(s, dmg * 0.5, angle, {wide:0.45, speed:13, life:0.65, x:p.x, z:p.z});
              }
            }
            return t > 0 && !game.dead();
          }, end() { drop(post); drop(head); }});
        }
      };
}
