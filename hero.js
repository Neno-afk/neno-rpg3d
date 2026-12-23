import {ELEMENTS} from './parts.js';
import {EVOLUTIONS, ITEMS} from './data.js';
import * as THREE from 'three';
import {clone as cloneSkinned} from './lib/utils/SkeletonUtils.js';
import {P, evoOn, infusion} from './core.js';
import {models, scene, toon} from './scene.js';

/* ---------- الشخصية المودولار ---------- */
export const hero = {root:null, bones:{}, gear:[], mixer:null, actions:{}, current:null, lock:0};

export function buildHero() {
  hero.root = cloneSkinned(models.Knight.scene);
  const meshes = [];
  hero.root.traverse(o => { if (o.isBone) hero.bones[o.name] = o; if (o.isMesh) meshes.push(o); });
  meshes.forEach(m => m.removeFromParent());
  scene.add(hero.root);
  hero.mixer = new THREE.AnimationMixer(hero.root);
  for (const clip of models.Knight.animations) hero.actions[clip.name] = hero.mixer.clipAction(clip);
  dress();
  play('Idle');
}

/* ياخد قطعة من موديل تاني ويركبها على نفس الهيكل */
export function addPart(donor, name) {
  const src = models[donor].scene.getObjectByName(name);
  if (!src) return console.warn('missing part', donor, name);
  const list = [];
  src.traverse(o => { if (o.isMesh) list.push(o); });
  for (const mesh of list) {
    let part;
    if (mesh.isSkinnedMesh) {
      part = new THREE.SkinnedMesh(mesh.geometry, toon(mesh.material));
      mesh.updateWorldMatrix(true, false);
      const bones = mesh.skeleton.bones.map(b => hero.bones[b.name]);
      hero.root.add(part);
      part.position.copy(mesh.position); part.quaternion.copy(mesh.quaternion); part.scale.copy(mesh.scale);
      part.bind(new THREE.Skeleton(bones, mesh.skeleton.boneInverses), mesh.bindMatrix);
    } else {
      // قطعة متعلقة بعضمة: سلاح، خوذة، كاب
      let anchor = mesh, chain = [];
      while (anchor && !anchor.isBone) { chain.unshift(anchor); anchor = anchor.parent; }
      part = new THREE.Mesh(mesh.geometry, toon(mesh.material));
      const local = new THREE.Matrix4();
      for (const node of chain) { node.updateMatrix(); local.multiply(node.matrix); }
      local.decompose(part.position, part.quaternion, part.scale);
      (anchor ? hero.bones[anchor.name] : hero.root).add(part);
    }
    part.castShadow = true; part.frustumCulled = false;
    hero.gear.push(part);
  }
}

export function addBow() {
  const wood = new THREE.MeshToonMaterial({color:'#8a5a2b'}), cord = new THREE.MeshToonMaterial({color:'#f2ead8'}), leather = new THREE.MeshToonMaterial({color:'#4a2f18'});
  const R = 0.8, A = Math.PI * 0.41;
  const arc = new THREE.Mesh(new THREE.TorusGeometry(R, 0.065, 8, 24, A * 2), wood);
  arc.rotation.z = Math.PI / 2 - A; arc.rotation.y = Math.PI / 2;           // البطن ناحية +Y، والأطراف على Z
  const string = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 2 * R * Math.sin(A), 4), cord);
  string.rotation.x = Math.PI / 2; string.position.y = R * Math.cos(A);
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.24, 8), leather);
  grip.rotation.x = Math.PI / 2; grip.position.y = R;
  const bowRoot = new THREE.Group(); bowRoot.add(arc, string, grip); bowRoot.position.y = -R + 0.05;
  const holder = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshToonMaterial({visible:false}));
  holder.add(bowRoot);
  holder.material.dispose = () => { arc.geometry.dispose(); string.geometry.dispose(); grip.geometry.dispose(); wood.dispose(); cord.dispose(); leather.dispose(); };
  (hero.bones['handslotl'] || hero.root).add(holder);
  hero.gear.push(holder);
}

export function dress() {
  for (const g of hero.gear) { g.removeFromParent(); g.material.dispose(); if (g.isSkinnedMesh) g.skeleton.dispose(); }
  hero.gear = [];
  const armor = ITEMS[P.equip.armor || 'cloth'], head = ITEMS[P.equip.head], weapon = ITEMS[P.equip.weapon];
  const body = armor.body;
  for (const n of ['Body','ArmLeft','ArmRight','LegLeft','LegRight']) addPart(body, `${body}_${n}`);
  for (const n of armor.parts || []) addPart(body, n);
  if (head && head.headSwap) addPart(head.from, head.headSwap);
  else addPart('Rogue', 'Rogue_Head');
  if (head) for (const n of head.parts || []) addPart(head.from, n);
  const first = hero.gear.length;
  for (const n of weapon.parts) addPart(weapon.from, n);
  if (weapon.bow) addBow();
  hero.blade = hero.gear.slice(first);
  // السلاح المتطور بينوّر بلون تطوره
  const element = infusion(), evolved = EVOLUTIONS[P.equip.weapon].some(pair => pair.some(o => evoOn(o.id)));
  const glow = element ? ELEMENTS[element].color : evolved ? '#ffd84a' : null;
  if (glow) for (const part of hero.blade) part.material.emissive.set(glow).multiplyScalar(element ? 0.45 : 0.22);
}

export function play(name, once, duration) {
  const next = hero.actions[name];
  if (!next || (hero.current === next && !once)) return;
  next.reset();
  next.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat);
  next.clampWhenFinished = !!once;
  next.setEffectiveTimeScale(duration ? next.getClip().duration / duration : 1);
  if (hero.current && hero.current !== next) { next.crossFadeFrom(hero.current, 0.1, false); }
  next.play();
  hero.current = next;
  hero.lock = once ? (duration || next.getClip().duration) : 0;
}
