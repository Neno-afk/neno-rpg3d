// لوحة «levelup»: دالة بتاخد (صندوق اللوحة box، ودالة الترويسة head) وبترسم محتواها.
import {statDesc} from '../rpg.js';
import {RARITY, STATS, TIERS} from '../data.js';
import {$} from '../dom.js';
import {P} from '../core.js';
import {rerollCost} from '../npc.js';
import {ST} from '../state.js';

export const id = 'levelup';
export default function draw(box, head) {
  const d = ST.draft || [];
  box.innerHTML = `<h2>ترقية إحصائية</h2><p>اختار واحدة. جاهز عندك ${P.points} ترقية.</p><div class="grid" style="--n:2">${d.map((o, i) => { const n = TIERS[o.tier].n, color = RARITY[o.tier].color;
    return `<button class="card" data-do="pick" data-id="${i}" style="border-color:${color}"><strong style="color:${color}">${STATS[o.id].name} · ${TIERS[o.tier].name}</strong><span>${statDesc(o.id, n)}</span></button>`; }).join('')}</div>
    <div class="grid" style="--n:1"><button class="card ${P.coins < rerollCost() ? 'locked' : ''}" data-do="reroll"><strong>غيّر الاختيارات</strong><span>${rerollCost()} عملة</span></button><button class="card" data-do="later"><strong>بعدين</strong></button></div>`;
}
