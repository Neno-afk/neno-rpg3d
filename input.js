import {sound} from './fx.js';
import {$, canvas, stage} from './dom.js';
import {SAVE, SET, saveSettings} from './core.js';
import {camera, renderer, sun} from './scene.js';
import {attack, cast, dodge, drink, revive, say} from './combat.js';
import {keys, stick} from './loop.js';
import {openPanel} from './ui.js';
import {fx} from './systems.js';
import {ST} from './state.js';
import {AIM_DEAD, hideAim, showAim} from './aim.js';

/* ---------- اللمس والشاشة ---------- */
/* الجودة: تلقائي بيقلل الدقة والظل لو اللعبة تقيلة */
export const QUALITY = [{ratio:1, shadow:true}, {ratio:0.75, shadow:true}, {ratio:0.6, shadow:false}];

export const MODES = ['auto', 'high', 'low'], MODE_NAMES = {auto:'تلقائي', high:'عالية', low:'خفيفة'};

export function applyQuality() {
  const q = QUALITY[ST.level];
  renderer.setPixelRatio(Math.min((devicePixelRatio || 1) * ST.S, 1.75) * q.ratio);
  renderer.setSize(ST.W, ST.H, false);
  sun.castShadow = q.shadow;
  fx.resize(ST.H * renderer.getPixelRatio());
}

export function measure(dt) {
  if (ST.mode !== 'auto' || document.hidden) return;
  ST.frames++; ST.spent += dt;
  if (ST.spent < 4) return;
  if (ST.frames / ST.spent < 38 && ST.level < 2) { ST.level++; applyQuality(); }
  ST.frames = 0; ST.spent = 0;
}

export function resize() {
  const vw = innerWidth, vh = innerHeight;
  ST.rotated = vh > vw;   // الموبايل بالطول: اللعبة تتلف بالعرض
  const long = Math.max(vw, vh), short = Math.min(vw, vh);
  ST.S = Math.min(short / 420, long / 760);
  ST.W = Math.round(long / ST.S); ST.H = Math.round(short / ST.S);
  stage.style.width = ST.W + 'px'; stage.style.height = ST.H + 'px';
  stage.style.transform = ST.rotated ? `translateX(${vw}px) rotate(90deg) scale(${ST.S})` : `scale(${ST.S})`;
  camera.aspect = ST.W / ST.H; camera.updateProjectionMatrix();
  applyQuality();
  homeJoy();
}

export const local = ev => ST.rotated ? [ev.clientY / ST.S, (innerWidth - ev.clientX) / ST.S] : [ev.clientX / ST.S, ev.clientY / ST.S];

export function homeJoy() { $('joy').style.left = '40px'; $('joy').style.top = (ST.H - 180) + 'px'; $('knob').style.transform = ''; }

/* جلسة التصويب: بتبدأ لما تدوس على زر الضرب/المهارة وبتنتهي لما تسيب */
const aimSess = {pid:null, btn:null, ox:0, oy:0, dir:null};
export function aimReset() { aimSess.pid = null; aimSess.dir = null; ST.aimDir = null; hideAim(); }
export function aimBegin(btn, ev) { const [x, y] = local(ev); Object.assign(aimSess, {pid:ev.pointerId, btn, ox:x, oy:y, dir:null}); }
export function aimMove(ev) {
  if (ev.pointerId !== aimSess.pid) return;
  const [x, y] = local(ev), dx = x - aimSess.ox, dy = y - aimSess.oy, l = Math.hypot(dx, dy);
  if (l < AIM_DEAD) { aimSess.dir = null; ST.aimDir = null; hideAim(); return; }
  aimSess.dir = {x:dx / l, z:dy / l};
  if (aimSess.btn === 'attack') ST.aimDir = aimSess.dir;
  showAim(aimSess.dir, aimSess.btn);
}
export function aimEnd(ev, ok) {
  if (ev.pointerId !== aimSess.pid) return;
  const btn = aimSess.btn, dir = aimSess.dir;
  aimReset();
  if (ok && btn !== 'attack') { ST.aimDir = dir; cast(+btn.slice(1)); ST.aimDir = null; }
}
export function release() { stick.id = null; stick.x = stick.y = 0; ST.attackHeld = null; aimReset(); homeJoy(); }

export const up = ev => { if (ev.pointerId === stick.id) { stick.id = null; stick.x = stick.y = 0; homeJoy(); } if (ev.pointerId === ST.attackHeld) ST.attackHeld = null; };

export const press = (id, fn) => $(id).addEventListener('pointerdown', ev => { ev.preventDefault(); fn(ev); });

