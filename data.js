// المحتوى كله هنا: ضيف عتاد أو مهارة أو باسيف بسطر واحد.

// body: من أنهي شخصية ناخد الجسم والإيدين والرجلين. part: اسم القطعة جوه الموديل.
export const ITEMS = {
  cloth:  {slot:'armor', name:'لبس الصياد',  body:'Rogue',     add:{hp:20}},
  robe:   {slot:'armor', name:'روب الساحر',  body:'Mage',      parts:['Mage_Cape'], add:{mp:40, hp:15}, pct:{power:0.1}},
  fur:    {slot:'armor', name:'فرو المحارب', body:'Barbarian', parts:['Barbarian_Cape'], add:{hp:50, def:2, atk:3}},
  iron:   {slot:'armor', name:'درع الفارس',  body:'Knight',    parts:['Knight_Cape'], add:{hp:90, def:6}, pct:{speed:-0.1}},
  hood:   {slot:'head',  name:'غطا راس',     from:'Rogue_Hooded', headSwap:'Rogue_Head_Hooded', add:{hp:15}, pct:{speed:0.05}},
  helm:   {slot:'head',  name:'خوذة حديد',   from:'Knight',    parts:['Knight_Helmet'], add:{hp:30, def:3}},
  bear:   {slot:'head',  name:'راس الدب',    from:'Barbarian', parts:['Barbarian_Hat'], add:{hp:20, atk:4}},
  hat:    {slot:'head',  name:'قبعة ساحر',   from:'Mage',      parts:['Mage_Hat'], add:{mp:40}, pct:{power:0.15}},
  sword:  {slot:'weapon', name:'سيف',   from:'Knight',    parts:['1H_Sword'], add:{atk:8},  reach:2.3, arc:130, cd:0.45, anim:['1H_Melee_Attack_Slice_Horizontal','1H_Melee_Attack_Slice_Diagonal']},
  axe:    {slot:'weapon', name:'فأس',   from:'Barbarian', parts:['2H_Axe'],   add:{atk:18}, reach:2.4, arc:170, cd:0.75, anim:['2H_Melee_Attack_Chop','2H_Melee_Attack_Slice']},
  staff:  {slot:'weapon', name:'عصاية سحر', from:'Mage',  parts:['2H_Staff'], add:{atk:6, mp:20}, pct:{power:0.3}, reach:2.6, arc:100, cd:0.55, anim:['Spellcast_Shoot']},
  bow:    {slot:'weapon', name:'قوس',   from:'Rogue',     parts:[], bow:true, add:{atk:9, crit:0.05}, reach:9, arc:30, cd:0.62, anim:['1H_Ranged_Shoot']},
  dagger: {slot:'weapon', name:'خناجر', from:'Rogue',     parts:['Knife','Knife_Offhand'], add:{atk:5, crit:0.1}, reach:1.75, arc:120, cd:0.27, anim:['Dualwield_Melee_Attack_Slice','Dualwield_Melee_Attack_Chop','Dualwield_Melee_Attack_Stab']},
  // قطع بدون موديل: بتدّي إحصائيات بس
  boots1: {slot:'boots', name:'جزمة جلد',  add:{hp:10}, pct:{speed:0.06}},
  boots2: {slot:'boots', name:'جزمة حديد', add:{hp:25, def:2}},
  ring1:  {slot:'ring',  name:'خاتم',      add:{atk:3}},
  ring2:  {slot:'ring',  name:'خاتم الساحر', add:{mp:25}, pct:{power:0.05}},
  amu1:   {slot:'amulet', name:'تميمة',     add:{hp:15}},
  amu2:   {slot:'amulet', name:'تميمة الحظ', add:{luck:1}},
};
export const SLOTS = [['weapon','السلاح'], ['head','الراس'], ['armor','الجسم'], ['boots','الجزمة'], ['ring','الخاتم'], ['amulet','التميمة']];

