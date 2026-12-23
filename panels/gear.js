// لوحة «gear»: دالة بتاخد (صندوق اللوحة box، ودالة الترويسة head) وبترسم محتواها.
import {BAG_MAX, describe, itemName, score, sellValue} from '../rpg.js';
import {ITEMS, MASTERY_BONUS, RARITY, SLOTS, TRAITS, masteryLevel} from '../data.js';
import {$} from '../dom.js';
import {P} from '../core.js';
import {wear} from '../npc.js';
import {evoCards} from '../ui.js';
import {ST} from '../state.js';

export const id = 'gear';
export default function draw(box, head) {
  const mk = P.mastery[P.equip.weapon], inMarket = ST.floorKind === 'market' && ST.running && !ST.sandbox;
  const lines = it => describe(it).map(l => `<span>${l}</span>`).join('');
  const slotsHtml = SLOTS.map(([slot, label]) => { const it = P.gear[slot];
    return `<div class="card ${it ? 'on' : ''}" style="cursor:default"><span>${label}</span>${it ? `<strong style="color:${RARITY[it.r].color}">${itemName(it)}</strong>${lines(it)}` : '<strong>فاضي</strong>'}</div>`; }).join('');
  const bagHtml = P.bag.length ? P.bag.map(it => { const slot = ITEMS[it.id].slot, cur = P.gear[slot], diff = cur ? score(it) - score(cur) : 1;
    return `<div class="card" style="cursor:default"><strong style="color:${RARITY[it.r].color}">${itemName(it)}</strong><span>${SLOTS.find(x => x[0] === slot)[1]} · مستوى ${it.d}</span>${lines(it)}<span style="color:${diff > 0 ? '#79f29a' : '#ff8a8a'}">${diff > 0 ? '▲ أقوى من اللي لابسه' : '▼ أضعف من اللي لابسه'}</span>
      <div class="row"><button class="chip on" data-do="wear" data-id="${it.u}">البس</button><button class="chip" data-do="sell" data-id="${it.u}">${inMarket ? 'بيع' : 'ارمي'} (${sellValue(it, inMarket)})</button></div></div>`; }).join('') : '<p>الشنطة فاضية. العتاد بيقع من الأعداء المميزين والزعما وبيتباع في السوق.</p>';
  box.innerHTML = head('العتاد') + `<p>خبرة ال${ITEMS[P.equip.weapon].name}: ${masteryLevel(mk)} (ضرر +${masteryLevel(mk) * MASTERY_BONUS * 100 | 0}%) · عملاتك ${P.coins}</p><p style="color:var(--gold)">ميزة ال${ITEMS[P.equip.weapon].name}: <b>${TRAITS[P.equip.weapon].name}</b> — ${TRAITS[P.equip.weapon].desc}</p>${evoCards()}<h3 class="lib-title">اللي لابسه</h3><div class="grid" style="--n:2">${slotsHtml}</div><h3 class="lib-title">الشنطة <bdi dir="ltr">${P.bag.length} / ${BAG_MAX}</bdi></h3><p>${inMarket ? 'إنت في السوق: البيع بسعر أحسن.' : 'الرمي بيديك عملات قليلة. البيع في السوق بيديك أكتر.'}</p><div class="grid" style="--n:2">${bagHtml}</div>`;
}
