root='/home/claude/rpg3d/site/'
def patch(f, pairs):
    s=open(root+f,encoding='utf-8').read()
    for a,b in pairs:
        assert s.count(a)==1, (f,a)
        s=s.replace(a,b)
    open(root+f,'w',encoding='utf-8').write(s)
patch('enemies.js',[
 ("hp:55,  atk:10,","hp:55,  atk:12,"), ("hp:130, atk:18,","hp:130, atk:22,"), ("hp:42,  atk:9, ","hp:42,  atk:11,"), ("hp:48,  atk:13,","hp:48,  atk:15,"), ("hp:900, atk:24,","hp:1600, atk:30,"),
 ("export function createEnemies(ctx) {","""/* منحنى الصعوبة: اللاعب بيقوى بالضرب مش بالجمع، فالأعداء لازم يزيدوا أسرع من الخط المستقيم */
export const hpScale = depth => 1 + 0.3 * (depth - 1) + 0.04 * (depth - 1) ** 2;
export const atkScale = depth => 1 + 0.22 * (depth - 1) + 0.008 * (depth - 1) ** 2;

export function createEnemies(ctx) {"""),
 ("Math.round(t.hp * (1 + 0.25 * (depth - 1)) *","Math.round(t.hp * hpScale(depth) *"),
 ("Math.round(t.atk * (1 + 0.12 * (depth - 1)) *","Math.round(t.atk * atkScale(depth) *"),
])
patch('data.js',[("desc:r => `كل قتلة ترجّع ${3 * r}% من الدم`","desc:r => `كل قتلة ترجّع ${2 * r}% من الدم`"),("g.heal(g.stat('hp') * 0.03 * r)","g.heal(g.stat('hp') * 0.02 * r)")])

patch('game.js',[
 ("try { const d = JSON.parse(localStorage.getItem(SAVE));","const FRESH = JSON.stringify(Object.fromEntries(KEPT.map(k => [k, P[k]])));\ntry { const d = JSON.parse(localStorage.getItem(SAVE));"),
 ("const most = Math.min(3 + Math.floor(P.depth / 2), 7);","const most = Math.min(3 + Math.floor(P.depth / 2), 8);"),
 ("  } else if (panel === 'passives') {","""  } else if (panel === 'menu') {
    box.innerHTML = head('إيقاف مؤقت') + `<p>أعمق مكان وصلتله: ${P.best} · قتلت ${P.kills}</p>` +
      `<div class="row" style="justify-content:center"><button class="chip" data-do="depth" data-id="-5">-5</button><button class="chip" data-do="depth" data-id="-1">-1</button><b style="text-align:center">العمق ${picked}</b><button class="chip" data-do="depth" data-id="1">+1</button><button class="chip" data-do="depth" data-id="5">+5</button></div>` +
      `<div class="grid" style="--n:2"><button class="card" data-do="travel">${picked === P.depth ? 'أعد العمق ده من الأول' : 'روح للعمق ' + picked}</button><button class="card on" data-do="close">كمّل اللعب</button></div>` +
      '<h3 class="lib-title">إزاي تلعب</h3><p>الدايرة الشمال للحركة. «ضرب» دوس عليه أو امسكه، والضربة التالتة أقوى. التلات دواير الملونة مهاراتك. «مراوغة» بتعدّيك من الضرب.<br>اقتل أعداء العمق كله والبوابة تتفتح. كل خامس عمق فيه زعيم.<br>المهارات والعتاد النادر بيقعوا من الأعداء، والمميزين (اللي تحتهم حلقة) بيوقعوا أكتر.<br>كل ما تقتل بسلاح خبرته تزيد ويفتح له تطور في «العتاد».</p>' +
      `<div class="grid" style="--n:1"><button class="card" data-do="wipe">${wiping ? 'متأكد؟ كل تقدمك هيتمسح. دوس تاني' : 'ابدأ لعبة جديدة'}</button></div>`;
  } else if (panel === 'passives') {"""),
 ("function openPanel(name) { if (dead || !running) return; panel = name;","let picked = 1, wiping = false;\nfunction openPanel(name) { if (dead || !running) return; panel = name; picked = P.depth; wiping = false;"),
 ("  if (what === 'close') return closePanel();","""  if (what === 'close') return closePanel();
  if (what === 'travel') { closePanel(); P.depth = picked; resetFloor(); P.hp = stat('hp'); P.mp = stat('mp'); say(`العمق ${P.depth}`); return save(); }
  if (what === 'wipe' && wiping) {
    closePanel(); Object.assign(P, JSON.parse(FRESH));
    resetFloor(); dress(); hero.mixer.update(0); P.hp = stat('hp'); P.mp = stat('mp'); say('لعبة جديدة'); return save();
  }"""),
 ("  if (what === 'equip') {","""  if (what === 'depth') {
    picked = clamp(picked + +id, 1, Math.max(P.best, P.depth)); wiping = false;
  } else if (what === 'wipe') {
    wiping = true;
  } else if (what === 'equip') {"""),
 ("addEventListener('pointerdown', () => sound.unlock(), true);","$('pause').addEventListener('click', () => openPanel('menu'));\naddEventListener('pointerdown', () => sound.unlock(), true);"),
])
patch('index.html',[
 ('  <button id="quality"></button>\n','  <button id="quality"></button>\n  <button id="pause">القائمة</button>\n'),
 ("#mute{position:absolute;","#pause{position:absolute;left:192px;top:100px;background:#181a2edd;border:2px solid var(--line);border-radius:10px;padding:5px 14px;font-size:13px;font-weight:800}\n#mute{position:absolute;"),
])
