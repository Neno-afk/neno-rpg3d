// مود «ضد صاحبك» (لاعبين اتنين، أفضل من 3 جولات).
// الفكرة: الخصم كيان زي الأعداء (state:'pvp')، فكل المهارات والباسيف بتشتغل عليه بنفس الكود. الضرر مش بيتخصم محلي:
// بيتبعت للخصم وهو اللي بيخصمه من نفسه. مهاراته بتتشاف عندك بمحرك تاني شكلي بس (من غير ضرر).
import * as THREE from 'three';
import {clone as cloneSkinned} from './lib/utils/SkeletonUtils.js';
import {PASSIVES} from './data.js';
import {randomKey, skillOf as buildSkill} from './parts.js';
import {createEngine} from './engine.js';
import {sound} from './fx.js';
import {$, clamp, stage, world} from './dom.js';
import {FRESH, KEPT, META, P, SAVE, buffs, stat, syncEquip} from './core.js';
import {models, scene, toonify} from './scene.js';
import {HALF_X, HALF_Z} from './room.js';
import {dress, hero, play} from './hero.js';
import {engine, foes, fx} from './systems.js';
import {SPAWNS, enterArena, leaveArena} from './arena.js';
import {fire, floating, hurtMul, move, resetPassives, ring, say} from './combat.js';
import {closePanel, drawPanel, openPanel, set} from './ui.js';
import {toMain} from './flow.js';
import {lanHost, lanJoin, onlineHost, onlineJoin} from './net.js';
import {ST} from './state.js';

/* ---------- ضبط التوازن (كلها أرقام هنا) ---------- */
export const PVP = {hp:360, k:0.6, rounds:2, roundTime:90, passiveOut:['harvest', 'triumph', 'legend', 'gold', 'gathering']};

export const PV = {
  link:null, host:false, idx:0, name:'', oppName:'', phase:'off', // off | lobby | count | fight | roundover | wait | over
  ready:false, oppReady:false, wins:[0, 0], round:0, passive:null, passiveOpts:[], opp:null, ghost:null, ghostP:null, proxy:null,
  countT:0, overT:0, fightT:0, sendT:0, koMe:false, koOpp:false, lost:false, banner:'', bannerT:0, backup:null, ring:null, quit:false,
  ui:{screen:'mode', sub:'', err:'', busy:false, fields:{}, lan:null, room:null, onlineCancel:null},
};

const send = m => PV.link && PV.link.send(m);
export const pvpName = () => { try { return localStorage.getItem(SAVE + '-pvpname') || ''; } catch (e) { return ''; } };
const saveName = n => { try { localStorage.setItem(SAVE + '-pvpname', n); } catch (e) {} };

const shuffled = list => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const rollPassiveOpts = () => shuffled(Object.keys(PASSIVES).filter(id => !PVP.passiveOut.includes(id))).slice(0, 3);
export const passiveName = id => PASSIVES[id] ? PASSIVES[id].name : '؟';

/* ---------- الدخول والخروج ---------- */
function baseBonus() { return {hp:{add:PVP.hp - stat('hp') + (P.pbonus.hp ? P.pbonus.hp.add || 0 : 0)}}; }

export function pvpEnter(link, host) {
  if (PV.phase !== 'off') return;
  const name = (PV.ui.fields.pname || pvpName() || '').trim();
  Object.assign(PV, {link, host, idx:host ? 0 : 1, name:name || (host ? 'لاعب ١' : 'لاعب ٢'), oppName:host ? 'لاعب ٢' : 'لاعب ١', phase:'lobby', ready:false, oppReady:false, wins:[0, 0], round:0, passive:null,
    koMe:false, koOpp:false, lost:false, quit:false, banner:''});
  PV.backup = JSON.stringify(Object.fromEntries(KEPT.map(k => [k, P[k]])));
  Object.assign(P, JSON.parse(FRESH));
  ST.sandbox = true; ST.pvp = true; ST.runOver = false; ST.floorKind = 'fight'; ST.draft = null; ST.ppickOpts = []; ST.talkState = null; ST.rewardT = 0; ST.pst = {};
  resetPassives();
  P.depth = 1; P.diff = 'normal'; P.coins = 0; P.points = 0; P.pdraft = 0; P.potions = 0; P.pranks = {}; P.pbonus = {};
  P.pbonus = baseBonus();
  P.slots = [randomKey(), randomKey(), randomKey()]; syncEquip();
  PV.passiveOpts = rollPassiveOpts();
  enterArena(); dress(); hero.mixer.update(0);
  PV.ring = ringMark('#4fa8ff'); hero.root.add(PV.ring);
  makeOpp(); makeGhost();
  ST.menuOn = false; stage.classList.remove('menu-on'); stage.classList.add('pvp-on'); $('main').hidden = true;
  $('pvphud').hidden = false; $('pvpexit').hidden = true;
  link.on(onMsg); link.onclose(onLost);
  send({t:'hi', name:PV.name});
  placeRound();
  openPanel('pvpprep');
}

