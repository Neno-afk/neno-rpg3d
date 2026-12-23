def load(p): return open(p).read()
def patch(p,pairs):
    s=load(p)
    for a,b in pairs:
        assert s.count(a)==1,(p,a); s=s.replace(a,b)
    open(p,'w').write(s)
patch('site/data.js',[("export const BASE =","""// تفاعل العناصر: has = الحالة اللي على العدو، by = العنصر اللي ضربته بيه.
export const REACTIONS = [
  {id:'shatter', has:'ice',    by:'volt',   name:'تكسير',     color:'#e8fbff', text:'متجمد + برق: ضرر زيادة كبير'},
  {id:'toxic',   has:'poison', by:'fire',   name:'انفجار سام', color:'#c9ff4a', text:'مسموم + نار: ينفجر في اللي حواليه'},
  {id:'steam',   has:'ice',    by:'fire',   name:'بخار',       color:'#ffffff', text:'متجمد + نار: يصعق اللي حواليه'},
  {id:'chain',   has:'poison', by:'volt',   name:'توصيل',      color:'#ffe94a', text:'مسموم + برق: البرق يتنقل لتلاتة'},
  {id:'black',   has:'fire',   by:'void',   name:'لهب أسود',   color:'#c58bff', text:'محروق + ظل: الحرق يتضاعف'},
];
/* خبرة السلاح: كل ما تقتل بيه يقوى */
export const masteryLevel = kills => Math.floor(Math.sqrt((kills || 0) / 4));
export const MASTERY_BONUS = 0.04;

export const BASE =""")])
patch('site/game.js',[
("RARITY, BASE, STAT_NAMES} from './data.js';","RARITY, REACTIONS, masteryLevel, MASTERY_BONUS, BASE, STAT_NAMES} from './data.js';"),
("library:[], depth:1, best:1,","library:[], depth:1, best:1, mastery:{},"),
("'library','depth','best'];","'library','depth','best','mastery'];"),
("  if (k === 'hp') flat += (P.level - 1) * 10;\n","  if (k === 'hp') flat += (P.level - 1) * 10;\n  if (k === 'atk') pct += masteryLevel(P.mastery[P.equip.weapon]) * MASTERY_BONUS;\n"),
# خبرة السلاح
("  P.kills++; P.xp +=","""  const weapon = P.equip.weapon, before = masteryLevel(P.mastery[weapon]);
  P.mastery[weapon] = (P.mastery[weapon] || 0) + (e.boss ? 10 : 1);
  if (masteryLevel(P.mastery[weapon]) > before) say(`خبرة ال${ITEMS[weapon].name} بقت ${masteryLevel(P.mastery[weapon])}`);
  P.kills++; P.xp +="""),
# التفاعلات
("  floating(e.x, 2.3, e.z, dmg + (crit ? '!' : ''), crit ? '#ffd84a' : color, crit ? 28 : 21);\n",
"""  floating(e.x, 2.3, e.z, dmg + (crit ? '!' : ''), crit ? '#ffd84a' : color, crit ? 28 : 21);
  e.punch = 0.14;
  if (crit) freeze = 0.05;
  if (e.hp > 0) react(e, base, elements);
"""),
("function hit(e, base, elements, color, opt = {}) {","""function react(e, base, elements) {
  const found = REACTIONS.find(r => e.st[r.has] && elements.includes(r.by));
  if (!found) return;
  floating(e.x, 3.1, e.z, found.name, found.color, 24);
  const around = radius => alive().filter(o => o !== e && Math.hypot(o.x - e.x, o.z - e.z) < radius + o.r);
  const burstAt = (radius, element) => { ring(e.x, e.z, radius, found.color, 0.4); fx.burst(element, e.x, 0.8, e.z, 26, radius * 2.2, 0.4); sound.impact(element); };
  if (found.id === 'shatter') { delete e.st.ice; burstAt(1.4, 'ice'); e.hp -= base * 1.2; floating(e.x + 0.5, 2.3, e.z, Math.round(base * 1.2), found.color, 26); freeze = 0.07; }
  if (found.id === 'toxic') { const power = e.st.poison.dps * 4 + base * 0.5; delete e.st.poison; burstAt(2.8, 'poison'); e.hp -= power; for (const o of around(2.8)) hit(o, power, [], found.color); }
  if (found.id === 'steam') { delete e.st.ice; burstAt(2.6, 'ice'); for (const o of [e, ...around(2.6)]) o.st.volt = {t:0.9}; }
  if (found.id === 'chain') { delete e.st.poison; for (const o of around(4.5).slice(0, 3)) { fx.burst('volt', o.x, 1, o.z, 14, 3); ring(o.x, o.z, 0.9, found.color, 0.3); hit(o, base * 0.6, [], found.color); } sound.impact('volt'); }
  if (found.id === 'black') { e.st.fire = {t:4, dps:e.st.fire.dps * 2}; burstAt(1.4, 'void'); }
}
function hit(e, base, elements, color, opt = {}) {"""),
# كومبو الضربة التالتة
("  play(w.anim[combo++ % w.anim.length], true, w.cd * 0.95);\n","""  const third = combo % 3 === 2, power = third ? 1.7 : 1, reach = w.reach * (third ? 1.25 : 1);
  play(w.anim[combo++ % w.anim.length], true, w.cd * 0.95);
"""),
("  ring(P.x, P.z, w.reach, '#cfe8ff', 0.2, 0, half * 2, face - half);\n","  ring(P.x, P.z, reach, third ? '#ffd84a' : '#cfe8ff', third ? 0.3 : 0.2, 0, half * 2, face - half);\n"),
("if (d <= w.reach + e.r && (Math.abs(a) <= half || d < 1)) { hit(e, stat('atk'), [], '#ffffff'); shake = 0.1;",
 "if (d <= reach + e.r && (Math.abs(a) <= half || d < 1)) { hit(e, stat('atk') * power, [], '#ffffff'); if (third) { e.kx = dx / (d || 1) * 11; e.kz = dz / (d || 1) * 11; freeze = 0.05; } shake = third ? 0.22 : 0.1;"),
("let dead = false, panel = null,","let freeze = 0, dead = false, panel = null,"),
("update(dt); render(dt); hud();","const slowed = freeze > 0 ? dt * 0.12 : dt; freeze -= dt;\n    update(slowed); render(slowed); hud();"),
# انتفاخة لما يتضرب
("  for (const e of enemies) {\n    const flash = e.flash > 0 ? 0.8 : 0;",
 "  for (const e of enemies) {\n    e.punch = Math.max(0, (e.punch || 0) - dt);\n    const size = TYPES[e.type].scale, k = e.punch * 1.6;\n    e.root.scale.set(size * (1 + k), size * (1 - k * 0.6), size * (1 + k));\n    const flash = e.flash > 0 ? 0.8 : 0;"),
# الواجهة
("""<p>دم ${Math.round(stat('hp'))} · ضرر""","""<p>خبرة ال${ITEMS[P.equip.weapon].name}: ${masteryLevel(P.mastery[P.equip.weapon])} (ضرر +${masteryLevel(P.mastery[P.equip.weapon]) * MASTERY_BONUS * 100 | 0}%)</p><p>دم ${Math.round(stat('hp'))} · ضرر"""),
("""      `<h3 class="lib-title">مكتبتك""","""      `<h3 class="lib-title">تفاعل العناصر</h3><p>${REACTIONS.map(r => `<b style="color:${r.color}">${r.name}</b>: ${r.text}`).join('<br>')}</p>` +
      `<h3 class="lib-title">مكتبتك"""),
])
h=load('site/index.html')
h=h.replace("#load{",".num{animation:pop .22s ease-out}@keyframes pop{from{scale:1.7}to{scale:1}}\n#load{")
open('site/index.html','w').write(h)
