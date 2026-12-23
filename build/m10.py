root='/home/claude/rpg3d/site/'
def patch(f, pairs):
    s=open(root+f,encoding='utf-8').read()
    for a,b in pairs:
        assert s.count(a)==1, (f,a)
        s=s.replace(a,b)
    open(root+f,'w',encoding='utf-8').write(s)
patch('data.js',[("export const BASE =","""/* مستوى الصعوبة: الأعداء أقوى وأسرع وأكتر، والمقابل حظ أعلى في العتاد والمهارات */
export const DIFFICULTY = {
  normal: {name:'عادي',  hp:1,   atk:1,   speed:1,    rest:1,    crowd:0, elite:0,    luck:0, gap:1.6, guard:0.7},
  hard:   {name:'صعب',   hp:1.8, atk:1.8, speed:1.12, rest:0.65, crowd:2, elite:0.1,  luck:1, gap:1.0, guard:0.55},
  night:  {name:'كابوس', hp:3.2, atk:3,   speed:1.25, rest:0.45, crowd:3, elite:0.25, luck:3, gap:0.65, guard:0.45},
};

export const BASE =""")])
patch('enemies.js',[
 ("export function rollAffixes(type, depth) {","export function rollAffixes(type, depth, extra = 0) {"),
 ("Math.random() > Math.min(0.06 + 0.02 * depth, 0.3)","Math.random() > Math.min(0.06 + 0.02 * depth, 0.3) + extra"),
 ("    const hp = Math.round(t.hp * hpScale(depth) *","    const diff = ctx.difficulty();\n    const hp = Math.round(t.hp * diff.hp * hpScale(depth) *"),
 ("speed:t.speed * mod('speed'),","speed:t.speed * mod('speed') * diff.speed,"),
 ("Math.round(t.atk * atkScale(depth) *","Math.round(t.atk * diff.atk * atkScale(depth) *"),
])
patch('game.js',[
 ("masteryLevel, MASTERY_BONUS,","masteryLevel, MASTERY_BONUS, DIFFICULTY,"),
 ("depth:1, best:1, mastery:{}, evo:{},","depth:1, best:1, mastery:{}, evo:{}, diff:'hard',"),
 ("'depth','best','mastery','evo'];","'depth','best','mastery','evo','diff'];"),
 ("function stat(k) {\n  let flat = BASE[k] || 0, pct = 0;","const hardness = () => DIFFICULTY[P.diff] || DIFFICULTY.hard;\nfunction stat(k) {\n  let flat = (BASE[k] || 0) + (k === 'luck' ? hardness().luck : 0), pct = 0;"),
 ("const foes = createEnemies({scene, models, world, P, toonify,","const foes = createEnemies({scene, models, world, P, toonify, difficulty: hardness,"),
 ("affixes || rollAffixes(kind, P.depth)","affixes || rollAffixes(kind, P.depth, hardness().elite)"),
 ("const most = Math.min(3 + Math.floor(P.depth / 2), 8);","const most = Math.min(3 + Math.floor(P.depth / 2), 8) + hardness().crowd;"),
 ("    spawnT = 1.6;\n","    spawnT = hardness().gap;\n"),
 # الدفاع ما يلغيش الضربة كلها
 ("const d = Math.max(1, Math.round(raw * (from && from.st.light ? 0.65 : 1) - stat('def')));","const blow = raw * (from && from.st.light ? 0.65 : 1);\n  const d = Math.max(1, Math.round(Math.max(blow * 0.4, blow - stat('def'))));"),
 ("P.hp -= d; hurtT = 0.7; shake = 0.2;","P.hp -= d; hurtT = hardness().guard; shake = 0.2;"),
 ("    e.t -= dt; e.flash -= dt;","    // في الصعوبة العالية العدو بيرتاح أقل بين الضربات\n    e.t -= e.state === 'rest' ? dt / hardness().rest : dt; e.flash -= dt;"),
 ("      '<h3 class=\"lib-title\">إزاي تلعب</h3>","""      `<h3 class="lib-title">الصعوبة</h3><div class="grid" style="--n:3">${Object.entries(DIFFICULTY).map(([id, d]) =>
        `<button class="card ${hardness() === d ? 'on' : ''}" data-do="diff" data-id="${id}">${d.name}${d.luck ? `<span>حظ +${d.luck}</span>` : ''}</button>`).join('')}</div>` +
      '<h3 class="lib-title">إزاي تلعب</h3>"""),
 ("  if (what === 'depth') {","""  if (what === 'diff') {
    if (P.diff !== id) { P.diff = id; resetFloor(); }
  } else if (what === 'depth') {"""),
])
