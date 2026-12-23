import {BIOME_RULES, createEnemies} from './enemies.js';
import {biomeOf} from './story.js';
import {createEngine} from './engine.js';
import {createFx, sound} from './fx.js';
import {clamp, world} from './dom.js';
import {P, hardness, stat} from './core.js';
import {models, scene, toonify} from './scene.js';
import {HALF_X, HALF_Z, solids} from './room.js';
import {alive, blocked, hit, hurt, kill, move, ring, say, speak} from './combat.js';
import {dir as navDir} from './nav.js';
import {ST} from './state.js';

export let foes, fx, engine;

export function initSystems() {
  foes = createEnemies({scene, models, world, P, toonify, difficulty: hardness, tint: () => BIOME_RULES[biomeOf(P.depth)].tint,
    move: (e, dx, dz) => move(e, dx, dz, e.r), blocked, dir: navDir, kill, say,
    allies: () => ST.enemies, bounds: () => [HALF_X + 0.6, HALF_Z + 0.6],
    blockedPoint: (x, z) => solids.some(s => Math.hypot(x - s.x, z - s.z) < s.r * 0.9),
    ring: (x, z, r, color, t) => ring(x, z, r, color, t), talk: (e, text) => speak(e, text, 3),
    fxHeal: (x, z) => fx.burst('poison', x, 1, z, 10, 2),
    spawnAt: (type, x, z) => { const m = foes.create(type, x, z, P.depth); m.summoned = true; ST.enemies.push(m); },
    hurt: (atk, from) => hurt(atk, from),
    summon: boss => { for (const k of [-1, 1]) ST.enemies.push(foes.create('minion', clamp(boss.x + k * 2, -HALF_X, HALF_X), boss.z, P.depth)); say('الزعيم بينادي على أتباعه!'); },
    blink: (x, z) => { ring(x, z, 1.4, '#b04dff', 0.35); fx.burst('void', x, 1, z, 16, 3); },
    slammed: m => { ring(m.x, m.z, m.radius, '#ff5a3b', 0.4); fx.burst('fire', m.x, 0.3, m.z, 30, 7, 1); ST.shake = m.small ? 0.12 : 0.45; sound.tone('sawtooth', 90, 30, 0.4, 0.14); },
  });
  fx = createFx(scene);
  engine = createEngine({
    scene, fx, P, hit, alive,
    heal: x => { P.hp = Math.min(stat('hp'), P.hp + x); },
    move: (o, dx, dz) => move(o, dx, dz, o === P ? 0.45 : o.r),
    bounds: () => [HALF_X + 0.6, HALF_Z + 0.6],
    inside: (x, z) => ({x:clamp(x, -HALF_X, HALF_X), z:clamp(z, -HALF_Z, HALF_Z)}),
    shake: t => { ST.shake = Math.max(ST.shake, t * 0.6); },
    dead: () => ST.dead,
    mana: x => { P.mp = Math.min(stat('mp'), P.mp + x); },
    solid: (x, z, r) => { const o = {x, z, r}; solids.push(o); return () => { const i = solids.indexOf(o); if (i >= 0) solids.splice(i, 1); }; },
    shield: x => { x = Number(x); if (!Number.isFinite(x)) return; ST.shieldHp = Math.min((ST.shieldHp || 0) + x, stat('hp') * 0.3); },
  });
}
