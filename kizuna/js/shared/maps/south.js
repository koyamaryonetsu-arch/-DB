









import { T, TILE_INFO, parseRows } from '../tiles.js?v=920969a41edb';
import { fbm, hash2 } from '../rng.js?v=920969a41edb';
import { HAMIL_ROWS, SAFARA_ROWS } from './south-rows.js?v=920969a41edb';

export const SOUTH_W = 144;
export const SOUTH_H = 144;


export const SOUTH_PLACES = {
hamil: { x: 16, y: 24, w: 30, h: 24, name: 'オアシスの村ハミル', bgm: 'oasis' },

safara: { x: 15, y: 84, w: 51, h: 40, name: '王都サファラ', bgm: 'safara' },
};
const HAM = SOUTH_PLACES.hamil;
const SAF = SOUTH_PLACES.safara;

const SF = (x, y) => ({ x: SAF.x + x, y: SAF.y + y });

export const SAFARA_LEGEND = { V: T.DRY_FOUNTAIN, '#': T.CANAL_WALL, '@': T.WELL_HOLE };
export const SAFARA_POS = {
gate: SF(25, 0), // 北の 門（まん中）
eastGate: SF(50, 13), // 東の 門（東の 砂ばくへ。Step 4 から）
well: SF(13, 11), // 町の 井戸（東へ 行列）
fountain: SF(25, 18), // 宮殿の 前の かれた ふん水（まん中）
temple: SF(6, 15), // 水の神殿の とびら
pedestal: SF(6, 25), // 水の神殿の 守り星の 台座（からっぽ。2マス）
palaceDoor: SF(25, 22), // 宮殿の とびら（夜は しまる）
throne: SF(25, 25), // 王の間の 玉座（北の かべを せにして 南を むく。入り口の ろうかから 左右の すきまを 通って 前へ）
courtDoor: SF(25, 30), // 王の間 ⇔ 中庭の とびら（カギが かかっている）
jar: SF(25, 33), // 中庭の 水がめ（夜に 本当の 女王が うつる）
bench: SF(21, 35), // 中庭の ベンチ（女王の 絵日記）
courtWell: SF(18, 33), // 中庭の 古井戸（地下水路へ）
canal: SF(6, 32), // 宮殿の地下水路の 入り口（町の 南西。かいだん）
hassan: SF(42, 16), // 学者ハサンの 家の とびら
arena: SF(41, 24), // 闘技場の とびら
arenaGate: SF(44, 33), // 闘技場の 門（大会は お休み。Step 8）
southGate: SF(13, 39), // 南の 門（2マス。13・14。Step 5 から 南の 砂嵐の 切れ目へ）
};

export const PALACE_HALL = { x: SAF.x + 15, y: SAF.y + 22, w: 21, h: 9 };
export const PALACE_COURT = { x: SAF.x + 16, y: SAF.y + 31, w: 19, h: 8 };



export const PYRAMID = { x: 93, y: 81, w: 15, h: 15, name: '王家のピラミッド' };
export const PYRAMID_PLAZA = { x: 88, y: 96, w: 25, h: 9 };
export const PYRAMID_POS = {
door: { x: 100, y: 95 }, // 日時計の とびら（c4_pyramid で 開く）
obelisk: { x: 100, y: 100 }, // オベリスク（大きな 石の 柱。人の え は client/render/chars.js の obelisk）
};


export const OBELISK_SHADOW = {
'@am': [1, 2, 3, 4, 5].map((d) => ({ x: PYRAMID_POS.obelisk.x - d, y: PYRAMID_POS.obelisk.y })),
'@noon': [1, 2, 3, 4].map((d) => ({ x: PYRAMID_POS.obelisk.x, y: PYRAMID_POS.obelisk.y - d })),
'@pm': [1, 2, 3, 4, 5].map((d) => ({ x: PYRAMID_POS.obelisk.x + d, y: PYRAMID_POS.obelisk.y })),
};

export function pyramidLevel(x, y) {
const P = PYRAMID;
return Math.max(0, Math.min(x - P.x, P.x + P.w - 1 - x, y - P.y, P.y + P.h - 1 - y));
}


export const SOUTH_LANDING = { x: 50, y: 2, w: 44, h: 16 };


