import {BAG_MAX, itemName, rollItem, sellValue} from './rpg.js';
import {BIOMES, STORY, biomeOf, deathLine, floorOf} from './story.js';
import {EFFECT_IDS, ELEMENTS, MOD_IDS, RUNES, SHAPES, WEAPON_STYLE, skillOf as buildSkill, dropKey} from './parts.js';
import {EVO_LEVELS, ITEMS, PASSIVES, RARITY, REACTIONS, masteryLevel} from './data.js';
import * as THREE from 'three';
import {sound} from './fx.js';
import {cinematics} from './cine.js';
import {$, world} from './dom.js';
import {META, P, PART_KINDS, SAVE, buffs, evoOn, hardness, infusion, need, save, saveMeta, skillOf, stat, unlockPart} from './core.js';
import {scene} from './scene.js';
import {HALF_X, HALF_Z, solids} from './room.js';
import {play} from './hero.js';
import {addSkill, levelUp} from './npc.js';
import {closePanel} from './ui.js';
import {startRun} from './flow.js';
import {engine, foes, fx} from './systems.js';
import {ST} from './state.js';
import {hitOpp, netAttack, netCast} from './pvp.js';

export const say = t => { $('msg').textContent = t; ST.msgT = 2.2; };

export function floating(x, y, z, text, color, size) {
  const el = document.createElement('div');
  el.className = 'num'; el.textContent = text; el.style.color = color; el.dir = 'auto';
  if (size) el.style.fontSize = size + 'px';
  world.appendChild(el);
  ST.numbers.push({x, y, z, el, life:0.8});
}

/* فقاعة كلام فوق راس لاعب أو عدو (بتتحرك معاه وبتختفي لوحدها) */
export function speak(target, text, secs = 3.5) {
  if (!STORY) return;
  const el = document.createElement('div'); el.className = 'bubble'; el.textContent = text; world.appendChild(el);
  ST.bubbles.push({target, el, t:secs});
}

export const PST = {};

export const pst = id => PST[id] || (PST[id] = {n:0, t:-99, e:null, c:0, cd:0, w:0, idle:0, ...(PASSIVES[id].init || {})});

export const hooks = {
  stat, st:null,
  now: () => ST.clockT, moving: () => ST.moved, pos: () => P, hp: () => P.hp, level: () => P.level, depth: () => P.depth,
  lowHp: () => P.hp < stat('hp') * 0.35,
  mana: x => { if (P.mp < stat('mp')) floating(P.x, 2.9, P.z, '+' + Math.round(x), '#6fb8ff', 18); P.mp = Math.min(stat('mp'), P.mp + x); },
  heal: x => { if (x > 0.5 && P.hp < stat('hp')) floating(P.x, 2.4, P.z, '+' + Math.round(x), '#79f29a', 18); P.hp = Math.min(stat('hp'), P.hp + x); },
  explode: (from, radius, dmg, color) => {
    ring(from.x, from.z, radius, color, 0.4);
    for (const e of alive()) if (Math.hypot(e.x - from.x, e.z - from.z) < radius + e.r) hit(e, dmg, [], color, {np:true});
  },
  strike: (e, dmg, color) => hit(e, dmg, [], color, {np:true}),
  text: (e, t, color) => floating(e.x, 2.7, e.z, t, color, 18),
  buff: (id, t, m) => { buffs[id] = {t, m}; },
  perm: (k, kind, v) => { const b = P.pbonus[k] || (P.pbonus[k] = {}); b[kind] = (b[kind] || 0) + v; },
  later: (t, fn) => engine.later(t, () => { if (!ST.dead) fn(); }),
  coins: n => { P.coins += Math.round(n * (1 + stat('coinmul'))); },
  freeze: (e, t) => { e.st.ice = {t}; },
};

export function fire(event, e, a, b) {
  for (const id of Object.keys(P.pranks)) { const p = PASSIVES[id]; if (p && p[event]) { hooks.st = pst(id); p[event](hooks, e, a, b); } }
}

export function damageBonus(e) {
  let m = 1;
  for (const id of Object.keys(P.pranks)) { const p = PASSIVES[id]; if (p && p.damage) { hooks.st = pst(id); m *= p.damage(hooks, e); } }
  return m;
}

