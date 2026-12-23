// اللغات: عربي (الأصل) / English / Bahasa Indonesia.
// الترجمة على مستوى الشاشة: أي نص عربي بيظهر بيتبدل بالقاموس (lang.js). تغيير اللغة = حفظ + إعادة تحميل.
import {DICT} from './lang.js';

export const LANGS = {ar:'العربية', en:'English', id:'Bahasa Indonesia'};
const KEY = 'rpg-lang';
const detect = () => { const n = (navigator.language || 'ar').slice(0, 2).toLowerCase(); return n === 'id' || n === 'in' ? 'id' : 'ar'; };
export let LANG = (() => { try { const v = localStorage.getItem(KEY); if (LANGS[v]) return v; } catch (e) {} return detect(); })();
export function setLang(l) { try { localStorage.setItem(KEY, l); } catch (e) {} location.reload(); }

const AR = /[\u0600-\u06FF]/;
const col = LANG === 'en' ? 1 : 2;
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const RULES = LANG === 'ar' ? [] : DICT.map(r => {
  const a = r[0], pre = AR.test(a[0]) ? '(?<![\\u0600-\\u06FF])' : '', glue = /(^|\s)(ال|لل|بال)$/.test(a), post = AR.test(a[a.length - 1]) && !glue ? '(?![\\u0600-\\u06FF])' : '';
  return [new RegExp(pre + esc(a) + post, 'g'), r[col] + (glue ? ' ' : '')];
});
const cache = new Map();
export function tr(s) {
  if (LANG === 'ar' || typeof s !== 'string' || !AR.test(s)) return s;
  let o = cache.get(s); if (o !== undefined) return o;
  o = s; for (const [re, to] of RULES) { if (!AR.test(o)) break; o = o.replace(re, to); }
  if (cache.size > 4000) cache.clear(); cache.set(s, o);
  return o;
}

function node(n) {
  if (n.nodeType === 3) { const v = n.nodeValue; if (AR.test(v)) { const t = tr(v); if (t !== v) n.nodeValue = t; } return; }
  if (n.nodeType !== 1) return;
  for (const a of ['placeholder', 'title', 'aria-label']) { const v = n.getAttribute && n.getAttribute(a); if (v && AR.test(v)) n.setAttribute(a, tr(v)); }
  for (const c of n.childNodes) node(c);
}

export function startI18n() {
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-lang]'); if (b && b.dataset.lang !== LANG) setLang(b.dataset.lang); });
  const h = document.documentElement;
  h.lang = LANG; h.dir = LANG === 'ar' ? 'rtl' : 'ltr';
  markLang();
  if (LANG === 'ar') return;
  document.title = tr(document.title);
  node(document.body);
  new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') node(m.target); else for (const n of m.addedNodes) node(n); if (m.type === 'attributes') node(m.target); } })
    .observe(document.body, {childList:true, subtree:true, characterData:true, attributes:true, attributeFilter:['placeholder', 'title']});
}

export const markLang = () => document.querySelectorAll('.langrow button').forEach(b => b.classList.toggle('on', b.dataset.lang === LANG));