export const SOUTH_SKY_ZAID = { x: 2, y: 2, w: 112, h: 139 };
export const SOUTH_ARRIVE = { x: 72.5, y: 9.5 };
export const LANDING_BEACH = { x: 56, y: 5, w: 32, h: 10, name: '北の海辺' };

export const OASIS2 = { x: 108, y: 30, r: 3.2 };
export const OASIS_CAMP = { x: 102, y: 25, w: 13, h: 11 };


export const SOUTH_POS = {
well: { x: 12, y: 12 }, // 北の古井戸（なわばしごで 下へ）
canal: { x: 52, y: 52 }, // かれた地下水路（Step 2）
tower: { x: 124, y: 46 }, // 星読みの塔（Step 8）
};


export const STORM_Y = [60, 63];
export const STORM_GAP_X = [35, 38];
export const STORM_FLAG = 'c4_scorpion';
export const STORM_END_FLAG = 'c4_morgana';

export const PYRAMID_FLAG = 'c4_pyramid';


export const SOUTH_STORM_Y = [126, 127];
export const SOUTH_STORM_GAP_X = [27, 30];
export const SOUTH_STORM_FLAG = 'c4_zaid';


export const DUNA_GATE = { x: 37, y: 140 };
export const DUNA_VALLEY = { x: 32, y: 136, w: 11, h: 8, name: '砂の港ドゥナへの谷' };


const ROADS = [

[[72, 11], [70, 17], [62, 24], [52, 31], [HAM.x + HAM.w + 0.5, HAM.y + 10]],

[[HAM.x + 15, HAM.y - 0.5], [HAM.x + 14, 18], [24, 14.5], [SOUTH_POS.well.x + 1, SOUTH_POS.well.y + 1.5]],

[[HAM.x + 15, HAM.y + HAM.h], [33, 54], [36.5, 59], [36.5, 72], [40, 84]],

[[78, 12], [88, 18], [100, 26], [OASIS2.x - 3, OASIS2.y]],

[[SAF.x + SAF.w - 0.5, SAF.y + 14], [74, 98], [84, 100.5], [91, 100.5]],

[[SAF.x + 14, SAF.y + SAF.h - 0.5], [SAF.x + 14, 131.5], [DUNA_GATE.x + 0.5, 137], [DUNA_GATE.x + 0.5, SOUTH_H - 0.5]],
];

function distToSeg(px, py, ax, ay, bx, by) {
const dx = bx - ax, dy = by - ay;
const l2 = dx * dx + dy * dy || 1;
let t = ((px - ax) * dx + (py - ay) * dy) / l2;
t = Math.max(0, Math.min(1, t));
return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}
function distToPath(px, py, pts) {
let d = Infinity;
for (let i = 0; i < pts.length - 1; i++) d = Math.min(d, distToSeg(px, py, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]));
return d;
}
const inRect = (x, y, r, pad = 0) => x >= r.x - pad && y >= r.y - pad && x < r.x + r.w + pad && y < r.y + r.h + pad;

export const shoreY = (x) => 3 + fbm(x * 0.07, 0.5, 801) * 2.6;
const oasis2D = (x, y) => Math.hypot(x + 0.5 - OASIS2.x, (y + 0.5 - OASIS2.y) * 1.25) / OASIS2.r + (fbm(x * 0.3, y * 0.3, 803) - 0.5) * 0.3;

