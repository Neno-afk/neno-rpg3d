// سجل اللوحات: لوحة جديدة = ملف في panels/ + سطر هنا.
import p_gear from './gear.js';
import p_skills from './skills.js';
import p_menu from './menu.js';
import p_settings from './settings.js';
import p_record from './record.js';
import p_board from './board.js';
import p_new from './new.js';
import p_market from './market.js';
import p_event from './event.js';
import p_talk from './talk.js';
import p_reward from './reward.js';
import p_levelup from './levelup.js';
import p_ppick from './ppick.js';
import p_passives from './passives.js';
import p_stats from './stats.js';
import p_pvp from './pvp.js';
import p_pvpprep from './pvpprep.js';
import p_pvpend from './pvpend.js';

export const PANELS = {
  gear: p_gear,
  skills: p_skills,
  menu: p_menu,
  settings: p_settings,
  record: p_record,
  board: p_board,
  new: p_new,
  market: p_market,
  event: p_event,
  talk: p_talk,
  reward: p_reward,
  levelup: p_levelup,
  ppick: p_ppick,
  passives: p_passives,
  stats: p_stats,
  pvp: p_pvp,
  pvpprep: p_pvpprep,
  pvpend: p_pvpend,
};
