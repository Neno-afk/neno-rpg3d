import {GLTFLoader} from './lib/loaders/GLTFLoader.js';
import * as THREE from 'three';
import {canvas} from './dom.js';

/* ---------- المشهد ---------- */
export const renderer = new THREE.WebGLRenderer({canvas, antialias:true, powerPreference:'high-performance'});

export const scene = new THREE.Scene();

export const camera = new THREE.PerspectiveCamera(34, 2, 0.5, 120);

export const sun = new THREE.DirectionalLight('#fff1d8', 1.9);

export const gradient = new THREE.DataTexture(new Uint8Array([110, 180, 255]), 3, 1, THREE.RedFormat);

export const nearest = t => { if (t) { t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; } return t; };

export const toon = src => new THREE.MeshToonMaterial({map:nearest(src.map), color:src.color, gradientMap:gradient});

export function toonify(root) {
  root.traverse(o => {
    if (!o.isMesh) return;
    o.material = toon(o.material); o.castShadow = true; o.receiveShadow = false; o.frustumCulled = false;
  });
}

/* ---------- تحميل الموديلات ---------- */
export const models = {};

export async function load() {
  const res = await fetch('./assets.json');
  if (!res.ok) throw new Error('assets ' + res.status);
  const packed = await res.json();
  // تحميل التكستشر من عنصر صورة عادي، عشان يشتغل جوه الصفحة المعزولة
  self.createImageBitmap = undefined;
  const loader = new GLTFLoader();
  await Promise.all(Object.entries(packed).map(async ([name, b64]) => {
    const bytes = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
    models[name] = await loader.parseAsync(bytes.buffer, '');
  }));
}

export function bind_scene() {
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  scene.background = new THREE.Color('#12131f');
  scene.add(new THREE.HemisphereLight('#cfd8ff', '#4a3b55', 1.35));
  sun.position.set(6, 14, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, {left:-13, right:13, top:13, bottom:-13, near:2, far:34});
  sun.shadow.bias = -0.0015;
  scene.add(sun); scene.add(sun.target);
  gradient.needsUpdate = true;
}
