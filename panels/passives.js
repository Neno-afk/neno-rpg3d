// لوحة «passives»: دالة بتاخد (صندوق اللوحة box، ودالة الترويسة head) وبترسم محتواها.
import {PASSIVES} from '../data.js';
import {$} from '../dom.js';
import {P} from '../core.js';
import {ST} from '../state.js';

export const id = 'passives';
export default function draw(box, head) {
  const own = Object.keys(P.pranks);
  box.innerHTML = head('الباسيف') + `<p>${own.length} من 5 · بتاخد واحد جديد كل 10 طوابق (بعد الزعيم).</p><div class="grid" style="--n:1">${own.length ? own.map(id => `<div class="card on" style="cursor:default"><strong>${PASSIVES[id].name}</strong><span>${PASSIVES[id].desc}</span></div>`).join('') : '<p>لسه معاكش باسيف.</p>'}</div>` +
    (P.pdraft > 0 ? '<div class="grid" style="--n:1"><button class="card on" data-do="openp"><strong>اختار باسيف جديد</strong></button></div>' : '');
}