export function buildSouth() {
const W = SOUTH_W, H = SOUTH_H;
const t = new Uint8Array(W * H).fill(T.DESERT);
const set = (x, y, v) => { if (x >= 0 && y >= 0 && x < W && y < H) t[y * W + x] = v; };
const get = (x, y) => (x >= 0 && y >= 0 && x < W && y < H ? t[y * W + x] : T.SANDSTONE);
const nearPlace = (x, y, pad) => [HAM, SAF, LANDING_BEACH, OASIS_CAMP, PYRAMID, PYRAMID_PLAZA].some((p) => inRect(x, y, p, pad));
const nearRoad = (x, y, d) => ROADS.some((r) => distToPath(x + 0.5, y + 0.5, r) < d);
const nearPos = (x, y, p, d) => Math.hypot(x - p.x, y - p.y) < d;


for (let y = 0; y < H; y++) {
for (let x = 0; x < W; x++) {
const sh = shoreY(x);
if (y < sh - 1.6) { set(x, y, T.DEEP); continue; }
if (y < sh) { set(x, y, T.WATER); continue; }
const west = 2.5 + fbm(1.3, y * 0.09, 805) * 3;
const east = W - 3 - fbm(2.1, y * 0.09, 807) * 3;
const south = H - 3 - fbm(x * 0.08, 0.7, 809) * 3;
if (x < west || x > east || y > south) set(x, y, T.SANDSTONE);
else if (y < sh + 2.2) set(x, y, T.SAND);
}
}


for (let y = 0; y < H; y++) {
for (let x = 0; x < W; x++) {
if (get(x, y) !== T.DESERT) continue;
if (nearPlace(x, y, 4) || nearRoad(x, y, 3.2) || y < shoreY(x) + 5) continue;
if (nearPos(x, y, SOUTH_POS.well, 6) || nearPos(x, y, SOUTH_POS.canal, 6) || nearPos(x, y, SOUTH_POS.tower, 7)) continue;

const n = fbm(x * 0.035 + y * 0.012, y * 0.11, 811);
const ridge = 1 - Math.abs(n * 2 - 1);
const patch = fbm(x * 0.05, y * 0.05, 813);
if (ridge > 0.9 && patch > 0.38) set(x, y, T.DUNE);
else if (fbm(x * 0.09, y * 0.09, 815) > 0.72 && hash2(x, y, 817) < 0.9) set(x, y, T.SANDSTONE);
else if (hash2(x, y, 819) < 0.012) set(x, y, T.CACTUS);
}
}


for (let y = HAM.y - 7; y < HAM.y + HAM.h + 7; y++) {
for (let x = HAM.x - 7; x < HAM.x + HAM.w + 7; x++) {
if (inRect(x, y, HAM)) continue;
const cur = get(x, y);
if (![T.DESERT, T.DUNE, T.CACTUS].includes(cur)) continue;
const d = Math.max(HAM.x - x, x - (HAM.x + HAM.w - 1), HAM.y - y, y - (HAM.y + HAM.h - 1));
const green = fbm(x * 0.2, y * 0.2, 821) + (5 - d) * 0.09;
if (green > 0.62 && hash2(x, y, 823) < 0.13 && !nearRoad(x, y, 2)) set(x, y, T.PALM);
else if (green > 0.58) set(x, y, hash2(x, y, 825) < 0.3 ? T.TALLGRASS : T.GRASS);
else if (cur !== T.DESERT) set(x, y, T.DESERT);
}
}
for (let y = OASIS_CAMP.y - 2; y < OASIS_CAMP.y + OASIS_CAMP.h + 2; y++) {
for (let x = OASIS_CAMP.x - 2; x < OASIS_CAMP.x + OASIS_CAMP.w + 2; x++) {
const d = oasis2D(x, y);
if (d < 0.75) set(x, y, d < 0.45 ? T.DEEP : T.WATER);
else if (d < 1.05) set(x, y, T.SAND);
else if (d < 1.9) set(x, y, hash2(x, y, 827) < 0.16 ? T.PALM : hash2(x, y, 829) < 0.4 ? T.TALLGRASS : T.GRASS);
else if ([T.DUNE, T.SANDSTONE, T.CACTUS].includes(get(x, y))) set(x, y, T.DESERT);
}
}


for (const road of ROADS) {
const minX = Math.min(...road.map((p) => p[0])) - 3, maxX = Math.max(...road.map((p) => p[0])) + 3;
const minY = Math.min(...road.map((p) => p[1])) - 3, maxY = Math.max(...road.map((p) => p[1])) + 3;
for (let y = Math.floor(minY); y <= maxY; y++) {
for (let x = Math.floor(minX); x <= maxX; x++) {
const d = distToPath(x + 0.5, y + 0.5, road);
const cur = get(x, y);
if ([T.WATER, T.DEEP].includes(cur)) continue;
if (d < 0.95) set(x, y, T.DIRT);
else if (d < 2.4 && [T.DUNE, T.SANDSTONE, T.CACTUS, T.PALM].includes(cur)) set(x, y, T.DESERT);
}
}
}

for (let y = LANDING_BEACH.y; y < LANDING_BEACH.y + LANDING_BEACH.h; y++) {
for (let x = LANDING_BEACH.x; x < LANDING_BEACH.x + LANDING_BEACH.w; x++) {
if ([T.DUNE, T.SANDSTONE, T.CACTUS].includes(get(x, y))) set(x, y, T.DESERT);
}
}


const stamp = (place, rows, extra = null) => {
const p = parseRows(rows, extra);
for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) set(place.x + x, place.y + y, p.tiles[y * p.w + x]);
};
for (const pl of [HAM, SAF]) {
for (let y = pl.y - 1; y < pl.y + pl.h + 1; y++) for (let x = pl.x - 1; x < pl.x + pl.w + 1; x++) {
if ([T.DUNE, T.SANDSTONE, T.CACTUS, T.PALM].includes(get(x, y))) set(x, y, T.DESERT);
}
}
stamp(HAM, HAMIL_ROWS);
stamp(SAF, SAFARA_ROWS, SAFARA_LEGEND);


