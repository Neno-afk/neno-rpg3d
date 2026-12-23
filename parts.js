// قطع المهارات. المهارة = شكل + عنصر + تأثير (اختياري) + لحد 2 تعديل.
// ضيف عنصر أو تأثير أو تعديل بسطر واحد، وبيشتغلوا مع كل الأشكال.

export const SHAPES = {
  wave:  {name:'موجة',    mp:14, cd:1.8, dmg:1.5, by:{sword:'هلال سريع بيخترق', axe:'موجة عريضة تقيلة', staff:'كورة بتطارد وتنفجر', bow:'3 أسهم خارقة بتفتح مروحة', dagger:'5 خناجر قصيرة المدى في مروحة ضيقة'}},
  nova:  {name:'دايرة',   mp:20, cd:3.5, dmg:1.6, by:{sword:'حلقة سريعة حواليك', axe:'خبطة أرض تشققها', staff:'انفجار عند العدو', bow:'12 سهم في كل الاتجاهات', dagger:'لفة نصال سريعة حواليك'}},
  dash:  {name:'اندفاعة', mp:14, cd:2.8, dmg:1.3, by:{sword:'قطع في خط طويل', axe:'قفزة وتنزل بخبطة', staff:'انتقال لحظي وانفجارين', bow:'قفزة لورا وبعدها 3 أسهم قدام', dagger:'اختراق خلف العدو وطعنة غدر مضاعفة'}},
  rain:  {name:'أمطار',   mp:24, cd:4.5, dmg:0.8, by:{sword:'سيوف صغيرة كتير', axe:'كام نيزك ضخم', staff:'مطر واسع وطويل', bow:'وابل سهام على منطقة بعيدة', dagger:'خناجر بتنزل على منطقة صغيرة'}},
  trap:  {name:'مصيدة',   mp:16, cd:3.0, dmg:2.2, by:{sword:'لغم تحت رجلك', axe:'لغم كبير قوي', staff:'لغم ترميه عند العدو', bow:'سهم بيغرز في الأرض وبينفجر', dagger:'فخ مسامير حواليك'}},
  orbit: {name:'هالة',    mp:22, cd:6.0, dmg:0.6, by:{sword:'3 كور سريعة', axe:'كورتين كبار', staff:'4 كور في دايرة واسعة', bow:'5 أسهم بتلف حواليك', dagger:'نصلين بيلفوا قريب جدًا'}},
  beam:  {name:'أشعة',    mp:18, cd:3.0, dmg:1.7, by:{sword:'خط رفيع وطويل', axe:'شعاع عريض قصير', staff:'شعاع مستمر بيلف معاك', bow:'سهم قوي خارق بعيد جدًا', dagger:'طعنة طويلة بتخترق الصف'}},
  cone:  {name:'مخروط',   mp:16, cd:2.6, dmg:1.6, by:{sword:'ضربة عريضة قدامك', axe:'ضربة ضخمة قصيرة', staff:'موجة سحر مخروطية', bow:'وابل ضيق وطويل', dagger:'قطع واسع قريب جدًا'}},
  link:  {name:'سلسلة',   mp:18, cd:3.2, dmg:1.3, by:{sword:'شرارة تنط بين 4 أعداء', axe:'شرارة تقيلة بتنط مرتين', staff:'سلسلة طويلة بتنط 6 مرات', bow:'سهم بيطير بين الأعداء', dagger:'نطات سريعة قريبة'}},
  wall:  {name:'حائط',    mp:22, cd:5.0, dmg:0.9, by:{sword:'حائط ضيق قدامك', axe:'حائط عريض', staff:'حائط بعيد بيحرق', bow:'خط أسهم مزروعة', dagger:'حائط نصال قصير'}},
  trail: {name:'أثر',     mp:20, cd:5.0, dmg:0.8, by:{sword:'تسيب أثر وراك 3 ثواني', axe:'أثر عريض قصير', staff:'أثر طويل بيدوم', bow:'أثر سهام وراك', dagger:'أثر نصال سريع'}},
  combo: {name:'كومبو',   mp:15, cd:2.4, dmg:1.1, by:{sword:'3 ضربات سريعة قدامك', axe:'3 خبطات ثقيلة', staff:'3 دفعات سحر', bow:'3 طلقات قريبة', dagger:'5 طعنات متتالية'}},
  totem: {name:'تعويذة',  mp:26, cd:8.0, dmg:0.75, by:{sword:'حارس بيرمي هلالات', axe:'حارس بيخبط الأرض', staff:'حارس بيرمي كور بتطارد', bow:'برج رماية بيطلق أسهم', dagger:'ظل بيطعن اللي يقرب'}},
};

