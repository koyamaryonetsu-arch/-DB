






import { T, TILE_INFO } from '../tiles.js?v=bcf5f347c9f8';
import { C9C_PYR_MAPS, C9C_MAP } from './c9c-flags.js?v=bcf5f347c9f8';

export const FLIP_FLAG = '@flip'; // その 人の 向きが さかさ（world.js の hasFlagFn・client/field.js の hasFlag）
export const isPyrC = (mapId) => C9C_PYR_MAPS.includes(mapId);

export const flipOf = (c) => !!c?.c9cFlip;

export const withFlip = (has, flip) => (f) => (f === FLIP_FLAG ? !!flip : has(f));


export const isShaftTile = (t) => t === T.C9C_SHAFT || t === T.C9C_SHAFT_UP;
export const isPadTile = (t) => t === T.C9C_PAD;



export function shaftDest(mapId, flip, pos, river) {
const i = C9C_PYR_MAPS.indexOf(mapId);
if (i < 0) return null;
if (flip) {
const up = C9C_PYR_MAPS[i + 1];
return up ? { map: up, ...pos[up].up, dir: 'up' } : null;
}
const down = C9C_PYR_MAPS[i - 1];
if (down) return { map: down, ...pos[down].down, dir: 'down' };
return { map: C9C_MAP.river, ...river, dir: 'left' };
}





const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
export function flipReach(map, start, flip0, has, isBlockedFn, effFn) {
const W = map.w;
const key = (x, y, f) => (y * W + x) * 2 + (f ? 1 : 0);
const seen = new Set();
const stops = [];
const shafts = [];
const pits = [];
const pads = [];
const q = [];
const warpAt = (x, y) => map.warpAt?.get(y * W + x);

const enter = (x, y, f) => {
for (let guard = 0; guard < 200; guard++) {
const h = withFlip(has, f);
const t = effFn(map, x, y, h);
if (isShaftTile(t)) { shafts.push({ x, y, flip: f }); return null; }
if (warpAt(x, y)) { pits.push({ x, y, flip: f }); return null; }
if (isPadTile(t)) { pads.push({ x, y, flip: f }); return [x, y, !f]; }
const d = TILE_INFO[t]?.flow;
if (!d) return [x, y, f];
const nx = x + d[0], ny = y + d[1];
if (isBlockedFn(map, nx, ny, h)) return [x, y, f];
x = nx; y = ny;
}
return [x, y, f];
};
const push = (r) => {
if (!r) return;
const k = key(r[0], r[1], r[2]);
if (seen.has(k)) return;
seen.add(k);
stops.push(r);
q.push(r);
};
push([start.x, start.y, !!flip0]);
for (let i = 0; i < q.length; i++) {
const [x, y, f] = q[i];
const h = withFlip(has, f);
for (const [dx, dy] of D4) {
const nx = x + dx, ny = y + dy;
if (nx < 0 || ny < 0 || nx >= map.w || ny >= map.h || isBlockedFn(map, nx, ny, h)) continue;
if (map.chestAt?.has(ny * W + nx)) continue;
if (map.npcs?.some((n) => n.x === nx && n.y === ny && n.solid !== false && (!n.show || false))) continue;
push(enter(nx, ny, f));
}
}
return { stops, shafts, pits, pads, seen: (x, y, f) => seen.has(key(x, y, f)) };
}