/* خصائص عشوائية بتتضاف على القطعة (بتزيد بالعمق والندرة). kind: add = رقم ثابت، pct = نسبة */
export const MODS = {
  weapon: [['atk','pct',0.08,'ضرر'], ['crit','add',0.03,'ضربة قاضية'], ['critdmg','add',0.12,'ضرر القاضية'], ['aspd','pct',0.05,'سرعة ضرب'], ['leech','add',0.01,'امتصاص'], ['power','pct',0.06,'قوة مهارات']],
  head:   [['mp','add',12,'مانا'], ['cdr','add',0.03,'تبريد'], ['luck','add',1,'حظ'], ['hp','add',14,'دم'], ['crit','add',0.02,'ضربة قاضية'], ['regen','pct',0.1,'استرجاع مانا']],
  armor:  [['hp','add',22,'دم'], ['def','add',1.5,'دفاع'], ['hpregen','add',0.5,'تجدد دم'], ['dodge','add',0.02,'مراوغة'], ['atk','pct',0.04,'ضرر']],
  boots:  [['speed','pct',0.04,'سرعة'], ['dodge','add',0.03,'مراوغة'], ['hp','add',12,'دم'], ['aspd','pct',0.04,'سرعة ضرب'], ['hpregen','add',0.4,'تجدد دم']],
  ring:   [['atk','pct',0.06,'ضرر'], ['crit','add',0.03,'ضربة قاضية'], ['critdmg','add',0.15,'ضرر القاضية'], ['leech','add',0.01,'امتصاص'], ['coinmul','add',0.08,'عملات']],
  amulet: [['hp','add',18,'دم'], ['mp','add',15,'مانا'], ['luck','add',1,'حظ'], ['area','pct',0.05,'مساحة'], ['cdr','add',0.03,'تبريد'], ['coinmul','add',0.08,'عملات']],
};

// ترقيات الإحصائيات: كل مستوى تختار 1 من 4. الرقم n = عدد "الدرجات" (عادي 1، نادر 2، ملحمي 3، أسطوري 5).
export const STATS = {
  power:   {name:'قوة',        desc:'ضرر +5%',               pct:{atk:0.05}},
  vital:   {name:'صلابة',      desc:'دم +15',                add:{hp:15}},
  armor:   {name:'درع',        desc:'دفاع +1.2',             add:{def:1.2}},
  regen:   {name:'تجدد',       desc:'دم بيرجع +0.6 في الثانية', add:{hpregen:0.6}},
  swift:   {name:'خفة',        desc:'سرعة حركة +3%',         pct:{speed:0.03}},
  haste:   {name:'سرعة ضرب',   desc:'ضرب أسرع +4%',          add:{aspd:0.04}},
  crit:    {name:'ضربة قاضية', desc:'فرصة ضربة قاضية +2.5%', add:{crit:0.025}},
  critdmg: {name:'قوة القاضية', desc:'ضرر الضربة القاضية +12%', add:{critdmg:0.12}},
  leech:   {name:'امتصاص',     desc:'ترجع 0.8% من الضرر دم', add:{leech:0.008}},
  mind:    {name:'تركيز',      desc:'استرجاع مانا +8%',      pct:{regen:0.08}},
  arcana:  {name:'مانا',       desc:'مانا +12',              add:{mp:12}},
  focus:   {name:'تبريد',      desc:'مهاراتك تجهز أسرع 3%',  add:{cdr:0.03}},
  dodge:   {name:'مراوغة',     desc:'تتفادى الضربة 2.5%',    add:{dodge:0.025}},
  luck:    {name:'حظ',         desc:'حظ +1 (عتاد ومهارات أحسن)', add:{luck:1}},
  greed:   {name:'طمع',        desc:'عملات أكتر 8%',         add:{coinmul:0.08}},
  area:    {name:'مساحة',      desc:'مهاراتك أكبر 4%',       pct:{area:0.04}},
};
export const TIERS = [{n:1, w:100, name:'عادي'}, {n:2, w:38, name:'نادر'}, {n:3, w:14, name:'ملحمي'}, {n:5, w:4, name:'أسطوري'}];

