import {BAG_MAX, describe, itemName, rollDraft, score, sellValue, statDesc} from './rpg.js';
import {BIOMES, biomeOf, floorOf} from './story.js';
import {DIFFICULTY, EVOLUTIONS, EVO_LEVELS, ITEMS, MASTERY_BONUS, PASSIVES, RARITY, REACTIONS, SLOTS, STATS, TIERS, masteryLevel} from './data.js';
import {EFFECT_IDS, ELEMENTS, MAX_EL, MAX_FX, MAX_MODS, MOD_IDS, RUNES, SHAPES, WEAPON_STYLE, skillOf as buildSkill, combos, makeKey, randomKey} from './parts.js';
import {TYPES, bossFor} from './enemies.js';
import {sound} from './fx.js';
import {$, clamp} from './dom.js';
import {META, P, SET, ownsPart, evoWaiting, hardness, need, save, saveSettings, skillOf, stat} from './core.js';
import {dress, hero} from './hero.js';
import {bossFloor, quota, resetFloor} from './depth.js';
import {addSkill, buy, calm, chooseEvent, openLevelUp, openPassivePick, rerollCost, resetPassiveOne, sellItem, wear} from './npc.js';
import {say} from './combat.js';
import {ICON} from './icons.js';
import {MODES, MODE_NAMES, applySound, release, setQuality} from './input.js';
import {hasSave, startNew, toMain} from './flow.js';
import {ST} from './state.js';
import {PANELS} from './panels/index.js';
import {PV, pvpClick} from './pvp.js';

/* ---------- الواجهة ---------- */
export const last = new Map();

export const set = (el, html) => { if (last.get(el) !== html) { el.innerHTML = html; last.set(el, html); } };

export function cooldown(el, left, max) {
  el.classList.toggle('cool', left > 0.05);
  if (left > 0.05) { el.dataset.cd = left.toFixed(left < 1 ? 1 : 0); el.style.setProperty('--p', (left / max * 100) + '%'); }
}

export function hud() {
  set($('lvl'), ST.pvp ? PV.name : 'مستوى ' + P.level);
  const bar = (id, val, max, label) => { const el = $(id); el.firstChild.style.width = clamp(val / max * 100, 0, 100) + '%'; if (label) set(el.lastChild, label); };
  bar('hp', P.hp, stat('hp'), `${Math.ceil(P.hp)} / ${Math.round(stat('hp'))}`);
  bar('mp', P.mp, stat('mp'), `${Math.floor(P.mp)} / ${Math.round(stat('mp'))}`);
  bar('xp', P.xp, need());
  set($('quest').firstChild, `${BIOMES[biomeOf(P.depth)].name} · ${floorOf(P.depth)}/10`);
  set($('coins'), `عملات: <bdi dir="ltr">${P.coins}</bdi>`);
  set($('quest').lastChild, ST.portal ? (ST.floorKind === 'market' ? 'اتسوق وبعدين اختار بوابة' : 'اختار بوابة') : bossFloor() ? `اقضي على ${TYPES[bossFor(P.depth)].name}` : `<bdi dir="ltr">${Math.min(ST.slain, quota())} / ${quota()}</bdi>`);
  for (const [id, n] of [['pts', P.points], ['ppts', P.pdraft], ['evos', evoWaiting()]]) { $(id).hidden = n <= 0; set($(id), String(n)); }
  set($('potion'), `جرعة<small>${P.potions}</small>`);
  P.slots.forEach((key, i) => {
    const sk = skillOf(key), el = $('s' + i);
    if (!sk) { set(el, '<small>فاضية</small>'); el.style.setProperty('--c', '#555'); cooldown(el, 0, 1); return; }
    set(el, `<span style="font-size:25px;line-height:1.05;display:block">${ICON[sk.shape] || sk.short}</span><small>${sk.elements.map(e => ICON[e] || '').join('')} ${sk.mp}</small>`);
    el.style.setProperty('--c', sk.color);
    cooldown(el, ST.cds['s' + i] || 0, sk.cd);
  });
  cooldown($('dodge'), Math.max(0, ST.dodgeCd), 1.1);
}


export function openPanel(name, back = null) { if ((ST.dead && name !== 'record' && !ST.pvp) || !ST.running) return; if (ST.pvp && !['pvpprep', 'pvpend', 'skills'].includes(name)) return; ST.panel = name; ST.backTo = back; ST.picked = P.depth; ST.wiping = false; ST.newDiff = P.diff; release(); drawPanel(); $('panel').hidden = false; }

export function closePanel() { ST.panel = null; $('panel').hidden = true; if (!ST.menuOn) save(); }