export function setQuality(m) {
  ST.mode = m; ST.level = ST.mode === 'low' ? 2 : 0; ST.frames = ST.spent = 0;
  $('quality').textContent = 'جودة: ' + MODE_NAMES[ST.mode];
  try { localStorage.setItem(SAVE + '-quality', ST.mode); } catch (e) {}
  applyQuality();
}

/* ملء الشاشة: بيشتغل لو المتصفح/الصفحة بتسمح، وإلا بنقول للاعب إزاي يفتحها */
export const FS = {
  el: () => document.fullscreenElement || document.webkitFullscreenElement,
  can: () => !!(document.fullscreenEnabled || document.webkitFullscreenEnabled),
  async toggle() {
    const root = document.documentElement;
    try {
      if (FS.el()) await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else if (FS.can()) {
        await (root.requestFullscreen || root.webkitRequestFullscreen).call(root);
        try { await screen.orientation.lock('landscape'); } catch (e) {}
      } else say('ملء الشاشة مقفول في الصفحة دي. افتح اللعبة في تبويب لوحدها أو ثبّتها على الشاشة الرئيسية.');
    } catch (e) { say('المتصفح رفض ملء الشاشة.'); }
  },
  sync() { const b = $('fs'); if (b) b.textContent = FS.el() ? '✕' : '⛶'; },
};

export function applySound() { if (sound.muted !== SET.muted) sound.toggle(); $('mute').textContent = SET.muted ? 'صوت: لأ' : 'صوت: آه'; }

export function bind_input() {
  try { const m = localStorage.getItem(SAVE + '-quality'); if (MODES.includes(m)) ST.mode = m; } catch (e) {}
  if (ST.mode === 'low') ST.level = 2;
  canvas.addEventListener('pointerdown', ev => {
    const [x, y] = local(ev);
    if (stick.id !== null || x > ST.W * 0.45 || y < 140 || ST.dead) return;
    stick.id = ev.pointerId; stick.ox = x; stick.oy = y;
    $('joy').style.left = (x - 68) + 'px'; $('joy').style.top = (y - 68) + 'px';
    try { canvas.setPointerCapture(ev.pointerId); } catch (e) {}
  });
  canvas.addEventListener('pointermove', ev => {
    if (ev.pointerId !== stick.id) return;
    const [x, y] = local(ev);
    let dx = (x - stick.ox) / 50, dy = (y - stick.oy) / 50;
    const l = Math.hypot(dx, dy);
    if (l > 1) { dx /= l; dy /= l; }
    stick.x = dx; stick.y = dy;
    $('knob').style.transform = `translate(${dx * 44}px,${dy * 44}px)`;
  });
  addEventListener('pointerup', ev => { up(ev); aimEnd(ev, true); });
  addEventListener('pointercancel', ev => { up(ev); aimEnd(ev, false); });
  addEventListener('pointermove', aimMove);
  press('attack', ev => { ST.attackHeld = ev.pointerId; aimBegin('attack', ev); attack(); });
  /* المهارة بتنطلق لما تسيب الزر: دوسة = تصويب تلقائي، سحب = اتجاه من اختيارك */
  [0, 1, 2].forEach(i => press('s' + i, ev => aimBegin('s' + i, ev)));
  press('dodge', dodge);
  press('potion', drink);
  $('revive').addEventListener('click', revive);
  document.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => openPanel(b.dataset.tab)));
  addEventListener('keydown', e => { keys[e.key] = true; if (e.key === ' ') attack(); if (['1','2','3'].includes(e.key)) cast(+e.key - 1); });
  addEventListener('keyup', e => { delete keys[e.key]; });
  addEventListener('blur', () => { release(); for (const k in keys) delete keys[k]; });
  stage.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('resize', resize);
  $('quality').textContent = 'جودة: ' + MODE_NAMES[ST.mode];
  $('quality').addEventListener('click', () => setQuality(MODES[(MODES.indexOf(ST.mode) + 1) % MODES.length]));
  document.addEventListener('fullscreenchange', FS.sync); document.addEventListener('webkitfullscreenchange', FS.sync);
  $('fs').addEventListener('click', e => { e.stopPropagation(); FS.toggle(); });
  $('pause').addEventListener('click', () => openPanel('menu'));
  document.addEventListener('visibilitychange', () => { if (document.hidden && !ST.panel && !ST.menuOn && !ST.cine && !ST.dead && !ST.pvp) openPanel('menu'); });
  addEventListener('pointerdown', () => sound.unlock(), true);
  $('mute').addEventListener('click', () => { SET.muted = !SET.muted; applySound(); saveSettings(); });
}
