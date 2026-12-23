// فحص المحتوى: بيمسك أي غلطة في الأسماء أو المراجع قبل ما تبوّظ اللعبة.
// بيرجع قايمة مشاكل بالعربي (قايمة فاضية = كله سليم). اللعبة بتشغّله عند البداية،
// ومن الكونسول: GAME.validate()

const WEAPON_FIELDS = ['reach', 'arc', 'cd', 'anim'];
const ELEMENT_FIELDS = ['name', 'adj', 'color', 'alt', 'mask', 'up', 'drag', 'size', 'glow', 'wave', 'freq'];
const HOOKS = ['onHit', 'onKill', 'onHurt', 'onSkill', 'tick', 'damage', 'hurtMul'];

export function validate(c) {
  const bad = [];
  const need = (cond, msg) => { if (!cond) bad.push(msg); };
  const weapons = Object.keys(c.WEAPON_STYLE);
  const modelOk = id => !c.models || !!c.models[id];
  const slots = c.SLOTS.map(s => s[0]);

  // الأسلحة
  for (const w of weapons) need(c.ITEMS[w] && c.ITEMS[w].slot === 'weapon', `السلاح «${w}» في WEAPON_STYLE ملوش قطعة في ITEMS`);
  for (const [id, it] of Object.entries(c.ITEMS)) {
    need(slots.includes(it.slot), `العتاد «${id}»: الخانة «${it.slot}» مش موجودة في SLOTS`);
    if (it.slot === 'weapon') {
      need(weapons.includes(id), `السلاح «${id}» ناقص في WEAPON_STYLE (parts.js)`);
      for (const f of WEAPON_FIELDS) need(it[f] !== undefined, `السلاح «${id}» ناقصه الحقل ${f}`);
      need(c.EVOLUTIONS[id], `السلاح «${id}» ملوش تطورات في EVOLUTIONS`);
      const clips = c.models && c.models.Knight ? c.models.Knight.animations.map(a => a.name) : null;
      if (clips) for (const a of it.anim || []) need(clips.includes(a), `السلاح «${id}»: الحركة «${a}» مش في حركات الشخصية (tools/pack.py HERO)`);
    }
    const src = it.body || it.from;
    if (src) need(modelOk(src), `العتاد «${id}»: الموديل «${src}» مش موجود في الأصول`);
    for (const k of Object.keys({...it.add, ...it.pct})) need(c.STATS_KEYS.includes(k), `العتاد «${id}»: الإحصائية «${k}» غلط`);
  }
  for (const s of slots) need(c.MODS[s] && c.MODS[s].length, `الخانة «${s}» ملهاش خصائص عشوائية في MODS`);
  for (const [s, list] of Object.entries(c.MODS)) for (const m of list) need(c.STATS_KEYS.includes(m[0]), `MODS.${s}: الإحصائية «${m[0]}» غلط`);

  // المهارات
  for (const [id, s] of Object.entries(c.SHAPES)) {
    for (const f of ['name', 'mp', 'cd', 'dmg', 'by']) need(s[f] !== undefined, `الشكل «${id}» ناقصه ${f}`);
    for (const w of weapons) need(s.by && s.by[w], `الشكل «${id}» ملوش وصف للسلاح «${w}»`);
    if (c.engineShapes) need(c.engineShapes.includes(id), `الشكل «${id}» مفيهوش ملف في skills/shapes/ وسطر في skills/index.js`);
  }
  for (const [id, e] of Object.entries(c.ELEMENTS)) for (const f of ELEMENT_FIELDS) need(e[f] !== undefined, `العنصر «${id}» ناقصه ${f}`);
  for (const [id, r] of Object.entries(c.RUNES)) { for (const f of ['name', 'adj', 'desc']) need(r[f], `القطعة «${id}» ناقصها ${f}`); need(r.slot === 'effect' || r.slot === 'mod', `القطعة «${id}»: slot لازم يكون effect أو mod`); }
  for (const r of c.REACTIONS) need(c.ELEMENTS[r.has] && c.ELEMENTS[r.by], `التفاعل «${r.id}»: عنصر مش موجود (${r.has}/${r.by})`);

  // التطورات والباسيف
  for (const [w, tiers] of Object.entries(c.EVOLUTIONS)) {
    need(weapons.includes(w), `التطورات: السلاح «${w}» مش موجود`);
    tiers.forEach((pair, i) => pair.forEach(e => need(e.id && e.name && e.desc, `تطور ناقص في ${w} (مستوى ${i + 1})`)));
  }
  for (const [id, p] of Object.entries(c.PASSIVES)) {
    need(p.name && p.desc, `الباسيف «${id}» ناقص اسم أو وصف`);
    need(HOOKS.some(h => typeof p[h] === 'function'), `الباسيف «${id}» ملوش أي حدث بيشتغل`);
    for (const k of Object.keys(p)) if (!['name', 'desc', 'init', 'add', ...HOOKS].includes(k)) bad.push(`الباسيف «${id}»: حقل غريب «${k}»`);
  }

  // الأعداء والمناطق والأحداث
  for (const [id, t] of Object.entries(c.TYPES)) { need(modelOk(t.model), `العدو «${id}»: الموديل «${t.model}» مش موجود`); for (const k of Object.keys(t.sk || {})) need(!c.skillIds || c.skillIds.includes(k), `العدو «${id}»: المهارة «${k}» مش موجودة في SK (enemies.js)`); }
  c.BIOMES.forEach((b, i) => {
    const rule = c.BIOME_RULES[i];
    need(rule, `البيوم «${b.name}» ملوش قواعد في BIOME_RULES`);
    if (rule) for (const t of Object.keys(rule.mix || {})) need(c.TYPES[t] && !c.TYPES[t].boss, `البيوم «${b.name}»: نوع العدو «${t}» غلط`);
    need(c.bossFor(i * 10 + 10) && c.TYPES[c.bossFor(i * 10 + 10)], `البيوم «${b.name}» ملوش زعيم`);
  });
  c.EVENTS.forEach((ev, i) => {
    need(ev.title && ev.text && ev.choices && ev.choices.length, `الحدث رقم ${i + 1} ناقص`);
    need(!ev.npc || modelOk(ev.npc), `الحدث «${ev.title}»: الشخصية «${ev.npc}» مش موجودة`);
    (ev.choices || []).forEach(ch => need(ch.label && typeof ch.run === 'function', `الحدث «${ev.title}»: اختيار ناقص`));
  });
  return bad;
}