/* بيرجع للقائمة الرئيسية ويرجّع تقدمك الأصلي زي ما كان */
export function pvpLeave(notify = true) {
  if (PV.phase === 'off') return;
  if (notify) send({t:'bye'});
  PV.phase = 'off';
  try { PV.link && PV.link.close(); } catch (e) {}
  PV.link = null;
  if (PV.opp) { foes.remove(PV.opp); ST.enemies = ST.enemies.filter(e => e !== PV.opp); PV.opp = null; }
  if (PV.ghost) { PV.ghost.clear(); PV.ghost = null; }
  if (PV.ring) { PV.ring.removeFromParent(); PV.ring.geometry.dispose(); PV.ring.material.dispose(); PV.ring = null; }
  engine.clear(); foes.clearShots();
  leaveArena();
  stage.classList.remove('pvp-on'); for (const id of ['pvphud', 'pvpexit', 'pvpbanner', 'pvparrow']) $(id).hidden = true;
  const b = JSON.parse(PV.backup); for (const k of KEPT) P[k] = b[k];
  ST.pvp = false; ST.sandbox = false; ST.dead = false; ST.pst = {}; ST.pk = null;
  resetPassives(); syncEquip(); dress();
  PV.ui.screen = 'mode'; PV.ui.sub = '';
  toMain();
}

function ringMark(color) {
  const m = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.82, 28), new THREE.MeshBasicMaterial({color, transparent:true, opacity:0.85, side:THREE.DoubleSide, depthWrite:false}));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.06; return m;
}

/* ---------- الخصم ---------- */
function makeOpp() {
  const modelName = PV.idx === 0 ? 'Mage' : 'Barbarian', src = models[modelName];
  const root = cloneSkinned(src.scene); toonify(root);
  root.scale.setScalar(1);
  scene.add(root);
  const mixer = new THREE.AnimationMixer(root), actions = {}, mats = [];
  for (const c of models.Knight.animations) actions[c.name] = mixer.clipAction(c);
  root.traverse(o => { if (o.isMesh) mats.push(o.material); });
  const mark = ringMark('#ff4f5e'); root.add(mark);
  const el = document.createElement('div'); el.className = 'hpb elite'; el.style.width = '90px'; el.style.marginLeft = '-45px'; el.style.height = '9px'; el.innerHTML = '<i></i>';
  const label = document.createElement('b'); label.textContent = PV.oppName; label.style.color = '#ff9aa4'; label.dir = 'rtl'; el.appendChild(label);
  world.appendChild(el);
  const s = SPAWNS[1 - PV.idx];
  const e = {type:'pvp', ai:'pvp', pvp:true, x:s.x, z:s.z, tx:s.x, tz:s.z, fx:PV.idx === 0 ? -1 : 1, fz:0, root, mixer, actions, mats, el, label, hp:PVP.hp, max:PVP.hp, r:0.6, speed:0, atk:0, affixes:[], elite:false, boss:false, ranged:false, big:false,
    size:1, ringMesh:mark, h:2.7, state:'pvp', t:0, st:{}, kx:0, kz:0, flash:0, anim:null, moves:0, lock:0, mp:100};
  PV.opp = e; ST.enemies.push(e);
  foes.animate(e, 'Idle');
}

