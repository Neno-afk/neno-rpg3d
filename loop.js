import {TYPES} from './enemies.js';
import {FIRST_BOSS} from './story.js';
import * as THREE from 'three';
import {$, clamp} from './dom.js';
import {P, SET, buffs, hardness, infusion, save, stat} from './core.js';
import {camera, renderer, scene} from './scene.js';
import {HALF_X, HALF_Z, flames} from './room.js';
import {pvpArrow, pvpUpdate} from './pvp.js';
import {sun} from './scene.js';
import {hero, play} from './hero.js';
import {nextDepth, updateDepth} from './depth.js';
import {autoDrafts, npcUpdate, openReward, talk} from './npc.js';
import {attack, fire, kill, move, updatePickups} from './combat.js';
import {engine, foes, fx} from './systems.js';
import {ST} from './state.js';
import {playFinal} from './storyplay.js';
import {updateAim} from './aim.js';

/* ---------- التحديث ---------- */
export const stick = {id:null, x:0, y:0, ox:0, oy:0};

export const keys = {};

export function update(dt) {
  ST.time += dt;
  if (ST.panel || ST.menuOn || ST.cine) return;
  npcUpdate(dt);
  if (ST.finalT > 0) { ST.finalT -= dt; if (ST.finalT <= 0) playFinal(); }
  if (ST.rewardT > 0) { ST.rewardT -= dt; if (ST.rewardT <= 0) { if (ST.firstBoss) { ST.firstBoss = false; talk(FIRST_BOSS, openReward); } else openReward(); } }
  if (ST.skipFloor) { ST.skipFloor = false; nextDepth(); }
  ST.clockT += dt; for (const b of Object.values(buffs)) b.t -= dt; fire('tick', dt);
  if (!ST.dead) { P.hp = Math.min(stat('hp'), P.hp + stat('hpregen') * dt); for (const e of ST.enemies) if (e.amp > 0) e.amp -= dt; }
  autoDrafts(); if (ST.panel) return;
  P.stats.time += dt; ST.saveT += dt; if (ST.saveT > 15) { ST.saveT = 0; save(); }
  ST.msgT -= dt; if (ST.msgT <= 0) $('msg').textContent = '';
  for (const k in ST.cds) ST.cds[k] = Math.max(0, ST.cds[k] - dt);
  ST.hurtT -= dt; ST.dodgeCd -= dt; ST.frenzyT -= dt; if (ST.frenzyT <= 0) ST.frenzy = 0; ST.dashT -= dt; ST.shake -= dt; hero.lock -= dt;
  if (!ST.dead) {
    P.mp = Math.min(stat('mp'), P.mp + stat('regen') * dt);
    if (ST.attackHeld !== null) attack();
    let mx = stick.x + (keys.ArrowRight || keys.d ? 1 : 0) - (keys.ArrowLeft || keys.a ? 1 : 0);
    let mz = stick.y + (keys.ArrowDown || keys.s ? 1 : 0) - (keys.ArrowUp || keys.w ? 1 : 0);
    const ml = Math.hypot(mx, mz);
    if (ml > 1) { mx /= ml; mz /= ml; }
    ST.moved = ml > 0.12 && ST.dashT <= 0;
    if (ST.dashT > 0) move(P, ST.dash[0] * dt, ST.dash[1] * dt, 0.45);
    else if (ml > 0.12) {
      move(P, mx * stat('speed') * dt, mz * stat('speed') * dt, 0.45);
      P.fx = mx / Math.hypot(mx, mz); P.fz = mz / Math.hypot(mx, mz);
    }
    if (ST.aimDir) { P.fx = ST.aimDir.x; P.fz = ST.aimDir.z; }
    if (hero.lock <= 0) play(ml > 0.12 ? 'Running_A' : 'Idle');
  }
  for (const e of ST.enemies) {
    e.mixer.update(dt);
    if (e.pvp) continue; // الخصم بتحركه رسايل الشبكة (pvp.js)
    // في الصعوبة العالية العدو بيرتاح أقل بين الضربات
    e.t -= e.state === 'rest' ? dt / hardness().rest : dt; e.flash -= dt;
    if (e.state === 'dead') continue;
    for (const [k, s] of Object.entries(e.st)) {
      s.t -= dt;
      if (s.dps) { e.hp -= s.dps * dt; if (e.hp <= 0) { kill(e); break; } }
      if (s.t <= 0) delete e.st[k];
    }
    if (e.state === 'dead') continue;
    if (e.affixes.includes('regen') && !e.st.fire && !e.st.poison) e.hp = Math.min(e.max, e.hp + e.max * (e.boss ? 0.006 : 0.03) * dt);
    foes.update(e, dt, ST.dead);
  }
  ST.enemies = ST.enemies.filter(e => { if (e.state === 'dead' && e.t <= 0) { foes.remove(e); return false; } return true; });
  foes.updateShots(dt);
  if (ST.pvp) pvpUpdate(dt); else updateDepth(dt);
  engine.update(dt);
  updatePickups(dt); updateAim();
  fx.update(dt);
  ST.effects = ST.effects.filter(f => {
    f.life -= dt;
    const k = Math.max(0, f.life / f.max);
    f.mesh.material.opacity = k * 0.85;
    if (f.grow) f.mesh.scale.setScalar(1.05 - k * 0.6);
    f.mesh.rotation.z += f.spin * dt;
    if (f.life > 0) return true;
    scene.remove(f.mesh); f.mesh.geometry.dispose(); f.mesh.material.dispose(); return false;
  });
}