export function hurtMul() {
  let m = 1;
  for (const id of Object.keys(P.pranks)) { const p = PASSIVES[id]; if (p && p.hurtMul) { hooks.st = pst(id); m *= p.hurtMul(hooks); } }
  return m;
}

export function resetPassives() { ST.shieldHp = 0; for (const k of Object.keys(PST)) delete PST[k]; for (const k of Object.keys(buffs)) delete buffs[k]; }

/* غنيمة: نسخة أندر من قطعة عتاد. الحظ بيزود الفرصة والندرة */
/* عتاد بيقع: بيدخل الشنطة على طول. لو الشنطة مليانة بيتباع تلقائي */
export function giveItem(it, x, z) {
  if (P.bag.length >= BAG_MAX) { const c = sellValue(it, false); P.coins += c; say(`الشنطة مليانة: ${itemName(it)} اتباعت بـ ${c}`); return; }
  P.bag.push(it); sound.loot();
  floating(x === undefined ? P.x : x, 1.8, z === undefined ? P.z : z, itemName(it), RARITY[it.r].color, 20);
  say(`لقيت ${itemName(it)}`);
}

export function loot(e) {
  const luck = stat('luck');
  const chance = e.boss ? 1 : e.elite ? 0.4 + 0.03 * luck : 0.025 + 0.004 * luck;
  if (Math.random() > chance) return;
  giveItem(rollItem(P.depth, luck + (e.boss ? 3 : e.elite ? 1 : 0), e.boss ? 1 : 0), e.x, e.z);
}

export function react(e, base, elements) {
  const found = REACTIONS.find(r => e.st[r.has] && elements.includes(r.by));
  if (!found) return;
  floating(e.x, 3.1, e.z, found.name, found.color, 24);
  const around = radius => alive().filter(o => o !== e && Math.hypot(o.x - e.x, o.z - e.z) < radius + o.r);
  const burstAt = (radius, element) => { ring(e.x, e.z, radius, found.color, 0.4); fx.burst(element, e.x, 0.8, e.z, 26, radius * 2.2, 0.4); sound.impact(element); };
  if (found.id === 'shatter') { delete e.st.ice; burstAt(1.4, 'ice'); e.hp -= base * 1.2; floating(e.x + 0.5, 2.3, e.z, Math.round(base * 1.2), found.color, 26); ST.freeze = 0.07; }
  if (found.id === 'toxic') { const power = e.st.poison.dps * 4 + base * 0.5; delete e.st.poison; burstAt(2.8, 'poison'); e.hp -= power; for (const o of around(2.8)) hit(o, power, [], found.color); }
  if (found.id === 'steam') { delete e.st.ice; burstAt(2.6, 'ice'); for (const o of [e, ...around(2.6)]) o.st.volt = {t:0.9}; }
  if (found.id === 'chain') { delete e.st.poison; for (const o of around(4.5).slice(0, 3)) { fx.burst('volt', o.x, 1, o.z, 14, 3); ring(o.x, o.z, 0.9, found.color, 0.3); hit(o, base * 0.6, [], found.color); } sound.impact('volt'); }
  if (found.id === 'eclipse') { delete e.st.void; burstAt(3.2, 'light'); e.hp -= base; for (const o of around(3.2)) hit(o, base * 1.1, [], found.color); ST.freeze = 0.08; ST.shake = 0.35; }
  if (found.id === 'conduct') { delete e.st.water; burstAt(2.4, 'volt'); e.hp -= base; for (const o of around(3)) { o.st.volt = {t:0.8}; hit(o, base * 0.4, [], found.color); } }
  if (found.id === 'mud') { delete e.st.water; e.st.slow = {t:3}; e.hp -= base * 0.5; burstAt(1.6, 'earth'); }
  if (found.id === 'gale') { burstAt(3, 'wind'); for (const o of around(3.2)) o.st.fire = {t:3, dps:e.st.fire.dps}; }
  if (found.id === 'sandblast') { burstAt(3, 'earth'); for (const o of around(3)) { const dx = o.x - e.x, dz = o.z - e.z, d = Math.hypot(dx, dz) || 1; o.kx = dx / d * 12; o.kz = dz / d * 12; hit(o, base * 0.5, [], found.color); } }
  if (found.id === 'detonate') { delete e.st.arcane; burstAt(2.6, 'arcane'); e.hp -= base * 1.5; for (const o of around(2.6)) hit(o, base * 0.8, [], found.color); ST.shake = 0.25; }
  if (found.id === 'black') { e.st.fire = {t:4, dps:e.st.fire.dps * 2}; burstAt(1.4, 'void'); }
}