/* محرك تاني لمهارات الخصم: بيرسمها عندك بس. الضرر الحقيقي جاي من رسايله */
function makeGhost() {
  PV.ghostP = {x:0, z:0, fx:1, fz:0};
  PV.proxy = {x:0, z:0, r:0.5, hp:100, max:100, st:{}, state:'chase', kx:0, kz:0, affixes:[], flash:0};
  const none = () => {};
  PV.ghost = createEngine({scene, fx, P:PV.ghostP, hit:none, alive:() => [PV.proxy], heal:none, move:none, bounds:() => [HALF_X + 0.6, HALF_Z + 0.6],
    inside:(x, z) => ({x:clamp(x, -HALF_X, HALF_X), z:clamp(z, -HALF_Z, HALF_Z)}), shake:none, dead:() => false, mana:none, solid:() => none, shield:none});
}

/* ---------- جولات ---------- */
function placeRound() {
  engine.clear(); PV.ghost && PV.ghost.clear(); foes.clearShots();
  ST.effects.forEach(f => { scene.remove(f.mesh); f.mesh.geometry.dispose(); f.mesh.material.dispose(); }); ST.effects = [];
  resetPassives(); ST.pst = {}; ST.pk = null; ST.cds = {}; ST.dashT = 0; ST.dodgeCd = 0; ST.hurtT = 0; ST.shieldHp = 0; ST.combo = 0; ST.aimDir = null;
  P.pranks = PV.passive ? {[PV.passive]:1} : {};
  P.pbonus = {}; P.pbonus = baseBonus();
  const s = SPAWNS[PV.idx];
  P.x = s.x; P.z = s.z; P.fx = PV.idx === 0 ? 1 : -1; P.fz = 0;
  P.hp = stat('hp'); P.mp = stat('mp');
  ST.dead = true; PV.koMe = PV.koOpp = false;
  hero.current = null; hero.mixer.stopAllAction(); play('Idle');
  const o = PV.opp, os = SPAWNS[1 - PV.idx];
  if (o) { o.x = o.tx = os.x; o.z = o.tz = os.z; o.fx = PV.idx === 0 ? -1 : 1; o.fz = 0; o.hp = o.max = PVP.hp; o.anim = null; o.mixer.stopAllAction(); foes.animate(o, 'Idle'); o.root.position.set(o.x, 0, o.z); o.root.rotation.y = Math.atan2(o.fx, o.fz); }
}

function banner(text, secs = 1) { PV.banner = text; PV.bannerT = secs; }

export function beginCount(round) {
  if (PV.phase === 'roundover') finalize();
  if (PV.phase === 'over' || PV.phase === 'off') return;
  PV.round = round; PV.phase = 'count'; PV.countT = 3.4; $('pvpexit').hidden = false;
  placeRound(); closePanel();
  banner('جولة ' + round, 1);
}

function startFight() { PV.phase = 'fight'; PV.fightT = 0; ST.dead = false; banner('يلا!', 0.8); sound.loot(); }

function roundOver() {
  if (PV.phase !== 'fight') return;
  PV.phase = 'roundover'; PV.overT = 2.4; ST.dead = true; ST.aimDir = null;
}

function koMe() {
  if (PV.phase !== 'fight') return;
  P.hp = 0; PV.koMe = true; send({t:'ko'});
  play('Death_A', true, 1);
  roundOver();
  banner('خسرت الجولة', 2.2);
}

function oppKo() {
  if (PV.koOpp) return;
  if (PV.phase === 'fight') { roundOver(); banner('كسبت الجولة!', 2.2); sound.loot(); }
  else if (PV.phase === 'roundover') banner('تعادل', 2.2);
  PV.koOpp = true;
  if (PV.opp) { PV.opp.hp = 0; PV.opp.anim = null; PV.opp.mixer.stopAllAction(); foes.animate(PV.opp, 'Death_A', true, 1); PV.opp.lock = 2; }
}

