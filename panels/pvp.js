// لوحة «pvp»: شاشات الاتصال بصاحبك (نفس الشبكة بكودين، أو أونلاين بكود غرفة).
import {PV} from '../pvp.js';

export const id = 'pvp';
export const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
const head = t => `<button id="close" data-do="pvback">رجوع</button><h2>${t}</h2>`;
const field = (name, ph, area) => area
  ? `<textarea class="in" name="${name}" placeholder="${ph}" dir="ltr">${esc(PV.ui.fields[name] || '')}</textarea>`
  : `<input class="in" name="${name}" placeholder="${ph}" value="${esc(PV.ui.fields[name] || '')}" autocomplete="off" ${name === 'code' ? 'maxlength="4" style="text-transform:uppercase;letter-spacing:8px;font-size:24px"' : 'maxlength="16"'}>`;
const card = (what, id, title, desc, on) => `<button class="card ${on ? 'on' : ''}" data-do="${what}" data-id="${id}"><strong>${title}</strong><span>${desc}</span></button>`;
const err = () => `<p class="err">${esc(PV.ui.err)}</p>`;

export default function draw(box) {
  const u = PV.ui;
  if (u.screen === 'mode') {
    box.innerHTML = head('العب ضد صاحبك') + '<p>اسمك اللي هيظهر لصاحبك</p>' + field('pname', 'اسمك') +
      `<div class="grid" style="--n:1">${card('pvmode', 'lan', 'نفس الشبكة', 'انتوا الاتنين على نفس الواي فاي. من غير سيرفر، بتتبادلوا كودين بس.', true)}${card('pvmode', 'online', 'أونلاين', 'من أي مكان في الدنيا بكود غرفة من 4 حروف (محتاج نت).')}</div>` +
      '<p>بتبدأ الجولة بتجهيز: بتعمل 3 مهارات أو تخليها عشوائية وتختار باسيف من 3. مفيش عتاد ولا إحصائيات، والكل بنفس الدم. أفضل من 3 جولات.</p>';
    return;
  }
  if (u.screen === 'online') {
    if (!u.sub) { box.innerHTML = head('أونلاين') + err() + `<div class="grid" style="--n:2">${card('pvsub', 'make', 'اعمل غرفة', 'هتاخد كود تبعتهولو')}${card('pvsub', 'join', 'ادخل غرفة', 'اكتب كود صاحبك')}</div>`; return; }
    if (u.sub === 'make') {
      box.innerHTML = head('غرفتك') + err() + (u.busy && !u.room ? '<p>بنجهّز الغرفة…</p>' : u.room ? `<p>ابعت الكود ده لصاحبك:</p><div class="big-code">${u.room}</div><div class="grid" style="--n:1">${card('pvcopy', 'room', 'انسخ الكود', '')}</div><p>مستني صاحبك يدخل…</p>` : '');
      return;
    }
    box.innerHTML = head('ادخل غرفة') + err() + '<p>اكتب كود الغرفة</p>' + field('code', 'ABCD') + (u.busy ? '<p>بنوصّل…</p>' : `<div class="grid" style="--n:1">${card('pvjoin', '', 'ادخل', '', true)}</div>`);
    return;
  }
  /* نفس الشبكة */
  if (!u.sub) { box.innerHTML = head('نفس الشبكة') + err() + `<div class="grid" style="--n:2">${card('pvsub', 'make', 'أنا بعمل الغرفة', 'هتاخد كود وتبعتهولو')}${card('pvsub', 'join', 'صاحبي عمل غرفة', 'هتلصق كوده')}</div><p>لازم الاتنين على نفس الواي فاي (أو واحد فاتح هوت سبوت والتاني متصل بيه).</p>`; return; }
  if (u.sub === 'make') {
    box.innerHTML = head('أنا بعمل الغرفة') + err() + (!u.lan ? '<p>بنجهّز الكود…</p>' :
      `<p>1) ابعت الكود ده لصاحبك (واتساب مثلًا):</p><textarea class="in" readonly>${esc(u.lan.code)}</textarea><div class="grid" style="--n:1">${card('pvcopy', 'lan', 'انسخ الكود', '')}</div>` +
      `<p>2) هو هيبعتلك رد. الصقه هنا:</p>${field('reply', 'الصق رد صاحبك', true)}${u.busy ? '<p>بنوصّل…</p>' : `<div class="grid" style="--n:1">${card('pvaccept', '', 'اتصل', '', true)}</div>`}`);
    return;
  }
  box.innerHTML = head('صاحبي عمل غرفة') + err() + '<p>1) الصق الكود اللي صاحبك بعتهولك:</p>' + field('code', 'الصق كود صاحبك', true) +
    (u.lan ? `<p>2) ابعت الرد ده لصاحبك، وهو هيدوس «اتصل»:</p><textarea class="in" readonly>${esc(u.lan.code)}</textarea><div class="grid" style="--n:1">${card('pvcopy', 'lan', 'انسخ الرد', '')}</div><p>مستني صاحبك يوصّل…</p>` :
      u.busy ? '<p>بنجهّز الرد…</p>' : `<div class="grid" style="--n:1">${card('pvjoin', '', 'جهّز الرد', '', true)}</div>`);
}
