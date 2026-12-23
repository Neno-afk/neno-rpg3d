// لوحة «pvpend»: نتيجة المباراة (أو انقطاع صاحبك).
import {PV, PVP} from '../pvp.js';
import {esc} from './pvp.js';

export const id = 'pvpend';
export default function draw(box) {
  const mine = PV.wins[PV.idx], theirs = PV.wins[1 - PV.idx], won = mine >= PVP.rounds;
  const title = PV.lost && !PV.wins.some(w => w >= PVP.rounds) ? 'صاحبك قطع الاتصال' : won ? 'فزت! 🏆' : 'خسرت المباراة';
  box.innerHTML = `<h2>${title}</h2><p>النتيجة: <b>${mine}</b> — <b>${theirs}</b> (${esc(PV.oppName)})</p>` +
    `<div class="grid" style="--n:${PV.lost ? 1 : 2}">${PV.lost ? '' : '<button class="card on" data-do="pvagain"><strong>العب تاني</strong><span>ترجعوا للتجهيز</span></button>'}<button class="card" data-do="pvquit"><strong>اخرج للقائمة</strong></button></div>`;
}
