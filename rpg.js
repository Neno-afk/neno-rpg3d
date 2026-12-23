// عتاد عشوائي وترقيات الإحصائيات واختيار الباسيف. كله بيانات ودوال صغيرة من غير اعتماد على اللعبة.
import {ITEMS, MODS, RARITY, STATS, TIERS, PASSIVES, STAT_NAMES} from './data.js';

export const BAG_MAX = 30;
export const uid = () => Math.random().toString(36).slice(2, 9);
const pick = list => list[Math.floor(Math.random() * list.length)];
const depthMul = d => 1 + 0.07 * (Math.max(1, d) - 1);

/* ندرة عشوائية: الحظ والعمق بيرفعوها. min = أقل ندرة */
export function rollRarity(luck, min = 0) {
  const roll = Math.random() - luck * 0.025;
  return Math.max(min, roll < 0.03 ? 3 : roll < 0.16 ? 2 : roll < 0.45 ? 1 : 0);
}
export function makeItem(id, r, depth) {
  const base = ITEMS[id], slot = base.slot, mods = [], pool = [...(MODS[slot] || [])], n = Math.min(r, pool.length);
  for (let i = 0; i < n; i++) {
    const [k, kind, v, label] = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
    const val = v * (0.7 + Math.random() * 0.7) * depthMul(depth) * (1 + r * 0.2);
    mods.push({k, kind, v:kind === 'add' && v >= 1 ? Math.max(1, Math.round(val)) : +val.toFixed(3), label});
  }
  return {u:uid(), id, r, d:depth, m:mods};
}
export function rollItem(depth, luck, minR = 0, slot = null) {
  const ids = Object.keys(ITEMS).filter(id => !slot || ITEMS[id].slot === slot);
  return makeItem(pick(ids), rollRarity(luck, minR), depth);
}
/* إحصائية القطعة: الأساس بتكبره الندرة والعمق (للمميزات بس) + الخصائص العشوائية */
export function itemStat(it, group, k) {
  const base = ITEMS[it.id];
  let x = (base[group] || {})[k] || 0;
  if (x > 0) x *= RARITY[it.r].mult * depthMul(it.d);
  for (const m of it.m) if (m.kind === group && m.k === k) x += m.v;
  return x;
}
const fmtStat = (k, group, x) => {
  const pct = group === 'pct' || ['crit', 'critdmg', 'leech', 'cdr', 'dodge', 'coinmul'].includes(k);
  const v = pct ? Math.round(x * 1000) / 10 : Math.round(x * 10) / 10;
  return `${STAT_NAMES[k] || k} ${v > 0 ? '+' : ''}${v}${pct ? '%' : ''}`;
};
export function describe(it) {
  const base = ITEMS[it.id], keys = new Set(), out = [];
  for (const g of ['add', 'pct']) for (const k of Object.keys(base[g] || {})) keys.add(g + ':' + k);
  for (const m of it.m) keys.add(m.kind + ':' + m.k);
  for (const key of keys) { const [g, k] = key.split(':'), x = itemStat(it, g, k); if (x) out.push(fmtStat(k, g, x)); }
  return out;
}
const W = {hp:0.12, mp:0.05, atk:4, def:3, luck:4, speed:30, crit:120, critdmg:40, leech:250, aspd:100, cdr:100, dodge:150, hpregen:8, coinmul:30, power:60, regen:20, area:30};
export function score(it) {
  let s = 0;
  for (const g of ['add', 'pct']) for (const k of new Set([...Object.keys(ITEMS[it.id][g] || {}), ...it.m.filter(m => m.kind === g).map(m => m.k)])) s += itemStat(it, g, k) * (W[k] || 1) * (g === 'pct' ? (k === 'atk' ? 12 : 1) : 1);
  return s;
}
export const itemValue = it => Math.round((18 + 9 * it.d) * (1 + it.r * 1.3) * (ITEMS[it.id].slot === 'weapon' ? 1.25 : 1));
export const sellValue = (it, market) => Math.max(1, Math.round(itemValue(it) * (market ? 0.6 : 0.2)));
export const buyPrice = it => Math.round(itemValue(it) * 1.8);
export const itemName = it => `${ITEMS[it.id].name} · ${RARITY[it.r].name}`;

/* ترقية الإحصائيات: 4 اختيارات، كل واحد بدرجة عشوائية (الحظ بيحسّنها) */
export function rollDraft(luck, n = 4) {
  const ids = Object.keys(STATS), out = [];
  while (out.length < n) {
    const id = ids.splice(Math.floor(Math.random() * ids.length), 1)[0];
    const ws = TIERS.map((t, i) => t.w * (i === 0 ? 1 : 1 + luck * 0.25 * i)), total = ws.reduce((a, b) => a + b, 0);
    let roll = Math.random() * total, tier = 0;
    for (let i = 0; i < ws.length; i++) if ((roll -= ws[i]) <= 0) { tier = i; break; }
    out.push({id, tier});
  }
  return out;
}
export const draftValue = (id, tier) => TIERS[tier].n;
export function statDesc(id, n) {
  const s = STATS[id], parts = [];
  for (const g of ['add', 'pct']) for (const [k, v] of Object.entries(s[g] || {})) parts.push(fmtStat(k, g, v * n));
  return parts.join('، ');
}
export function pickPassives(owned, n = 3) {
  const pool = Object.keys(PASSIVES).filter(id => !owned.includes(id)), out = [];
  while (out.length < n && pool.length) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  return out;
}