// mask: شكل الجزيء (0 ناعم، 1 بلورة، 2 شرارة، 3 فقاعة). up: يطلع أو ينزل.
export const ELEMENTS = {
  fire:   {name:'نار', adj:'النار',  color:'#ff7a1f', alt:'#ffd24a', mask:0, up:3.2,  drag:1.5, size:1.2,  glow:true,  wave:'sawtooth', freq:110},
  ice:    {name:'تلج', adj:'التلج',  color:'#7fd8ff', alt:'#e8fbff', mask:1, up:-2.5, drag:3,   size:1.0,  glow:false, wave:'triangle', freq:880},
  volt:   {name:'برق', adj:'البرق',  color:'#ffe94a', alt:'#ffffff', mask:2, up:0,    drag:6,   size:1.3,  glow:true,  wave:'square',   freq:520},
  poison: {name:'سم',  adj:'السم',   color:'#8ee03a', alt:'#d8ff8a', mask:3, up:1.2,  drag:2.5, size:1.1,  glow:false, wave:'sine',     freq:190},
  void:   {name:'ظل',  adj:'الظل',   color:'#9b4dff', alt:'#3a1466', mask:0, up:0.3,  drag:2,   size:1.7,  glow:false, wave:'sine',     freq:70},
  light:  {name:'نور', adj:'النور',  color:'#fff0a0', alt:'#ffffff', mask:2, up:2,    drag:3,   size:1.2,  glow:true,  wave:'triangle', freq:660},
  earth:  {name:'أرض', adj:'الأرض',  color:'#c08a4a', alt:'#6b4a26', mask:1, up:-1.2, drag:4,   size:1.4,  glow:false, wave:'square',   freq:80},
  wind:   {name:'ريح', adj:'الريح',  color:'#b8f5dc', alt:'#ffffff', mask:0, up:1.4,  drag:5,   size:1.0,  glow:false, wave:'sine',     freq:740},
  water:  {name:'مية', adj:'المية',  color:'#3d8bff', alt:'#a6d0ff', mask:3, up:-0.4, drag:2.5, size:1.1,  glow:false, wave:'triangle', freq:300},
  arcane: {name:'سحر', adj:'السحر',  color:'#ff6fe0', alt:'#ffd1f6', mask:2, up:0.8,  drag:3,   size:1.2,  glow:true,  wave:'sine',     freq:960},
};

