import re
root='/home/claude/rpg3d/site/'
def patch(f, pairs):
    s=open(root+f,encoding='utf-8').read()
    for a,b in pairs:
        assert s.count(a)==1, (f,a[:60])
        s=s.replace(a,b)
    open(root+f,'w',encoding='utf-8').write(s)

patch('index.html',[
 ("#mute{position:absolute;","""[hidden]{display:none!important}
#mute,#quality,#pause{display:none}
#stage.menu-on #me,#stage.menu-on #quest,#stage.menu-on #tabs,#stage.menu-on .act,#stage.menu-on #joy,#stage.menu-on #msg{visibility:hidden}
#main{display:flex;justify-content:flex-end;align-items:center;direction:ltr;padding:0 7%;background:linear-gradient(270deg,#080912f2 0,#080912d0 38%,#08091200 78%)}
.menu{direction:rtl;display:grid;gap:9px;min-width:250px;text-align:center}
.menu h1{margin:0;font-size:38px;color:var(--gold);text-shadow:0 3px 0 #7a4a00,0 0 18px #ffb52e88;line-height:1.1}
.menu h2{margin:0}.menu p{margin:0;color:var(--soft);font-size:13px}
.menu button{background:var(--card);border:2px solid #4b5282;border-radius:14px;padding:8px 30px;font-size:18px;font-weight:800;line-height:1.25}
.menu button small{display:block;font-size:11px;font-weight:600;color:var(--soft)}
.menu button.main{background:var(--on);border-color:var(--gold)}
.menu button:disabled{opacity:.4}
#mute{position:absolute;"""),
 ('  <div class="over" id="panel" hidden>','  <div class="over" id="main"><div class="menu"><h1>مغامرة نينو</h1><p>أكشن RPG · مهارات لا نهائية</p><button class="main" id="m-continue"></button><button id="m-new">لعبة جديدة</button><button id="m-settings">الإعدادات</button><button id="m-stats">الإحصائيات</button></div></div>\n  <div class="over" id="panel" hidden>'),
 ('<div class="over" id="dead" hidden><div style="text-align:center"><h2 style="color:#ff8080">وقعت في المعركة</h2><button id="revive">قوم تاني</button></div></div>',
  '<div class="over" id="dead" hidden><div class="menu"><h2 style="color:#ff8080;font-size:30px">وقعت في المعركة</h2><p id="summary"></p><button class="main" id="revive">حاول تاني</button><button id="tomain">القائمة الرئيسية</button></div></div>'),
])
# the old #revive style
patch('index.html',[("#revive{background:var(--on);border:2px solid var(--gold);border-radius:14px;padding:10px 40px;font-size:20px;font-weight:800}","")])

patch('game.js',[
 ("depth:1, best:1, mastery:{}, evo:{}, diff:'hard',","depth:1, best:1, mastery:{}, evo:{}, diff:'hard', stats:{time:0, deaths:0, bosses:0, potions:0, maxHit:0, kills:0, games:1},"),
 ("'evo','diff'];","'evo','diff','stats'];"),
 ("const save = () =>","""P.stats = {...JSON.parse(FRESH).stats, ...(P.stats || {})};
P.stats.kills = Math.max(P.stats.kills, P.kills);
const HAD_SAVE = (() => { try { return localStorage.getItem(SAVE) !== null; } catch (e) { return false; } })();
/* إعدادات الجهاز: منفصلة عن التقدم، فلعبة جديدة ما تمسحهاش */
const SET = {muted:false, shake:true};
try { Object.assign(SET, JSON.parse(localStorage.getItem(SAVE + '-settings')) || {}); } catch (e) {}
const saveSettings = () => { try { localStorage.setItem(SAVE + '-settings', JSON.stringify(SET)); } catch (e) {} };
const save = () =>"""),
 ("let freeze = 0, dead = false, panel = null,","let menuOn = true, backTo = null, newDiff = 'hard', saveT = 0;\nlet freeze = 0, dead = false, panel = null,"),
 ("function update(dt) {\n  time += dt;\n  if (panel) return;","""function update(dt) {
  time += dt;
  if (panel || menuOn) return;
  P.stats.time += dt; saveT += dt; if (saveT > 15) { saveT = 0; save(); }"""),
 ("const sx = shake > 0 ?","const sx = SET.shake && shake > 0 ?"),
 ("  P.kills++; P.xp +=","  P.kills++; P.stats.kills++; if (e.boss) P.stats.bosses++; P.xp +="),
 ("  P.potions--; P.hp = Math.min(stat('hp'), P.hp + stat('hp') * 0.5);","  P.potions--; P.stats.potions++; P.hp = Math.min(stat('hp'), P.hp + stat('hp') * 0.5);"),
 ("if (P.hp <= 0) { P.hp = 0; dead = true; closePanel();","if (P.hp <= 0) { P.hp = 0; dead = true; P.stats.deaths++; closePanel(); $('summary').textContent = `وصلت العمق ${P.depth} · مستوى ${P.level} · أعمق عمق ${P.best}`;"),
 ("function openPanel(name) { if (dead || !running) return; panel = name; picked = P.depth; wiping = false;","function openPanel(name, back = null) { if (dead || !running) return; panel = name; backTo = back; picked = P.depth; wiping = false; newDiff = P.diff;"),
 ("function closePanel() { panel = null; $('panel').hidden = true; save(); }","function closePanel() { panel = null; $('panel').hidden = true; if (!menuOn) save(); }"),
])
s=open(root+'game.js',encoding='utf-8').read()
# max hit: inside hit(), find where final damage computed
m=re.search(r"function hit\(e, base, elements, color, opt = \{\}\) \{\n",s); assert m
open(root+'game.js','w',encoding='utf-8').write(s)