/* باسيف مستوحى من رونات League of Legends. بتختار 1 من 3 كل 10 طوابق (أقصى حاجة 5).
   الأحداث: onHit(g,e,dmg,crit)  onKill(g,e)  onHurt(g,e)  onSkill(g)  tick(g,dt)  damage(g,e)  hurtMul(g)
   g.st = ذاكرة الباسيف (بتتصفر مع كل محاولة). */
export const PASSIVES = {
  electrocute: {name:'الصاعقة', desc:'3 ضربات في 3 ثواني: صعقة برق حواليك',
    onHit:(g, e) => { const s = g.st; if (g.now() - s.t > 3) s.n = 0; s.t = g.now(); if (++s.n >= 3) { s.n = 0; g.explode(e, 2.2, g.stat('atk') * 2.2 + g.level() * 3, '#ffe94a'); } }},
  conqueror: {name:'الفاتح', desc:'كل ضربة +2% ضرر (لحد 10 مرات). في الحد الأقصى بتمتص 8% من الضرر',
    onHit:(g, e, dmg) => { const s = g.st; if (g.now() - s.t > 5) s.n = 0; s.t = g.now(); s.n = Math.min(10, s.n + 1); if (s.n >= 10) g.heal(dmg * 0.08); },
    damage:g => 1 + 0.02 * (g.now() - g.st.t > 5 ? 0 : g.st.n)},
  press: {name:'ضغط الهجوم', desc:'3 ضربات ورا بعض على نفس العدو: بياخد 15% ضرر زيادة لمدة 6 ثواني',
    onHit:(g, e) => { const s = g.st; if (s.e !== e) { s.e = e; s.n = 0; } if (++s.n >= 3 && !(e.amp > 0)) { e.amp = 6; g.text(e, 'ضعيف!', '#ffb04a'); } },
    damage:(g, e) => e && e.amp > 0 ? 1.15 : 1},
  fleet: {name:'خفة القدم', desc:'الحركة بتشحن طاقة. الضربة اللي بعدها بترجّع 6% من دمك وتسرّعك',
    tick:(g, dt) => { if (g.moving()) g.st.e = Math.min(1, (g.st.e || 0) + dt / 3); },
    onHit:g => { if (g.st.e >= 1) { g.st.e = 0; g.heal(g.stat('hp') * 0.06); g.buff('fleet', 1.5, {speed:{pct:0.25}}); } }},
  phase: {name:'اندفاع الطور', desc:'3 ضربات في 3 ثواني: سرعة +35% لمدة ثانيتين',
    onHit:g => { const s = g.st; if (g.now() - s.t > 3) s.n = 0; s.t = g.now(); if (++s.n >= 3) { s.n = 0; g.buff('phase', 2, {speed:{pct:0.35}}); } }},
  grasp: {name:'قبضة الخالد', desc:'كل 5 ثواني: الضربة التالية بتضرب 5% من دمك وترجّعلك 2% وبتزود دمك 4 للأبد',
    tick:(g, dt) => { g.st.c = Math.max(0, (g.st.c || 0) - dt); },
    onHit:(g, e) => { if (g.st.c > 0) return; g.st.c = 5; g.strike(e, g.stat('hp') * 0.05, '#79f29a'); g.heal(g.stat('hp') * 0.02); g.perm('hp', 'add', 4); }},
  aftershock: {name:'الصدى', desc:'بعد المهارة: دفاع +20 لمدة ثانيتين ونص، وبعدها انفجار حواليك',
    onSkill:g => { g.buff('aftershock', 2.5, {def:{add:20}}); g.later(2.5, () => g.explode({x:g.pos().x, z:g.pos().z}, 3.2, g.stat('atk') * 2.4, '#7fa6ff')); }},
  harvest: {name:'الحصاد المظلم', desc:'كل قتلة +0.6% ضرر للأبد (المميز والزعيم أكتر). حد أقصى +45%',
    onKill:(g, e) => { const s = g.st; if (s.t < 45) { const add = e.boss ? 6 : e.elite ? 3 : 1; s.t = Math.min(45, s.t + add * 0.6); g.perm('atk', 'pct', Math.min(add * 0.006, (45 - (s.t - add * 0.6)) / 100)); } }, init:{t:0}},
  hail: {name:'وابل الشفرات', desc:'بعد 4 ثواني من غير ضرب: سرعة الضرب +60% لمدة 3 ثواني',
    tick:(g, dt) => { const s = g.st; s.idle = (s.idle || 0) + dt; if (s.idle > 4) { s.idle = -99; g.buff('hail', 3, {aspd:{add:0.6}}); } },
    onHit:g => { if (g.st.idle > 0) g.st.idle = 0; }},
  triumph: {name:'النصر', desc:'كل قتلة بترجّع 12% من الدم الناقص و4 عملات',
    onKill:g => { g.heal((g.stat('hp') - g.hp()) * 0.12); g.coins(4); }},
  legend: {name:'أسطورة السرعة', desc:'كل قتلة +1.5% سرعة ضرب للأبد (لحد 18%)',
    onKill:g => { if (g.st.n < 12) { g.st.n++; g.perm('aspd', 'add', 0.015); } }, init:{n:0}},
  laststand: {name:'الصمود الأخير', desc:'كل ما دمك يقل، ضررك يزيد (لحد +30% عند الدم الواطي)',
    damage:g => 1 + 0.3 * (1 - Math.max(0, Math.min(1, g.hp() / g.stat('hp'))))},
  secondwind: {name:'النفس التاني', desc:'لما تتضرب: دمك يتجدد 3% في الثانية لـ 3 ثواني (كل 8 ثواني)',
    tick:(g, dt) => { const s = g.st; s.cd = Math.max(0, (s.cd || 0) - dt); if (s.w > 0) { s.w -= dt; g.heal(g.stat('hp') * 0.03 * dt); } },
    onHurt:g => { if (!(g.st.cd > 0)) { g.st.w = 3; g.st.cd = 8; } }},
  boneplate: {name:'الدرع العظمي', desc:'بعد ما تتضرب: أول 3 ضربات بعدها بتقل 35%',
    onHurt:g => { if (!(g.st.n > 0)) g.st.n = 3; else g.st.n--; },
    hurtMul:g => g.st.n > 0 ? 0.65 : 1},
  coup: {name:'ضربة الرحمة', desc:'ضرر +30% على العدو اللي دمه تحت 40%',
    damage:(g, e) => e && e.hp < e.max * 0.4 ? 1.3 : 1},
  gathering: {name:'العاصفة المتجمعة', desc:'كل طابق بتعدّيه +1.2% ضرر (لحد +50%)',
    damage:g => 1 + Math.min(0.5, 0.012 * g.depth())},
  manaflow: {name:'نهر المانا', desc:'مانا +40، وكل مهارة بترجّع 8 مانا', add:{mp:40},
    onSkill:g => g.mana(8)},
  cheap: {name:'الطعنة الغادرة', desc:'ضرر +25% على العدو اللي عليه حالة (حرق، تجميد، سم...)',
    damage:(g, e) => e && e.st && Object.keys(e.st).length ? 1.25 : 1},
  focus: {name:'التركيز الكامل', desc:'ضرر +14% وإنت دمك فوق 80%',
    damage:g => g.hp() > g.stat('hp') * 0.8 ? 1.14 : 1},
  gold: {name:'يد الذهب', desc:'عملات +25%، و6% فرصة إن القتلة تدّي عملات مضاعفة', add:{coinmul:0.25},
    onKill:(g, e) => { if (Math.random() < 0.06) g.coins(Math.round(6 + g.depth() * 0.8)); }},
  glacial: {name:'الجليد', desc:'20% فرصة إن ضربتك تبطّأ العدو',
    onHit:(g, e) => { if (Math.random() < 0.2) g.freeze(e, 1.8); }},
};