export const v = new THREE.Vector3();

export function project(x, y, z) { v.set(x, y, z).project(camera); return [(v.x + 1) / 2 * ST.W, (1 - v.y) / 2 * ST.H]; }

export const look = new THREE.Vector3(0, 0, 3);

export function render(dt) {
  hero.root.position.set(P.x, 0, P.z);
  const target = Math.atan2(P.fx, P.fz);
  let diff = target - hero.root.rotation.y;
  diff = Math.atan2(Math.sin(diff), Math.cos(diff));
  hero.root.rotation.y += diff * Math.min(1, dt * 18);
  hero.root.visible = !(ST.hurtT > 0 && Math.floor(ST.time * 16) % 2);
  if (!ST.panel) hero.mixer.update(dt);
  const element = !ST.panel && infusion();
  if (element && hero.blade.length && Math.random() < dt * 14) { hero.blade[0].getWorldPosition(v); fx.burst(element, v.x, v.y + 0.25, v.z, 1, 0.5, 0.25); }
  flames.forEach((f, i) => f.scale.set(1, 1 + Math.sin(ST.time * 11 + i * 2) * 0.22, 1));
  const cbx = HALF_X - 5.5, cbz = HALF_Z - 3.5;
  look.x += (clamp(P.x, -cbx, cbx) - look.x) * Math.min(1, dt * 6);
  look.z += (clamp(P.z, -cbz, cbz) - look.z) * Math.min(1, dt * 6);
  { sun.target.position.set(look.x, 0, look.z); sun.position.set(look.x + 6, 14, look.z + 7); sun.target.updateMatrixWorld(); }
  const sx = SET.shake && ST.shake > 0 ? (Math.random() - 0.5) * 0.25 : 0;
  camera.position.set(look.x + sx, 12.2, look.z + 10.6);
  camera.lookAt(look.x + sx, 0.5, look.z - 1);
  camera.updateMatrixWorld();
  for (const e of ST.enemies) {
    e.punch = Math.max(0, (e.punch || 0) - dt);
    const size = e.size, k = e.punch * 1.6;
    e.root.scale.set(size * (1 + k), size * (1 - k * 0.6), size * (1 + k));
    const flash = e.flash > 0 ? 0.8 : 0;
    for (const m of e.mats) m.emissive.setRGB(flash + (e.state === 'windup' ? 0.35 : 0), flash + (e.st.ice ? 0.12 : 0) + (e.st.poison ? 0.22 : 0), flash + (e.st.ice ? 0.3 : 0) + (e.st.void ? 0.28 : 0));
    if (e.state === 'dead') continue;
    const [px, py] = project(e.x, e.h, e.z);
    e.el.style.left = px + 'px'; e.el.style.top = py + 'px';
    e.el.firstChild.style.width = clamp(e.hp / e.max * 100, 0, 100) + '%';
  }
  { // شريط الزعيم فوق في النص
    const bar = $('bossbar'), b = ST.pvp ? null : ST.enemies.find(e => e.boss && !e.summoned && e.state !== 'dead');
    if (bar.hidden === !b) { /* no change */ } else bar.hidden = !b;
    if (b) { $('bossname').textContent = TYPES[b.type].name; bar.querySelector('i').style.width = clamp(b.hp / b.max * 100, 0, 100) + '%'; $('bossph').textContent = b.phase >= 3 ? 'هايج!' : b.phase === 2 ? 'غضبان' : ''; }
  }
  ST.bubbles = ST.bubbles.filter(b => {
    b.t -= dt;
    const o = b.target, dead = o.state === 'dead';
    if (b.t <= 0 || dead) { b.el.remove(); return false; }
    const [px, py] = project(o.x, (o === P ? 3.2 : (o.h || 2) + 0.9), o.z);
    b.el.style.left = px + 'px'; b.el.style.top = py + 'px';
    return true;
  });
  if (ST.pvp) { const o = ST.enemies.find(e => e.pvp); if (o) { const [ax, ay] = project(o.x, 1, o.z); pvpArrow(ax, ay); } }
  ST.numbers = ST.numbers.filter(n => {
    n.life -= dt; n.y += dt * 1.4;
    if (n.life <= 0) { n.el.remove(); return false; }
    const [px, py] = project(n.x, n.y, n.z);
    n.el.style.left = px + 'px'; n.el.style.top = py + 'px';
    return true;
  });
  renderer.render(scene, camera);
}
