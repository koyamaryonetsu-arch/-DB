






import { effectiveTile } from './index.js?v=9507974a6014';
import { T, TILE_INFO } from '../tiles.js?v=9507974a6014';
import { C10B_OWL_TURN_STEPS, C10B_OWL_RANGE, C10B_CAUGHT_EASE } from './c10b-flags.js?v=9507974a6014';

const DV = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

export const owlDir10b = (owl, steps) => owl.dirs[Math.floor(steps / C10B_OWL_TURN_STEPS) % owl.dirs.length];

export const activeOwls10b = (map, n) => (map.c10bOwls || []).filter((o) => !o.ease || n < C10B_CAUGHT_EASE * o.ease);
const opaque = (t) => TILE_INFO[t]?.solid ?? true;
export function owlView10b(map, owl, dir, has = () => false) {
const [dx, dy] = DV[dir];
const px = -dy, py = dx; // よこ
const out = [];
for (let k = 1; k <= C10B_OWL_RANGE; k++) {
const half = k >= 2 ? 1 : 0;
for (let o = -half; o <= half; o++) {

let ok = true;
for (let j = 1; j <= k && ok; j++) {
const oo = j >= 2 ? o : 0;
const x = owl.x + dx * j + px * oo, y = owl.y + dy * j + py * oo;
if (x < 0 || y < 0 || x >= map.w || y >= map.h || opaque(effectiveTile(map, x, y, has))) ok = false;
}
if (ok) out.push([owl.x + dx * k + px * o, owl.y + dy * k + py * o]);
}
}
return out;
}

export function watchedCells10b(map, steps, n, asleep, has) {
const out = new Set();
if (asleep) return out;
for (const o of activeOwls10b(map, n)) for (const [x, y] of owlView10b(map, o, owlDir10b(o, steps), has)) out.add(`${x},${y}`);
return out;
}

export const hidden10b = (t) => t === T.C10B_SNOWPILE || t === T.C10B_SLIDE;

export const roomAt10b = (map, x, y) => (map.c10bRooms || []).find((r) => x >= r.x0 && y >= r.y0 && x <= r.x1 && y <= r.y1) || map.c10bRooms?.[0] || null;
