// لوحة «settings»: دالة بتاخد (صندوق اللوحة box، ودالة الترويسة head) وبترسم محتواها.
import {DIFFICULTY} from '../data.js';
import {$} from '../dom.js';
import {SET, hardness} from '../core.js';
import {MODES, MODE_NAMES} from '../input.js';
import {ST} from '../state.js';
import {LANG, LANGS} from '../i18n.js';

export const id = 'settings';
export default function draw(box, head) {
  const opt = (what, id, label, on, sub = '') => `<button class="card ${on ? 'on' : ''}" data-do="${what}" data-id="${id}"><strong>${label}</strong>${sub ? `<span>${sub}</span>` : ''}</button>`;
  box.innerHTML = head('الإعدادات') +
    `<h3 class="lib-title">Language / اللغة / Bahasa</h3><div class="grid" style="--n:3">${Object.entries(LANGS).map(([k, n]) => `<button class="card ${LANG === k ? 'on' : ''}" data-lang="${k}"><strong>${n}</strong></button>`).join('')}</div>` +
    `<h3 class="lib-title">الصوت</h3><div class="grid" style="--n:2">${opt('snd', 'on', 'شغال', !SET.muted)}${opt('snd', 'off', 'مقفول', SET.muted)}</div>` +
    `<h3 class="lib-title">الجودة</h3><div class="grid" style="--n:3">${MODES.map(m => opt('qual', m, MODE_NAMES[m], ST.mode === m, m === 'auto' ? 'بتظبط نفسها' : m === 'low' ? 'للموبايلات الضعيفة' : '')).join('')}</div>` +
    `<h3 class="lib-title">الصعوبة</h3><div class="grid" style="--n:3">${Object.entries(DIFFICULTY).map(([id, d]) => opt('diff', id, d.name, hardness() === d, d.luck ? `حظ +${d.luck}` : '')).join('')}</div><p>تغيير الصعوبة بيعيد العمق الحالي من الأول.</p>` +
    `<h3 class="lib-title">اهتزاز الشاشة</h3><div class="grid" style="--n:2">${opt('shake', 'on', 'شغال', SET.shake)}${opt('shake', 'off', 'مقفول', !SET.shake)}</div>`;
}