export function hit(e, base, elements, color, opt = {}) {
  if (e.state === 'dead') return;
  base *= (opt.np ? 1 : damageBonus(e)) * (e.st.void ? 1.25 : 1) * (e.st.arcane ? 1.2 : 1) * (e.affixes.includes('armored') ? 0.6 : 1) * (e.guard > 0 ? 0.35 : 1);
  if (!opt.np) {
    const wt = P.equip.weapon;
    if (wt === 'bow') base *= 1 + Math.max(0, Math.min(0.4, (Math.hypot(e.x - P.x, e.z - P.z) - 4) * 0.08));
    if (wt === 'dagger' && (e.st.volt || e.st.ice || e.st.slow || e.st.earth)) base *= 1.4;
    if (wt === 'axe' && Math.random() < 0.2 && !e.boss) e.st.volt = {t:0.5};
  }
  const crit = !opt.np && Math.random() < stat('crit') + (opt.keen ? 0.25 : 0);
  const dmg = Math.round(base * (crit ? stat('critdmg') : 1) * (0.9 + Math.random() * 0.2));
  if (e.pvp) return hitOpp(e, dmg, crit, elements, color, opt); // ضد صاحبك: الضرر بيتبعت للخصم
  e.hp -= dmg; e.flash = 0.12; if (dmg > P.stats.maxHit) P.stats.maxHit = dmg;
  const dx = e.x - P.x, dz = e.z - P.z, d = Math.hypot(dx, dz) || 1;
  e.kx = dx / d * 5; e.kz = dz / d * 5;
  floating(e.x, 2.3, e.z, dmg + (crit ? '!' : ''), crit ? '#ffd84a' : color, crit ? 28 : 21);
  e.punch = 0.14;
  if (crit) ST.freeze = 0.05;
  if (e.hp > 0) react(e, base, elements);
  for (const el of elements) {
    if (el === 'fire') e.st.fire = {t:3, dps:base * 0.2};
    if (el === 'ice') e.st.ice = {t:3};
    if (el === 'volt') { e.st.volt = {t:0.8}; if (e.state !== 'spawn') e.state = 'chase'; }
    if (el === 'void') e.st.void = {t:3};
    if (el === 'light') e.st.light = {t:4};
    if (el === 'earth') e.st.earth = {t:3};
    if (el === 'water') e.st.water = {t:4};
    if (el === 'arcane') e.st.arcane = {t:4};
    if (el === 'wind') { e.kx *= 3; e.kz *= 3; }
    if (el === 'poison') e.st.poison = {t:5, dps:Math.min(base * 0.6, (e.st.poison ? e.st.poison.dps : 0) + base * 0.12)};
  }
  P.hp = Math.min(stat('hp'), P.hp + dmg * stat('leech'));
  if (!opt.np && !e.fresh) fire('onHit', e, dmg, crit);
  if (e.hp <= 0 && e.state !== 'dead') kill(e);
}

export const LIBRARY_MAX = 24;

export function dropSkill(x, z, depth) {
  const key = dropKey(depth, stat('luck')), color = buildSkill(key).color;
  const mesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.32), new THREE.MeshBasicMaterial({color}));
  mesh.position.set(x, 0.7, z); scene.add(mesh);
  ST.pickups.push({x, z, key, mesh, t:0});
}

