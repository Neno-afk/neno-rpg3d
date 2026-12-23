import re
root='/home/claude/rpg3d/site/'
s=open(root+'game.js',encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(a[:70],s.count(a)); s=s.replace(a,b)

rep("  e.hp -= dmg; e.flash = 0.12;","  e.hp -= dmg; e.flash = 0.12; if (dmg > P.stats.maxHit) P.stats.maxHit = dmg;")

# panels: replace pause menu block
a=s.index("  } else if (panel === 'menu') {"); b=s.index("  } else if (panel === 'passives') {")
menu = r"""  } else if (panel === 'menu') {
    box.innerHTML = head('إيقاف مؤقت') + `<p>العمق ${P.depth} · مستوى ${P.level}</p>` +
      `<div class="grid" style="--n:2"><button class="card on" data-do="close"><strong>استئناف</strong></button><button class="card" data-do="go" data-id="settings"><strong>الإعدادات</strong></button><button class="card" data-do="go" data-id="record"><strong>الإحصائيات</strong></button><button class="card" data-do="tomain"><strong>القائمة الرئيسية</strong><span>تقدمك بيتحفظ</span></button></div>` +
      '<h3 class="lib-title">تنقل بين الأعماق</h3>' +
      `<div class="row" style="justify-content:center"><button class="chip" dir="ltr" data-do="depth" data-id="-5">-5</button><button class="chip" dir="ltr" data-do="depth" data-id="-1">-1</button><b style="text-align:center">العمق ${picked}</b><button class="chip" dir="ltr" data-do="depth" data-id="1">+1</button><button class="chip" dir="ltr" data-do="depth" data-id="5">+5</button></div>` +
      `<div class="grid" style="--n:1"><button class="card" data-do="travel">${picked === P.depth ? 'أعد العمق ده من الأول' : 'روح للعمق ' + picked}</button></div>` +
      '<h3 class="lib-title">إزاي تلعب</h3><p>الدايرة الشمال للحركة. «ضرب» دوس عليه أو امسكه، والضربة التالتة أقوى. التلات دواير الملونة مهاراتك. «مراوغة» بتعدّيك من الضرب.<br>اقتل أعداء العمق كله والبوابة تتفتح. كل خامس عمق فيه زعيم.<br>المهارات والعتاد النادر بيقعوا من الأعداء، والمميزين (اللي تحتهم حلقة) بيوقعوا أكتر.<br>كل ما تقتل بسلاح خبرته تزيد ويفتح له تطور في «العتاد».</p>';
  } else if (panel === 'settings') {
    const opt = (what, id, label, on, sub = '') => `<button class="card ${on ? 'on' : ''}" data-do="${what}" data-id="${id}"><strong>${label}</strong>${sub ? `<span>${sub}</span>` : ''}</button>`;
    box.innerHTML = head('الإعدادات') +
      `<h3 class="lib-title">الصوت</h3><div class="grid" style="--n:2">${opt('snd', 'on', 'شغال', !SET.muted)}${opt('snd', 'off', 'مقفول', SET.muted)}</div>` +
      `<h3 class="lib-title">الجودة</h3><div class="grid" style="--n:3">${MODES.map(m => opt('qual', m, MODE_NAMES[m], mode === m, m === 'auto' ? 'بتظبط نفسها' : m === 'low' ? 'للموبايلات الضعيفة' : '')).join('')}</div>` +
      `<h3 class="lib-title">الصعوبة</h3><div class="grid" style="--n:3">${Object.entries(DIFFICULTY).map(([id, d]) => opt('diff', id, d.name, hardness() === d, d.luck ? `حظ +${d.luck}` : '')).join('')}</div><p>تغيير الصعوبة بيعيد العمق الحالي من الأول.</p>` +
      `<h3 class="lib-title">اهتزاز الشاشة</h3><div class="grid" style="--n:2">${opt('shake', 'on', 'شغال', SET.shake)}${opt('shake', 'off', 'مقفول', !SET.shake)}</div>`;
  } else if (panel === 'record') {
    const st = P.stats, mins = Math.floor(st.time / 60), fav = Object.entries(P.mastery).sort((x, y) => y[1] - x[1])[0];
    const cell = (v, l) => `<div class="card"><strong>${v}</strong><span>${l}</span></div>`;
    box.innerHTML = head('الإحصائيات') + `<div class="grid" style="--n:3">` + [
      [P.best, 'أعمق عمق'], [P.level, 'المستوى'], [st.kills, 'أعداء اتقتلوا'], [st.bosses, 'زعما اتقتلوا'], [st.deaths, 'مرات الموت'], [st.maxHit, 'أقوى ضربة'],
      [st.potions, 'جرعات اتشربت'], [mins >= 60 ? `${Math.floor(mins / 60)} س ${mins % 60} د` : `${mins} د`, 'وقت اللعب'], [P.library.length, 'مهارات في المكتبة'],
      [fav && ITEMS[fav[0]] ? ITEMS[fav[0]].name : '-', 'سلاحك المفضل'], [st.games, 'عدد اللعبات'], [Object.keys(P.rarity).filter(k => P.rarity[k] > 0).length, 'عتاد نادر'],
    ].map(([v, l]) => cell(v, l)).join('') + '</div>';
  } else if (panel === 'new') {
    box.innerHTML = head('لعبة جديدة') +
      (hasSave() ? `<p style="color:#ff9a9a">هيتمسح تقدمك الحالي (مستوى ${P.level} · العمق ${P.depth}). الإعدادات والإحصائيات العامة بتفضل.</p>` : '<p>اختار الصعوبة وابدأ.</p>') +
      `<h3 class="lib-title">الصعوبة</h3><div class="grid" style="--n:3">${Object.entries(DIFFICULTY).map(([id, d]) =>
        `<button class="card ${newDiff === id ? 'on' : ''}" data-do="ndiff" data-id="${id}"><strong>${d.name}</strong>${d.luck ? `<span>حظ +${d.luck}</span>` : ''}</button>`).join('')}</div>` +
      `<div class="grid" style="--n:1"><button class="card on" data-do="start"><strong>${wiping ? 'متأكد؟ دوس تاني للمسح والبدء' : 'ابدأ'}</strong></button></div>`;
"""
s=s[:a]+menu+s[b:]

# remove old wipe handlers
s=re.sub(r"  if \(what === 'wipe' && wiping\) \{\n.*?\n  \}\n","  if (what === 'go') return openPanel(id, 'menu');\n  if (what === 'tomain') return toMain();\n  if (what === 'start') { if (hasSave() && !wiping) { wiping = true; drawPanel(); return; } return startNew(); }\n  if (what === 'close' && backTo === 'menu') return openPanel('menu');\n",s,count=1,flags=re.S)
rep("  } else if (what === 'wipe') {\n    wiping = true;\n","  } else if (what === 'ndiff') {\n    newDiff = id; wiping = false;\n  } else if (what === 'snd') {\n    SET.muted = id === 'off'; applySound(); saveSettings();\n  } else if (what === 'shake') {\n    SET.shake = id === 'on'; saveSettings();\n  } else if (what === 'qual') {\n    setQuality(id);\n")
# 'close' first line must come after the backTo rule: reorder
rep("  if (what === 'close') return closePanel();\n","")
rep("  if (what === 'close' && backTo === 'menu') return openPanel('menu');\n","  if (what === 'close') return backTo === 'menu' ? openPanel('menu') : closePanel();\n")

# quality refactor
a=s.index("$('quality').textContent = 'جودة: ' + MODE_NAMES[mode];"); b=s.index("$('pause').addEventListener")
s=s[:a]+"""function setQuality(m) {
  mode = m; level = mode === 'low' ? 2 : 0; frames = spent = 0;
  $('quality').textContent = 'جودة: ' + MODE_NAMES[mode];
  try { localStorage.setItem(SAVE + '-quality', mode); } catch (e) {}
  applyQuality();
}
$('quality').textContent = 'جودة: ' + MODE_NAMES[mode];
$('quality').addEventListener('click', () => setQuality(MODES[(MODES.indexOf(mode) + 1) % MODES.length]));
"""+s[b:]
rep("$('mute').addEventListener('click', () => { $('mute').textContent = sound.toggle() ? 'صوت: لأ' : 'صوت: آه'; });",
"""function applySound() { if (sound.muted !== SET.muted) sound.toggle(); $('mute').textContent = SET.muted ? 'صوت: لأ' : 'صوت: آه'; }
$('mute').addEventListener('click', () => { SET.muted = !SET.muted; applySound(); saveSettings(); });

/* ---------- دورة اللعبة: قائمة رئيسية، بداية، رجوع ---------- */
const hasSave = () => { try { return localStorage.getItem(SAVE) !== null; } catch (e) { return false; } };
function renderMain() {
  const saved = hasSave(), cont = $('m-continue');
  cont.innerHTML = saved ? `متابعة<small>العمق ${P.depth} · مستوى ${P.level}</small>` : 'متابعة';
  cont.disabled = !saved; cont.classList.toggle('main', saved); $('m-new').classList.toggle('main', !saved);
}
function enterGame(text) {
  panel = null; $('panel').hidden = true; $('main').hidden = true; $('dead').hidden = true; dead = false;
  menuOn = false; stage.classList.remove('menu-on');
  resetFloor(); dress(); hero.mixer.update(0);
  P.hp = stat('hp'); P.mp = stat('mp');
  hero.current = null; hero.mixer.stopAllAction(); play('Idle');
  say(text); save();
}
function startNew() {
  const keep = P.stats;
  Object.assign(P, JSON.parse(FRESH)); P.stats = keep; P.stats.games++; P.diff = newDiff;
  enterGame('لعبة جديدة');
}
function toMain() {
  save(); release(); panel = null; $('panel').hidden = true; dead = false; $('dead').hidden = true;
  resetFloor(); P.hp = stat('hp'); P.mp = stat('mp');
  menuOn = true; stage.classList.add('menu-on'); $('main').hidden = false;
  hero.current = null; hero.mixer.stopAllAction(); play('Idle');
  renderMain();
}
$('m-continue').addEventListener('click', () => hasSave() && enterGame(`العمق ${P.depth}`));
$('m-new').addEventListener('click', () => { if (menuOn) { openPanel('new', 'main'); } });
$('m-settings').addEventListener('click', () => openPanel('settings', 'main'));
$('m-stats').addEventListener('click', () => openPanel('record', 'main'));
$('tomain').addEventListener('click', toMain);
addEventListener('keydown', e => { if (e.key !== 'Escape' || menuOn || dead) return; if (panel === 'menu') closePanel(); else if (!panel) openPanel('menu'); });
document.addEventListener('visibilitychange', () => { if (document.hidden && !menuOn && !dead && !panel && running) openPanel('menu'); else if (document.hidden) save(); });""")
rep("  running = true;\n  $('load').hidden = true;","  running = true;\n  applySound(); renderMain();\n  $('load').hidden = true;")
rep("ready: () => { cds = {}; }, casts:","ready: () => { cds = {}; }, get menuOn() { return menuOn; }, SET, toMain, startNew, casts:")
open(root+'game.js','w',encoding='utf-8').write(s)
p=root+'index.html'; h=open(p,encoding='utf-8').read(); h=h.replace('<div id="stage">','<div id="stage" class="menu-on">',1); open(p,'w',encoding='utf-8').write(h)
