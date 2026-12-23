





import { TILE_INFO } from '../tiles.js?v=9cac4326539a';
import { effectiveTile, isBlocked } from './index.js?v=9cac4326539a';

const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];


export function flowAt(map, x, y, has) {
if (x < 0 || y < 0 || x >= map.w || y >= map.h) return null;
return TILE_INFO[effectiveTile(map, x, y, has)]?.flow || null;
}

const warpAt = (map, x, y) => !!map.warpAt?.get(y * map.w + x) || !!map.warps?.some((w) => w.x === x && w.y === y);


export function carry(map, x, y, has) {
const path = [[x, y]];
let cx = x, cy = y;
const seen = new Set([`${x},${y}`]);
for (let guard = 0; guard < 400; guard++) {
if (warpAt(map, cx, cy)) return { x: cx, y: cy, pit: true, path };
const d = flowAt(map, cx, cy, has);
if (!d) break;
const nx = cx + d[0], ny = cy + d[1];
if (isBlocked(map, nx, ny, has)) break;
cx = nx;
cy = ny;
const k = `${cx},${cy}`;

if (seen.has(k)) return { x: cx, y: cy, pit: false, path, loop: true };
seen.add(k);
path.push([cx, cy]);
}
return { x: cx, y: cy, pit: warpAt(map, cx, cy), path };
}



export function flowReach(map, start, has) {
const stops = new Set();
const pits = new Set();
const q = [];
const add = (x, y) => {
const r = carry(map, x, y, has);
const k = `${r.x},${r.y}`;
if (r.pit) { pits.add(k); return; }
if (stops.has(k)) return;
stops.add(k);
q.push([r.x, r.y]);
};

if (warpAt(map, start[0], start[1])) {
stops.add(`${start[0]},${start[1]}`);
q.push([start[0], start[1]]);
} else add(start[0], start[1]);
for (let head = 0; head < q.length; head++) {
const [x, y] = q[head];
for (const [dx, dy] of DIRS) {
const nx = x + dx, ny = y + dy;
if (nx < 0 || ny < 0 || nx >= map.w || ny >= map.h || isBlocked(map, nx, ny, has)) continue;
add(nx, ny);
}
}
return { stops, pits };
}


export function flowCanReach(map, start, goal, has) {
return flowReach(map, start, has).stops.has(`${goal[0]},${goal[1]}`);
}
