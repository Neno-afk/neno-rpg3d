// لوحة «stats»: دالة بتاخد (صندوق اللوحة box، ودالة الترويسة head) وبترسم محتواها.
import {STATS} from '../data.js';
import {$} from '../dom.js';
import {P, stat} from '../core.js';
import {ST} from '../state.js';

export const id = 'stats';
export default function draw(box, head) {
  const rows = [['hp','دم'], ['hpregen','تجدد الدم /ث'], ['def','دفاع'], ['dodge','مراوغة %'], ['atk','ضرر'], ['aspd','سرعة الضرب %'], ['crit','ضربة قاضية %'], ['critdmg','ضرر القاضية ×'], ['leech','امتصاص %'], ['power','قوة المهارات ×'], ['mp','مانا'], ['regen','استرجاع المانا /ث'], ['cdr','تبريد %'], ['area','مساحة ×'], ['speed','سرعة الحركة'], ['luck','حظ'], ['coinmul','عملات %']];
  const pctKeys = ['dodge', 'aspd', 'crit', 'leech', 'cdr', 'coinmul'];
  const val = k => { const x = stat(k); return pctKeys.includes(k) ? Math.round(x * 1000) / 10 : Math.round(x * 100) / 100; };
  const spend = P.points > 0;
  const list = Object.entries(STATS).map(([id, x]) => `<button class="card spend ${spend ? '' : 'locked'}" ${spend ? `data-do="spend" data-id="${id}"` : ''}><strong>${x.name}${P.ranks[id] ? ` <bdi>×${P.ranks[id]}</bdi>` : ''}</strong><span>${x.desc}</span><em>${spend ? '＋ ترقية' : ''}</em></button>`).join('');
  box.innerHTML = head('الإحصائيات') + `<p style="color:var(--gold)">نقط جاهزة: <bdi>${P.points}</bdi> · كل نقطة بتزوّد الإحصائية اللي تختارها درجة</p>` +
    `<div class="grid" style="--n:4">${list}</div>` +
    (P.points > 0 ? '<div class="grid" style="--n:1"><button class="card" data-do="openu"><strong>ترقية عشوائية (فرصة لدرجات نادرة)</strong><span>بتختار من 4 بدل ما تختار بنفسك</span></button></div>' : '') +
    `<h3 class="lib-title">إحصائياتك الحالية</h3><div class="grid" style="--n:2">${rows.map(([k, label]) => `<div class="card" style="cursor:default"><span>${label}</span><strong>${val(k)}</strong></div>`).join('')}</div>`;
}
