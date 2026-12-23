import * as THREE from 'three';
import {biomeOf} from './story.js';
import {mergeGeometries} from './lib/utils/BufferGeometryUtils.js';
import {P} from './core.js';
import {gradient, models, nearest, scene, toonify} from './scene.js';
import {ST} from './state.js';

/* ---------- الغرفة ---------- */
export let HALF_X = 13.4, HALF_Z = 11.4;
export const setBounds = (x, z) => { HALF_X = x; HALF_Z = z; };
/* كل مجسمات الغرفة العادية: بتتخفى لما نكون في ساحة اللعب ضد صاحبك */
export const roomObjs = [];

export const solids = [];   // دواير: x, z, r

export const ROOM_COLS = 7, ROOM_ROWS = 6;   // عدد بلاطات الأرضية (كل بلاطة 4×4)
export const ROOM_W = ROOM_COLS * 2, ROOM_D = ROOM_ROWS * 2; // نص العرض ونص العمق
export const PORTAL_Z = -(ROOM_D - 1.6);

export function buildRoom() {
  setBounds(ROOM_W - 0.6, ROOM_D - 0.6);
  const atlas = nearest(models.d_floor_tile_large.scene.getObjectByProperty('isMesh', true).material.map);
  const material = ST.roomMaterial = new THREE.MeshToonMaterial({map:atlas, gradientMap:gradient});
  const geos = [], floorGeos = [];
  const put = (name, x, y, z, rot, list) => {
    const root = models['d_' + name].scene;
    root.updateMatrixWorld(true);
    const m = new THREE.Matrix4().makeRotationY(rot || 0).setPosition(x, y, z);
    root.traverse(o => {
      if (!o.isMesh) return;
      const g = o.geometry.clone().applyMatrix4(o.matrixWorld).applyMatrix4(m);
      for (const k of Object.keys(g.attributes)) if (!['position','normal','uv'].includes(k)) g.deleteAttribute(k);
      (list || geos).push(g);
    });
  };
  const x0 = -ROOM_W + 2, z0 = -ROOM_D + 2, back = ['wall', 'wall_archedwindow_open', 'wall_doorway', 'wall_cracked', 'wall'];
  for (let i = 0; i < ROOM_COLS; i++) for (let j = 0; j < ROOM_ROWS; j++) put('floor_tile_large', x0 + i * 4, 0, z0 + j * 4, 0, floorGeos);
  for (let i = 0; i < ROOM_COLS; i++) { put(back[i % 5], x0 + i * 4, 0, -ROOM_D, 0); put('barrier', x0 + i * 4, 0, ROOM_D, 0); }
  for (let j = 0; j < ROOM_ROWS; j++) {
    put(j === 1 ? 'wall_cracked' : 'wall', -ROOM_W, 0, z0 + j * 4, Math.PI / 2);
    put(j === 3 ? 'wall_archedwindow_open' : 'wall', ROOM_W, 0, z0 + j * 4, -Math.PI / 2);
  }
  for (const x of [-ROOM_W, ROOM_W]) put('pillar_decorated', x, 0, -ROOM_D);
  put('banner_red', -6, 0, -ROOM_D + 0.4); put('banner_blue', 6, 0, -ROOM_D + 0.4);
  for (const x of [-2.4, 2.4]) put('torch_mounted', x, 2.2, -ROOM_D + 0.45);
  put('sword_shield', -ROOM_W + 0.55, 2, -2, Math.PI / 2);
  const prop = (n, x, z, r, rot) => { put(n, x, 0, z, rot); solids.push({x, z, r}); };
  const cx = ROOM_W - 1.6, cz = ROOM_D - 1.8;
  prop('barrel_large', -cx, -cz, 1); prop('barrel_small_stack', -cx - 0.2, -cz + 2.4, 0.9);
  prop('crates_stacked', cx, -cz, 1.2); prop('chest_gold', -cx, cz - 1, 0.9, Math.PI / 2);
  prop('trunk_large_A', cx, cz - 2, 1.1, -Math.PI / 2); prop('box_small', cx, cz, 0.7);
  put('candle_triple', 4, 0, -ROOM_D + 1); put('rubble_half', -4.5, 0, -ROOM_D + 0.8);
  ST.fixedSolids = solids.length;
  for (const [list, casts] of [[floorGeos, false], [geos, true]]) {
    const mesh = new THREE.Mesh(mergeGeometries(list), material);
    mesh.castShadow = casts; mesh.receiveShadow = true;
    scene.add(mesh); roomObjs.push(mesh);
  }
  for (const x of [-2.4, 2.4]) {
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.45, 6), new THREE.MeshBasicMaterial({color:'#ffb347'}));
    flame.position.set(x, 3.05, -ROOM_D + 0.9); scene.add(flame); flames.push(flame); roomObjs.push(flame);
    const light = new THREE.PointLight('#ff9a3c', 14, 9, 1.8);
    light.position.set(x, 3.1, -ROOM_D + 1.4); scene.add(light); roomObjs.push(light);
  }
}