/* قطعة مهارة بتقع من عدو: بتفتح قطعة لسه ما عندكش (شكل/عنصر/تأثير/تعديل) */
const PART_POOLS = () => ({shape:Object.keys(SHAPES), element:Object.keys(ELEMENTS), effect:EFFECT_IDS, mod:MOD_IDS});
export const partName = (t, id) => t === 'shape' ? SHAPES[id].name : t === 'element' ? ELEMENTS[id].name : RUNES[id].name;
export const PART_COLOR = {shape:'#9fd0ff', element:'#ff9a5a', effect:'#ffd84a', mod:'#ff8bd0'};
export function dropPart(x, z) {
  const pools = PART_POOLS();
  const kinds = PART_KINDS.filter(k => pools[k].some(id => !P.parts[k].includes(id)));
  if (!kinds.length) return false;
  const t = kinds[Math.floor(Math.random() * kinds.length)];
  const left = pools[t].filter(id => !P.parts[t].includes(id)), id = left[Math.floor(Math.random() * left.length)];
  const color = t === 'element' ? ELEMENTS[id].color : PART_COLOR[t];
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), new THREE.MeshBasicMaterial({color}));
  mesh.position.set(x, 0.7, z); scene.add(mesh);
  ST.pickups.push({x, z, part:{t, id}, mesh, t:0});
  return true;
}

export function removePickup(p) { scene.remove(p.mesh); p.mesh.geometry.dispose(); p.mesh.material.dispose(); }

export function collect(p) {
  if (p.part) {
    if (unlockPart(p.part.t, p.part.id)) say(`قطعة جديدة: ${partName(p.part.t, p.part.id)}`);
    sound.loot(); return;
  }
  addSkill(p.key); sound.loot();
}

export function updatePickups(dt) {
  ST.pickups = ST.pickups.filter(p => {
    p.t += dt;
    const d = Math.hypot(P.x - p.x, P.z - p.z);
    if (p.t > 0.6 && d < 3.2 && !ST.dead) { p.x += (P.x - p.x) / (d || 1) * 9 * dt; p.z += (P.z - p.z) / (d || 1) * 9 * dt; }
    p.mesh.position.set(p.x, 0.7 + Math.sin(p.t * 4) * 0.15, p.z); p.mesh.rotation.y += dt * 3;
    if (Math.random() < dt * 9) fx.burst('volt', p.x, 0.5, p.z, 1, 0.6, 0.3);
    if (d < 0.8 && !ST.dead) { collect(p); removePickup(p); return false; }
    return true;
  });
}

export function kill(e) {
  if (e.elite && !e.boss) dropSkill(e.x, e.z, P.depth + 1);
  if (!e.summoned && !ST.sandbox) {
    const chance = e.boss ? 1 : e.elite ? 0.6 : 0.06 + 0.01 * stat('luck');
    if (Math.random() < chance) { dropPart(e.x + 0.6, e.z); if (e.boss) dropPart(e.x - 0.6, e.z); }
  }
  const coins = Math.round((2 + 0.35 * P.depth) * (e.boss ? 14 : e.elite ? 3 : e.big ? 1.6 : 1) * (1 + 0.05 * stat('luck')) * (1 + stat('coinmul')));
  if (!e.summoned) { P.coins += coins; floating(e.x, 1.2, e.z, '+' + coins, '#ffd84a', 15); }
  if (e.boss && !e.summoned) {
    P.points += 1;
    if (STORY && e.type === 'king' && !P.endless && !ST.sandbox) { say('وقع الملك!'); ST.finalT = 2.2; }
    else { say('وقع الزعيم! اختار مهارة'); ST.rewardT = 1.5; if (STORY && cinematics() && !META.firstBoss && !ST.sandbox) { META.firstBoss = true; ST.firstBoss = true; } }
  }
  if (e.affixes.includes('volatile')) foes.explode(e);
  sound.death();
  fx.burst('void', e.x, 1, e.z, 8, 2);
  e.hp = 0; e.state = 'dead'; e.t = 1.6; e.el.remove();
  foes.animate(e, 'Death_C_Skeletons', true, 1.1);
  if (!e.summoned) ST.slain++;
  const weapon = P.equip.weapon, before = masteryLevel(P.mastery[weapon]);
  P.mastery[weapon] = (P.mastery[weapon] || 0) + (e.boss ? 10 : 1);
  const now = masteryLevel(P.mastery[weapon]);
  if (now > before) say(EVO_LEVELS.includes(now) ? `تطور جديد لل${WEAPON_STYLE[weapon].name}! افتح العتاد` : `خبرة ال${WEAPON_STYLE[weapon].name} بقت ${now}`);
  if (evoOn('frenzy')) { ST.frenzy = Math.min(3, ST.frenzy + 1); ST.frenzyT = 5; }
  P.kills++; P.stats.kills++; if (e.boss && !e.summoned) P.stats.bosses++; P.xp += Math.round(e.xp * (1 + 0.15 * (P.depth - 1)));
  while (P.xp >= need()) {
    const left = P.xp - need(); levelUp(); P.xp = left;
  }
  if (Math.random() < 0.05 && P.potions < 9) { P.potions++; floating(e.x, 1.4, e.z, 'جرعة', '#ff7a8a', 18); }
  fire('onKill', e);
  loot(e);
  save();
}

