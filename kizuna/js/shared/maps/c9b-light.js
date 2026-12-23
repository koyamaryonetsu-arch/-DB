







import { C9B, C9B_PILLARS, C9B_PILLAR_RADIUS, C9B_SPICA_LIGHT } from './c9b-flags.js?v=bcf5f347c9f8';
import { UNDER_POS, UNDER_W, UNDER_H } from './c9b-rows.js?v=bcf5f347c9f8';

export const LIGHT_SPICA9B = C9B_SPICA_LIGHT; // スピカの 光（4マス）
export const LIGHT_PILLAR9B = C9B_PILLAR_RADIUS; // ともった 柱（9マス）
export const LIGHT_LAMP9B = 2.5; // 村の 小さな 明かり
export const LIGHT_LUMP9B = 11; // もどった 村の 明かり（大王に 勝った あと）
export const LIGHT_LUMP_DIM9B = 2; // 光る こけが ない 村の 明かりの 台（かすかに）
export const LIGHT_PILLAR_DIM9B = 1.2; // まだ ともって いない 柱（かすかに 見える。目じるし）


export const LAMPS9B = [{ x: 34, y: 30 }, { x: 46, y: 35 }, { x: 38, y: 41 }, { x: 45, y: 44 }, { x: 41, y: 27 }];


export const pillarStage = (has) => C9B_PILLARS.filter((f) => has(f)).length;
export const pillarLit = (has, i) => has(C9B_PILLARS[i]);



export function underCenters(has) {
const out = [];
UNDER_POS.pillars.forEach((p, i) => out.push([p.x, p.y, pillarLit(has, i) ? LIGHT_PILLAR9B : LIGHT_PILLAR_DIM9B, pillarLit(has, i) ? 'pillar' : 'dim']));
for (const p of LAMPS9B) out.push([p.x, p.y, LIGHT_LAMP9B, 'lamp']);
const L = UNDER_POS.lump;
out.push([L.x, L.y, has(C9B.king) ? LIGHT_LUMP9B : LIGHT_LUMP_DIM9B, 'lump']);
return out;
}


function fillCircle(out, w, h, cx, cy, r) {
const R = Math.ceil(r);
for (let y = cy - R; y <= cy + R; y++) for (let x = cx - R; x <= cx + R; x++) {
if (x < 0 || y < 0 || x >= w || y >= h) continue;
if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) out.add(y * w + x);
}
}


const cache = new Map();
export function flagKey9b(has) {
let k = 0;
C9B_PILLARS.forEach((f, i) => { if (has(f)) k |= 1 << i; });
if (has(C9B.king)) k |= 1 << 6;
return k;
}
export function litByFlags(has, kinds = null) {
const key = `${flagKey9b(has)}|${kinds ? kinds.join(',') : '*'}`;
let s = cache.get(key);
if (s) return s;
s = new Set();
for (const [x, y, r, kind] of underCenters(has)) if (!kinds || kinds.includes(kind)) fillCircle(s, UNDER_W, UNDER_H, x, y, r);
if (cache.size > 300) cache.clear();
cache.set(key, s);
return s;
}

export const brightCells9b = (has) => litByFlags(has, ['pillar', 'lump']);

export const mapCells9b = (has) => litByFlags(has);
