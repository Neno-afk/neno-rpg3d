root='/home/claude/rpg3d/site/'
s=open(root+'game.js',encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(a[:80],s.count(a)); s=s.replace(a,b)
def cut(a,b,new):
    global s
    i=s.index(a); j=s.index(b,i); s=s[:i]+new+s[j:]
# remove statLine
cut("function statLine(id) {","let picked = 1, wiping = false;","")
# gear panel
cut("  if (panel === 'gear') {","  } else if (panel === 'skills') {",r"""  if (panel === 'gear') {
    const mk = P.mastery[P.equip.weapon], inMarket = floorKind === 'market' && running && !sandbox;
    const lines = it => describe(it).map(l => `<span>${l}</span>`).join('');
    const slotsHtml = SLOTS.map(([slot, label]) => { const it = P.gear[slot];
      return `<div class="card ${it ? 'on' : ''}" style="cursor:default"><span>${label}</span>${it ? `<strong style="color:${RARITY[it.r].color}">${itemName(it)}</strong>${lines(it)}` : '<strong>فاضي</strong>'}</div>`; }).join('');
    const bagHtml = P.bag.length ? P.bag.map(it => { const slot = ITEMS[it.id].slot, cur = P.gear[slot], diff = cur ? score(it) - score(cur) : 1;
      return `<div class="card" style="cursor:default"><strong style="color:${RARITY[it.r].color}">${itemName(it)}</strong><span>${SLOTS.find(x => x[0] === slot)[1]} · مستوى ${it.d}</span>${lines(it)}<span style="color:${diff > 0 ? '#79f29a' : '#ff8a8a'}">${diff > 0 ? '▲ أقوى من اللي لابسه' : '▼ أضعف من اللي لابسه'}</span>
        <div class="row"><button class="chip on" data-do="wear" data-id="${it.u}">البس</button><button class="chip" data-do="sell" data-id="${it.u}">${inMarket ? 'بيع' : 'ارمي'} (${sellValue(it, inMarket)})</button></div></div>`; }).join('') : '<p>الشنطة فاضية. العتاد بيقع من الأعداء المميزين والزعما وبيتباع في السوق.</p>';
    box.innerHTML = head('العتاد') + `<p>خبرة ال${ITEMS[P.equip.weapon].name}: ${masteryLevel(mk)} (ضرر +${masteryLevel(mk) * MASTERY_BONUS * 100 | 0}%) · عملاتك ${P.coins}</p>${evoCards()}<h3 class="lib-title">اللي لابسه</h3><div class="grid" style="--n:2">${slotsHtml}</div><h3 class="lib-title">الشنطة <bdi dir="ltr">${P.bag.length} / ${BAG_MAX}</bdi></h3><p>${inMarket ? 'إنت في السوق: البيع بسعر أحسن.' : 'الرمي بيديك عملات قليلة. البيع في السوق بيديك أكتر.'}</p><div class="grid" style="--n:2">${bagHtml}</div>`;
""")
# stats + passives panels (end of drawPanel else)
cut("  } else if (panel === 'passives') {","$('box').addEventListener('click'",r"""  } else if (panel === 'levelup') {
    const d = draft || [];
    box.innerHTML = `<h2>ترقية إحصائية</h2><p>اختار واحدة. جاهز عندك ${P.points} ترقية.</p><div class="grid" style="--n:2">${d.map((o, i) => { const n = TIERS[o.tier].n, color = RARITY[o.tier].color;
      return `<button class="card" data-do="pick" data-id="${i}" style="border-color:${color}"><strong style="color:${color}">${STATS[o.id].name} · ${TIERS[o.tier].name}</strong><span>${statDesc(o.id, n)}</span></button>`; }).join('')}</div>
      <div class="grid" style="--n:1"><button class="card ${P.coins < rerollCost() ? 'locked' : ''}" data-do="reroll"><strong>غيّر الاختيارات</strong><span>${rerollCost()} عملة</span></button><button class="card" data-do="later"><strong>بعدين</strong></button></div>`;
  } else if (panel === 'ppick') {
    box.innerHTML = `<h2>باسيف جديد</h2><p>اختار واحد. أقصى حاجة 5 في المحاولة، ومش هتقدر تبدّله.</p><div class="grid" style="--n:1">${ppickOpts.map(id =>
      `<button class="card" data-do="ppick" data-id="${id}"><strong>${PASSIVES[id].name}</strong><span>${PASSIVES[id].desc}</span></button>`).join('')}</div>`;
  } else if (panel === 'passives') {
    const own = Object.keys(P.pranks);
    box.innerHTML = head('الباسيف') + `<p>${own.length} من 5 · بتاخد واحد جديد كل 10 طوابق (بعد الزعيم).</p><div class="grid" style="--n:1">${own.length ? own.map(id => `<div class="card on" style="cursor:default"><strong>${PASSIVES[id].name}</strong><span>${PASSIVES[id].desc}</span></div>`).join('') : '<p>لسه معاكش باسيف.</p>'}</div>` +
      (P.pdraft > 0 ? '<div class="grid" style="--n:1"><button class="card on" data-do="openp"><strong>اختار باسيف جديد</strong></button></div>' : '');
  } else {
    const rows = [['hp','دم'], ['hpregen','تجدد الدم /ث'], ['def','دفاع'], ['dodge','مراوغة %'], ['atk','ضرر'], ['aspd','سرعة الضرب %'], ['crit','ضربة قاضية %'], ['critdmg','ضرر القاضية ×'], ['leech','امتصاص %'], ['power','قوة المهارات ×'], ['mp','مانا'], ['regen','استرجاع المانا /ث'], ['cdr','تبريد %'], ['area','مساحة ×'], ['speed','سرعة الحركة'], ['luck','حظ'], ['coinmul','عملات %']];
    const pctKeys = ['dodge', 'aspd', 'crit', 'leech', 'cdr', 'coinmul'];
    const val = k => { const x = stat(k); return pctKeys.includes(k) ? Math.round(x * 1000) / 10 : Math.round(x * 100) / 100; };
    box.innerHTML = head('الإحصائيات') + `<p style="color:var(--gold)">ترقيات جاهزة: ${P.points}${P.points && !calm() ? ' (بتفتح بعد القتال)' : ''}</p>` +
      (P.points > 0 ? '<div class="grid" style="--n:1"><button class="card on" data-do="openu"><strong>افتح الترقيات</strong></button></div>' : '') +
      `<div class="grid" style="--n:2">${rows.map(([k, label]) => `<div class="card" style="cursor:default"><span>${label}</span><strong>${val(k)}</strong></div>`).join('')}</div>` +
      `<h3 class="lib-title">ترقياتك</h3><p>${Object.entries(P.ranks).filter(([id, n]) => STATS[id] && n).map(([id, n]) => `${STATS[id].name} ×${n}`).join(' · ') || 'لسه مفيش.'}</p>`;
  }
}
""")
# handlers
cut("  } else if (what === 'equip') {","  } else if (what === 'evo') {","""  } else if (what === 'wear') { wear(id);
  } else if (what === 'sell') { sellItem(id, floorKind === 'market' && !sandbox);
  } else if (what === 'pick') {
    const o = draft && draft[+id]; if (!o) return;
    P.ranks[o.id] = (P.ranks[o.id] || 0) + TIERS[o.tier].n; P.points--; draft = null; sound.loot();
    if (P.points > 0 && calm()) { openLevelUp(); return save(); }
    closePanel(); return save();
  } else if (what === 'reroll') {
    if (P.coins < rerollCost()) return say('عملاتك مش كفاية');
    P.coins -= rerollCost(); draftRolls++; draft = rollDraft(stat('luck'));
  } else if (what === 'later') { closePanel(); P.points && (pauseDrafts = 8); return;
  } else if (what === 'ppick') {
    if (!PASSIVES[id] || Object.keys(P.pranks).length >= 5) return;
    P.pranks[id] = 1; P.pdraft--; ppickOpts = []; resetPassiveOne(id); say(`باسيف جديد: ${PASSIVES[id].name}`); sound.loot();
    closePanel(); return save();
  } else if (what === 'openp') { openPassivePick(); return;
  } else if (what === 'openu') { openLevelUp(); return;
""")
rep("function autoDrafts() {\n  if (dead || sandbox || panel || menuOn) return;","let pauseDrafts = 0;\nfunction resetPassiveOne(id) { delete PST[id]; }\nfunction autoDrafts() {\n  if (dead || sandbox || panel || menuOn) return;\n  if (pauseDrafts > 0) { pauseDrafts -= 0.016; if (P.pdraft <= 0) return; }")
# reward handler -> passive each 10 floors
rep("rewardOpts = []; closePanel(); addSkill(k); return; }","rewardOpts = []; closePanel(); addSkill(k); if (P.depth % 10 === 0 && P.depth < 50 && Object.keys(P.pranks).length + P.pdraft < 5) P.pdraft++; return; }")
# market panel: add sell list
rep("`<button class=\"card ${o.sold ? 'locked' : ''}\" data-do=\"buy\" data-id=\"${i}\"><strong${o.color ? ` style=\"color:${o.color}\"` : ''}>${o.name}</strong><span>${o.desc}</span><em>${o.sold ? 'اتباع' : o.price + ' عملة'}</em></button>`).join('')}</div>`;",
"`<button class=\"card ${o.sold ? 'locked' : ''}\" data-do=\"buy\" data-id=\"${i}\"><strong${o.color ? ` style=\"color:${o.color}\"` : ''}>${o.name}</strong><span>${o.desc}</span><em>${o.sold ? 'اتباع' : o.price + ' عملة'}</em></button>`).join('')}</div>` +\n      `<h3 class=\"lib-title\">بيع من شنطتك</h3><div class=\"grid\" style=\"--n:2\">${P.bag.length ? P.bag.map(it => `<button class=\"card\" data-do=\"sell\" data-id=\"${it.u}\"><strong style=\"color:${RARITY[it.r].color}\">${itemName(it)}</strong><span>${describe(it).join('، ')}</span><em>بيع بـ ${sellValue(it, true)}</em></button>`).join('') : '<p>الشنطة فاضية.</p>'}</div>`;")
# badges
rep("for (const [id, n] of [['pts', P.points], ['ppts', P.ppoints], ['evos', evoWaiting()]])","for (const [id, n] of [['pts', P.points], ['ppts', P.pdraft], ['evos', evoWaiting()]])")
open(root+'game.js','w',encoding='utf-8').write(s)