export const flames = [];

// أماكن العوايق لكل شكل غرفة (بعيد عن النص والبوابة)
export const LAYOUTS = [
  [[-4.5,-2.5,'pillar_decorated'],[4.5,-2.5,'pillar_decorated'],[-4.5,3,'pillar_decorated'],[4.5,3,'pillar_decorated']],
  [[-5,0,'crates_stacked'],[5,0,'crates_stacked'],[-2.2,-3,'barrel_large']],
  [[-3.2,-2,'barrel_large'],[3.2,1.5,'barrel_small_stack'],[-5.5,3.5,'box_small'],[5.5,-3.5,'box_small']],
  [[-2.8,0.5,'pillar_decorated'],[2.8,0.5,'pillar_decorated']],
];

export const SOLID_RADIUS = {pillar_decorated:0.8, crates_stacked:1.1, barrel_large:0.8, barrel_small_stack:0.9, box_small:0.6};

/* شكل العوايق في كل منطقة: اسم العائق الأصلي → [الموديل، المقياس، نص القطر]. المنطقة اللي ملهاش سطر هنا بتفضل بعوايق الدانجن */
export const OBSTACLE_THEME = {
  0: {pillar_decorated:['f_Tree_1_A', 0.9, 0.9], crates_stacked:['f_Rock_3_A', 3, 1.2], barrel_large:['f_Bush_2_A', 3.2, 0.8], barrel_small_stack:['f_Rock_1_A', 3.5, 0.9], box_small:['f_Rock_2_A', 6, 0.6]},
  1: {pillar_decorated:['f_Rock_3_A', 3.2, 1.1], crates_stacked:['f_Rock_1_A', 4, 1.1], barrel_large:['f_Rock_2_A', 7, 0.8], barrel_small_stack:['f_Rock_1_A', 3, 0.8], box_small:['f_Rock_2_A', 5, 0.6]},
  3: {pillar_decorated:['f_Tree_Bare_1_A', 1.1, 0.6], crates_stacked:['s_cauldron', 2, 1.1], barrel_large:['f_Bush_1_A', 6, 0.8], barrel_small_stack:['s_pumpkinLarge', 1.6, 0.8], box_small:['f_Bush_2_A', 3, 0.6]},
  4: {pillar_decorated:['s_shrine', 1.4, 0.8], crates_stacked:['s_coffinA_bottom', 1.5, 1.1], barrel_large:['s_gravestone', 1.3, 0.7], barrel_small_stack:['s_jackolantern_big', 1.4, 0.8], box_small:['s_detail_graveyard', 1.3, 0.6]},
};
const isNew = name => name[1] === '_' && (name[0] === 'f' || name[0] === 's');
/* موديلات الغابة والمقابر ليها تكستشر خاص، فبناخد مادة توون جديدة لكل واحد */
function placeModel(name, x, z, scale, rot) {
  const base = isNew(name) ? models[name] : models['d_' + name];
  if (!base) return null;
  const root = base.scene.clone(true);
  if (isNew(name)) { toonify(root); root.userData.own = true; root.traverse(o => { if (o.isMesh) o.receiveShadow = true; }); }
  else root.traverse(o => { if (o.isMesh) { o.material = ST.roomMaterial; o.castShadow = o.receiveShadow = true; } });
  root.position.set(x, 0, z); root.rotation.y = rot || 0; root.scale.setScalar(scale || 1);
  scene.add(root); ST.decor.push(root);
  return root;
}

/* أرضية كل منطقة: لون وبقع بترسمها كانفس، بتغطي بلاط الدانجن [أساسي، بقعة فاتحة، بقعة غامقة، عشب؟] */
const GROUND = [['#5f9b46', '#79b85a', '#4a8236', true], ['#6b7080', '#858b9d', '#535868'], ['#b09a70', '#c7b285', '#8f7b55'], ['#55703a', '#6d8a49', '#3b4a28'], ['#4d4066', '#62527f', '#382d4d']];
const groundCache = {};
function groundTexture(biome) {
  if (groundCache[biome]) return groundCache[biome];
  const [base, light, dark, grass] = GROUND[biome], c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), rnd = seeded(biome * 31 + 5);
  g.fillStyle = base; g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 70; i++) { g.fillStyle = rnd() < 0.5 ? light : dark; g.globalAlpha = 0.35 + rnd() * 0.3; g.beginPath(); g.ellipse(rnd() * 128, rnd() * 128, 4 + rnd() * 12, 3 + rnd() * 8, rnd() * 3, 0, 6.3); g.fill(); }
  g.globalAlpha = 1;
  if (grass) { g.strokeStyle = '#a8d878'; g.lineWidth = 1.5; for (let i = 0; i < 90; i++) { const x = rnd() * 128, y = rnd() * 128; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 4, y - 3 - rnd() * 4); g.stroke(); } }
  const tex = new THREE.CanvasTexture(c); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.magFilter = THREE.NearestFilter; tex.colorSpace = THREE.SRGBColorSpace;
  return groundCache[biome] = tex;
}
function placeGround(biome) {
  const tex = groundTexture(biome).clone(); tex.needsUpdate = true; tex.repeat.set(ROOM_W / 3, ROOM_D / 3);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_W * 2, ROOM_D * 2), new THREE.MeshToonMaterial({map:tex, gradientMap:gradient}));
  mesh.rotation.x = -Math.PI / 2; mesh.position.y = 0.07; mesh.receiveShadow = true; mesh.userData.own = true;
  scene.add(mesh); ST.decor.push(mesh);
}