/* بيحسم نتيجة الجولة ويكمل (الدالة آمنة لو اتنادت مرتين) */
function finalize() {
  if (PV.phase !== 'roundover') return;
  const draw = PV.koMe === PV.koOpp;
  if (!draw) PV.wins[PV.koOpp ? PV.idx : 1 - PV.idx]++;
  const done = PV.wins.some(w => w >= PVP.rounds);
  PV.phase = 'wait';
  if (done) { PV.phase = 'over'; ST.dead = true; PV.banner = ''; openPanel('pvpend'); return; }
  if (PV.host) { send({t:'phase', p:'count', round:PV.round + 1}); beginCount(PV.round + 1); }
  else banner('جولة جديدة…', 3);
}

export function goLobby(fromMe) {
  if (fromMe) send({t:'lobby'});
  PV.phase = 'lobby'; $('pvpexit').hidden = true; PV.ready = false; PV.oppReady = false; PV.wins = [0, 0]; PV.round = 0; PV.passive = null; PV.passiveOpts = rollPassiveOpts(); PV.banner = '';
  placeRound(); send({t:'ld', ready:false});
  openPanel('pvpprep');
}

/* ---------- الرسايل ---------- */
function onMsg(m) {
  if (PV.phase === 'off' || !m || typeof m !== 'object') return;
  if (m.t === 'hi') { PV.oppName = String(m.name || 'صاحبك').slice(0, 16); if (PV.opp) PV.opp.label.textContent = PV.oppName; send({t:'ld', ready:PV.ready}); }
  else if (m.t === 'ld') { PV.oppReady = !!m.ready; if (ST.panel === 'pvpprep') drawPanel(); maybeStart(); }
  else if (m.t === 'phase' && !PV.host) { if (m.p === 'count') beginCount(+m.round || 1); }
  else if (m.t === 'lobby') { if (PV.phase !== 'lobby') goLobby(false); }
  else if (m.t === 's') oppState(m);
  else if (m.t === 'c') oppCast(m);
  else if (m.t === 'a') oppAttack(m);
  else if (m.t === 'h') getHit(m);
  else if (m.t === 'st') getStatus(m.k, +m.d || 0);
  else if (m.t === 'kb') { ST.pk = {x:clamp(+m.x || 0, -12, 12), z:clamp(+m.z || 0, -12, 12)}; }
  else if (m.t === 'ko') oppKo();
  else if (m.t === 'tw' && PV.phase === 'fight') { if (m.w === PV.idx) oppKo(); else koMe(); }
  else if (m.t === 'bye') onLost(true);
}

function onLost(polite) {
  if (PV.phase === 'off') return;
  if (PV.phase === 'over') { PV.lost = true; if (ST.panel === 'pvpend') drawPanel(); return; }
  PV.lost = true; PV.lostPolite = !!polite; PV.phase = 'over'; ST.dead = true; PV.banner = '';
  openPanel('pvpend');
}

export function maybeStart() {
  if (PV.host && PV.phase === 'lobby' && PV.ready && PV.oppReady) { PV.wins = [0, 0]; send({t:'phase', p:'count', round:1}); beginCount(1); }
}

function oppState(m) {
  const o = PV.opp; if (!o) return;
  o.tx = clamp(+m.x || 0, -HALF_X - 1, HALF_X + 1); o.tz = clamp(+m.z || 0, -HALF_Z - 1, HALF_Z + 1);
  o.fx = +m.fx || 0; o.fz = +m.fz || 0;
  if (PV.phase !== 'roundover' || !PV.koOpp) { o.hp = clamp(+m.hp || 0, 0, 9999); o.max = clamp(+m.mx || PVP.hp, 1, 9999); }
  o.mp = +m.mp || 0;
}

function oppCast(m) {
  const o = PV.opp, s = buildSkill(m.k, 'sword'); if (!o || !s || !PV.ghost || PV.phase === 'off') return;
  const g = PV.ghostP; g.x = o.x; g.z = o.z; g.fx = +m.fx || 0; g.fz = +m.fz || 0;
  o.fx = g.fx; o.fz = g.fz;
  foes.animate(o, ['nova', 'rain', 'trap', 'orbit', 'totem', 'wall', 'trail'].includes(s.shape) ? 'Spellcast_Raise' : 'Spellcast_Shoot', true, 0.45); o.lock = 0.45; o.shot = true;
  PV.ghost.cast(s, 10);
}

