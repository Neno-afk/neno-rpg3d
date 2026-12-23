import {startStory} from './storyplay.js';
import {ITEMS} from './data.js';
import {skillOf as buildSkill} from './parts.js';
import {makeItem, pickPassives} from './rpg.js';
import {$, stage} from './dom.js';
import {FRESH, KEPT, META, P, SAVE, save, saveMeta, stat, syncEquip} from './core.js';
import {dress, hero, play} from './hero.js';
import {resetFloor} from './depth.js';
import {talk} from './npc.js';
import {resetPassives, say} from './combat.js';
import {closePanel, openPanel} from './ui.js';
import {release} from './input.js';
import {ST} from './state.js';

/* ---------- دورة اللعبة: قائمة رئيسية، بداية، رجوع ---------- */
export const hasSave = () => { try { return localStorage.getItem(SAVE) !== null; } catch (e) { return false; } };

export function renderMain() {
  const saved = hasSave(), cont = $('m-continue');
  cont.innerHTML = saved ? `متابعة<small>العمق ${P.depth} · مستوى ${P.level}</small>` : 'متابعة';
  $('m-sandbox').innerHTML = `تدريب<small>${META.col.length} مهارة في مجموعتك</small>`;
  cont.disabled = !saved; cont.classList.toggle('main', saved); $('m-new').classList.toggle('main', !saved);
}

export function enterGame(text) {
  ST.panel = null; $('panel').hidden = true; $('main').hidden = true; $('dead').hidden = true; ST.dead = false;
  ST.menuOn = false; stage.classList.remove('menu-on');
  resetFloor(); dress(); hero.mixer.update(0);
  P.hp = stat('hp'); P.mp = stat('mp');
  hero.current = null; hero.mixer.stopAllAction(); play('Idle');
  say(text); save();
}

export function startRun(diff) {
  const keep = P.stats;
  Object.assign(P, JSON.parse(FRESH)); P.stats = keep; P.stats.games++; P.diff = diff || ST.newDiff;
  ST.sandbox = false; ST.runOver = false; ST.rewardT = 0; ST.talkState = null; ST.draft = null; ST.ppickOpts = []; resetPassives(); syncEquip();
  P.pdraft = 1; if (META.endings.curse) P.points += 1;
  enterGame('محاولة جديدة');
  startStory();
}

export function startNew() { startRun(ST.newDiff); }

let backup = null;

export function startSandbox() {
  backup = {P:JSON.stringify(Object.fromEntries(KEPT.map(k => [k, P[k]]))), meta:JSON.stringify(META)};
  Object.assign(P, JSON.parse(FRESH));
  ST.sandbox = true; ST.runOver = false;
  resetPassives(); ST.draft = null; ST.ppickOpts = []; P.depth = 1; P.diff = 'normal'; P.coins = 0;
  P.bag = Object.keys(ITEMS).filter(id => ITEMS[id].slot === 'weapon').map(id => makeItem(id, 2, 5)); P.pdraft = 0;
  P.pranks = Object.fromEntries(pickPassives([], 3).map(id => [id, 1]));
  P.library = [];
  P.slots = [0, 1, 2].map(i => META.col.map(b => b + '@3').filter(k => buildSkill(k))[i] || (i === 0 ? 'wave.ice..' : null));
  P.points = 0; P.potions = 9; syncEquip();
  enterGame('وضع التدريب: جرّب مهاراتك، مفيش حاجة بتتحفظ');
}

export function exitSandbox() {
  ST.sandbox = false;
  if (!backup) return;
  const b = JSON.parse(backup.P); for (const k of KEPT) P[k] = b[k];
  const m = JSON.parse(backup.meta); for (const k of Object.keys(META)) delete META[k]; Object.assign(META, m); P.stats = META.stats; backup = null; resetPassives(); ST.draft = null; ST.ppickOpts = []; syncEquip();
}

export function toMain() {
  if (ST.sandbox) exitSandbox(); else save(); release(); ST.panel = null; $('panel').hidden = true; ST.dead = false; $('dead').hidden = true;
  resetFloor(); P.hp = stat('hp'); P.mp = stat('mp');
  ST.menuOn = true; stage.classList.add('menu-on'); $('main').hidden = false;
  hero.current = null; hero.mixer.stopAllAction(); play('Idle');
  renderMain();
}

export function bind_flow() {
  $('m-continue').addEventListener('click', () => hasSave() && enterGame(`العمق ${P.depth}`));
  $('m-new').addEventListener('click', () => { if (ST.menuOn) { openPanel('new', 'main'); } });
  $('m-sandbox').addEventListener('click', () => { if (ST.menuOn) startSandbox(); });
  $('m-settings').addEventListener('click', () => openPanel('settings', 'main'));
  $('m-board').addEventListener('click', () => openPanel('board', 'main'));
  $('m-stats').addEventListener('click', () => openPanel('record', 'main'));
  $('tomain').addEventListener('click', toMain);
  addEventListener('keydown', e => { if (e.key !== 'Escape' || ST.menuOn || ST.dead || ST.pvp) return; if (ST.panel === 'menu') closePanel(); else if (!ST.panel) openPanel('menu'); });
  document.addEventListener('visibilitychange', () => { if (ST.pvp) return; if (document.hidden && !ST.menuOn && !ST.dead && !ST.panel && ST.running) openPanel('menu'); else if (document.hidden && !ST.menuOn && !ST.dead) save(); });
}
