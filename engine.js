// محرك المهارات: بيجمع الأدوات (skills/kit) والأشكال (skills/shapes) وخصائص الأسلحة (skills/special) ويشغّل المهارة.
import {sound} from './fx.js';
import {createKit} from './skills/kit.js';
import {buildSkills} from './skills/index.js';

export function createEngine(game) {
  const {fx, P} = game;
  const K = createKit(game);
  const {shapes, special} = buildSkills(K);
  const {after, bolt, cracks} = K;

  return {
    /* مقذوف من الضربة العادية (تطور السلاح) */
    shot: bolt, later: after, cracks, shapeIds: Object.keys(shapes), specialIds: Object.keys(special),
    cast(s, power) {
      const run = scale => {
        sound.cast(s.element);
        fx.burst(s.element, P.x, 0.8, P.z, 14, 2.5, 0.4);
        (special[s.weapon] && special[s.weapon][s.shape] || shapes[s.shape])(s, power * s.dmg * scale);
      };
      run(1);
      if (s.runes.includes('echo')) after(0.55, () => { if (!game.dead()) run(0.6); });
    },
    update: dt => K.step(dt),
    clear: () => K.reset(),
    get count() { return K.count(); },
  };
}
