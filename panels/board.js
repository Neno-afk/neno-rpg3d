// لوحة «board»: أفضل 10 محاولات على الجهاز
import {META} from '../core.js';
export const id = 'board';
const DIFF = {normal:'عادي', hard:'صعب', night:'كابوس'};
export default function draw(box, head) {
  const rows = META.board.map((r, i) => `<tr><td>${i + 1}</td><td><b>${r.d}</b></td><td>${r.lv}</td><td>${r.k}</td><td>${r.w || '-'}</td><td>${DIFF[r.df] || r.df || ''}</td></tr>`).join('');
  box.innerHTML = head('لوحة الصدارة') + (rows ? `<table style="width:100%;border-collapse:collapse;font-size:14px;line-height:2"><tr style="color:var(--gold)"><td>#</td><td>العمق</td><td>المستوى</td><td>القتلى</td><td>السلاح</td><td>الصعوبة</td></tr>${rows}</table><p>أفضل 10 محاولات على جهازك</p>` : '<p>لسه مفيش محاولات. العب محاولة وهتظهر هنا.</p>');
}
