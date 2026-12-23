// المشاهد: مقدمة ونهايات. playCine(مشاهد، عند_الانتهاء(اختيار)). زر «تخطي» بيروح لأقرب اختيار أو بينهي المشهد.
// في الاختبارات الآلية (navigator.webdriver) المشاهد بتتخطى لوحدها، إلا لو window.__story = true.
import {$} from './dom.js';
import {ST} from './state.js';

export const cinematics = () => !navigator.webdriver || !!window.__story;

export function playCine(scenes, done, auto = null) {
  if (!cinematics()) { done && done(auto); return; }
  const root = $('cine'), img = $('cine-img'), who = $('cine-who'), line = $('cine-line'), btns = $('cine-btns');
  let i = 0, finished = false;
  const finish = choice => { if (finished) return; finished = true; root.hidden = true; ST.cine = false; root.onclick = null; $('cine-skip').onclick = null; done && done(choice); };
  const show = () => {
    const s = scenes[i];
    if (s.img !== undefined) { if (s.img) { img.src = s.img; img.hidden = false; } else img.hidden = true; }
    who.textContent = s.who || ''; line.innerHTML = s.text || ''; line.className = s.big ? 'big' : '';
    btns.innerHTML = '';
    if (s.choices) for (const c of s.choices) { const b = document.createElement('button'); b.innerHTML = `${c.label}<small>${c.sub || ''}</small>`; b.dataset.choice = c.id; b.onclick = e => { e.stopPropagation(); finish(c.id); }; btns.appendChild(b); }
    else { const b = document.createElement('button'); b.id = 'cine-next'; b.textContent = i === scenes.length - 1 ? 'يلا' : 'التالي'; btns.appendChild(b); }
    $('cine-skip').hidden = !!s.choices;
  };
  const next = () => { const s = scenes[i]; if (s.choices) return; if (++i >= scenes.length) finish(null); else show(); };
  const skip = e => { e && e.stopPropagation(); const k = scenes.findIndex(s => s.choices); if (k < 0) finish(null); else { i = k; show(); } };
  root.onclick = next; $('cine-skip').onclick = skip;
  ST.cine = true; root.hidden = false; show();
}
