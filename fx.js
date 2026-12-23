// المؤثرات: جزيئات بحد أقصى ثابت + أصوات متولدة بالكود.
import * as THREE from 'three';
import {ELEMENTS} from './parts.js';

const MAX = 700;

function makeSystem(scene, additive) {
  const geo = new THREE.BufferGeometry();
  const attr = n => { const a = new THREE.BufferAttribute(new Float32Array(MAX * n), n); a.setUsage(THREE.DynamicDrawUsage); return a; };
  const pos = attr(3), col = attr(3), info = attr(3);   // info: الحجم، الشفافية، الشكل
  geo.setAttribute('position', pos); geo.setAttribute('tint', col); geo.setAttribute('info', info);
  const mat = new THREE.ShaderMaterial({
    transparent:true, depthWrite:false, blending:additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    uniforms:{scale:{value:300}},
    vertexShader:`attribute vec3 tint; attribute vec3 info; uniform float scale; varying vec3 c; varying vec2 f;
      void main(){ c=tint; f=info.yz; vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv; gl_PointSize=info.x*scale/-mv.z; }`,
    fragmentShader:`varying vec3 c; varying vec2 f;
      void main(){ vec2 p=gl_PointCoord*2.-1.; float m=f.y, a;
        if(m<.5) a=smoothstep(1.,.2,length(p));
        else if(m<1.5) a=step(abs(p.x)*1.7+abs(p.y),1.);
        else if(m<2.5) a=max(step(abs(p.x),.16)*step(abs(p.y),1.), step(abs(p.y),.16)*step(abs(p.x),.7));
        else a=step(length(p),1.)*(step(.6,length(p))+.3*step(length(p),.6));
        if(a*f.x<.02) discard; gl_FragColor=vec4(c,a*f.x); }`,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  scene.add(points);
  const list = Array.from({length:MAX}, () => ({life:0}));
  let next = 0;
  return {
    mat,
    add(p) { list[next] = p; next = (next + 1) % MAX; },
    update(dt) {
      for (let i = 0; i < MAX; i++) {
        const p = list[i];
        if (p.life > 0) {
          p.life -= dt;
          const slow = Math.max(0, 1 - p.drag * dt);
          p.vx *= slow; p.vz *= slow; p.vy = p.vy * slow + p.up * dt;
          p.x += p.vx * dt; p.y = Math.max(0.05, p.y + p.vy * dt); p.z += p.vz * dt;
          const k = Math.max(0, p.life / p.max);
          pos.setXYZ(i, p.x, p.y, p.z); col.setXYZ(i, p.r, p.g, p.b); info.setXYZ(i, p.size * (0.4 + 0.6 * k), Math.min(1, k * 1.6), p.mask);
        } else info.setXYZ(i, 0, 0, 0);
      }
      pos.needsUpdate = col.needsUpdate = info.needsUpdate = true;
    },
  };
}

export function createFx(scene) {
  const glow = makeSystem(scene, true), solid = makeSystem(scene, false);
  const color = new THREE.Color();
  /* دفعة جزيئات من نقطة. spread: سرعة الانتشار، radius: منطقة البداية */
  function burst(element, x, y, z, count, spread = 3, radius = 0.2) {
    const e = ELEMENTS[element], system = e.glow ? glow : solid;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2, s = spread * (0.35 + Math.random() * 0.65), r = radius * Math.sqrt(Math.random());
      color.set(Math.random() < 0.35 ? e.alt : e.color);
      const life = 0.35 + Math.random() * 0.55;
      system.add({x:x + Math.cos(a) * r, y:y + Math.random() * 0.3, z:z + Math.sin(a) * r,
        vx:Math.cos(a) * s, vy:Math.random() * spread * 0.5, vz:Math.sin(a) * s, up:e.up, drag:e.drag,
        r:color.r, g:color.g, b:color.b, size:e.size * (0.28 + Math.random() * 0.26), mask:e.mask, life, max:life});
    }
  }
  /* حلقة جزيئات على محيط دايرة */
  function circle(element, x, z, radius, count) {
    for (let i = 0; i < count; i++) {
      const a = i / count * Math.PI * 2;
      burst(element, x + Math.cos(a) * radius, 0.3, z + Math.sin(a) * radius, 1, 0.8, 0.15);
    }
  }
  return {
    burst, circle,
    update(dt) { glow.update(dt); solid.update(dt); },
    resize(h) { glow.mat.uniforms.scale.value = solid.mat.uniforms.scale.value = h * 1.6; },
  };
}

/* ---------- الصوت ---------- */
let audio = null, muted = false, lastAt = {};
export const sound = {
  get muted() { return muted; },
  toggle() { muted = !muted; return muted; },
  unlock() { try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch (e) {} },
  /* نغمة قصيرة بتنزل أو تطلع */
  tone(type, from, to, time = 0.15, volume = 0.12) {
    if (muted || !audio || audio.state !== 'running') return;
    const id = type + from, now = audio.currentTime;
    if (now - (lastAt[id] || 0) < 0.05) return;
    lastAt[id] = now;
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = type; o.frequency.setValueAtTime(from, now); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), now + time);
    g.gain.setValueAtTime(volume, now); g.gain.exponentialRampToValueAtTime(0.001, now + time);
    o.connect(g).connect(audio.destination); o.start(now); o.stop(now + time);
  },
  cast(element) { const e = ELEMENTS[element]; this.tone(e.wave, e.freq * 2, e.freq * 0.6, 0.25, 0.1); },
  impact(element) { const e = ELEMENTS[element]; this.tone(e.wave, e.freq, e.freq * 0.4, 0.12, 0.08); },
  hit() { this.tone('square', 180, 60, 0.08, 0.07); },
  swing() { this.tone('triangle', 320, 120, 0.09, 0.06); },
  death() { this.tone('sawtooth', 220, 40, 0.35, 0.09); },
  loot() { this.tone('triangle', 660, 1320, 0.3, 0.12); },
};
