import {BAG_MAX, buyPrice, describe, itemName, makeItem, pickPassives, rollDraft, rollItem, sellValue} from './rpg.js';
import {ITEMS, RARITY} from './data.js';
import {QUIPS} from './story.js';
import * as THREE from 'three';
import {skillOf as buildSkill, dropKey} from './parts.js';
import {clone as cloneSkinned} from './lib/utils/SkeletonUtils.js';
import {sound} from './fx.js';
import {world} from './dom.js';
import {META, P, PART_KINDS, save, stat, syncEquip, unlockFromKey} from './core.js';
import {models, scene, toonify} from './scene.js';
import {dress, hero} from './hero.js';
import {PST, floating, giveItem, hurt, say} from './combat.js';
import {project} from './loop.js';
import {openPanel} from './ui.js';
import {ST} from './state.js';

export function makeNpc(model, x, z, name) {
  const src = models[model] || models.Rogue_Hooded, root = cloneSkinned(src.scene);
  toonify(root); root.scale.setScalar(1.1); root.position.set(x, 0, z); scene.add(root);
  const mixer = new THREE.AnimationMixer(root), idle = [...src.animations, ...models.Knight.animations].find(c => c.name === 'Idle');
  if (idle) mixer.clipAction(idle).play();
  const el = document.createElement('div'); el.className = 'npc'; el.textContent = name; world.appendChild(el);
  ST.npc = {root, mixer, el, x, z};
}

export function dropNpc() {
  if (!ST.npc) return;
  scene.remove(ST.npc.root); ST.npc.root.traverse(o => { if (o.isMesh) o.material.dispose(); }); ST.npc.el.remove(); ST.npc = null;
}

export function npcUpdate(dt) {
  if (!ST.npc) return;
  ST.npc.mixer.update(dt);
  ST.npc.root.rotation.y = Math.atan2(P.x - ST.npc.x, P.z - ST.npc.z);
  const [px, py] = project(ST.npc.x, 3, ST.npc.z); ST.npc.el.style.left = px + 'px'; ST.npc.el.style.top = py + 'px';
}

export function npcTalk() {
  const near = Math.hypot(P.x - ST.npc.x, P.z - ST.npc.z) < 2.4;
  if (!near) { ST.nearLock = false; return; }
  if (ST.nearLock || ST.dead) return;
  ST.nearLock = true;
  if (ST.floorKind === 'market') { ST.quip = QUIPS[Math.floor(Math.random() * QUIPS.length)]; openPanel('market'); }
  else if (ST.floorKind === 'event') openPanel('event');
}

/* المخزن: بيتحدد لما تدخل الطابق */
export function makeStock() {
  const d = P.depth, luck = stat('luck'), out = [];
  out.push({kind:'potion', name:'جرعة شفا', desc:'ترجّع نص الدم', price:20 + 2 * d});
  out.push({kind:'potion', name:'جرعة شفا', desc:'ترجّع نص الدم', price:24 + 2 * d});
  for (let i = 0; i < 4; i++) { const it = rollItem(d, luck + 1, i === 0 ? 1 : 0); out.push({kind:'item', it, name:itemName(it), desc:describe(it).join('، '), price:buyPrice(it), color:RARITY[it.r].color}); }
  out.push({kind:'points', name:'ترقية إحصائية', desc:'اختار 1 من 4 ترقيات', price:70 + 6 * d});
  return out;
}

export function buy(i) {
  const o = ST.stock[i];
  if (!o || o.sold) return;
  if (P.coins < o.price) return say('عملاتك مش كفاية');
  if (o.kind === 'item' && P.bag.length >= BAG_MAX) return say('الشنطة مليانة');
  P.coins -= o.price; o.sold = true; sound.loot();
  if (o.kind === 'potion') P.potions = Math.min(9, P.potions + 1);
  else if (o.kind === 'skill') addSkill(o.key);
  else if (o.kind === 'item') { P.bag.push(o.it); say(`اشتريت ${o.name}`); }
  else if (o.kind === 'points') P.points++;
}

export function sellItem(u, market) {
  const i = P.bag.findIndex(x => x.u === u);
  if (i < 0) return;
  const c = sellValue(P.bag[i], market); P.coins += c; P.bag.splice(i, 1); sound.loot(); say(`${market ? 'بعت' : 'رميت'} ب ${c} عملة`);
}

