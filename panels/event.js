// لوحة «event»: دالة بتاخد (صندوق اللوحة box، ودالة الترويسة head) وبترسم محتواها.
import {$} from '../dom.js';
import {P} from '../core.js';
import {ST} from '../state.js';

export const id = 'event';
export default function draw(box, head) {
  const ev = ST.eventState.ev, done = ST.eventState.result !== null;
  box.innerHTML = `<h2>${ev.title}</h2><p>${ev.text}</p><p style="color:var(--gold)">عملاتك: ${P.coins}</p>` + (done
    ? `<p><b>${ST.eventState.result || 'اتفضلت.'}</b></p><div class="grid" style="--n:1"><button class="card on" data-do="close"><strong>كمّل</strong></button></div>`
    : `<div class="grid" style="--n:1">${ev.choices.map((c, i) => `<button class="card ${c.cost && P.coins < c.cost ? 'locked' : ''}" data-do="event" data-id="${i}"><strong>${c.label}</strong>${c.cost ? `<span>${c.cost} عملة</span>` : ''}</button>`).join('')}</div>`);
}
