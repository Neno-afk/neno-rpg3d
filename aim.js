// التصويب بالضغط والسحب: اسحب من زر الضرب أو المهارة في الاتجاه اللي عايزه، وسيب عشان تضرب.
// دوسة من غير سحب = تصويب تلقائي على أقرب عدو. خط ذهبي على الأرض بيوضح الاتجاه.
import * as THREE from 'three';
import {ITEMS} from './data.js';
import {P} from './core.js';
import {scene} from './scene.js';
import {ST} from './state.js';

export const AIM_DEAD = 26; // أقل سحب (بكسل) يتحسب تصويب يدوي

let marker = null, len = 8;

function make() {
  const g = new THREE.Group(), geo = new THREE.PlaneGeometry(1, 0.22); geo.translate(0.5, 0, 0);
  const line = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({color:'#ffd84a', transparent:true, opacity:0.55, depthWrite:false, side:THREE.DoubleSide}));
  line.rotation.x = -Math.PI / 2; g.add(line);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.8, 3), line.material);
  tip.rotation.set(0, 0, -Math.PI / 2); tip.rotation.order = 'ZYX'; tip.position.y = 0.05; g.add(tip);
  g.userData = {line, tip}; g.visible = false; scene.add(g); return g;
}

/* طول الخط: مدى الضربة للسلاح، أو 8 للمهارة */
export const aimLength = btn => btn === 'attack' ? ITEMS[P.equip.weapon].reach + (ITEMS[P.equip.weapon].bow ? 8 : 1.5) : 8;

export function showAim(dir, btn) {
  if (!marker) marker = make();
  len = aimLength(btn); ST.aimShow = dir; marker.visible = true; updateAim();
}

export function hideAim() { ST.aimShow = null; if (marker) marker.visible = false; }

/* بيتنادى كل إطار: الخط بيمشي مع اللاعب */
export function updateAim() {
  if (!marker || !ST.aimShow) return;
  marker.position.set(P.x, 0.16, P.z);
  marker.rotation.y = -Math.atan2(ST.aimShow.z, ST.aimShow.x);
  marker.userData.line.scale.x = len - 0.6; marker.userData.tip.position.x = len - 0.3;
}
