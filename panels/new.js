// لوحة «new»: دالة بتاخد (صندوق اللوحة box، ودالة الترويسة head) وبترسم محتواها.
import {DIFFICULTY} from '../data.js';
import {$} from '../dom.js';
import {P} from '../core.js';
import {hasSave} from '../flow.js';
import {ST} from '../state.js';

export const id = 'new';
export default function draw(box, head) {
  box.innerHTML = head('لعبة جديدة') +
    (hasSave() ? `<p style="color:#ff9a9a">هيتمسح تقدمك الحالي (مستوى ${P.level} · العمق ${P.depth}). الإعدادات والإحصائيات العامة بتفضل.</p>` : '<p>اختار الصعوبة وابدأ.</p>') +
    `<h3 class="lib-title">الصعوبة</h3><div class="grid" style="--n:3">${Object.entries(DIFFICULTY).map(([id, d]) =>
      `<button class="card ${ST.newDiff === id ? 'on' : ''}" data-do="ndiff" data-id="${id}"><strong>${d.name}</strong>${d.luck ? `<span>حظ +${d.luck}</span>` : ''}</button>`).join('')}</div>` +
    `<div class="grid" style="--n:1"><button class="card on" data-do="start"><strong>${ST.wiping ? 'متأكد؟ دوس تاني للمسح والبدء' : 'ابدأ'}</strong></button></div>`;
}