function oppAttack(m) {
  const o = PV.opp; if (!o) return;
  o.fx = +m.fx || 0; o.fz = +m.fz || 0;
  foes.animate(o, m.third ? '1H_Melee_Attack_Slice_Diagonal' : '1H_Melee_Attack_Slice_Horizontal', true, 0.4); o.lock = 0.4; o.shot = true;
  const half = 130 * Math.PI / 360, face = Math.atan2(-o.fz, o.fx), reach = m.third ? 2.9 : 2.3;
  ring(o.x, o.z, reach, m.third ? '#ffd84a' : '#ff9aa4', m.third ? 0.3 : 0.2, 0, half * 2, face - half);
  sound.swing();
}

/* ---------- الضرر ---------- */
/* بيتنادى من hit() في combat.js لما مهارتك أو ضربتك تصيب الخصم */
export function hitOpp(e, dmg, crit, elements, color, opt = {}) {
  if (PV.phase !== 'fight') return;
  const d = Math.max(1, Math.round(dmg * PVP.k));
  send({t:'h', d, el:elements.slice(0, 3)});
  e.hp = Math.max(1, e.hp - d); e.flash = 0.12; e.punch = 0.14;
  floating(e.x, 2.3, e.z, d + (crit ? '!' : ''), crit ? '#ffd84a' : color, crit ? 28 : 21);
  if (crit) ST.freeze = 0.05;
  const leech = stat('leech'); if (leech) P.hp = Math.min(stat('hp'), P.hp + d * leech);
  if (!opt.np && !e.fresh) fire('onHit', e, d, crit);
}

function getHit(m) {
  if (PV.phase !== 'fight' || ST.dead) return;
  if (ST.dashT > 0) { floating(P.x, 2.6, P.z, 'تفادي!', '#9ad7ff', 20); return; }
  const pst = ST.pst || (ST.pst = {});
  let d = clamp(+m.d || 0, 0, 500) * (pst.void ? 1.25 : 1) * (pst.arcane ? 1.2 : 1) * hurtMul();
  d = Math.max(1, Math.round(d));
  if (ST.shieldHp > 0) { const ab = Math.min(ST.shieldHp, d); ST.shieldHp -= ab; d -= ab; if (ab) floating(P.x, 2.9, P.z, 'درع -' + Math.round(ab), '#9ad7ff', 18); }
  if (d > 0) {
    P.hp -= d; ST.shake = Math.max(ST.shake, 0.14); ST.hurtT = 0.12;
    $('flash').animate([{opacity:0.5}, {opacity:0}], {duration:300, easing:'ease-out'});
    floating(P.x, 2.6, P.z, '-' + d, '#ff6464');
  }
  for (const el of Array.isArray(m.el) ? m.el : []) applyElement(el, d);
  if (PV.opp) fire('onHurt', PV.opp);
  if (P.hp <= 0) koMe();
}

/* حالات العناصر على اللي بيتضرب (بتتحسب عنده) */
function applyElement(el, d) {
  const pst = ST.pst;
  if (el === 'fire') pst.fire = {t:3, dps:Math.max(1, d * 0.2)};
  if (el === 'poison') pst.poison = {t:5, dps:Math.min(d * 0.6, (pst.poison ? pst.poison.dps : 0) + d * 0.12)};
  if (el === 'ice' || el === 'earth') getStatus('slow', 3);
  if (el === 'volt') getStatus('stun', 0.35);
  if (el === 'void') pst.void = {t:3};
  if (el === 'arcane') pst.arcane = {t:4};
}

function getStatus(k, secs) {
  if (PV.phase !== 'fight') return;
  secs = clamp(secs, 0, 4);
  if (k === 'slow') buffs.pvpslow = {t:secs, m:{speed:{pct:-0.45}}};
  if (k === 'stun' && !(ST.stunImmune > 0)) { buffs.pvpstun = {t:Math.min(secs, 0.5), m:{speed:{pct:-0.9}}}; ST.stunImmune = 3; floating(P.x, 2.9, P.z, 'مشلول', '#ffe94a', 18); }
}

