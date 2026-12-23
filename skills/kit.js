// أدوات مشتركة لكل المهارات (مؤثرات، ضرر، مقذوفات). الأشكال في shapes/ والأسلحة في special/ بتستخدمها عن طريق K.
import * as THREE from 'three';
import {ELEMENTS} from '../parts.js';
import {sound} from '../fx.js';

export function createKit(game) {
  const {scene, fx, P} = game;
  let actors = [], timers = [];
  const add = a => actors.push(a);

  const after = (t, fn) => timers.push({t, fn});
  const glowMat = (color, opacity = 0.85) => new THREE.MeshBasicMaterial({color, transparent:true, opacity, side:THREE.DoubleSide, depthWrite:false});
  function mesh(geo, color, opacity) { const m = new THREE.Mesh(geo, glowMat(color, opacity)); scene.add(m); return m; }
  function drop(m) { scene.remove(m); m.geometry.dispose(); m.material.dispose(); }
  /* مؤثر بيعيش مدة: step(k) بياخد من 0 لـ 1 */
  function show(m, time, step) {
    let t = 0;
    add({update(dt) { t += dt; const k = Math.min(1, t / time); step(m, k); return k < 1; }, end() { drop(m); }});
    step(m, 0);
  }
  function ring(x, z, radius, color, time = 0.55) {
    const m = mesh(new THREE.RingGeometry(0.6, 1, 40), color);
    m.rotation.x = -Math.PI / 2; m.position.set(x, 0.1, z);
    show(m, time, (o, k) => { o.scale.setScalar(radius * (0.25 + 0.75 * Math.sqrt(k))); o.material.opacity = 0.95 * (1 - k * k); });
    const disc = mesh(new THREE.CircleGeometry(radius, 32), color, 0.35);
    disc.rotation.x = -Math.PI / 2; disc.position.set(x, 0.08, z);
    show(disc, time * 0.8, (o, k) => { o.material.opacity = 0.35 * (1 - k); });
  }
  function cracks(x, z, radius, color) {
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * Math.PI * 2 + Math.random() * 0.5, len = radius * (0.6 + Math.random() * 0.5);
      const m = mesh(new THREE.PlaneGeometry(len, 0.14), color);
      m.rotation.set(-Math.PI / 2, 0, -a); m.position.set(x + Math.cos(a) * len / 2, 0.06, z + Math.sin(a) * len / 2);
      show(m, 0.8, (o, k) => { o.material.opacity = 1 - k * k; });
    }
  }
  function zap(x1, z1, x2, z2, color) {
    const pts = [];
    for (let i = 0; i <= 8; i++) pts.push(new THREE.Vector3(x1 + (x2 - x1) * i / 8 + (i % 8 ? (Math.random() - 0.5) * 0.6 : 0), 0.9 + (i % 8 ? (Math.random() - 0.5) * 0.7 : 0), z1 + (z2 - z1) * i / 8 + (i % 8 ? (Math.random() - 0.5) * 0.6 : 0)));
    const m = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0), 16, 0.06, 4), color);
    show(m, 0.18, (o, k) => { o.material.opacity = 1 - k; });
  }

  /* ضربة على عدو بكل تأثيرات الرونات */
  function strike(s, dmg, e, from) {
    if (s.runes.includes('reap') && e.hp < e.max * 0.4) dmg *= 1.5;
    if (s.runes.includes('drain')) game.mana(2);
    game.hit(e, dmg, s.plain ? [] : s.elements, s.color, {keen:s.runes.includes('keen')});
    fx.burst(s.element, e.x, 1, e.z, 7, 3);
    sound.impact(s.element);
    if (s.runes.includes('vamp')) game.heal(dmg * 0.12);
    if (s.runes.includes('knock') && from) {
      const d = Math.hypot(e.x - from.x, e.z - from.z) || 1;
      e.kx = (e.x - from.x) / d * 14; e.kz = (e.z - from.z) / d * 14;
    }
    if (s.elements.includes('volt') && !s.plain && from) {
      const other = game.alive().find(o => o !== e && Math.hypot(o.x - e.x, o.z - e.z) < 3);
      if (other) { zap(e.x, e.z, other.x, other.z, s.color); game.hit(other, dmg * 0.35, ['volt'], s.color); }
    }
    if (s.runes.includes('stun')) e.st.volt = {t:0.9};
    if (s.runes.includes('slow')) e.st.slow = {t:2.5};
    if (s.runes.includes('shield')) game.shield(Math.max(2, dmg * 0.08));
    if (s.runes.includes('chain')) {
      const next = game.alive().find(o => o !== e && Math.hypot(o.x - e.x, o.z - e.z) < 4.5);
      if (next) { zap(e.x, e.z, next.x, next.z, s.color); game.hit(next, dmg * 0.4, s.elements, s.color); }
    }
    if (e.state === 'dead' && s.runes.includes('boom') && !e.exploded) {
      e.exploded = true;
      after(0.08, () => area(s, dmg * 0.7, e.x, e.z, 2.6, {quiet:true}));
    }
  }
  /* ضرر في دايرة + شكلها */
  function area(s, dmg, x, z, radius, opt = {}) {
    ring(x, z, radius, s.color, opt.time);
    fx.circle(s.element, x, z, radius * 0.8, Math.round(12 + radius * 4));
    if (!opt.quiet) fx.burst(s.element, x, 0.6, z, Math.round(10 + radius * 5), radius * 1.4, radius * 0.4);
    for (const e of game.alive()) {
      if (Math.hypot(e.x - x, e.z - z) > radius + e.r) continue;
      if (s.runes.includes('pull') && !s.runes.includes('knock')) { e.kx = (x - e.x) * 5; e.kz = (z - e.z) * 5; }
      strike(s, dmg, e, s.runes.includes('pull') ? null : {x, z});
    }
  }
  /* أثر باقي على الأرض */
  function linger(s, x, z, radius, dmg) {
    if (!s.runes.includes('linger')) return;
    const m = mesh(new THREE.CircleGeometry(radius, 28), s.color, 0.3);
    m.rotation.x = -Math.PI / 2; m.position.set(x, 0.05, z);
    let t = 2.5, tick = 0.5;
    add({update(dt) {
      t -= dt; tick -= dt;
      m.material.opacity = 0.3 * Math.min(1, t);
      if (Math.random() < dt * 14) fx.burst(s.element, x, 0.15, z, 2, 0.5, radius);
      if (tick <= 0) { tick = 0.5; for (const e of game.alive()) if (Math.hypot(e.x - x, e.z - z) < radius + e.r) game.hit(e, dmg * 0.2, s.elements, s.color); }
      return t > 0;
    }, end() { drop(m); }});
  }
  function target(range) {
    const list = game.alive().map(e => [Math.hypot(e.x - P.x, e.z - P.z), e]).filter(a => a[0] < range).sort((a, b) => a[0] - b[0]);
    return list.length ? {x:list[0][1].x, z:list[0][1].z} : game.inside(P.x + P.fx * 4, P.z + P.fz * 4);
  }

  /* مقذوف: بيخترق، أو بينفجر، أو بيطارد */
  function bolt(s, dmg, angle, opt) {
    opt = {...opt};
    if (s.runes.includes('homing')) opt.homing = true;
    if (s.runes.includes('pierce') && !opt.orb) opt.stop = false;
    const wide = opt.wide, geo = opt.arrow ? new THREE.ConeGeometry(0.13 * (opt.thin || 1), 1.15 * (opt.thin ? 0.6 : 1), 5) : opt.orb ? new THREE.IcosahedronGeometry(0.35 * s.size, 0) : new THREE.TorusGeometry(wide, wide * 0.16, 6, 24, Math.PI * 0.8);
    const m = mesh(geo, s.color);
    let x = opt.x === undefined ? P.x : opt.x, z = opt.z === undefined ? P.z : opt.z, a = angle, life = opt.life;
    const done = new Set();
    const boom = () => { area(s, dmg, x, z, 2 * s.size); linger(s, x, z, 1.6 * s.size, dmg); };
    add({update(dt) {
      life -= dt;
      if (opt.homing) {
        let best = null, bd = 6;
        for (const e of game.alive()) { const d = Math.hypot(e.x - x, e.z - z); if (d < bd) { bd = d; best = e; } }
        if (best) { const want = Math.atan2(best.z - z, best.x - x), diff = Math.atan2(Math.sin(want - a), Math.cos(want - a)); a += diff * Math.min(1, dt * 6); }
      }
      x += Math.cos(a) * opt.speed * dt; z += Math.sin(a) * opt.speed * dt;
      m.position.set(x, 1, z);
      if (opt.arrow) m.rotation.set(0, -a, -Math.PI / 2); else if (opt.orb) m.rotation.x += dt * 9; else m.rotation.set(-Math.PI / 2, 0, -a - Math.PI * 0.4);
      if (!opt.arrow || Math.random() < 0.5) fx.burst(s.element, x, 0.9, z, opt.arrow ? 1 : 2, 0.8, opt.orb ? 0.2 : wide * 0.7);
      for (const e of game.alive()) {
        if (done.has(e) || Math.hypot(e.x - x, e.z - z) > e.r + (opt.orb ? 0.5 : wide)) continue;
        done.add(e);
        if (opt.orb) { boom(); return false; }
        strike(s, dmg, e, {x:P.x, z:P.z});
        if (opt.stop) { life = 0; break; }
      }
      const lim = game.bounds ? game.bounds() : [10, 8], out = Math.abs(x) > lim[0] || Math.abs(z) > lim[1];
      if (life > 0 && !out) return true;
      if (opt.orb) boom(); else if (!opt.arrow) linger(s, x, z, 1.4 * s.size, dmg);
      return false;
    }, end() { drop(m); }});
  }

  /* خط ضرر من اللاعب في اتجاه معين */
  function ray(s, dmg, angle, length, width) {
    const dx = Math.cos(angle), dz = Math.sin(angle), x = P.x, z = P.z;
    for (const [w, color, opacity] of [[width * 1.8, s.color, 0.6], [width * 0.6, '#ffffff', 0.9]]) {
      const m = mesh(new THREE.PlaneGeometry(length, w), color, opacity);
      m.rotation.set(-Math.PI / 2, 0, -angle); m.position.set(x + dx * length / 2, 0.9, z + dz * length / 2);
      show(m, 0.24, (o, k) => { o.material.opacity = opacity * (1 - k); o.scale.y = 1 - k * 0.6; });
    }
    for (let i = 1; i <= 6; i++) fx.burst(s.element, x + dx * length * i / 6, 0.9, z + dz * length * i / 6, 3, 1.5, width / 2);
    for (const e of game.alive()) {
      const t = (e.x - x) * dx + (e.z - z) * dz;
      if (t > -0.3 && t < length + e.r && Math.abs((e.x - x) * dz - (e.z - z) * dx) < e.r + width) strike(s, dmg, e, {x, z});
    }
  }
  const SPLIT = s => s.runes.includes('split');
  /* القوس والخناجر: كل شكل مهارة بيتصرف بطريقته */
  const fan = (s, dmg, base, n, spread, opt) => { for (let i = 0; i < n; i++) bolt(s, dmg, base + (n > 1 ? (i / (n - 1) - 0.5) * spread : 0), opt); };
  return {
    THREE, ELEMENTS, sound, game, scene, fx, P, add,
    after, glowMat, mesh, drop, show, ring, cracks, zap, strike, area, linger, target, bolt, ray, SPLIT, fan,
    /* دورة الحياة بتتنادى من المحرك */
    step(dt) {
      const due = [];
      timers = timers.filter(x => (x.t -= dt) > 0 || (due.push(x), false));
      due.forEach(x => x.fn());
      const current = actors; actors = [];
      const kept = current.filter(a => a.update(dt) || (a.end(), false));
      actors = kept.concat(actors);
    },
    reset() { actors.forEach(a => a.end()); actors = []; timers = []; },
    count() { return actors.length; },
  };
}
