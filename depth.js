import {BIOMES, EVENTS, biomeOf, floorOf} from './story.js';
import {KINDS} from './icons.js';
import {project} from './loop.js';
import {world} from './dom.js';
import {BIOME_RULES, TYPES, bossFor, pickType, rollAffixes} from './enemies.js';
import * as THREE from 'three';
import {sound} from './fx.js';
import {META, P, hardness, save, stat} from './core.js';
import {scene, sun} from './scene.js';
import {HALF_X, HALF_Z, LAYOUTS, PORTAL_Z, decorate} from './room.js';
import {dropNpc, makeNpc, makeStock, npcTalk} from './npc.js';
import {alive, blocked, collect, dropPart, giveItem, removePickup, say} from './combat.js';
import {rollItem} from './rpg.js';
import {engine, foes, fx} from './systems.js';
import {ST} from './state.js';
import {introBoss} from './storyplay.js';

export const bossFloor = () => ST.floorKind === 'boss';

/* نوع الطابق: الزعيم ثابت كل 10، والباقي اللاعب بيختاره من البوابات */
export const kindOf = depth => floorOf(depth) === 10 ? 'boss' : depth === 1 || ST.sandbox ? 'fight' : (P.picks || {})[depth] || 'fight';

export const quota = () => ST.sandbox ? 999 : ST.floorKind === 'boss' ? 1 : ST.floorKind === 'fight' ? Math.min(8 + Math.floor(P.depth / 3), 20) : ST.floorKind === 'elite' ? Math.min(4 + Math.floor(P.depth / 4), 9) : 0;

/* البوابات: اتنين بأنواع مختلفة، أو واحدة للزعيم */
export function gateKinds(depth) {
  if (floorOf(depth) === 10) return ['boss'];
  const pool = Object.entries(KINDS).filter(([k, v]) => v.w > 0 && !(k === 'event' && floorOf(depth) === 1)), out = [];
  while (out.length < 2) {
    const total = pool.reduce((n, [k, v]) => n + (out.includes(k) ? 0 : v.w), 0);
    let r = Math.random() * total;
    for (const [k, v] of pool) { if (out.includes(k)) continue; r -= v.w; if (r <= 0) { out.push(k); break; } }
  }
  return out;
}

// [لون الشمس، لون الخلفية، صبغة المكان]
export const MOODS = [['#fff1d8', '#12131f', '#ffffff'], ['#cfe6ff', '#0f1a26', '#bcd4ff'], ['#e9d2ff', '#1c1026', '#dcc0ff'], ['#ffd0b0', '#24120f', '#ffc2a6'], ['#d6ffd0', '#0f1f16', '#c2e6b6']];

export function mood() {
  const [light, back, tint] = MOODS[BIOMES[biomeOf(P.depth)].mood];
  sun.color.set(light); scene.background.set(back);
  if (ST.roomMaterial) ST.roomMaterial.color.set(tint);
}

export function spawn(type, affixes) {
  for (let i = 0; i < 30; i++) {
    const x = (Math.random() - 0.5) * (2 * HALF_X - 3), z = (Math.random() - 0.5) * (2 * HALF_Z - 3);
    if (blocked(x, z, 0.8) || Math.hypot(x - P.x, z - P.z) < 5) continue;
    const biome = biomeOf(P.depth), kind = type || pickType(P.depth, biome), extra = (BIOME_RULES[biome].elite || 0) + hardness().elite;
    const packs = kind === 'swarm' ? 3 : 1;
    for (let k = 0; k < packs; k++) ST.enemies.push(foes.create(kind, Math.max(-HALF_X + 1, Math.min(HALF_X - 1, x + (k - 1) * 0.9)), z + (k % 2) * 0.7, P.depth, affixes || rollAffixes(kind, P.depth, ST.floorKind === 'elite' ? 5 : extra)));
    return true;
  }
  return false;
}

export function openPortal() {
  const kinds = gateKinds(P.depth + 1), xs = kinds.length === 1 ? [0] : [-4.2, 4.2];
  ST.portals = [];
  kinds.forEach((kind, n) => {
    const info = KINDS[kind], group = new THREE.Group();
    for (const [r, color, y] of [[1.3, info.color, 0.1], [0.85, '#ffffff', 0.14]]) {
      const m = new THREE.Mesh(new THREE.RingGeometry(r * 0.75, r, 6), new THREE.MeshBasicMaterial({color, side:THREE.DoubleSide, transparent:true, opacity:0.9}));
      m.rotation.x = -Math.PI / 2; m.position.y = y; group.add(m);
    }
    group.position.set(xs[n], 0, PORTAL_Z); scene.add(group);
    const el = document.createElement('div'); el.className = 'npc'; el.innerHTML = `${info.icon} ${info.name}`; el.style.borderBottom = `3px solid ${info.color}`; world.appendChild(el);
    ST.portals.push({group, kind, el, x:xs[n]});
  });
  ST.portal = ST.portals[0].group;
  if (ST.floorKind === 'elite' && !ST.sandbox) { // مكافأة المميزين
    giveItem(rollItem(P.depth, stat('luck') + 2, 1), P.x, P.z); dropPart(P.x + 0.6, P.z); dropPart(P.x - 0.6, P.z); P.coins += 10 + P.depth * 3;
    say('خلصت المميزين! مكافأة كبيرة. اختار بوابة'); 
  } else say(kinds.length === 1 ? 'بوابة الزعيم اتفتحت' : 'اختار بوابة: كل واحدة بتودّيك لحاجة مختلفة');
  sound.loot();
}