export const RARITY = [
  {name:'عادي',   color:'#ffffff', mult:1},
  {name:'نادر',   color:'#59c8ff', mult:1.35},
  {name:'ملحمي',  color:'#c37bff', mult:1.75},
  {name:'أسطوري', color:'#ffb52e', mult:2.3},
];

// تفاعل العناصر: has = الحالة اللي على العدو، by = العنصر اللي ضربته بيه.
export const REACTIONS = [
  {id:'shatter', has:'ice',    by:'volt',   name:'تكسير',     color:'#e8fbff', text:'متجمد + برق: ضرر زيادة كبير'},
  {id:'toxic',   has:'poison', by:'fire',   name:'انفجار سام', color:'#c9ff4a', text:'مسموم + نار: ينفجر في اللي حواليه'},
  {id:'steam',   has:'ice',    by:'fire',   name:'بخار',       color:'#ffffff', text:'متجمد + نار: يصعق اللي حواليه'},
  {id:'chain',   has:'poison', by:'volt',   name:'توصيل',      color:'#ffe94a', text:'مسموم + برق: البرق يتنقل لتلاتة'},
  {id:'eclipse', has:'void', by:'light',  name:'كسوف',      color:'#fff0a0', text:'ظل + نور: انفجار كبير'},
  {id:'conduct', has:'water',  by:'volt',   name:'توصيل مية', color:'#8fd0ff', text:'مبلول + برق: ضرر زيادة ويشل اللي حواليه'},
  {id:'mud',     has:'water',  by:'earth',  name:'طين',        color:'#b08850', text:'مبلول + أرض: يتبطّأ ويتأذى'},
  {id:'gale',    has:'fire',   by:'wind',   name:'عاصفة نار',  color:'#ffb066', text:'محروق + ريح: النار تنتشر في اللي حواليه'},
  {id:'sandblast', has:'earth', by:'wind',  name:'عاصفة رمل',  color:'#e8c98a', text:'أرض + ريح: بيطيّر اللي حواليه'},
  {id:'detonate', has:'arcane', by:'fire',  name:'تفجير سحري', color:'#ff9be8', text:'ممسوس بالسحر + نار: انفجار'},
  {id:'black',   has:'fire',   by:'void',   name:'لهب أسود',   color:'#c58bff', text:'محروق + ظل: الحرق يتضاعف'},
];
/* خبرة السلاح: كل ما تقتل بيه يقوى */
export const masteryLevel = kills => Math.floor(Math.sqrt((kills || 0) / 4));
export const MASTERY_BONUS = 0.04;

