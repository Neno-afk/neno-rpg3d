// لوحة «market»: دالة بتاخد (صندوق اللوحة box، ودالة الترويسة head) وبترسم محتواها.
import {describe, itemName, sellValue} from '../rpg.js';
import {RARITY} from '../data.js';
import {$} from '../dom.js';
import {P} from '../core.js';
import {buy} from '../npc.js';
import {ST} from '../state.js';

export const id = 'market';
export default function draw(box, head) {
  box.innerHTML = head('التاجر') + `<p>«${ST.quip}»</p><p style="color:var(--gold)">عملاتك: ${P.coins}</p><div class="grid" style="--n:2">${ST.stock.map((o, i) =>
    `<button class="card ${o.sold ? 'locked' : ''}" data-do="buy" data-id="${i}"><strong${o.color ? ` style="color:${o.color}"` : ''}>${o.name}</strong><span>${o.desc}</span><em>${o.sold ? 'اتباع' : o.price + ' عملة'}</em></button>`).join('')}</div>` +
    `<h3 class="lib-title">بيع من شنطتك</h3><div class="grid" style="--n:2">${P.bag.length ? P.bag.map(it => `<button class="card" data-do="sell" data-id="${it.u}"><strong style="color:${RARITY[it.r].color}">${itemName(it)}</strong><span>${describe(it).join('، ')}</span><em>بيع بـ ${sellValue(it, true)}</em></button>`).join('') : '<p>الشنطة فاضية.</p>'}</div>`;
}
