root='/home/claude/rpg3d/site/'
s=open(root+'game.js',encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(a[:70],s.count(a)); s=s.replace(a,b)

rep("P.slots = DEFAULTS.map((d, i) => buildSkill(P.slots[i]) ? P.slots[i] : d);\n","")
rep("const DEFAULTS = ['wave.ice.split', 'nova.fire.linger', 'dash.volt.swift'];\n","")
rep("P.depth++; P.best = Math.max(P.best, P.depth);","P.depth++; P.best = Math.max(P.best, P.depth); META.best = Math.max(META.best, P.depth);")
# death
a=s.index("  if (P.hp <= 0) { P.hp = 0; dead = true;"); b=s.index("function revive()")
s=s[:a]+"  if (P.hp <= 0) endRun();\n}\n"+r"""function endRun() {
  P.hp = 0; dead = true; closePanel(); P.stats.deaths++; P.stats.runs++;
  META.best = Math.max(META.best, P.depth);
  const line = DEATH_LINES[Math.floor(Math.random() * DEATH_LINES.length)];
  $('summary').innerHTML = `<b>${line}</b><br>وصلت ${BIOMES[biomeOf(P.depth)].name} · طابق ${floorOf(P.depth)} (عمق ${P.depth}) · مستوى ${P.level}<br>جمعت ${P.coins} عملة · أعمق عمق ليك ${META.best}`;
  try { localStorage.removeItem(SAVE); } catch (e) {}
  saveMeta(); play('Death_A', true, 1); $('dead').hidden = false;
}
"""+s[b:]
a=s.index("function revive() {"); b=s.index("function blocked(")
s=s[:a]+"function revive() { startRun(P.diff); }\n"+s[b:]
# HUD
rep("  set($('quest').firstChild, `العمق ${P.depth}`);\n  set($('quest').lastChild, portal ? 'ادخل البوابة'","  set($('quest').firstChild, `${BIOMES[biomeOf(P.depth)].name} · ${floorOf(P.depth)}/10`);\n  set($('coins'), `عملات: <bdi dir=\"ltr\">${P.coins}</bdi>`);\n  set($('quest').lastChild, portal ? (floorKind === 'market' ? 'اتسوق وادخل البوابة' : floorKind === 'event' ? 'ادخل البوابة' : 'ادخل البوابة')")
rep("""    const sk = skillOf(key), el = $('s' + i);
    set(el, `${sk.short}<small>${ELEMENTS[sk.element].name} · ${sk.mp}</small>`);""","""    const sk = skillOf(key), el = $('s' + i);
    if (!sk) { set(el, '<small>فاضية</small>'); el.style.setProperty('--c', '#555'); cooldown(el, 0, 1); return; }
    set(el, `${sk.short}<small>${ELEMENTS[sk.element].name} · ${sk.mp}</small>`);""")
# panels
rep("openPanel(name, back = null) { if (dead || !running) return;","openPanel(name, back = null) { if ((dead && name !== 'record') || !running) return;")
rep("Object.entries(ITEMS).filter(([, it]) => it.slot === slot)","Object.entries(ITEMS).filter(([id, it]) => it.slot === slot && P.owned.includes(id))")
# skills panel
a=s.index("  } else if (panel === 'skills') {"); b=s.index("  } else if (panel === 'menu') {")
skills=r"""  } else if (panel === 'skills') {
    const sk = skillOf(P.slots[editing]) || skillOf('wave.ice.');
    const chip = (act, id, on, label, color) => `<button class="chip ${on ? 'on' : ''}" data-do="${act}" data-id="${id}"${color ? ` style="color:${color}"` : ''}>${label}</button>`;
    const slotsHtml = `<div class="grid" style="--n:3">${P.slots.map((k, i) => { const x = skillOf(k);
        return `<button class="card ${i === editing ? 'on' : ''}" data-do="edit" data-id="${i}"><span>خانة ${i + 1}</span>${x ? `<strong style="color:${x.color}">${x.short} ${ELEMENTS[x.element].adj}</strong>` : '<strong>فاضية</strong>'}</button>`; }).join('')}</div>`;
    const lib = `<h3 class="lib-title">مكتبتك <bdi dir="ltr">${P.library.length} / ${LIBRARY_MAX}</bdi></h3>` +
      (P.library.length ? `<p>دوس على مهارة عشان تحطها في خانة ${editing + 1}.</p><div class="grid" style="--n:3">${P.library.map(k => { const x = skillOf(k);
        return `<button class="card ${P.slots[editing] === k ? 'on' : ''}" data-do="use" data-id="${k}"><strong style="color:${x.color}">${x.short} ${ELEMENTS[x.element].adj}</strong><span>مستوى ${x.level} · ${x.runes.map(r => RUNES[r].name).join('، ')}</span></button>`; }).join('')}</div>` : '<p>لسه فاضية. المهارات بتيجي من الزعما والسوق والأحداث.</p>');
    if (!sandbox) {
      const cur = skillOf(P.slots[editing]);
      box.innerHTML = head('المهارات') + '<p>مهاراتك بتتجمع من الزعما والسوق والأحداث. ركّب اللي يعجبك في التلات خانات.</p>' + slotsHtml +
        (cur ? `<div class="preview"><strong style="color:${cur.color}">${cur.name}</strong><span>بال${ITEMS[P.equip.weapon].name}: ${cur.how}</span><span>${cur.mp} مانا · ${cur.cd} ثانية</span></div>` : '') +
        `<h3 class="lib-title">تفاعل العناصر</h3><p>${REACTIONS.map(r => `<b style="color:${r.color}">${r.name}</b>: ${r.text}`).join('<br>')}</p>` + lib;
    } else {
    box.innerHTML = head('ورشة المهارات (تدريب)') + `<p><bdi dir="ltr">${combos().toLocaleString('en')}</bdi> تركيبة ممكنة</p>` + slotsHtml +
      `<div class="row"><b>الشكل</b>${Object.entries(SHAPES).map(([id, x]) => chip('shape', id, sk.shape === id, x.name)).join('')}</div>` +
      `<div class="row"><b>العنصر</b>${Object.entries(ELEMENTS).map(([id, x]) => chip('element', id, sk.element === id, x.name, x.color)).join('')}</div>` +
      `<div class="row"><b>الرونات ${sk.runes.length}/3</b>${Object.entries(RUNES).map(([id, x]) => chip('rune', id, sk.runes.includes(id), `${x.name}<small>${x.desc}</small>`)).join('')}</div>` +
      `<div class="preview"><strong style="color:${sk.color}">${sk.name}</strong><span>بال${ITEMS[P.equip.weapon].name}: ${sk.how}</span><span>${sk.mp} مانا · ${sk.cd} ثانية</span></div>` +
      '<div class="grid" style="--n:2"><button class="card" data-do="random">مهارة عشوائية</button><button class="card on" data-do="close">جرّبها</button></div>' + lib;
    }
"""
s=s[:a]+skills+s[b:]
# menu: remove travel
a=s.index("      '<h3 class=\"lib-title\">تنقل بين الأعماق</h3>' +"); b=s.index("      '<h3 class=\"lib-title\">إزاي تلعب</h3>")
s=s[:a]+s[b:]
rep("box.innerHTML = head('إيقاف مؤقت') + `<p>العمق ${P.depth} · مستوى ${P.level}</p>` +","box.innerHTML = head('إيقاف مؤقت') + `<p>${sandbox ? 'وضع التدريب' : `${BIOMES[biomeOf(P.depth)].name} · طابق ${floorOf(P.depth)} · مستوى ${P.level}`}</p>` +")
rep("<span>تقدمك بيتحفظ</span>","<span>${sandbox ? 'خروج من التدريب' : 'تقدمك بيتحفظ'}</span>")
rep("اقتل أعداء العمق كله والبوابة تتفتح. كل خامس عمق فيه زعيم.<br>المهارات والعتاد النادر بيقعوا من الأعداء، والمميزين (اللي تحتهم حلقة) بيوقعوا أكتر.<br>","اقتل أعداء الطابق والبوابة تتفتح. الطابق 4 و8 سوق، و2 و6 و9 أحداث، والعاشر زعيم. الأعداء بيوقعوا عملات تشتري بيها من التاجر. لو مت بتبدأ محاولة جديدة بس المهارات اللي جمعتها بتفضل في مجموعتك.<br>")
# record
rep("[P.best, 'أعمق عمق'], [P.level, 'المستوى']","[META.best, 'أعمق عمق'], [META.col.length, 'مهارات في المجموعة'], [P.level, 'مستوى المحاولة']")
rep("[st.games, 'عدد اللعبات']","[st.runs, 'محاولات انتهت']")
# new panels
a=s.index("  } else if (panel === 'passives') {")
new=r"""  } else if (panel === 'market') {
    box.innerHTML = head('التاجر') + `<p>«${quip}»</p><p style="color:var(--gold)">عملاتك: ${P.coins}</p><div class="grid" style="--n:2">${stock.map((o, i) =>
      `<button class="card ${o.sold ? 'locked' : ''}" data-do="buy" data-id="${i}"><strong${o.color ? ` style="color:${o.color}"` : ''}>${o.name}</strong><span>${o.desc}</span><em>${o.sold ? 'اتباع' : o.price + ' عملة'}</em></button>`).join('')}</div>`;
  } else if (panel === 'event') {
    const ev = eventState.ev, done = eventState.result !== null;
    box.innerHTML = `<h2>${ev.title}</h2><p>${ev.text}</p><p style="color:var(--gold)">عملاتك: ${P.coins}</p>` + (done
      ? `<p><b>${eventState.result || 'اتفضلت.'}</b></p><div class="grid" style="--n:1"><button class="card on" data-do="close"><strong>كمّل</strong></button></div>`
      : `<div class="grid" style="--n:1">${ev.choices.map((c, i) => `<button class="card ${c.cost && P.coins < c.cost ? 'locked' : ''}" data-do="event" data-id="${i}"><strong>${c.label}</strong>${c.cost ? `<span>${c.cost} عملة</span>` : ''}</button>`).join('')}</div>`);
  } else if (panel === 'talk') {
    const l = talkState.lines[talkState.i], last = talkState.i === talkState.lines.length - 1;
    box.innerHTML = `<h2>${l.who}</h2><p style="font-size:17px;line-height:1.9">${l.text}</p><div class="grid" style="--n:1"><button class="card on" data-do="talk"><strong>${last ? 'يلا' : 'التالي'}</strong></button></div>`;
  } else if (panel === 'reward') {
    box.innerHTML = `<h2>وقع الزعيم!</h2><p>اختار مهارة واحدة تاخدها معاك. التلاتة اتسجلوا في مجموعتك.</p><div class="grid" style="--n:1">${rewardOpts.map((k, i) => { const x = buildSkill(k);
      return `<button class="card" data-do="reward" data-id="${i}"><strong style="color:${x.color}">${x.name}</strong><span>مستوى ${x.level} · ${x.how}</span></button>`; }).join('')}</div>`;
"""
s=s[:a]+new+s[a:]
# handlers
rep("  if (what === 'travel') { closePanel(); P.depth = picked; resetFloor(); P.hp = stat('hp'); P.mp = stat('mp'); say(`العمق ${P.depth}`); return save(); }\n","""  if (what === 'buy') { buy(+id); P.hp = ratio * stat('hp'); drawPanel(); $('box').scrollTop = scroll; return save(); }
  if (what === 'event') { chooseEvent(+id); drawPanel(); return; }
  if (what === 'talk') { talkState.i++; if (talkState.i < talkState.lines.length) { drawPanel(); return; } const d = talkState.done; talkState = null; closePanel(); if (d) d(); return; }
  if (what === 'reward') { const k = rewardOpts[+id]; rewardOpts = []; closePanel(); addSkill(k); return; }
""")
# game flow
a=s.index("function startNew() {"); b=s.index("function toMain() {")
s=s[:a]+r"""function startRun(diff) {
  const keep = P.stats;
  Object.assign(P, JSON.parse(FRESH)); P.stats = keep; P.stats.games++; P.diff = diff || newDiff;
  sandbox = false; firstBoss = false; rewardT = 0; talkState = null;
  enterGame('محاولة جديدة');
  if (!META.intro) { META.intro = true; saveMeta(); talk(INTRO, null); }
}
function startNew() { startRun(newDiff); }
function exitSandbox() { sandbox = false; }
"""+s[b:]
rep("function toMain() {\n  save();","function toMain() {\n  if (sandbox) exitSandbox(); else save();")
rep("document.hidden && !menuOn) save();","document.hidden && !menuOn && !dead) save();")
# sandbox placeholder (filled by next patch)
rep("let sandbox = false;\n","let sandbox = false, backup = null;\nfunction exitSandbox() { sandbox = false; }\n") if False else None
rep("window.GAME = {P,","window.GAME = {META, get floorKind() { return floorKind; }, get npc() { return npc; }, get stock() { return stock; }, buy, addSkill, openReward, talk, P,")
open(root+'game.js','w',encoding='utf-8').write(s)

h=open(root+'index.html',encoding='utf-8').read()
h=h.replace('<title>مغامرة نينو 3D</title>','<title>أسطورة بالغلط</title>').replace('aria-label="مغامرة نينو"','aria-label="أسطورة بالغلط"').replace('<h1>مغامرة نينو</h1><p>أكشن RPG · مهارات لا نهائية</p>','<h1>أسطورة بالغلط</h1><p>رحلة كوميدية في لا لا لاند</p>')
h=h.replace('<div id="quest">','<div id="coins">عملات: 0</div><div id="quest">',1)
h=h.replace('#quest b{','#coins{position:absolute;left:12px;top:150px;width:170px;background:#181a2eb0;border-radius:10px;padding:3px 8px;font-size:12px;text-align:center;color:var(--gold)}\n.npc{position:absolute;transform:translate(-50%,-100%);font-size:12px;background:#181a2ecc;padding:2px 8px;border-radius:8px;white-space:nowrap;pointer-events:none}\n#quest b{',1)
h=h.replace('#stage.menu-on #quest,','#stage.menu-on #quest,#stage.menu-on #coins,')
open(root+'index.html','w',encoding='utf-8').write(h)