/* ميزة كل سلاح: بتتحسب وهو معاك في الإيد. add/pct بيدخلوا الإحصائيات، والباقي في combat.js (hit) */
export const TRAITS = {
  sword:  {name:'الثبات',     desc:'دم +12% ودفاع +4', add:{def:4}, pct:{hp:0.12}},
  axe:    {name:'الهَدّ',      desc:'ضرر الضربة القاضية +60% · 20% شلل لحظة مع كل ضربة', add:{critdmg:0.6}},
  staff:  {name:'صفاء الذهن', desc:'تبريد المهارات -15% · قوة مهارات +15% · مانا +30%', add:{cdr:0.15, power:0.15}, pct:{mp:0.3}},
  bow:    {name:'القنص',      desc:'كل ما العدو أبعد الضرر يزيد (لحد +40%) · سرعة ضرب +10%', add:{aspd:0.1}},
  dagger: {name:'الغدر',      desc:'ضرر +40% على المشلول أو المتجمد أو المبطّأ · سرعة +10%', add:{speed:0.5}},
};

/* تطور السلاح: يفتح بخبرة السلاح، وتقدر تبدّل الاختيار في أي وقت. */
export const EVO_LEVELS = [3, 5];
const INFUSE = {id:'element', name:'نصل العنصر', desc:'ضرباتك بتاخد عنصر مهارة الخانة 1'};
export const EVOLUTIONS = {
  sword: [
    [{id:'crescent', name:'نصل طائر', desc:'الضربة التالتة تطلق هلال بيخترق'}, {id:'dancer', name:'راقص السيف', desc:'ضرب أسرع 30% والتالتة لفة كاملة'}],
    [INFUSE, {id:'execute', name:'الإعدام', desc:'ضرر مضاعف على العدو اللي دمه تحت 25%'}]],
  axe: [
    [{id:'quake', name:'زلزال', desc:'الضربة التالتة تشق الأرض وتصعق اللي حواليك'}, {id:'whirl', name:'دوامة', desc:'كل ضربة لفة كاملة حواليك'}],
    [INFUSE, {id:'frenzy', name:'تعطش للدم', desc:'كل قتلة تسرّع ضربك 5 ثواني (لحد 3 مرات)'}]],
  staff: [
    [{id:'missile', name:'قذيفة سحر', desc:'الضربة العادية تطلق كورة بتطارد من بعيد'}, {id:'well', name:'نبع المانا', desc:'كل ضربة تصيب ترجّع 4 مانا'}],
    [INFUSE, {id:'repeat', name:'صدى السحر', desc:'30% المهارة تتكرر تاني ببلاش'}]],
  bow: [
    [{id:'twin', name:'سهمين', desc:'كل ضربة تطلق سهمين بزاوية صغيرة'}, {id:'pierce', name:'سهم خارق', desc:'السهم بيخترق كل اللي في طريقه'}],
    [INFUSE, {id:'hunt', name:'قناص', desc:'ضرر +60% على العدو البعيد (6+ متر)'}]],
  dagger: [
    [{id:'flurry', name:'وابل', desc:'كل ضربة بتضرب مرتين'}, {id:'venom', name:'سم قاتل', desc:'ضرباتك بتسمم العدو'}],
    [INFUSE, {id:'assassin', name:'قاتل', desc:'ضرر +70% على العدو اللي دمه فوق 80%'}]],
};

