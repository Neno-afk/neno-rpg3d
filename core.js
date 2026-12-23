import {BAG_MAX, itemStat, makeItem} from './rpg.js';
import {BASE, DIFFICULTY, TRAITS, EVOLUTIONS, EVO_LEVELS, ITEMS, MASTERY_BONUS, PASSIVES, SLOTS, STATS, masteryLevel} from './data.js';
import {skillOf as buildSkill, normKey} from './parts.js';
import {ring} from './combat.js';
import {fx} from './systems.js';
import {ST} from './state.js';

/* ---------- الحالة والحفظ ---------- */
export const SAVE = 'neno-rpg3d-v1';

export const P = {x:0, z:3, fx:0, fz:1, hp:1, mp:1, level:1, xp:0, points:0, potions:2, kills:0, pranks:{}, pdraft:0, pbonus:{}, library:[], picks:{}, sklv:1, depth:1, best:1, mastery:{}, evo:{}, diff:'hard', coins:0,
  gear:{weapon:makeItem('sword', 0, 1), armor:makeItem('cloth', 0, 1), head:null, boots:null, ring:null, amulet:null}, bag:[],
  equip:{armor:'cloth', head:null, weapon:'sword'}, slots:['wave.ice..', null, null], ranks:{}, endless:false,
  /* القطع اللي اتفتحت: الورشة بتركّب منها بس (التدريب بيفتح الكل) */
  parts:{shape:['wave', 'nova'], element:['ice', 'fire'], effect:[], mod:[]}};

/* المحاولة الحالية (بتتمسح لما تموت) */
export const KEPT = ['level','xp','points','kills','slots','ranks','pranks','pdraft','pbonus','library','picks','sklv','depth','best','mastery','evo','diff','coins','gear','bag','parts','endless'];

export const FRESH = JSON.stringify(Object.fromEntries(KEPT.map(k => [k, P[k]])));

/* الحاجات الدائمة بره المحاولة: المجموعة والإحصائيات العامة */
export const META_DEFAULT = {col:[], best:1, wins:0, endings:{}, intro:false, firstBoss:false, lastDeath:'', lastWelcome:'', board:[], stats:{time:0, deaths:0, bosses:0, potions:0, maxHit:0, kills:0, games:0, runs:0}};

export const META = JSON.parse(JSON.stringify(META_DEFAULT));

let hadMeta = false;

try { const m = JSON.parse(localStorage.getItem(SAVE + '-meta')); if (m && typeof m === 'object') { hadMeta = true; Object.assign(META, m); } } catch (e) {}

META.stats = {...META_DEFAULT.stats, ...(META.stats || {})};

if (!Array.isArray(META.col)) META.col = [];
if (!Array.isArray(META.board)) META.board = [];

if (!META.endings || typeof META.endings !== 'object') META.endings = {};

META.col = [...new Set(META.col.map(normKey).filter(Boolean))];

let legacy = null;

export const readSave = () => { for (const key of [SAVE, SAVE + '-bak']) { try { const d = JSON.parse(localStorage.getItem(key)); if (d && typeof d === 'object') return d; } catch (e) {} } return null; };

try { const d = readSave(); if (d && typeof d === 'object') { legacy = d; for (const k of KEPT) if (d[k] !== undefined) P[k] = d[k]; if (d.ppoints === undefined) P.ppoints = d.level || 1; } } catch (e) {}

/* حفظ من نسخ قديمة: العتاد القديم بيتحول لقطع، والباسيف القديم بيتلغي وبياخد اختيارات جديدة */
if (legacy && (!legacy.gear || typeof legacy.gear !== 'object')) {
  const eq = legacy.equip || {}, owned = Array.isArray(legacy.owned) ? legacy.owned : Object.keys(ITEMS), rar = legacy.rarity || {};
  P.gear = {weapon:null, armor:null, head:null, boots:null, ring:null, amulet:null}; P.bag = [];
  for (const id of owned) { if (!ITEMS[id]) continue; const it = makeItem(id, Math.min(3, rar[id] || 0), 1); if (eq[ITEMS[id].slot] === id && !P.gear[ITEMS[id].slot]) P.gear[ITEMS[id].slot] = it; else P.bag.push(it); }
  P.pranks = {}; P.pbonus = {}; P.pdraft = Math.min(5, 1 + Math.floor(((legacy.depth || 1) - 1) / 10));
  if (legacy.owned === undefined) P.coins = 0;
}

P.stats = META.stats;

if (!P.gear || typeof P.gear !== 'object') P.gear = {};

for (const [slot] of SLOTS) { const it = P.gear[slot]; if (!it || !ITEMS[it.id] || ITEMS[it.id].slot !== slot || !Array.isArray(it.m)) P.gear[slot] = null; }

if (!P.gear.weapon) P.gear.weapon = makeItem('sword', 0, 1);

if (!P.gear.armor) P.gear.armor = makeItem('cloth', 0, 1);

P.bag = (Array.isArray(P.bag) ? P.bag : []).filter(it => it && ITEMS[it.id] && Array.isArray(it.m)).slice(0, BAG_MAX);

for (const k of Object.keys(P.pranks || {})) if (!PASSIVES[k]) delete P.pranks[k];

if (!P.pbonus || typeof P.pbonus !== 'object') P.pbonus = {};

if (!(P.pdraft >= 0)) P.pdraft = 0;

export function syncEquip() { P.equip = {}; for (const [slot] of SLOTS) P.equip[slot] = P.gear[slot] ? P.gear[slot].id : null; }

syncEquip();

P.stats.kills = Math.max(P.stats.kills, P.kills);

export const HAD_SAVE = !!legacy;

