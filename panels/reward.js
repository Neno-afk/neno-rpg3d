// لوحة «reward»: دالة بتاخد (صندوق اللوحة box، ودالة الترويسة head) وبترسم محتواها.
import {skillOf as buildSkill} from '../parts.js';
import {$} from '../dom.js';
import {ST} from '../state.js';

export const id = 'reward';
export default function draw(box, head) {
  box.innerHTML = `<h2>وقع الزعيم!</h2><p>اختار مهارة واحدة تاخدها معاك. التلاتة اتسجلوا في مجموعتك.</p><div class="grid" style="--n:1">${ST.rewardOpts.map((k, i) => { const x = buildSkill(k);
    return `<button class="card" data-do="reward" data-id="${i}"><strong style="color:${x.color}">${x.name}</strong><span>مستوى ${x.level} · ${x.how}</span></button>`; }).join('')}</div>`;
}