// slot: effect = تأثير الإصابة (واحد في المهارة)، mod = تعديل (لحد 2). ضيف واحد بسطر.
export const RUNES = {
  // التأثيرات
  pull:   {slot:'effect', name:'جذب',    adj:'الجاذبة',  desc:'تسحب الأعداء',       mp:1.15},
  knock:  {slot:'effect', name:'دفع',    adj:'الدافعة',  desc:'تطيّر الأعداء',      mp:1.1},
  vamp:   {slot:'effect', name:'مص',     adj:'المصاصة',  desc:'ترجع دم من الضرر',   mp:1.2},
  linger: {slot:'effect', name:'بقاء',   adj:'الباقية',  desc:'تسيب أثر على الأرض', mp:1.3},
  boom:   {slot:'effect', name:'تفجير',  adj:'المتفجرة', desc:'القتيل ينفجر',       mp:1.2},
  chain:  {slot:'effect', name:'تسلسل',  adj:'المتسلسلة', desc:'الإصابة تنط لعدو تاني', mp:1.2},
  drain:  {slot:'effect', name:'استنزاف', adj:'المستنزفة', desc:'كل إصابة ترجّع مانا', mp:1.1},
  stun:   {slot:'effect', name:'صعق',    adj:'الصاعقة',  desc:'تشل العدو لحظة',     mp:1.25},
  slow:   {slot:'effect', name:'إبطاء',  adj:'المبطئة',  desc:'تبطّأ العدو 2.5 ثانية', mp:1.1},
  shield: {slot:'effect', name:'درع',    adj:'الحامية',  desc:'كل إصابة تديك درع صغير', mp:1.2},
  // التعديلات
  split:  {slot:'mod', name:'انقسام', adj:'المنقسمة', desc:'3 بدل واحدة',        mp:1.3,  dmg:0.7},
  echo:   {slot:'mod', name:'تكرار',  adj:'المتكررة', desc:'تتكرر تاني لوحدها',  mp:1.3},
  big:    {slot:'mod', name:'تكبير',  adj:'الضخمة',   desc:'مساحة أكبر 35%',     mp:1.2,  size:1.35},
  power:  {slot:'mod', name:'تضخيم',  adj:'القاتلة',  desc:'ضرر أكتر 35%',       mp:1.3,  dmg:1.35},
  swift:  {slot:'mod', name:'تسريع',  adj:'الخاطفة',  desc:'تجهز أسرع 30%',      cd:0.7},
  thrift: {slot:'mod', name:'توفير',  adj:'الموفرة',  desc:'مانا أقل 40%',       mp:0.6},
  keen:   {slot:'mod', name:'حدة',    adj:'الحادة',   desc:'ضربة مضاعفة أكتر',   mp:1.15},
  reap:   {slot:'mod', name:'حصاد',   adj:'الحاصدة',  desc:'ضرر أكتر على الجريح', mp:1.15},
  pierce: {slot:'mod', name:'اختراق', adj:'الخارقة',  desc:'المقذوفات تكمل بعد الإصابة', mp:1.15},
  homing: {slot:'mod', name:'تتبع',   adj:'المطاردة', desc:'المقذوفات تطارد العدو', mp:1.2},
};
const ofSlot = s => Object.keys(RUNES).filter(k => RUNES[k].slot === s);
export const EFFECT_IDS = ofSlot('effect'), MOD_IDS = ofSlot('mod');
export const MAX_MODS = 3, MAX_EL = 3, MAX_FX = 3;

export const WEAPON_STYLE = {
  sword: {name:'سيف',   dmg:1,    size:1,    cd:0.85},
  axe:   {name:'فأس',   dmg:1.3,  size:1.35, cd:1.2},
  staff: {name:'عصاية', dmg:1.05, size:1.1,  cd:1},
  bow:   {name:'قوس',   dmg:0.95, size:1,    cd:0.9},
  dagger:{name:'خناجر', dmg:0.8,  size:0.8,  cd:0.7},
};

const pick = list => list[Math.floor(Math.random() * list.length)];
const shuffled = list => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* المفتاح: شكل.عنصر.تأثير.تعديل1+تعديل2 (والمستوى @N في الآخر).
   المفاتيح القديمة (شكل.عنصر.رونات) بتتحول لوحدها: أول تأثير يبقى تأثير، والباقي تعديلات (لحد 2). */