export function evoCards() {
  const weapon = P.equip.weapon, kills = P.mastery[weapon] || 0, lv = masteryLevel(kills);
  return EVOLUTIONS[weapon].map((pair, tier) => {
    const need = EVO_LEVELS[tier], open = lv >= need;
    return `<h3 class="lib-title">تطور ${WEAPON_STYLE[weapon].name} ${tier + 1}${open ? '' : ` · باقي ${4 * need * need - kills} قتلة`}</h3><div class="grid" style="--n:2">${pair.map(o =>
      `<button class="card ${open && (P.evo[weapon] || [])[tier] === o.id ? 'on' : ''} ${open ? '' : 'locked'}" data-do="evo" data-id="${o.id}" data-tier="${tier}"><strong>${o.name}</strong><span>${o.desc}</span></button>`).join('')}</div>`;
  }).join('');
}

export function drawPanel() {
  const box = $('box');
  const head = t => `<button id="close" data-do="close">رجوع</button><h2>${t}</h2>`;
  const draw = PANELS[ST.panel];
  if (draw) draw(box, head);
}

export function bind_ui() {
  let suppressClick = false;
  /* سحب القطعة لخانتها (دوسة طويلة): لو سيبتها على خانة من نوعها بتتركّب */
  let drag = null;
  const box = $('box');
  const cleanup = () => { if (drag) clearTimeout(drag.timer); document.querySelectorAll('.dragghost').forEach(g => g.remove()); document.querySelectorAll('.wslot.hot').forEach(s => s.classList.remove('hot')); drag = null; };
  box.addEventListener('pointerdown', ev => {
    const el = ev.target.closest('.part[data-do]'); if (!el) return;
    cleanup();
    drag = {el, x:ev.clientX, y:ev.clientY, on:false, timer:setTimeout(() => { if (!drag) return; drag.on = true; drag.ghost = document.createElement('div'); drag.ghost.className = 'dragghost'; drag.ghost.textContent = el.querySelector('b').textContent; document.body.appendChild(drag.ghost); move(drag.x, drag.y); }, 260)};
  });
  const move = (x, y) => {
    if (!drag || !drag.on) return;
    drag.lx = x; drag.ly = y;
    drag.ghost.style.left = x + 'px'; drag.ghost.style.top = y + 'px';
    document.querySelectorAll('.wslot.hot').forEach(s => s.classList.remove('hot'));
    const t = document.elementFromPoint(x, y), s = t && t.closest('.wslot');
    if (s && s.dataset.kind === drag.el.dataset.kind) s.classList.add('hot');
  };
  addEventListener('pointermove', ev => { if (!drag) return; if (!drag.on && Math.hypot(ev.clientX - drag.x, ev.clientY - drag.y) > 10) { clearTimeout(drag.timer); drag = null; return; } move(ev.clientX, ev.clientY); });
  box.addEventListener('touchmove', ev => { if (drag && drag.on) ev.preventDefault(); }, {passive:false});
  const finish = (x, y) => {
    if (!drag) return; clearTimeout(drag.timer);
    if (drag.on) {
      const t = document.elementFromPoint(x, y), s = t && t.closest('.wslot'), el = drag.el;
      cleanup();
      if (s && s.dataset.kind === el.dataset.kind) el.click();
      suppressClick = true; setTimeout(() => { suppressClick = false; }, 80);
      return;
    }
    cleanup();
  };
  addEventListener('pointerup', ev => finish(ev.clientX, ev.clientY));
  /* لو المتصفح خطف اللمسة للتمرير: بنوقف السحب وننضّف بدل ما الشبح يفضل على الشاشة */
  addEventListener('pointercancel', () => { if (drag && drag.on) { const x = drag.lx, y = drag.ly; finish(x, y); } else cleanup(); });
  addEventListener('blur', cleanup);
  $('box').addEventListener('click', ev => {
    if (suppressClick) return;
    const b = ev.target.closest('[data-do]');
    if (!b) return;
    const scroll = $('box').scrollTop;
    const {do:what, id} = b.dataset, ratio = P.hp / stat('hp');
    if (what === 'buy') { buy(+id); P.hp = ratio * stat('hp'); drawPanel(); $('box').scrollTop = scroll; return save(); }
    if (what === 'event') { chooseEvent(+id); drawPanel(); return; }
    if (what === 'talk') { ST.talkState.i++; if (ST.talkState.i < ST.talkState.lines.length) { drawPanel(); return; } const d = ST.talkState.done; ST.talkState = null; closePanel(); if (d) d(); return; }
    if (what === 'reward') { const k = ST.rewardOpts[+id]; if (!k || ST.panel !== 'reward') return; ST.rewardOpts = []; closePanel(); addSkill(k); if (P.depth % 10 === 0 && P.depth < 50 && Object.keys(P.pranks).length + P.pdraft < 5) P.pdraft++; return; }
    if (what.startsWith('pv')) return pvpClick(what, id);
    if (what === 'go') return openPanel(id, 'menu');
    if (what === 'tomain') return toMain();
    if (what === 'start') { if (hasSave() && !ST.wiping) { ST.wiping = true; drawPanel(); return; } return startNew(); }
    if (what === 'close') return ST.backTo === 'menu' ? openPanel('menu') : ST.backTo === 'pvpprep' ? openPanel('pvpprep') : closePanel();
    if (what === 'diff') {
      if (P.diff !== id) { P.diff = id; resetFloor(); }
    } else if (what === 'depth') {
      ST.picked = clamp(ST.picked + +id, 1, Math.max(P.best, P.depth)); ST.wiping = false;
    } else if (what === 'ndiff') {
      ST.newDiff = id; ST.wiping = false;
    } else if (what === 'snd') {
      SET.muted = id === 'off'; applySound(); saveSettings();
    } else if (what === 'shake') {
      SET.shake = id === 'on'; saveSettings();
    } else if (what === 'qual') {
      setQuality(id);
    } else if (what === 'wear') { wear(id);
    } else if (what === 'sell') { sellItem(id, ST.floorKind === 'market' && !ST.sandbox);
    } else if (what === 'pick') {
      const o = ST.draft && ST.draft[+id]; if (!o) return;
      P.ranks[o.id] = (P.ranks[o.id] || 0) + TIERS[o.tier].n; P.points--; ST.draft = null; sound.loot();
      if (P.points > 0 && calm()) { openLevelUp(); return save(); }
      closePanel(); return save();
    } else if (what === 'spend') {
      if (P.points <= 0 || !STATS[id]) return;
      P.ranks[id] = (P.ranks[id] || 0) + 1; P.points--; sound.loot();
    } else if (what === 'reroll') {
      if (P.coins < rerollCost()) return say('عملاتك مش كفاية');
      P.coins -= rerollCost(); ST.draftRolls++; ST.draft = rollDraft(stat('luck'));
    } else if (what === 'later') { closePanel(); P.points && (ST.pauseDrafts = 8); return;
    } else if (what === 'ppick') {
      if (!PASSIVES[id] || Object.keys(P.pranks).length >= 5) return;
      P.pranks[id] = 1; P.pdraft--; ST.ppickOpts = []; resetPassiveOne(id); say(`باسيف جديد: ${PASSIVES[id].name}`); sound.loot();
      closePanel(); return save();
    } else if (what === 'openp') { openPassivePick(); return;
    } else if (what === 'openu') { openLevelUp(); return;
    } else if (what === 'evo') {
      const tier = +b.dataset.tier, weapon = P.equip.weapon;
      if (masteryLevel(P.mastery[weapon]) < EVO_LEVELS[tier]) return;
      (P.evo[weapon] = P.evo[weapon] || [])[tier] = id;
    } else if (what === 'edit') {
      ST.editing = +id;
    } else if (what === 'cat') {
      ST.cat = id;
    } else if (['shape','element','effect','mod','random'].includes(what)) {
      if (id && what !== 'random' && !ownsPart(what, id)) return say('القطعة دي لسه مقفولة');
      const sk = skillOf(P.slots[ST.editing]) || skillOf('wave.ice...');
      let {shape, elements, effects, mods} = sk;
      const toggle = (arr, max, min) => arr.includes(id) ? (arr.length > min ? arr.filter(x => x !== id) : arr) : arr.length >= max ? (say(`وصلت للحد الأقصى (${max})`), arr) : [...arr, id];
      if (what === 'shape') shape = id;
      if (what === 'element') elements = toggle(elements, MAX_EL, 1);
      if (what === 'effect') effects = toggle(effects, MAX_FX, 0);
      if (what === 'mod') mods = toggle(mods, MAX_MODS, 0);
      P.slots[ST.editing] = what === 'random' ? randomKey() : makeKey(shape, elements, effects, mods) + (P.slots[ST.editing] && P.slots[ST.editing].includes('@') ? '@' + P.slots[ST.editing].split('@')[1] : '');
    }
    P.hp = ratio * stat('hp'); P.mp = Math.min(P.mp, stat('mp'));
    if (['evo','shape','element','effect','mod','random'].includes(what)) { dress(); hero.mixer.update(0); }
    save(); drawPanel(); $('box').scrollTop = scroll;
  });
}