export const alive = () => ST.enemies.filter(e => e.state !== 'dead');

export function aim(range) {
  if (ST.aimDir) { P.fx = ST.aimDir.x; P.fz = ST.aimDir.z; return; } // تصويب يدوي بالسحب
  let best = null, bd = range;
  for (const e of alive()) { const d = Math.hypot(e.x - P.x, e.z - P.z); if (d < bd) { bd = d; best = e; } }
  if (best) { P.fx = (best.x - P.x) / (bd || 1); P.fz = (best.z - P.z) / (bd || 1); }
}

export function ring(x, z, radius, color, life, spin, arc, angle) {
  const geo = new THREE.RingGeometry(radius * 0.68, radius, 40, 1, angle === undefined ? 0 : angle, arc || Math.PI * 2);
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({color, transparent:true, side:THREE.DoubleSide, depthWrite:false}));
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, arc ? 1 : 0.12, z);
  scene.add(mesh);
  ST.effects.push({mesh, life, max:life, spin:spin || 0, grow:!arc});
}

export function attack() {
  if (ST.dead || !ST.running || ST.cds.attack > 0) return;
  const w = ITEMS[P.equip.weapon];
  let speed = (evoOn('dancer') ? 0.7 : 1) * (1 - 0.15 * ST.frenzy);
  speed /= 1 + stat('aspd');
  ST.cds.attack = w.cd * speed;
  sound.swing();
  const missile = evoOn('missile');
  aim(missile ? 8 : w.reach + 2);
  const third = ST.combo % 3 === 2, power = third ? 1.7 : 1, reach = w.reach * (third ? 1.25 : 1);
  play(w.anim[ST.combo++ % w.anim.length], true, w.cd * speed * 0.95);
  if (ST.pvp) netAttack(third);
  const element = infusion(), color = element ? ELEMENTS[element].color : '#cfe8ff';
  // البرق بيصعق في الضربة التالتة بس، عشان العدو ما يتشلش على طول
  const elements = element && (element !== 'volt' || third) ? [element] : [];
  const bolt = {element:element || 'void', elements:[element || 'void'], plain:!element, color:element ? color : '#b9a4ff', runes:[], size:0.55};
  if (w.bow) {
    const base = Math.atan2(P.fz, P.fx);
    let near = 99; for (const e of alive()) near = Math.min(near, Math.hypot(e.x - P.x, e.z - P.z));
    const dmg = stat('atk') * (third ? 1.5 : 1) * (evoOn('hunt') && near > 6 ? 1.6 : 1), offs = third ? [-0.22, 0, 0.22] : evoOn('twin') ? [-0.07, 0.07] : [0];
    for (const off of offs) engine.shot({...bolt, plain:!elements.length}, dmg * (offs.length > 1 ? 0.75 : 1), base + off, {arrow:true, wide:0.42, speed:23, life:0.8, stop:!(third || evoOn('pierce'))});
    return;
  }
  if (w.anim[0].startsWith('Dual') && evoOn('venom') && !elements.includes('poison')) elements.push('poison');
  if (missile) {
    const base = Math.atan2(P.fz, P.fx);
    for (const off of third ? [-0.4, 0, 0.4] : [0]) engine.shot({...bolt, plain:!elements.length}, stat('atk') * 0.9, base + off, {orb:true, homing:true, speed:11, life:0.9});
    return;
  }
  const round = evoOn('whirl') || (third && evoOn('dancer'));
  const half = round ? Math.PI : w.arc * Math.PI / 360, face = Math.atan2(-P.fz, P.fx);
  ring(P.x, P.z, reach, third ? '#ffd84a' : color, third ? 0.3 : 0.2, 0, half * 2, face - half);
  let landed = false;
  for (const e of alive()) {
    const dx = e.x - P.x, dz = e.z - P.z, d = Math.hypot(dx, dz);
    let a = Math.atan2(dz, dx) - Math.atan2(P.fz, P.fx);
    a = Math.atan2(Math.sin(a), Math.cos(a));
    if (d > reach + e.r || (Math.abs(a) > half && d >= 1)) continue;
    const finish = (evoOn('execute') && e.hp < e.max * 0.25 ? (e.boss ? 1.5 : 2) : 1) * (evoOn('assassin') && e.hp > e.max * 0.8 ? 1.7 : 1);
    hit(e, stat('atk') * power * finish, elements, element ? color : '#ffffff');
    if (evoOn('flurry')) engine.later(0.1, () => { if (e.state !== 'dead' && !ST.dead) hit(e, stat('atk') * power * finish * 0.6, elements, element ? color : '#ffffff'); });
    if (third) { e.kx = dx / (d || 1) * 11; e.kz = dz / (d || 1) * 11; ST.freeze = 0.05; }
    landed = true; ST.shake = third ? 0.22 : 0.1; sound.hit(); fx.burst(element || 'volt', e.x, 1.1, e.z, 6, 4);
  }
  if (landed && evoOn('well')) P.mp = Math.min(stat('mp'), P.mp + 4);
  if (third && evoOn('crescent')) engine.shot({...bolt, element:element || 'ice', color, size:1}, stat('atk') * 1.2, Math.atan2(P.fz, P.fx), {wide:0.9, speed:13, life:0.7});
  if (third && evoOn('quake')) {
    ring(P.x, P.z, 3.4, '#ffd84a', 0.4); engine.cracks(P.x, P.z, 3.4, '#ffd84a'); fx.burst('volt', P.x, 0.4, P.z, 30, 7, 1.5);
    for (const e of alive()) if (Math.hypot(e.x - P.x, e.z - P.z) < 3.4 + e.r) hit(e, stat('atk') * 0.8, ['volt'], '#ffd84a');
    ST.shake = 0.35;
  }
}