/* إعدادات الجهاز: منفصلة عن التقدم، فلعبة جديدة ما تمسحهاش */
export const SET = {muted:false, shake:true};

try { Object.assign(SET, JSON.parse(localStorage.getItem(SAVE + '-settings')) || {}); } catch (e) {}

export const saveSettings = () => { try { localStorage.setItem(SAVE + '-settings', JSON.stringify(SET)); } catch (e) {} };

export const saveMeta = () => { try { localStorage.setItem(SAVE + '-meta', JSON.stringify(META)); } catch (e) {} };

/* الحفظ: رقم نسخة (v) + نسخة احتياطية من آخر حفظ سليم، عشان لو الحفظ الأساسي اتلف نرجع للي قبله */
export const SAVE_VERSION = 2;

let lastBackup = 0;

export const save = () => {
  saveMeta();
  if (ST.dead || ST.sandbox || ST.runOver) return;
  try {
    const now = Date.now(), prev = localStorage.getItem(SAVE);
    if (prev && now - lastBackup > 30000) { JSON.parse(prev); localStorage.setItem(SAVE + '-bak', prev); lastBackup = now; }
  } catch (e) {}
  try { localStorage.setItem(SAVE, JSON.stringify({v:SAVE_VERSION, ...Object.fromEntries(KEPT.map(k => [k, P[k]]))})); } catch (e) {}
};

export const hardness = () => DIFFICULTY[P.diff] || DIFFICULTY.hard;

export const buffs = {};

export function stat(k) {
  let flat = (BASE[k] || 0) + (k === 'luck' ? hardness().luck : 0), pct = 0;
  const apply = (s, n) => { flat += ((s.add || {})[k] || 0) * n; pct += ((s.pct || {})[k] || 0) * n; };
  for (const it of Object.values(P.gear)) if (it) { flat += itemStat(it, 'add', k); pct += itemStat(it, 'pct', k); }
  const tr = TRAITS[P.equip.weapon]; if (tr) apply(tr, 1);
  for (const [id, r] of Object.entries(P.ranks)) if (STATS[id]) apply(STATS[id], r);
  for (const id of Object.keys(P.pranks)) if (PASSIVES[id]) apply(PASSIVES[id], 1);
  const pb = P.pbonus[k]; if (pb) { flat += pb.add || 0; pct += pb.pct || 0; }
  for (const b of Object.values(buffs)) if (b.t > 0 && b.m[k]) { flat += b.m[k].add || 0; pct += b.m[k].pct || 0; }
  if (k === 'atk') flat += (P.level - 1) * 2;
  if (k === 'hp') flat += (P.level - 1) * 10;
  if (k === 'atk') pct += masteryLevel(P.mastery[P.equip.weapon]) * MASTERY_BONUS;
  const v = flat * (1 + pct);
  if (k === 'crit') return Math.min(0.7, v > 0.35 ? 0.35 + (v - 0.35) * 0.4 : v);
  if (k === 'critdmg') return Math.min(5, v > 3 ? 3 + (v - 3) * 0.4 : v);
  return v;
}

export const skillOf = key => buildSkill(key, P.equip.weapon, P.sklv || 1);

P.library = (Array.isArray(P.library) ? P.library : []).map(normKey).filter(Boolean);

if (!P.evo || typeof P.evo !== 'object') P.evo = {};

P.slots = [0, 1, 2].map(i => Array.isArray(P.slots) && P.slots[i] ? normKey(P.slots[i]) : null);

if (!P.slots.some(Boolean)) P.slots[0] = 'wave.ice..';

/* ---------- القطع المفتوحة ---------- */
export const PART_KINDS = ['shape', 'element', 'effect', 'mod'];
if (!P.parts || typeof P.parts !== 'object') P.parts = {shape:['wave', 'nova'], element:['ice', 'fire'], effect:[], mod:[]};
for (const k of PART_KINDS) if (!Array.isArray(P.parts[k])) P.parts[k] = [];
export const ownsPart = (t, id) => ST.sandbox || P.parts[t].includes(id);
export function unlockPart(t, id) { if (!id || P.parts[t].includes(id)) return false; P.parts[t].push(id); return true; }
export function unlockFromKey(key) {
  const s = buildSkill(key); if (!s) return;
  unlockPart('shape', s.shape); s.elements.forEach(e => unlockPart('element', e)); s.effects.forEach(e => unlockPart('effect', e)); s.mods.forEach(m => unlockPart('mod', m));
}
[...P.slots, ...P.library].filter(Boolean).forEach(unlockFromKey);
P.sklv = Math.max(P.sklv || 1, ...P.library.map(k => (buildSkill(k) || {level:1}).level), ...P.slots.map(k => (buildSkill(k) || {level:1}).level));
if (!P.picks || typeof P.picks !== 'object') P.picks = {};
P.library = []; // مفيش مكتبة: القطع بس هي اللي بتتحفظ

/* التطور شغال لو اخترته والخبرة وصلتله */
export const evoOn = id => EVOLUTIONS[P.equip.weapon].some((pair, tier) => masteryLevel(P.mastery[P.equip.weapon]) >= EVO_LEVELS[tier] && (P.evo[P.equip.weapon] || [])[tier] === id && pair.some(o => o.id === id));

export const evoWaiting = () => EVOLUTIONS[P.equip.weapon].filter((pair, tier) => masteryLevel(P.mastery[P.equip.weapon]) >= EVO_LEVELS[tier] && !(P.evo[P.equip.weapon] || [])[tier]).length;

export const infusion = () => evoOn('element') ? skillOf(P.slots[0]).element : null;

export const need = () => 40 + (P.level - 1) * 25;