/* ---------- كل إطار ---------- */
export function pvpUpdate(dt) {
  const pst = ST.pst || (ST.pst = {});
  PV.proxy.x = P.x; PV.proxy.z = P.z; PV.proxy.hp = P.hp; PV.proxy.max = stat('hp');
  PV.ghost.update(dt);
  const o = PV.opp;
  if (o) {
    const dx = o.tx - o.x, dz = o.tz - o.z;
    o.x += dx * Math.min(1, dt * 12); o.z += dz * Math.min(1, dt * 12);
    const moving = Math.hypot(dx, dz) > 0.12;
    if (!PV.koOpp) {
      if (o.lock > 0) o.lock -= dt;
      else { if (o.shot) { o.shot = false; o.anim = null; o.mixer.stopAllAction(); } foes.animate(o, moving ? 'Running_A' : 'Idle'); }
    }
    o.root.position.set(o.x, 0, o.z);
    const want = Math.atan2(o.fx, o.fz); let diff = want - o.root.rotation.y; diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    o.root.rotation.y += diff * Math.min(1, dt * 14);
    /* حالات اترمت على الخصم من مهاراتي (صعق/إبطاء/دفع): بنبعتها له */
    if (o.st.volt) { send({t:'st', k:'stun', d:Math.min(0.9, o.st.volt.t)}); delete o.st.volt; }
    if (o.st.slow) { send({t:'st', k:'slow', d:o.st.slow.t}); delete o.st.slow; }
    if (o.st.ice) { send({t:'st', k:'slow', d:o.st.ice.t}); delete o.st.ice; }
    if (o.kx || o.kz) { send({t:'kb', x:o.kx, z:o.kz}); o.kx = o.kz = 0; }
  }
  PV.sendT -= dt;
  if (PV.sendT <= 0 && PV.phase !== 'lobby') { PV.sendT = 0.07; send({t:'s', x:+P.x.toFixed(2), z:+P.z.toFixed(2), fx:+P.fx.toFixed(2), fz:+P.fz.toFixed(2), hp:Math.max(0, Math.round(P.hp)), mx:Math.round(stat('hp')), mp:Math.round(P.mp)}); }
  if (PV.bannerT > 0) PV.bannerT -= dt;
  if (PV.phase === 'count') {
    PV.countT -= dt;
    const n = Math.ceil(PV.countT);
    if (PV.countT <= 0) startFight();
    else if (PV.bannerT <= 0 && n <= 3 && n >= 1) { if (PV.banner !== String(n)) sound.tone && sound.tone('square', 440, 440, 0.08, 0.05); banner(String(n), 0.9); }
  } else if (PV.phase === 'fight') {
    PV.fightT += dt;
    ST.stunImmune = Math.max(0, (ST.stunImmune || 0) - dt);
    for (const k of ['fire', 'poison']) if (pst[k]) { pst[k].t -= dt; P.hp -= pst[k].dps * dt; if (pst[k].t <= 0) delete pst[k]; }
    for (const k of ['void', 'arcane']) if (pst[k]) { pst[k].t -= dt; if (pst[k].t <= 0) delete pst[k]; }
    if (P.hp <= 0) koMe();
    if (ST.pk) { move(P, ST.pk.x * dt, ST.pk.z * dt, 0.45); ST.pk.x *= Math.pow(0.002, dt); ST.pk.z *= Math.pow(0.002, dt); if (Math.abs(ST.pk.x) + Math.abs(ST.pk.z) < 0.2) ST.pk = null; }
    if (PV.host && PV.fightT > PVP.roundTime) {
      const me = P.hp / stat('hp'), them = o ? o.hp / o.max : 0, w = me >= them ? PV.idx : 1 - PV.idx;
      send({t:'tw', w}); if (w === PV.idx) oppKo(); else koMe();
    }
  } else if (PV.phase === 'roundover') {
    PV.overT -= dt; if (PV.overT <= 0) finalize();
  }
  pvpHud();
}