export function cast(i) {
  const s = skillOf(P.slots[i]);
  if (ST.dead || !ST.running || ST.panel || !s || ST.cds['s' + i] > 0) return;
  if (P.mp < s.mp) return say('المانا مش كفاية');
  P.mp -= s.mp; ST.cds['s' + i] = s.cd * (1 - Math.min(0.5, stat('cdr'))); s.size *= stat('area'); fire('onSkill');
  aim(8);
  if (ST.pvp) netCast(P.slots[i]);
  play(['nova','rain','trap','orbit','totem','wall','trail'].includes(s.shape) ? 'Spellcast_Raise' : 'Spellcast_Shoot', true, 0.45);
  engine.cast(s, stat('atk') * stat('power'));
  if (evoOn('repeat') && Math.random() < 0.3) engine.later(0.6, () => { if (!ST.dead) engine.cast(s, stat('atk') * stat('power') * 0.7); });
}

export function dodge() {
  if (ST.dead || !ST.running || ST.dodgeCd > 0) return;
  ST.dodgeCd = 1.1; ST.dashT = 0.3; ST.dash = [P.fx * 11, P.fz * 11];
  play('Dodge_Forward', true, 0.35);
}

export function drink() {
  if (ST.dead || P.potions <= 0 || P.hp >= stat('hp')) return;
  P.potions--; P.stats.potions++; P.hp = Math.min(stat('hp'), P.hp + stat('hp') * 0.5);
  floating(P.x, 2.6, P.z, 'شفاء', '#79f29a');
}