/* مستوى الصعوبة: الأعداء أقوى وأسرع وأكتر، والمقابل حظ أعلى في العتاد والمهارات */
export const DIFFICULTY = {
  normal: {name:'عادي',  hp:1.1, atk:0.7, speed:1,    rest:1.25, crowd:0, elite:0,    luck:0, gap:1.9, guard:0.7},
  hard:   {name:'صعب',   hp:1.8, atk:1.8, speed:1.12, rest:0.65, crowd:2, elite:0.1,  luck:1, gap:1.0, guard:0.55},
  night:  {name:'كابوس', hp:3.2, atk:3,   speed:1.25, rest:0.45, crowd:3, elite:0.25, luck:3, gap:0.65, guard:0.45},
};

export const BASE = {luck:0, hp:120, mp:100, atk:12, def:0, speed:5, crit:0.05, leech:0, regen:7, power:1, critdmg:2, aspd:0, cdr:0, dodge:0, hpregen:0, coinmul:0, area:1};
export const STAT_NAMES = {hp:'دم', mp:'مانا', atk:'ضرر', def:'دفاع', speed:'سرعة', power:'قوة مهارات', crit:'ضربة قاضية', critdmg:'ضرر القاضية', leech:'امتصاص', regen:'استرجاع مانا', aspd:'سرعة ضرب', cdr:'تبريد', dodge:'مراوغة', hpregen:'تجدد دم', coinmul:'عملات', area:'مساحة', luck:'حظ'};