/* ---------- الواجهة اللي فوق اللعبة ---------- */
const pips = n => '●'.repeat(n) + '○'.repeat(Math.max(0, PVP.rounds - n));
export function pvpHud() {
  const o = PV.opp;
  set($('pvpscore'), `${PV.name} <b>${pips(PV.wins[PV.idx])}</b> — <b>${pips(PV.wins[1 - PV.idx])}</b> ${PV.oppName}`);
  if (o) { $('pvphp').firstChild.style.width = clamp(o.hp / o.max * 100, 0, 100) + '%'; set($('pvphp').lastChild, `${Math.ceil(o.hp)} / ${Math.round(o.max)}`); }
  const b = $('pvpbanner'); b.hidden = !(PV.bannerT > 0 && PV.banner); if (!b.hidden) set(b, PV.banner);
}

/* سهم بيشاور على الخصم لو برّه الشاشة */
export function pvpArrow(px, py) {
  const a = $('pvparrow'), margin = 26;
  const out = px < margin || px > ST.W - margin || py < 70 || py > ST.H - margin;
  a.hidden = !out || PV.phase === 'off' || PV.phase === 'lobby';
  if (a.hidden) return;
  const cx = ST.W / 2, cy = ST.H / 2, ang = Math.atan2(py - cy, px - cx);
  const x = clamp(px, margin, ST.W - margin), y = clamp(py, 70, ST.H - margin);
  a.style.left = x + 'px'; a.style.top = y + 'px'; a.style.transform = `translate(-50%,-50%) rotate(${ang}rad)`;
}

/* ---------- بيتنادوا من combat.js ---------- */
export function netAttack(third) { if (PV.phase === 'fight') send({t:'a', fx:+P.fx.toFixed(2), fz:+P.fz.toFixed(2), third:!!third}); }
export function netCast(key) { if (PV.phase === 'fight') send({t:'c', k:key, fx:+P.fx.toFixed(2), fz:+P.fz.toFixed(2)}); }

/* ---------- ضغطات اللوحات (data-do بيبدأ بـ pv) ---------- */
const redraw = () => { if (ST.panel && ['pvp', 'pvpprep', 'pvpend'].includes(ST.panel)) drawPanel(); };
const ERR = {network:'مفيش نت أو السيرفر مش متاح', 'server-error':'سيرفر الربط مش متاح دلوقتي', 'socket-error':'انقطع الاتصال بالسيرفر', 'socket-closed':'انقطع الاتصال بالسيرفر', 'browser-incompatible':'المتصفح ده مش بيدعم اللعب الأونلاين', 'webrtc':'فشل الاتصال المباشر'};
const fail = e => { PV.ui.busy = false; PV.ui.err = ((e && (e.message || ERR[e.type])) || 'حصلت مشكلة في الاتصال') + (e && (e.name || e.type) ? ` [${e.name || e.type}]` : ''); if (PV.ui.screen === 'online') PV.ui.sub = ''; redraw(); };

export function pvpCancelPending() {
  const u = PV.ui;
  try { u.onlineCancel && u.onlineCancel(); } catch (e) {}
  try { u.lan && u.lan.link && !u.lan.link.open && u.lan.link.close(); } catch (e) {}
  u.onlineCancel = null; u.lan = null; u.room = null; u.busy = false; u.err = '';
}