export function wear(u) {
  const i = P.bag.findIndex(x => x.u === u);
  if (i < 0) return;
  const it = P.bag[i], slot = ITEMS[it.id].slot, old = P.gear[slot], ratio = P.hp / stat('hp');
  P.bag.splice(i, 1); if (old) P.bag.push(old);
  P.gear[slot] = it; syncEquip(); P.hp = Math.max(1, ratio * stat('hp')); P.mp = Math.min(P.mp, stat('mp'));
  dress(); hero.mixer.update(0);
}

/* مهارة جديدة: بتفتحلك قطعها (شكل/عناصر/تأثيرات/تعديلات)، ولو فيه خانة فاضية بتتركب فيها */
export function addSkill(key) {
  const before = PART_KINDS.reduce((n, k) => n + P.parts[k].length, 0);
  unlockFromKey(key);
  const body = key.split('@')[0];
  if (!META.col.includes(body)) META.col.push(body);
  const empty = P.slots.indexOf(null);
  if (empty >= 0) P.slots[empty] = key;
  P.sklv = Math.max(P.sklv || 1, buildSkill(key).level);
  const sk = buildSkill(key), gained = PART_KINDS.reduce((n, k) => n + P.parts[k].length, 0) - before;
  say(gained ? `قطع جديدة اتفتحت (${gained}) من ${sk.name}` : `${sk.name}: كل قطعها معاك`); floating(P.x, 2.8, P.z, gained ? `+${gained} قطعة` : 'مهارة!', sk.color, 22);
  save();
}

/* أدوات الأحداث */
export const eventTools = {
  coins: n => { P.coins = Math.max(0, P.coins + n); floating(P.x, 2.6, P.z, (n >= 0 ? '+' : '') + n + ' عملة', '#ffd84a', 18); },
  hurt: p => { P.hp = Math.max(1, P.hp - stat('hp') * p); floating(P.x, 2.6, P.z, 'أخ!', '#ff6464', 20); },
  heal: p => { P.hp = Math.min(stat('hp'), P.hp + stat('hp') * p); },
  points: n => { P.points += n; }, have: () => P.coins, item: r => giveItem(rollItem(P.depth, stat('luck'), r)),
  upgrade: () => { const it = P.gear.weapon; if (!it || it.r >= 3) return false; const n = makeItem(it.id, it.r + 1, Math.max(it.d, P.depth)); n.u = it.u; P.gear.weapon = n; return true; },
  potions: n => { P.potions = Math.min(9, P.potions + n); },
  chance: p => Math.random() < p,
  skill: bonus => addSkill(dropKey(P.depth + bonus, stat('luck'))),
  skip: () => { ST.skipFloor = true; },
};

export function chooseEvent(i) {
  const c = ST.eventState.ev.choices[i];
  if (ST.eventState.result !== null) return;
  if (c.cost && P.coins < c.cost) return say('عملاتك مش كفاية');
  if (c.cost) P.coins -= c.cost;
  ST.eventState.result = c.run(eventTools) || '';
  save();
}

export function levelUp() {
  P.level++; P.points++; P.xp = 0; P.hp = stat('hp'); P.mp = stat('mp');
  say(`مستوى ${P.level}! خد نقطة من الإحصائيات`);
}

/* حوار: lines = [{who, text}] */
export function talk(lines, done) { ST.talkState = {lines, i:0, done}; openPanel('talk'); }

/* مكافأة الزعيم: اختار مهارة من 3 */
export function openReward() {
  ST.rewardOpts = [];
  for (let i = 0; i < 3; i++) ST.rewardOpts.push(dropKey(P.depth + 1, stat('luck') + 1));
  for (const k of ST.rewardOpts) { const body = k.split('@')[0]; if (!META.col.includes(body)) META.col.push(body); }
  save(); openPanel('reward');
}

export const calm = () => !!ST.portal || ST.floorKind === 'market' || ST.floorKind === 'event' || ST.floorKind === 'rest';

export const rerollCost = () => 4 + 3 * ST.draftRolls + Math.floor(P.depth / 3);

export function openLevelUp() { if (!ST.draft) { ST.draft = rollDraft(stat('luck')); ST.draftRolls = 0; } openPanel('levelup'); }

export function openPassivePick() { if (!ST.ppickOpts.length) ST.ppickOpts = pickPassives(Object.keys(P.pranks)); if (!ST.ppickOpts.length) { P.pdraft = 0; return; } openPanel('ppick'); }

export function resetPassiveOne(id) { delete PST[id]; }

export function autoDrafts() {
  if (ST.dead || ST.sandbox || ST.panel || ST.menuOn) return;
  if (ST.pauseDrafts > 0) { ST.pauseDrafts -= 0.016; if (P.pdraft <= 0) return; }
  if (P.pdraft > 0) openPassivePick();
}