export function hurt(raw, from) {
  if (ST.dead || ST.dashT > 0 || ST.hurtT > 0) return;
  // المنوّر (عنصر النور) ضربته أضعف
  if (Math.random() < Math.min(0.5, stat('dodge'))) { ST.hurtT = 0.35; floating(P.x, 2.6, P.z, 'تفادي!', '#9ad7ff', 20); return; }
  const blow = raw * (from && from.st.light ? 0.65 : 1) * hurtMul();
  let d = Math.max(1, Math.round(Math.max(blow * 0.4, blow - stat('def'))));
  if (!Number.isFinite(d) || d > stat('hp') * 0.6) {
    try { localStorage.setItem('rpg_bug', JSON.stringify({raw, blow, d, def:stat('def'), hurtMul:hurtMul(), shield:ST.shieldHp, from:from && from.type, atk:from && from.atk, depth:P.depth, t:Date.now()})); } catch (e) {}
    d = Number.isFinite(d) ? Math.round(stat('hp') * 0.6) : 1;
  }
  if (!Number.isFinite(ST.shieldHp)) ST.shieldHp = 0;
  if (ST.shieldHp > 0) { const ab = Math.min(ST.shieldHp, d); ST.shieldHp -= ab; d -= ab; if (ab) floating(P.x, 2.9, P.z, 'درع -' + Math.round(ab), '#9ad7ff', 18); }
  P.hp -= d; ST.hurtT = hardness().guard; ST.shake = 0.2; ST.lastHit = (from && from.type) || '';
  $('flash').animate([{opacity:0.75}, {opacity:0}], {duration:380, easing:'ease-out'});
  floating(P.x, 2.6, P.z, '-' + d, '#ff6464');
  if (from && from.state !== 'dead' && from.affixes.includes('vampire')) {
    from.hp = Math.min(from.max, from.hp + from.max * (from.boss ? 0.025 : 0.12));
    floating(from.x, 2.6, from.z, 'مص!', '#ff4f7a', 18);
  }
  if (P.hp > 0 && from) fire('onHurt', from);
  if (P.hp <= 0) { if (ST.sandbox) { P.hp = stat('hp'); floating(P.x, 2.6, P.z, 'رجعت للحياة (تدريب)', '#79f29a', 16); } else endRun(); }
}

export function endRun() {
  P.hp = 0; ST.dead = true; ST.runOver = true; closePanel(); P.stats.deaths++; P.stats.runs++;
  META.best = Math.max(META.best, P.depth);
  if (!ST.sandbox) { META.board.push({d:P.depth, lv:P.level, k:P.kills, c:P.coins, w:(ITEMS[P.equip.weapon] || {}).name || '', df:P.diff, t:Date.now()}); META.board.sort((a, b) => b.d - a.d || b.lv - a.lv || b.k - a.k); META.board.length = Math.min(META.board.length, 10); }
  const line = deathLine(ST.lastHit, P.depth, META);
  $('summary').innerHTML = `<b>${line}</b><br>وصلت ${BIOMES[biomeOf(P.depth)].name} · طابق ${floorOf(P.depth)} (عمق ${P.depth}) · مستوى ${P.level}<br>جمعت ${P.coins} عملة · أعمق عمق ليك ${META.best}`;
  try { localStorage.removeItem(SAVE); } catch (e) {}
  saveMeta(); play('Death_A', true, 1); $('dead').hidden = false;
}

export function revive() { startRun(P.diff); }

export function blocked(x, z, r) {
  if (Math.abs(x) > HALF_X - r + 0.4 || Math.abs(z) > HALF_Z - r + 0.4) return true;
  return solids.some(s => Math.hypot(x - s.x, z - s.z) < s.r + r * 0.6);
}

export function move(o, dx, dz, r) {
  // اللاعب والأعداء بينزلقوا حوالين العوايق المدورة بدل ما يقفوا فيها
  {
    let x = o.x + dx, z = o.z + dz, slid = false;
    for (const s of solids) {
      const gap = s.r + r * 0.6 + 0.01, d = Math.hypot(x - s.x, z - s.z);
      if (d >= gap || !d) continue;
      let nx = (x - s.x) / d, nz = (z - s.z) / d;
      // لو داخل عليه بالظبط من النص، ميّل شوية عشان تعدّي من جنبه
      if (Math.abs(nx * dz - nz * dx) < 0.25 * Math.hypot(dx, dz)) { const t = nx; nx -= nz * 0.3; nz += t * 0.3; const l = Math.hypot(nx, nz); nx /= l; nz /= l; }
      x = s.x + nx * gap; z = s.z + nz * gap; slid = true;
    }
    if (slid && !blocked(x, z, r)) { o.x = x; o.z = z; return; }
  }
  if (!blocked(o.x + dx, o.z, r)) o.x += dx;
  if (!blocked(o.x, o.z + dz, r)) o.z += dz;
}