export function decorate(index) {
  ST.decor.forEach(m => { scene.remove(m); if (m.userData.own) m.traverse(o => { if (o.isMesh) { o.material.map && o.material.map.dispose(); o.material.dispose(); } }); }); ST.decor = [];
  solids.length = ST.fixedSolids;
  const biome = biomeOf(P.depth), theme = OBSTACLE_THEME[biome] || {};
  placeGround(biome);
  for (const [lx, lz, name] of LAYOUTS[index] || []) {
    const x = lx * 1.6, z = lz * 1.5, t = theme[name];
    if (t) { placeModel(t[0], x, z, t[1], seededRot(x, z)); solids.push({x, z, r:t[2]}); continue; }
    const root = placeModel(name, x, z, 1);
    if (name === 'pillar_decorated') root.scale.set(0.7, 0.6, 0.7);
    solids.push({x, z, r:SOLID_RADIUS[name]});
  }
  // زينة المنطقة على أطراف الغرفة. الأشجار والصخور والقبور عوايق حقيقية، والعشب والشموع بس شكل. الطويل ورا أو على الجنب عشان ما يداريش اللاعب
  const set = BIOME_DECOR[biome], rnd = seeded(P.depth * 7 + 3), n = Math.round(set.n * 1.7);
  for (let i = 0; i < n; i++) {
    const [name, sc, tall, rad] = set.items[Math.floor(rnd() * set.items.length)], side = rnd();
    let x = side < 0.55 ? (rnd() < 0.5 ? -1 : 1) * (HALF_X - 3.4 + rnd() * 2.2) : (rnd() - 0.5) * (2 * HALF_X - 5),
        z = side < 0.55 ? -(HALF_Z - 2) + rnd() * (2 * HALF_Z - 5) : (rnd() < 0.7 ? -(HALF_Z - 0.6) : HALF_Z - 1) + (rnd() - 0.5);
    if (tall) z = Math.min(z, HALF_Z * 0.15);
    if (Math.hypot(x, z - 3) < 2.5 || Math.hypot(x, z + HALF_Z - 1.6) < 3) continue;   // ما نقفلش مكان بداية اللاعب ولا البوابة
    const s2 = sc * (0.85 + rnd() * 0.3);
    if (placeModel(name, x, z, s2, rnd() * 6.28) && rad) solids.push({x, z, r:rad * s2 / sc});
  }
}
const seededRot = (x, z) => Math.abs(Math.sin(x * 12.9898 + z * 78.233)) * 6.28;

/* [الموديل، المقياس، طويل؟، نص قطر التصادم (لو عائق)] */
export const BIOME_DECOR = [
  {items:[['f_Tree_2_A', 1.1, 1, 0.7], ['f_Tree_4_A', 1.1, 1, 0.7], ['f_Bush_2_A', 3, 0, 0.6], ['f_Grass_1_A', 4], ['f_Rock_1_A', 3, 0, 0.7], ['f_Grass_1_A', 4], ['f_Tree_1_A', 0.9, 1, 0.8]], n:12},
  {items:[['f_Rock_3_A', 2.2, 0, 0.8], ['f_Rock_1_A', 3, 0, 0.7], ['f_Rock_2_A', 5, 0, 0.5], ['rubble_half', 1], ['floor_tile_large_rocks', 1], ['f_Rock_3_A', 1.5, 0, 0.5]], n:11},
  {items:[['rubble_half', 1], ['floor_tile_small_broken_A', 1], ['box_small', 1, 0, 0.6], ['s_detail_graveyard', 1.2], ['floor_tile_large_rocks', 1]], n:10},
  {items:[['f_Tree_Bare_1_A', 1.3, 1, 0.55], ['f_Bush_1_A', 6, 0, 0.6], ['f_Bush_2_A', 3, 0, 0.6], ['s_pumpkinLarge', 1.2, 0, 0.5], ['f_Grass_1_A', 4], ['s_candleLarge', 1.2]], n:12},
  {items:[['s_gravestone', 1.3, 0, 0.5], ['s_treeB_graveyard', 1.2, 1, 0.7], ['s_fenceSingle', 1.3], ['s_lampPost', 1, 1, 0.3], ['s_coffinA_bottom', 1.2, 0, 0.8], ['s_candleLarge', 1.5], ['s_detail_graveyard', 1.5]], n:12},
];

export const seeded = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