const list = x => Array.isArray(x) ? x : String(x || '').split('+').filter(Boolean);
export const makeKey = (shape, elements, effects = [], mods = []) => `${shape}.${list(elements).join('+')}.${list(effects).join('+')}.${list(mods).join('+')}`;
export function parseKey(key) {
  const [body, lv] = String(key).split('@');
  const parts = body.split('.');
  const shape = parts[0];
  const elements = [...new Set(list(parts[1]).filter(e => ELEMENTS[e]))].slice(0, MAX_EL);
  if (!SHAPES[shape] || !elements.length) return null;
  let effects = [], mods = [];
  if (parts.length >= 4) {
    effects = list(parts[2]).filter(r => RUNES[r] && RUNES[r].slot === 'effect');
    mods = list(parts[3]).filter(r => RUNES[r] && RUNES[r].slot === 'mod');
  } else {
    const old = list(parts[2]).filter(r => RUNES[r]);
    effects = old.filter(r => RUNES[r].slot === 'effect').slice(0, 1);
    mods = old.filter(r => RUNES[r].slot === 'mod');
  }
  effects = [...new Set(effects)].slice(0, MAX_FX); mods = [...new Set(mods)].slice(0, MAX_MODS);
  return {shape, elements, element:elements[0], effects, effect:effects[0] || '', mods, level:Math.max(1, parseInt(lv, 10) || 1), hasLevel:lv !== undefined};
}
/* يرجّع المفتاح بالشكل الجديد (أو null لو فيه حاجة مش موجودة) */
export function normKey(key) {
  const k = parseKey(key);
  return k ? makeKey(k.shape, k.elements, k.effects, k.mods) + (k.hasLevel ? '@' + k.level : '') : null;
}
export function randomKey() {
  const mods = shuffled(MOD_IDS).slice(0, Math.floor(Math.random() * (MAX_MODS + 1)));
  return makeKey(pick(Object.keys(SHAPES)), pick(Object.keys(ELEMENTS)), Math.random() < 0.7 ? [pick(EFFECT_IDS)] : [], mods);
}
export function skillOf(key, weapon = 'sword', minLevel = 1) {
  const k = parseKey(key);
  if (!k) return null;
  const {shape, elements, effects, mods} = k, level = Math.max(k.level, minLevel);
  const runes = effects.concat(mods);
  const s = SHAPES[shape], w = WEAPON_STYLE[weapon];
  const mul = f => runes.reduce((m, r) => m * (RUNES[r][f] || 1), 1);
  const extra = elements.length - 1 + Math.max(0, effects.length - 1) * 0.5;
  return {key:normKey(key), shape, elements, get element() { return elements[Math.floor(Math.random() * elements.length)]; }, effect:effects[0] || '', effects, mods, runes, weapon, level,
    name:[s.name, ...elements.map(e => ELEMENTS[e].adj), ...runes.map(r => RUNES[r].adj)].join(' ') + (level > 1 ? ` · مستوى ${level}` : ''),
    short:`${s.name}`, color:ELEMENTS[elements[0]].color, colors:elements.map(e => ELEMENTS[e].color),
    mp:Math.round(s.mp * mul('mp') * (1 + 0.2 * extra)), cd:+(s.cd * w.cd * mul('cd') * (1 + 0.08 * extra)).toFixed(1),
    dmg:s.dmg * w.dmg * mul('dmg') * (1 + 0.15 * (level - 1)) * (1 + 0.1 * (elements.length - 1)), size:w.size * mul('size'), how:s.by[weapon]};
}
/* مهارة بتقع من عدو: الحظ بيزود التأثير والتعديلات والمستوى */
export function dropKey(depth, luck) {
  const roll = Math.random() + luck * 0.08, count = roll > 0.85 ? 2 : roll > 0.45 ? 1 : 0;
  const effect = Math.random() < 0.45 + roll * 0.3 ? pick(EFFECT_IDS) : '';
  const level = Math.max(1, depth + Math.floor(Math.random() * 3) - 1 + (Math.random() < luck * 0.1 ? 1 : 0));
  return `${makeKey(pick(Object.keys(SHAPES)), roll > 1.1 ? shuffled(Object.keys(ELEMENTS)).slice(0, 2) : [pick(Object.keys(ELEMENTS))], effect ? [effect] : [], shuffled(MOD_IDS).slice(0, count))}@${level}`;
}
export function combos() {
  const C = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r = r * (n - i) / (i + 1); return r; }, up = (n, max) => { let t = 0; for (let k = 0; k <= max; k++) t += C(n, k); return t; };
  return Math.round(Object.keys(SHAPES).length * (up(Object.keys(ELEMENTS).length, MAX_EL) - 1) * up(EFFECT_IDS.length, MAX_FX) * up(MOD_IDS.length, MAX_MODS) * Object.keys(WEAPON_STYLE).length);
}