export function pvpClick(what, id) {
  const u = PV.ui;
  if (what === 'pvmode') { u.screen = id; u.sub = ''; u.err = ''; saveName((u.fields.pname || '').trim()); redraw(); return; }
  if (what === 'pvback') {
    pvpCancelPending();
    if (u.sub) { u.sub = ''; redraw(); return; }
    if (u.screen !== 'mode') { u.screen = 'mode'; redraw(); return; }
    closePanel(); return;
  }
  if (what === 'pvsub') {
    u.sub = id; u.err = ''; pvpCancelPending();
    if (u.screen === 'online' && id === 'make') {
      u.busy = true;
      onlineHost(link => { link.onopen(() => pvpEnter(link, true)); }, e => fail(e)).then(r => { u.room = r.code; u.onlineCancel = r.cancel; u.busy = false; redraw(); }).catch(fail);
    } else if (u.screen === 'lan' && id === 'make') {
      u.busy = true;
      lanHost().then(h => { u.lan = h; u.busy = false; h.link.onopen(() => pvpEnter(h.link, true)); h.link.onclose(() => { if (PV.phase === 'off') { u.lan = null; u.sub = ''; fail(new Error('الاتصال فشل. ممكن الشبكة مانعة الاتصال المباشر. دوس رجوع وجرّب تاني، أو جرّب «أونلاين»')); } }); redraw(); }).catch(fail);
    }
    redraw(); return;
  }
  if (what === 'pvjoin') {
    const code = (u.fields.code || '').trim();
    if (u.screen === 'online') {
      if (code.length !== 4) { u.err = 'الكود 4 حروف'; redraw(); return; }
      u.busy = true; u.err = ''; redraw();
      onlineJoin(code).then(link => { u.busy = false; link.onopen(() => pvpEnter(link, false)); }).catch(fail);
    } else {
      if (code.length < 20) { u.err = 'الصق كود صاحبك الأول'; redraw(); return; }
      u.busy = true; u.err = ''; redraw();
      lanJoin(code).then(g => { u.lan = g; u.busy = false; g.link.onopen(() => pvpEnter(g.link, false)); g.link.onclose(() => { if (PV.phase === 'off') { u.lan = null; u.sub = ''; fail(new Error('الاتصال فشل. ممكن الشبكة مانعة الاتصال المباشر. دوس رجوع وجرّب تاني، أو جرّب «أونلاين»')); } }); redraw(); }).catch(fail);
    }
    return;
  }
  if (what === 'pvaccept') {
    const code = (u.fields.reply || '').trim();
    if (code.length < 20 || !u.lan) { u.err = 'الصق رد صاحبك الأول'; redraw(); return; }
    u.err = ''; u.busy = true; redraw();
    u.lan.accept(code).then(() => { u.busy = false; redraw(); }).catch(fail);
    return;
  }
  if (what === 'pvcopy') {
    const text = id === 'room' ? u.room : u.lan && u.lan.code;
    try { navigator.clipboard.writeText(text).then(() => say('اتنسخ'), () => say('انسخه بإيدك: دوس على الكود واختاره')); } catch (e) { say('انسخه بإيدك: دوس على الكود واختاره'); }
    return;
  }
  /* لوحة التجهيز */
  if (what === 'pvedit') { PV.ready = false; send({t:'ld', ready:false}); ST.editing = +id; openPanel('skills', 'pvpprep'); return; }
  if (what === 'pvrand') { PV.ready = false; send({t:'ld', ready:false}); P.slots = [randomKey(), randomKey(), randomKey()]; redraw(); return; }
  if (what === 'pvpass') { PV.passive = id; PV.ready = false; send({t:'ld', ready:false}); redraw(); return; }
  if (what === 'pvready') {
    if (!PV.passive || P.slots.some(k => !k)) return;
    PV.ready = !PV.ready; send({t:'ld', ready:PV.ready}); redraw(); maybeStart(); return;
  }
  if (what === 'pvquit') { pvpLeave(true); return; }
  if (what === 'pvagain') { if (PV.lost) return; goLobby(true); return; }
}

export function bind_pvp() {
  $('box').addEventListener('input', ev => { const n = ev.target && ev.target.name; if (n) PV.ui.fields[n] = ev.target.value; });
  $('pvpexit').addEventListener('click', () => { if (PV.phase === 'off') return; if (!PV.quit) { PV.quit = true; say('دوس تاني للانسحاب'); setTimeout(() => { PV.quit = false; }, 2500); return; } pvpLeave(true); });
  $('m-pvp').addEventListener('click', () => { if (ST.menuOn) { PV.ui.fields.pname = PV.ui.fields.pname || pvpName(); PV.ui.screen = 'mode'; PV.ui.sub = ''; PV.ui.err = ''; openPanel('pvp', 'main'); } });
}
