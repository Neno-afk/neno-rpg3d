// لوحة «pvpprep»: التجهيز قبل القتال: 3 مهارات (ظبّطها أو عشوائي) + باسيف واحد من 3 + جاهز.
import {PASSIVES} from '../data.js';
import {ELEMENTS, RUNES} from '../parts.js';
import {P, skillOf} from '../core.js';
import {PV} from '../pvp.js';
import {esc} from './pvp.js';

export const id = 'pvpprep';
export default function draw(box) {
  const slots = P.slots.map((k, i) => {
    const s = skillOf(k);
    return `<button class="card" data-do="pvedit" data-id="${i}"><span>مهارة ${i + 1} · دوس للتعديل</span>${s ? `<strong style="color:${s.color}">${s.short} ${ELEMENTS[s.element].adj}</strong><span>${s.runes.map(r => RUNES[r].name).join('، ') || 'من غير تأثير'} · ${s.mp} مانا</span>` : '<strong>فاضية</strong>'}</button>`;
  }).join('');
  const passives = PV.passiveOpts.map(id => `<button class="card ${PV.passive === id ? 'on' : ''}" data-do="pvpass" data-id="${id}"><strong>${PASSIVES[id].name}</strong><span>${PASSIVES[id].desc}</span></button>`).join('');
  const can = PV.passive && P.slots.every(Boolean);
  box.innerHTML = '<button id="close" data-do="pvquit">انسحاب</button><h2>التجهيز</h2>' +
    `<p>صاحبك: <b>${esc(PV.oppName)}</b> ${PV.oppReady ? '<b style="color:var(--ok)">جاهز ✓</b>' : 'بيجهّز…'}</p>` +
    `<h3 class="lib-title">مهاراتك التلاتة</h3><div class="grid" style="--n:3">${slots}</div><div class="grid" style="--n:1"><button class="card" data-do="pvrand"><strong>عشوائي للتلاتة</strong></button></div>` +
    `<h3 class="lib-title">اختار باسيف واحد</h3><div class="grid" style="--n:1">${passives}</div>` +
    `<div class="grid" style="--n:1"><button class="card ${PV.ready ? 'on' : ''}" ${can ? 'data-do="pvready"' : ''} style="${can ? '' : 'opacity:.45'}"><strong>${PV.ready ? 'جاهز ✓ (دوس للتراجع)' : can ? 'جاهز' : 'اختار الباسيف الأول'}</strong></button></div>`;
}