export function closePortal() {
  for (const p of ST.portals || []) {
    scene.remove(p.group); p.group.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); p.el.remove();
  }
  ST.portals = []; ST.portal = null;
}

export const layoutFor = depth => !['fight', 'elite'].includes(kindOf(depth)) || depth === 1 ? -1 : (depth - 2) % LAYOUTS.length;

/* نضافة الغرفة: عند العمق الجديد أو بعد الموت */
export function resetFloor() {
  engine.clear(); foes.clearShots(); closePortal();
  ST.enemies.forEach(foes.remove); ST.enemies = [];
  ST.pickups.forEach(collect); ST.pickups.forEach(removePickup); ST.pickups = [];
  ST.bossTalked = false; ST.bubbles.forEach(b => b.el.remove()); ST.bubbles = [];
  ST.spawned = 0; ST.slain = 0; ST.spawnT = 1.2; ST.cds = {}; ST.frenzy = 0;
  P.x = 0; P.z = 3; P.fx = 0; P.fz = 1;
  dropNpc(); ST.floorKind = kindOf(P.depth); ST.stock = []; ST.eventState = null; ST.nearLock = true;
  mood();
  decorate(layoutFor(P.depth));
  if (ST.floorKind === 'market') { ST.stock = makeStock(); makeNpc('Rogue_Hooded', -3.2, -3.4, 'التاجر'); }
  if (ST.floorKind === 'rest' && !ST.sandbox) { P.hp = Math.min(stat('hp'), P.hp + stat('hp') * 0.7); P.mp = stat('mp'); P.potions = Math.min(9, P.potions + 1); }
  if (ST.floorKind === 'event') { ST.eventState = {ev:EVENTS[Math.floor(Math.random() * EVENTS.length)], result:null}; makeNpc(ST.eventState.ev.npc, -3.2, -3.4, ST.eventState.ev.title); }
}

export function nextDepth() {
  P.depth++; P.best = Math.max(P.best, P.depth); META.best = Math.max(META.best, P.depth);
  resetFloor();
  P.hp = Math.min(stat('hp'), P.hp + stat('hp') * 0.25); P.mp = stat('mp');
  say(bossFloor() ? `${BIOMES[biomeOf(P.depth)].name}: ${TYPES[bossFor(P.depth)].name}!` : ST.floorKind === 'market' ? 'سوق! التاجر مستنيك' : ST.floorKind === 'rest' ? 'نبع الشفا: دمك رجع ونفسك اتفتح' : ST.floorKind === 'elite' ? 'مميزين! خد بالك، المكافأة كبيرة' : ST.floorKind === 'event' ? 'حاجة غريبة قدامك…' : `${BIOMES[biomeOf(P.depth)].name} · طابق ${floorOf(P.depth)}`);
  save();
}

export function updateDepth(dt) {
  if (ST.dead) return;
  ST.spawnT -= dt;
  const most = Math.min(3 + Math.floor(P.depth / 4), 8) + hardness().crowd;
  if (ST.spawnT <= 0 && ST.spawned < quota() && alive().length < most) {
    if (spawn(bossFloor() ? bossFor(P.depth) : undefined)) { ST.spawned++; if (bossFloor() && !ST.bossTalked) { ST.bossTalked = true; introBoss(); } }
    ST.spawnT = hardness().gap;
  }
  if (!ST.portal && ST.spawned >= quota() && !alive().length) openPortal();
  if (ST.npc && !ST.panel) npcTalk();
  for (const g of ST.portals || []) {
    g.group.rotation.y += dt * 1.8;
    if (Math.random() < dt * 14) fx.burst('ice', g.x, 0.2, PORTAL_Z, 1, 0.6, 1.1);
    const [px, py] = project(g.x, 2.6, PORTAL_Z); g.el.style.left = px + 'px'; g.el.style.top = py + 'px';
    if (Math.hypot(P.x - g.x, P.z - PORTAL_Z) < 1.1) { P.picks[P.depth + 1] = g.kind; nextDepth(); break; }
  }
}
