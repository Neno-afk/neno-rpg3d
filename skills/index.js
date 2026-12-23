// سجل المهارات: كل شكل/سلاح ليه سطر هنا. إضافة شكل جديد = ملف في shapes/ + سطر واحد.
import cone from './shapes/cone.js';
import link from './shapes/link.js';
import wall from './shapes/wall.js';
import trail from './shapes/trail.js';
import combo from './shapes/combo.js';
import wave from './shapes/wave.js';
import beam from './shapes/beam.js';
import totem from './shapes/totem.js';
import nova from './shapes/nova.js';
import dash from './shapes/dash.js';
import rain from './shapes/rain.js';
import trap from './shapes/trap.js';
import orbit from './shapes/orbit.js';
import bowSpecial from './special/bow.js';
import daggerSpecial from './special/dagger.js';

export const SHAPE_MAKERS = { cone, link, wall, trail, combo, wave, beam, totem, nova, dash, rain, trap, orbit };
export const SPECIAL_MAKERS = { bow: bowSpecial, dagger: daggerSpecial };

export function buildSkills(K) {
  const shapes = {}, special = {};
  for (const id in SHAPE_MAKERS) shapes[id] = SHAPE_MAKERS[id](K, shapes);
  for (const w in SPECIAL_MAKERS) special[w] = SPECIAL_MAKERS[w](K, shapes);
  return {shapes, special};
}
