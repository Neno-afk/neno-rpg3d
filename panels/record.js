// لوحة «record»: دالة بتاخد (صندوق اللوحة box، ودالة الترويسة head) وبترسم محتواها.
import {ITEMS} from '../data.js';
import {$} from '../dom.js';
import {META, P} from '../core.js';
import {ST} from '../state.js';

export const id = 'record';
export default function draw(box, head) {
  const st = P.stats, mins = Math.floor(st.time / 60), fav = Object.entries(P.mastery).sort((x, y) => y[1] - x[1])[0];
  const cell = (v, l) => `<div class="card"><strong>${v}</strong><span>${l}</span></div>`;
  box.innerHTML = head('الإحصائيات') + `<div class="grid" style="--n:3">` + [
    [META.best, 'أعمق عمق'], [META.col.length, 'مهارات في المجموعة'], [P.level, 'مستوى المحاولة'], [st.kills, 'أعداء اتقتلوا'], [st.bosses, 'زعما اتقتلوا'], [st.deaths, 'مرات الموت'], [st.maxHit, 'أقوى ضربة'],
    [st.potions, 'جرعات اتشربت'], [mins >= 60 ? `${Math.floor(mins / 60)} س ${mins % 60} د` : `${mins} د`, 'وقت اللعب'], [Object.values(P.parts).reduce((n, a) => n + a.length, 0), 'قطع مهارات مفتوحة'],
    [fav && ITEMS[fav[0]] ? ITEMS[fav[0]].name : '-', 'سلاحك المفضل'], [st.runs, 'محاولات انتهت'], [P.bag.filter(it => it.r > 0).length + Object.values(P.gear).filter(it => it && it.r > 0).length, 'عتاد نادر معاك'],
  ].map(([v, l]) => cell(v, l)).join('') + '</div>';
}