for (let y = PYRAMID_PLAZA.y; y < PYRAMID_PLAZA.y + PYRAMID_PLAZA.h; y++) {
for (let x = PYRAMID_PLAZA.x; x < PYRAMID_PLAZA.x + PYRAMID_PLAZA.w; x++) if (get(x, y) !== T.DIRT) set(x, y, T.DESERT);
}
for (let y = PYRAMID.y; y < PYRAMID.y + PYRAMID.h; y++) for (let x = PYRAMID.x; x < PYRAMID.x + PYRAMID.w; x++) set(x, y, T.PYRAMID);
set(PYRAMID_POS.door.x, PYRAMID_POS.door.y, T.PYR_DOOR);
set(PYRAMID_POS.obelisk.x, PYRAMID_POS.obelisk.y, T.OBELISK_BASE);


const wl = SOUTH_POS.well;
for (let y = wl.y - 3; y <= wl.y + 3; y++) for (let x = wl.x - 3; x <= wl.x + 3; x++) {
if (x > 2 && [T.DUNE, T.SANDSTONE, T.CACTUS].includes(get(x, y))) set(x, y, T.DESERT);
}
for (let x = wl.x - 1; x <= wl.x + 1; x++) set(x, wl.y - 1, T.ADOBE);
set(wl.x - 1, wl.y, T.ADOBE);
set(wl.x + 1, wl.y, T.ADOBE);
set(wl.x, wl.y, T.WELL_HOLE);
set(wl.x, wl.y + 1, T.DIRT);




const seen = new Uint8Array(W * H);
const open = (x, y) => x >= 0 && y >= 0 && x < W && y < H && !TILE_INFO[t[y * W + x]]?.solid;
const q = [[Math.floor(SOUTH_ARRIVE.x), Math.floor(SOUTH_ARRIVE.y)]];
seen[q[0][1] * W + q[0][0]] = 1;
for (let i = 0; i < q.length; i++) {
const [x, y] = q[i];
for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
const nx = x + dx, ny = y + dy;
if (!open(nx, ny) || seen[ny * W + nx]) continue;
seen[ny * W + nx] = 1;
q.push([nx, ny]);
}
}
const FILL = new Set([T.DESERT, T.SAND, T.GRASS, T.TALLGRASS, T.DIRT]);
for (let y = 0; y < H; y++) {
for (let x = 0; x < W; x++) if (!seen[y * W + x] && FILL.has(t[y * W + x]) && !inRect(x, y, HAM) && !inRect(x, y, SAF)) set(x, y, T.DUNE);
}


const gates = [];

gates.push({ x: PYRAMID_POS.door.x, y: PYRAMID_POS.door.y, closed: T.PYR_DOOR, open: T.PYR_GATE, flag: PYRAMID_FLAG });

for (const [f, list] of Object.entries(OBELISK_SHADOW)) for (const p of list) gates.push({ x: p.x, y: p.y, closed: T.DESERT, open: T.SUN_SHADOW, flag: f });
for (let y = STORM_Y[0]; y <= STORM_Y[1]; y++) {
for (let x = 0; x < W; x++) {
const cur = get(x, y);
if (cur === T.SANDSTONE) continue;
const flag = x >= STORM_GAP_X[0] && x <= STORM_GAP_X[1] ? STORM_FLAG : STORM_END_FLAG;
set(x, y, T.SANDSTORM);
gates.push({ x, y, closed: T.SANDSTORM, open: cur, flag });
}
}

