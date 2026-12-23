// لوحة «ppick»: دالة بتاخد (صندوق اللوحة box، ودالة الترويسة head) وبترسم محتواها.
import {PASSIVES} from '../data.js';
import {$} from '../dom.js';
import {ST} from '../state.js';

export const id = 'ppick';
export default function draw(box, head) {
  box.innerHTML = `<h2>باسيف جديد</h2><p>اختار واحد. أقصى حاجة 5 في المحاولة، ومش هتقدر تبدّله.</p><div class="grid" style="--n:1">${ST.ppickOpts.map(id =>
    `<button class="card" data-do="ppick" data-id="${id}"><strong>${PASSIVES[id].name}</strong><span>${PASSIVES[id].desc}</span></button>`).join('')}</div>`;
}
