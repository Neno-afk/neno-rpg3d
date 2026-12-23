// تشغيل القصة: مقدمة، كلام الزعماء، المشهد النهائي والنهايات الثلاثة.
import {BOSS_AGAIN, BOSS_LINES, END_CURSE, END_HOME, ENDLESS_LINE, FINAL, INTRO, STORY, welcomeLine} from './story.js';
import {META, P, SAVE, saveMeta} from './core.js';
import {ST} from './state.js';
import {playCine} from './cine.js';
import {openReward} from './npc.js';
import {speak} from './combat.js';
import {toMain} from './flow.js';

/* أول مرة: المقدمة المصورة. بعد كده: جملة من الساحر حسب تقدمك */
export function startStory() {
  if (!STORY) return;
  if (!META.intro) { META.intro = true; saveMeta(); playCine(INTRO, () => speak(P, 'يا ترى إيه اللي مستنيني؟', 3)); return; }
  if (P.stats.games > 1) speak(P, welcomeLine(META), 5);
}

/* كلام الزعيم قبل القتال */
export function introBoss() {
  if (!STORY || ST.sandbox) return;
  const boss = ST.enemies.find(e => e.boss && !e.summoned); if (!boss) return;
  const lines = P.depth > 50 ? BOSS_AGAIN : (BOSS_LINES[boss.type] || []);
  lines.slice(0, 2).forEach((t, i) => setTimeout(() => { if (!ST.dead && ST.enemies.includes(boss) && boss.state !== 'dead') speak(boss, t, 3.2); }, i * 3300));
}

/* نهاية اللعبة: بتتسجل ونرجع للقائمة */
export function endGame(kind) {
  META.wins++; META.endings = {...META.endings, [kind]:true}; META.best = Math.max(META.best, P.depth);
  P.stats.runs++; ST.runOver = true;
  try { localStorage.removeItem(SAVE); } catch (e) {}
  saveMeta(); toMain();
}

export function playFinal() {
  if (ST.dead) return;
  playCine(FINAL, choice => {
    if (choice === 'home') playCine(END_HOME, () => endGame('home'));
    else if (choice === 'curse') playCine(END_CURSE, () => endGame('curse'));
    else { P.endless = true; speak(P, ENDLESS_LINE, 5); openReward(); }
  }, 'endless');
}
