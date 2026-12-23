// لوحة «menu»: دالة بتاخد (صندوق اللوحة box، ودالة الترويسة head) وبترسم محتواها.
import {BIOMES, biomeOf, floorOf} from '../story.js';
import {$} from '../dom.js';
import {P} from '../core.js';
import {ST} from '../state.js';

export const id = 'menu';
export default function draw(box, head) {
  box.innerHTML = head('إيقاف مؤقت') + `<p>${ST.sandbox ? 'وضع التدريب' : `${BIOMES[biomeOf(P.depth)].name} · طابق ${floorOf(P.depth)} · مستوى ${P.level}`}</p>` +
    `<div class="grid" style="--n:2"><button class="card on" data-do="close"><strong>استئناف</strong></button><button class="card" data-do="go" data-id="settings"><strong>الإعدادات</strong></button><button class="card" data-do="go" data-id="record"><strong>الإحصائيات</strong></button><button class="card" data-do="tomain"><strong>القائمة الرئيسية</strong><span>${ST.sandbox ? 'خروج من التدريب' : 'تقدمك بيتحفظ'}</span></button></div>` +
    '<h3 class="lib-title">إزاي تلعب</h3><p>الدايرة الشمال للحركة. «ضرب» دوس عليه أو امسكه، والضربة التالتة أقوى. التلات دواير الملونة مهاراتك. «مراوغة» بتعدّيك من الضرب.<br>اقتل أعداء الطابق والبوابة تتفتح. الطابق 4 و8 سوق، و2 و6 و9 أحداث، والعاشر زعيم. الأعداء بيوقعوا عملات تشتري بيها من التاجر. لو مت بتبدأ محاولة جديدة بس المهارات اللي جمعتها بتفضل في مجموعتك.<br>كل ما تقتل بسلاح خبرته تزيد ويفتح له تطور في «العتاد».</p>';
}
