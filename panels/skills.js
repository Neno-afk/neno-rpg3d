// لوحة «skills»: ورشة المهارات. المهارة = شكل + لحد 3 عناصر + لحد 3 تأثيرات + لحد 3 تعديلات، بحرية كاملة.
// فوق: كورة المهارة (ألوانها من عناصرها) وقطعها كشرايح، وتحت تبويبات القطع. دوسة على قطعة بتضيفها أو بتشيلها.
import {ITEMS, REACTIONS} from '../data.js';
import {EFFECT_IDS, ELEMENTS, MAX_EL, MAX_FX, MAX_MODS, MOD_IDS, RUNES, SHAPES, combos} from '../parts.js';
import {P, ownsPart, skillOf} from '../core.js';
import {PART_COLOR} from '../combat.js';
import {ST} from '../state.js';
import {ICON} from '../icons.js';

export const id = 'skills';
const CATS = [['shape', 'الشكل'], ['element', 'العناصر'], ['effect', 'التأثيرات'], ['mod', 'التعديلات']];

export default function draw(box, head) {
  const sk = skillOf(P.slots[ST.editing]) || skillOf('wave.ice..'), cat = ST.cat || 'shape';
  const tab = (x, i) => `<button class="card ${i === ST.editing ? 'on' : ''}" data-do="edit" data-id="${i}"><span>خانة ${i + 1}</span>${x ? `<strong style="color:${x.color}">${x.short} ${x.elements.map(e => ELEMENTS[e].adj).join(' و')}</strong>` : '<strong>فاضية</strong>'}</button>`;
  const tabs = `<div class="grid" style="--n:3">${P.slots.map((k, i) => tab(skillOf(k), i)).join('')}</div>`;

  const grad = sk.colors.length > 1 ? `conic-gradient(${[...sk.colors, sk.colors[0]].join(',')})` : sk.color;
  const chip = (kind, id, name, color) => `<button class="chipx" data-do="${kind}" data-id="${id}" style="--c:${color}">${ICON[id] || ''} ${name} ✕</button>`;
  const chips = [
    `<span class="chipx fixed" style="--c:${PART_COLOR.shape}">${ICON[sk.shape]} ${SHAPES[sk.shape].name}</span>`,
    ...sk.elements.map(e => chip('element', e, ELEMENTS[e].name, ELEMENTS[e].color)),
    ...sk.effects.map(e => chip('effect', e, RUNES[e].name, PART_COLOR.effect)),
    ...sk.mods.map(e => chip('mod', e, RUNES[e].name, PART_COLOR.mod)),
  ].join('');
  const orb = `<div class="orbbox"><div class="orb" style="--g:${grad};--c:${sk.color}"><span>${ICON[sk.shape]}</span></div><div class="orbinfo"><strong style="color:${sk.color}">${sk.name}</strong><span>بال${ITEMS[P.equip.weapon].name}: ${sk.how}</span><span>${sk.mp} مانا · ${sk.cd} ثانية · ضرر ×${sk.dmg.toFixed(2)} · مستوى ${sk.level}</span></div></div><div class="chips">${chips}</div>`;

  const count = {shape:'', element:`${sk.elements.length}/${MAX_EL}`, effect:`${sk.effects.length}/${MAX_FX}`, mod:`${sk.mods.length}/${MAX_MODS}`};
  const cats = `<div class="cats">${CATS.map(([k, n]) => `<button class="cat ${k === cat ? 'on' : ''}" data-do="cat" data-id="${k}">${n}${count[k] ? ` <bdi dir="ltr">${count[k]}</bdi>` : ''}</button>`).join('')}</div>`;

  const tile = (kind, id, name, desc, color, on) => {
    const open = ownsPart(kind, id);
    return `<button class="tile ${on ? 'on' : ''} ${open ? '' : 'lock'}" ${open ? `data-do="${kind}" data-id="${id}"` : ''} style="--c:${color}"><i>${open ? (ICON[id] || '◆') : '🔒'}</i><b>${open ? name : '؟'}</b><small>${open ? desc : 'لسه مقفولة'}</small></button>`;
  };
  const tiles = {
    shape:() => Object.entries(SHAPES).map(([id, x]) => tile('shape', id, x.name, `${x.mp} مانا`, PART_COLOR.shape, sk.shape === id)),
    element:() => Object.entries(ELEMENTS).map(([id, x]) => tile('element', id, x.name, '', x.color, sk.elements.includes(id))),
    effect:() => EFFECT_IDS.map(id => tile('effect', id, RUNES[id].name, RUNES[id].desc, PART_COLOR.effect, sk.effects.includes(id))),
    mod:() => MOD_IDS.map(id => tile('mod', id, RUNES[id].name, RUNES[id].desc, PART_COLOR.mod, sk.mods.includes(id))),
  }[cat]().join('');
  const hint = {shape:'اختار شكل واحد', element:`دوس على لحد ${MAX_EL} عناصر: بتتجمع وبتعمل تفاعلات`, effect:`لحد ${MAX_FX} تأثيرات مع بعض`, mod:`لحد ${MAX_MODS} تعديلات. كل قطعة زيادة بتغلّي المانا والتبريد شوية`}[cat];

  const react = `<h3 class="lib-title">تفاعل العناصر</h3><p>${REACTIONS.map(r => `<b style="color:${r.color}">${r.name}</b>: ${r.text}`).join('<br>')}</p>`;
  box.innerHTML = head(ST.sandbox ? 'ورشة المهارات (تدريب)' : 'ورشة المهارات') +
    (ST.sandbox ? `<p><bdi dir="ltr">${combos().toLocaleString('en')}</bdi> تركيبة ممكنة · كل القطع مفتوحة</p>` : '<p>القطع بتقع من الأعداء والزعما والسوق. ركّب اللي تحبه بحرية.</p>') +
    tabs + orb + cats + `<p class="hint">${hint}${ST.sandbox ? '' : ' · 🔒 = لسه ما اتفتحتش'}</p><div class="tiles">${tiles}</div>` +
    (ST.sandbox ? '<div class="grid" style="--n:2"><button class="card" data-do="random">مهارة عشوائية</button><button class="card on" data-do="close">جرّبها</button></div>' : '') + react;
}