for (let y = SOUTH_STORM_Y[0]; y <= SOUTH_STORM_Y[1]; y++) {
for (let x = 0; x < W; x++) {
const cur = get(x, y);
if (cur === T.SANDSTONE) continue;
const flag = x >= SOUTH_STORM_GAP_X[0] && x <= SOUTH_STORM_GAP_X[1] ? SOUTH_STORM_FLAG : STORM_END_FLAG;
set(x, y, T.SANDSTORM);
gates.push({ x, y, closed: T.SANDSTORM, open: cur, flag });
}
}

for (let x = DUNA_GATE.x - 3; x <= DUNA_GATE.x + 3; x++) {
if (TILE_INFO[get(x, DUNA_GATE.y)]?.solid) continue;
set(x, DUNA_GATE.y, x === DUNA_GATE.x ? T.LOCKED_DOOR : T.FENCE);
}
return { w: W, h: H, tiles: t, gates };
}



export function southZoneAt(x, y) {
for (const [id, p] of Object.entries(SOUTH_PLACES)) if (inRect(x, y, p)) return 'safe:' + id;

if (inRect(x, y, DUNA_VALLEY)) return 'safe:duna';
if (y >= SOUTH_STORM_Y[0]) return 's_sdesert';
if (inRect(x, y, LANDING_BEACH)) return 'safe:landing';
if (inRect(x, y, OASIS_CAMP, -2)) return 'safe:camp';
if (inRect(x, y, PYRAMID_PLAZA) || inRect(x, y, PYRAMID, 1)) return 'safe:pyramid';
if (y <= 12) return 's_coast';
if (inRect(x, y, HAM, 8) || inRect(x, y, OASIS_CAMP, 6)) return 's_oasis';
if (y > STORM_Y[1] && x >= SAF.x + SAF.w) return 's_pdesert';
return 's_dune';
}


export function southAreaName(x, y) {

if (inRect(x, y, PALACE_COURT)) return '宮殿の中庭';
if (inRect(x, y, PALACE_HALL)) return 'サファラの宮殿';
for (const p of Object.values(SOUTH_PLACES)) if (inRect(x, y, p)) return p.name;
if (inRect(x, y, LANDING_BEACH) || y <= 12) return LANDING_BEACH.name;
if (Math.hypot(x - SOUTH_POS.well.x, y - SOUTH_POS.well.y) < 7) return '北の古井戸';
if (inRect(x, y, OASIS_CAMP, 3)) return '小さなオアシス';
if (Math.abs(x - SOUTH_POS.canal.x) <= 4 && Math.abs(y - SOUTH_POS.canal.y) <= 4) return 'かれた地下水路';
if (inRect(x, y, PYRAMID, 2) || inRect(x, y, PYRAMID_PLAZA)) return PYRAMID.name;
if (inRect(x, y, DUNA_VALLEY)) return DUNA_VALLEY.name;
if (y >= SOUTH_STORM_Y[0]) return y <= SOUTH_STORM_Y[1] ? '南の砂嵐のかべ' : '南の砂漠';
if (y > STORM_Y[1] && x >= SAF.x + SAF.w) return '王家の墓の砂漠';
if (y > STORM_Y[1]) return 'サファラの砂漠';
if (y >= 54) return '砂嵐のかべ';
return 'コガネ砂丘';
}


export function southWeatherAt(x, y) {
if (inRect(x, y, HAM, 1) || inRect(x, y, SAF, 1)) return null;

if (y >= 52 && y <= STORM_Y[1] + 7) return 'sandstorm';

if (y >= SOUTH_STORM_Y[0] - 2 && y <= SOUTH_STORM_Y[1] + 3) return 'sandstorm';
if (y <= 14 || inRect(x, y, OASIS_CAMP, 2)) return null;
return 'sand';
}


export function southBgmAt(x, y, night = false) {
for (const p of Object.values(SOUTH_PLACES)) if (inRect(x, y, p)) return p.bgm;
return night ? 'desert_night' : 'desert';
}
