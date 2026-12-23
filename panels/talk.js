// لوحة «talk»: دالة بتاخد (صندوق اللوحة box، ودالة الترويسة head) وبترسم محتواها.
import {$} from '../dom.js';
import {last} from '../ui.js';
import {ST} from '../state.js';

export const id = 'talk';
export default function draw(box, head) {
  const l = ST.talkState.lines[ST.talkState.i], last = ST.talkState.i === ST.talkState.lines.length - 1;
  box.innerHTML = `<h2>${l.who}</h2><p style="font-size:17px;line-height:1.9">${l.text}</p><div class="grid" style="--n:1"><button class="card on" data-do="talk"><strong>${last ? 'يلا' : 'التالي'}</strong></button></div>`;
}
