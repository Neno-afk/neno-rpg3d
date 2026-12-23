// ملاحة الأعداء: لو الطريق للاعب فاضي بيمشوا عدل، ولو فيه عائق بيمشوا على خريطة مسافات (BFS) حواليه.
import {HALF_X, HALF_Z, solids} from './room.js';
import {blocked} from './combat.js';

const CELL = 0.5, fields = {}, CLASSES = [0.45, 0.6, 0.8, 1.0, 1.4];
const NB = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

/* هل الخط من (ax,az) لـ (bx,bz) فاضي لجسم نصف قطره rad */
export function clear(ax, az, bx, bz, rad) {
  const d = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(d / 0.35));
  for (let i = 1; i <= n; i++) if (blocked(ax + (bx - ax) * i / n, az + (bz - az) * i / n, rad)) return false;
  return true;
}

function build(rad, tx, tz) {
  const w = Math.ceil((2 * HALF_X + 1) / CELL), h = Math.ceil((2 * HALF_Z + 1) / CELL), ox = -HALF_X - 0.5, oz = -HALF_Z - 0.5;
  const free = new Uint8Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) free[j * w + i] = blocked(ox + (i + 0.5) * CELL, oz + (j + 0.5) * CELL, rad) ? 0 : 1;
  const cell = (x, z) => [Math.max(0, Math.min(w - 1, Math.floor((x - ox) / CELL))), Math.max(0, Math.min(h - 1, Math.floor((z - oz) / CELL)))];
  let [si, sj] = cell(tx, tz);
  if (!free[sj * w + si]) { // الهدف جوه عائق: أقرب خلية فاضية
    let best = 1e9;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (free[j * w + i]) { const d = (i - si) ** 2 + (j - sj) ** 2; if (d < best) { best = d; var bi = i, bj = j; } }
    if (best < 1e9) { si = bi; sj = bj; }
  }
  const dist = new Int16Array(w * h).fill(-1), q = [sj * w + si]; dist[q[0]] = 0;
  for (let k = 0; k < q.length; k++) {
    const c = q[k], ci = c % w, cj = (c - ci) / w;
    for (const [di, dj] of NB) {
      const ni = ci + di, nj = cj + dj;
      if (ni < 0 || nj < 0 || ni >= w || nj >= h || !free[nj * w + ni] || dist[nj * w + ni] >= 0) continue;
      if (di && dj && (!free[cj * w + ni] || !free[nj * w + ci])) continue; // مفيش قطع زوايا
      dist[nj * w + ni] = dist[c] + 1; q.push(nj * w + ni);
    }
  }
  return {dist, free, w, h, ox, oz, tx, tz, key:solids.length + ':' + HALF_X, at:performance.now(), cell};
}

function field(rad, tx, tz) {
  const f = fields[rad], now = performance.now();
  if (f && f.key === solids.length + ':' + HALF_X && now - f.at < 350 && Math.hypot(f.tx - tx, f.tz - tz) < 0.9) return f;
  return fields[rad] = build(rad, tx, tz);
}

/* اتجاه المشي للعدو e ناحية (tx,tz): متجه وحدة [x,z] */
export function dir(e, tx, tz) {
  const dx = tx - e.x, dz = tz - e.z, d = Math.hypot(dx, dz) || 1, rad = CLASSES.find(c => c >= e.r) || 1.4;
  if (d < 1.2 || clear(e.x, e.z, tx, tz, Math.min(e.r, rad))) return [dx / d, dz / d];
  const f = field(rad, tx, tz);
  let [i, j] = f.cell(e.x, e.z);
  if (f.dist[j * f.w + i] < 0) { // العدو نفسه في خلية ضيقة: دور على أقرب خلية ليها مسافة
    let best = 1e9, bi = i, bj = j;
    for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) {
      const ni = i + a, nj = j + b; if (ni < 0 || nj < 0 || ni >= f.w || nj >= f.h) continue;
      const v = f.dist[nj * f.w + ni]; if (v >= 0 && v + (a * a + b * b) * 0.3 < best) { best = v + (a * a + b * b) * 0.3; bi = ni; bj = nj; }
    }
    if (best >= 1e9) return [dx / d, dz / d];
    i = bi; j = bj;
  }
  // امشي خطوتين على الخريطة عشان الحركة تطلع ناعمة
  for (let s = 0; s < 2; s++) {
    let bv = f.dist[j * f.w + i], bi = i, bj = j;
    for (const [di, dj] of NB) {
      const ni = i + di, nj = j + dj; if (ni < 0 || nj < 0 || ni >= f.w || nj >= f.h) continue;
      const v = f.dist[nj * f.w + ni]; if (v >= 0 && v < bv) { bv = v; bi = ni; bj = nj; }
    }
    i = bi; j = bj;
  }
  const cx = f.ox + (i + 0.5) * CELL, cz = f.oz + (j + 0.5) * CELL, l = Math.hypot(cx - e.x, cz - e.z);
  return l < 0.05 ? [dx / d, dz / d] : [(cx - e.x) / l, (cz - e.z) / l];
}
