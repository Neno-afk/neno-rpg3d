// ساحة اللعب ضد صاحبك: أكبر من الغرفة العادية، ديكورها صناديق وبراميل صغيرة بس (متماثلة عشان محدش يتميّز).
import * as THREE from 'three';
import {mergeGeometries} from './lib/utils/BufferGeometryUtils.js';
import {SOLID_RADIUS, HALF_X, HALF_Z, roomObjs, setBounds, solids} from './room.js';
import {models, scene} from './scene.js';
import {ST} from './state.js';

export const ARENA_X = 15.6, ARENA_Z = 11.6;
/* نص الساحة بس: التاني بيتعمل بالمرايا (نقطة التماثل = النص) */
const HALF_LAYOUT = [
  [-3.5, -2.5, 'crates_stacked'], [-8.5, 4, 'box_small'], [-6, 8, 'barrel_large'], [0, -7, 'barrel_small_stack'],
  [-11.5, -6.5, 'box_small'], [-2.8, 2.6, 'box_small'], [-8, -9, 'barrel_large'], [-12.5, 2.5, 'barrel_small_stack'],
  [3.5, 6.5, 'box_small'], [-5.5, 0.5, 'barrel_small_stack'],
];
export const SPAWNS = [{x:-12, z:0}, {x:12, z:0}];

let group = null, saved = null;

function build() {
  const mat = ST.roomMaterial, g = new THREE.Group();
  const geos = [], floor = [];
  const put = (name, x, z, rot, list) => {
    const root = models['d_' + name].scene;
    root.updateMatrixWorld(true);
    const m = new THREE.Matrix4().makeRotationY(rot || 0).setPosition(x, 0, z);
    root.traverse(o => {
      if (!o.isMesh) return;
      const geo = o.geometry.clone().applyMatrix4(o.matrixWorld).applyMatrix4(m);
      for (const k of Object.keys(geo.attributes)) if (!['position', 'normal', 'uv'].includes(k)) geo.deleteAttribute(k);
      list.push(geo);
    });
  };
  const tiles = Math.ceil(ARENA_X / 2), rows = Math.ceil(ARENA_Z / 2);
  for (let i = 0; i < tiles; i++) for (let j = 0; j < rows; j++) put('floor_tile_large', -ARENA_X + 2 + i * 4 - 0.4, -ARENA_Z + 2 + j * 4 - 0.4, 0, floor);
  /* سور واطي من الحواجز حوالين الساحة */
  for (let x = -ARENA_X + 2; x < ARENA_X; x += 4) { put('barrier', x, -ARENA_Z - 0.6, 0, geos); put('barrier', x, ARENA_Z + 0.6, 0, geos); }
  for (let z = -ARENA_Z + 2; z < ARENA_Z; z += 4) { put('barrier', -ARENA_X - 0.6, z, Math.PI / 2, geos); put('barrier', ARENA_X + 0.6, z, Math.PI / 2, geos); }
  const props = [], list = [];
  for (const [x, z, name] of HALF_LAYOUT) { list.push([x, z, name], [-x, -z, name]); }
  for (const [x, z, name] of list) { put(name, x, z, ((x * 7 + z * 3) % 6) * 0.5, geos); props.push({x, z, r:SOLID_RADIUS[name] || 0.8}); }
  for (const [l, cast] of [[floor, false], [geos, true]]) {
    const mesh = new THREE.Mesh(mergeGeometries(l), mat);
    mesh.castShadow = cast; mesh.receiveShadow = true; g.add(mesh);
  }
  g.userData.props = props;
  return g;
}

export function enterArena() {
  if (!group) { group = build(); scene.add(group); }
  group.visible = true;
  roomObjs.forEach(o => { o.visible = false; });
  ST.decor.forEach(o => { o.visible = false; });
  saved = {x:HALF_X, z:HALF_Z, solids:solids.splice(0)};
  solids.push(...group.userData.props);
  setBounds(ARENA_X, ARENA_Z);
  scene.background.set('#1b2236');
}

export function leaveArena() {
  if (group) group.visible = false;
  roomObjs.forEach(o => { o.visible = true; });
  ST.decor.forEach(o => { o.visible = true; });
  if (saved) { solids.length = 0; solids.push(...saved.solids); setBounds(saved.x, saved.z); saved = null; }
}
