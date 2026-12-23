import {startI18n} from './i18n.js';
import {BASE, EVOLUTIONS, ITEMS, MODS, PASSIVES, REACTIONS, SLOTS} from './data.js';
import {BIOMES, EVENTS} from './story.js';
import {BIOME_RULES, TYPES, bossFor} from './enemies.js';
import {ELEMENTS, RUNES, SHAPES, WEAPON_STYLE} from './parts.js';
import {makeItem, score} from './rpg.js';
import {validate as validateContent} from './validate.js';
import {$} from './dom.js';
import {META, P, SET, stat} from './core.js';
import {load, models, renderer} from './scene.js';
import {buildRoom, decorate, solids} from './room.js';
import {buildHero, hero} from './hero.js';
import {layoutFor, mood, nextDepth, resetFloor, spawn} from './depth.js';
import {addSkill, buy, openReward, talk, wear} from './npc.js';
import {attack, cast, dropSkill, giveItem, hit, hurt, kill, loot, revive} from './combat.js';
import {render, update} from './loop.js';
import {hud} from './ui.js';
import {applySound, measure, resize} from './input.js';
import {renderMain, startNew, startSandbox, toMain} from './flow.js';
import {engine, foes} from './systems.js';
import {ST} from './state.js';
import {bind_scene} from './scene.js';
import {bind_ui} from './ui.js';
import {bind_input} from './input.js';
import {bind_flow} from './flow.js';
import {bind_pvp, PV} from './pvp.js';
import {initSystems} from './systems.js';

/* ---------- البداية ---------- */
initSystems();
bind_scene();
bind_ui();
bind_input();
bind_flow();
bind_pvp();

resize();
load().then(() => {
  buildRoom(); buildHero(); mood(); decorate(layoutFor(P.depth));
  P.hp = stat('hp'); P.mp = stat('mp');
  ST.running = true;
  applySound(); renderMain();
  $('load').hidden = true;
  let before = performance.now();
  renderer.setAnimationLoop(now => {
    const dt = Math.min(0.05, Math.max(0, (now - before) / 1000)); before = now;
    measure(dt);
    const slowed = ST.freeze > 0 ? dt * 0.12 : dt; ST.freeze -= dt;
    update(slowed); render(slowed); hud();
  });
  /* فحص المحتوى: أي غلطة في الأسماء أو الموديلات بتظهر في الكونسول برسالة واضحة */
const checkContent = () => validateContent({SHAPES, ELEMENTS, RUNES, WEAPON_STYLE, ITEMS, SLOTS, MODS, PASSIVES, REACTIONS, EVOLUTIONS, TYPES, BIOME_RULES, BIOMES, EVENTS, bossFor,
  STATS_KEYS:Object.keys(BASE), engineShapes:engine.shapeIds, skillIds:foes.skillIds, models});
{ const problems = checkContent(); if (problems.length) console.warn('مشاكل في المحتوى:\n- ' + problems.join('\n- ')); }
startI18n();
window.GAME = {get shieldHp() { return ST.shieldHp; }, get portals() { return ST.portals; }, TYPES, solidList: solids, pv: PV, get pvp() { return ST.pvp; }, cast, attack, validate: checkContent, score, ITEMS, makeItem, wear, giveItem, get cds() { return ST.cds; }, get aim() { return ST.aimShow; }, get aimDir() { return ST.aimDir; }, get time() { return ST.time; }, META, startSandbox, get sandbox() { return ST.sandbox; }, get floorKind() { return ST.floorKind; }, get npc() { return ST.npc; }, get stock() { return ST.stock; }, buy, addSkill, openReward, talk, P, stat, hero, renderer, get enemies() { return ST.enemies; }, get panel() { return ST.panel; }, get dead() { return ST.dead; }, get view() { return {W:ST.W, H:ST.H, S:ST.S, rotated:ST.rotated}; }, hurt, hit, kill, loot, dropSkill, get quality() { return [ST.mode, ST.level]; }, get solids() { return solids.length; }, resetFloor, nextDepth, get portal() { return ST.portal; }, get foes() { return foes; }, get pickups() { return ST.pickups; }, ready: () => { ST.cds = {}; }, get menuOn() { return ST.menuOn; }, SET, toMain, startNew, casts: () => Object.keys(ST.cds).length, cast, engine, spawn, revive};
}).catch(err => { console.error(err); $('load').textContent = 'اللعبة ما اتحملتش: ' + err.message; });
