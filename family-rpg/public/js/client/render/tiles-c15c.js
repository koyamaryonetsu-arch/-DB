// 第5部 第1章 第3幕「ドンドコ村」の じめん（16×16 ドット。1521〜1564。第153回）。render/tiles-c9a.js が まぜる
//   ・書き方は 第1幕（tiles-c15a.js）と おなじ: かど 4つの こさ（mask）で となりが まるく 入りこむ・もようは 4×4マスで つながる（variant = ばしょ）
//   ・木の 上: DECK（板の 床）・BRIDGE_H / BRIDGE_V（つり橋）の まわりは CANOPY（上から 見た 木の てっぺん。南がわに かげ）
//   ・CAVEWALL・JCLIFF・JWALL の mask は 64 ＋ あいて いる 向き（1北・2東・4南・8西）、128 … いつも 上の 面（2.5D）
//   ・立って いる 物の 絵は c15c-scene-parts.js
import { T } from '../../shared/tiles.js';
import { mix } from './pixel.js';
import { C15A_EXT, C15A_STAND, C15A_MOVE, depth, blend, cell, wide, at64, mod, put, near, H } from './tiles-c15a.js';

const t = (k) => T[`C15C_${k}`], of = (...l) => new Set(l.map(t)), TOP = 17, SIDE = 18;
const wave = (X, Y, k) => Math.sin(X * Math.PI / 32) * k + Math.sin(X * Math.PI / 16 + 1) * k * 0.4;

// ───── じめんの 色 ─────
const mossPx = at64((X, Y, x, y) => { const n = wide(X, Y, 8, 301), q = wide(X, Y, 16, 303), a = H(X >> 1, Y, 305), b = H(X, Y >> 1, 306); return H(X, Y, 307) > 0.994 ? '#d8a860' : b > 0.965 ? '#8cd06a' : a > 0.965 ? '#2f7444' : n + q * 0.4 > 0.94 ? '#66b45a' : n + q * 0.4 < 0.5 ? '#3d8a4a' : '#4fa052'; });
const earthPx = at64((X, Y) => { const n = wide(X, Y, 8, 311) * 0.7 + wide(X, Y, 16, 312) * 0.3; return H(X, Y, 313) > 0.99 ? '#f2dcae' : H(X, Y, 314) > 0.99 ? '#a87c50' : n > 0.66 ? '#dcb482' : n < 0.32 ? '#c49668' : '#d0a474'; });
const earth = blend(earthPx, mossPx, ['#3d8a4a', 0.1, '#a87c50', 0.13]), moss = (p, v) => put(p, mossPx(v));
// 根の 道: 土の 上を 太い 根が ななめに はしる
const rootsPx = at64((X, Y, x, y) => { const g = mod(Y + X * 0.5 + wave(X, Y, 3), 32), h = mod(Y - X * 0.5 + wave(X + 9, Y, 4) + 13, 32), r = (d, w) => (d < 1 ? '#6a4629' : d < w * 0.45 ? '#b48250' : d < w * 0.8 ? '#94663a' : d < w ? '#7a5030' : d < w + 1 ? '#4a3020' : d < w + 2.4 ? '#a87c50' : null); return r(g, 7) || r(h, 5) || earthPx(((Y >> 4) << 2) | (X >> 4))(x, y); });
const roots = blend(rootsPx, mossPx, ['#3d8a4a', 0.1, '#8a6240', 0.12]);
// 上から 見た 木の てっぺん: まるい 葉の かたまり
const CLUMP = Array.from({ length: 15 }, (_, i) => [H(i, 1, 321) * 64, H(i, 2, 321) * 64, 9 + H(i, 3, 321) * 5, i % 3]);
const canopyPx = at64((X, Y) => { let b = null, bz = -1e9; for (const [cx, cy, r, m] of CLUMP) { const dx = mod(X - cx + 32, 64) - 32, dy = mod(Y - cy + 32, 64) - 32, d = Math.hypot(dx, dy * 1.12), e = r + Math.sin(Math.atan2(dy, dx) * 7 + cx) * 0.9; if (d < e) { const z = cy + r * 0.4 + m; if (z > bz) { bz = z; b = [dx / e, dy / e, d / e, m]; } } } if (!b) return '#16402f'; const l = -b[0] * 0.55 - b[1] * 0.8 - b[2] * 0.3, n = H(X >> 1, Y >> 1, 323), C = [['#1f5a40', '#2c7250', '#3c8a58', '#58a464'], ['#1d5648', '#2a6e5a', '#388668', '#54a078'], ['#26603a', '#368048', '#4c9850', '#70b45c']][b[3]]; return b[2] > 0.9 && l < 0.1 ? '#174634' : C[l > 0.42 ? (n > 0.5 ? 3 : 2) : l > 0.02 ? (n > 0.5 ? 2 : 1) : l > -0.42 ? 1 : 0]; });
const canopy = (p, v, f, m) => { const C = canopyPx(v); put(p, (x, y) => (m && depth(m, x, y) > 0.2 ? mix(C(x, y), '#0a2420', 0.5) : C(x, y))); }; // 板の 床の 南は かげ（高さが わかる）
// 板の 床（木の 上）: よこ板。ふちは なわを まいた まるい 縁
const deckPx = at64((X, Y) => { const r = Y >> 2, w = Y & 3, s = mod(X + r * 23 + (r & 1) * 9, 32), k = H(r, Math.floor((X + r * 23) / 32) & 1, 331); return w === 3 ? '#8a5c34' : s === 0 ? '#9a6a3c' : (s === 2 || s === 30) && w === 1 ? '#6a4426' : w === 0 ? '#f0cc90' : H(X >> 2, Y, 333) > 0.86 ? '#c0904e' : k > 0.6 ? '#dcae6c' : k > 0.3 ? '#d2a260' : '#e4b878'; });
const deck = blend(deckPx, canopyPx, ['#5e3c22', 0.09, '#a87440', 0.12], 0.5);
// つり橋: たて板の すきまから 下の 葉が 見える。りょうがわに なわの 手すり
function bridge(p, v, side) { // side … たての 橋
  const S = side ? (x, y, c) => p.set(y, x, c) : (x, y, c) => p.set(x, y, c); put(p, canopyPx(v));
  for (let x = 0; x < 16; x++) { const b = x % 5, q = x === 15 ? 0 : b, sag = 0; for (let y = 3; y < 14; y++) { if (q === 4) { if (y > 3 && y < 13) S(x, y + sag, '#1a3c2c'); continue; } S(x, y, y === 3 ? '#f0cc90' : y === 13 ? '#7a5030' : q === 0 ? '#e4b878' : q === 3 ? '#b8864a' : H(x + v * 5, y >> 1, 341) > 0.88 ? '#b8864a' : '#d2a260'); } }
  for (let x = 0; x < 16; x++) { const u = Math.round(Math.sin(x / 16 * Math.PI) * 1); for (const [y, d] of [[1 + u, 1], [14, 1]]) { S(x, y, x % 4 < 2 ? '#f4dca4' : '#c8a060'); if (y + d < 16) S(x, y + d, '#6a4a2c'); } if (x % 8 === 4) { S(x, 0, '#c8a060'); S(x, 3, '#6a4a2c'); } }
}
// ───── 水 ─────
// v の 下 4ビット … ばしょ・16 … 岸が 土・32 … 滝つぼの あわと まざる。すじは 列ごとに ずれて 下へ ながれる（4コマで もとへ）
const waterPx = (v, f) => at64((X, Y) => { const c = X + Math.round(Math.sin(Y * Math.PI / 16) * 1.2), o = H(c & 63, 1, 351) * 16, q = mod(Y - f * 4 - o, 16), n = wide(X, Y, 8, 353); return H(c & 63, 2, 351) > 0.74 && q < 4 ? (q >= 3 ? '#ffffff' : '#c4f4ea') : n > 0.64 ? '#6cd0c4' : n < 0.3 ? '#38989e' : '#4cb8b4'; })(v & 15);
const foamPx = (v, f) => at64((X, Y) => { const n = wide(X, Y, 16, 355) * 0.6 + wide(X, Y, 8, 357) * 0.4, a = Math.sin((n * 3.2 + f / 4) * Math.PI * 2); return a > 0.5 ? '#ffffff' : a > 0 ? '#d4f8f4' : a > -0.6 ? '#9ce6e0' : '#6cccc8'; })(v & 15);
const waterG = blend(waterPx, (v) => mossPx(v & 15), ['#c4f4e8', 0.09, '#2c7c84', 0.16]), waterF = blend(waterPx, foamPx, ['#e8fffa', 0.1], 0.5), waterE = blend(waterPx, (v) => earthPx(v & 15), ['#c4f4e8', 0.09, '#2c7c84', 0.16]);
const water = (p, v, f, m) => ((v & 48) === 48 ? waterR : v & 32 ? waterF : v & 16 ? waterE : waterG)(p, v & 15, f, m);
const foamw = blend(foamPx, (v) => mossPx(v), ['#ffffff', 0.1]);
// ───── 滝の うら・がけ・しげみ ─────
const wetPx = at64((X, Y) => { const g = mod(X * 0.4 + Y + wave(X, Y, 5), 21), n = wide(X, Y, 8, 361), q = wide(X, Y, 4, 363); return q > 0.77 ? (n > 0.6 ? '#b4dcec' : '#8cc0dc') : g < 1 ? '#5e7288' : g < 2 ? '#a8bccc' : H(X, Y, 365) > 0.99 ? '#c8dce8' : n > 0.6 ? '#94a8ba' : n < 0.3 ? '#788ca0' : '#8699ac'; });
const wet = (p, v) => put(p, wetPx(v));
const waterR = blend(waterPx, (v) => wetPx(v & 15), ['#dcf4f8', 0.1, '#4a5c70', 0.2]); // 岩の 岸（滝の うらの 水場）
// 上の 面・よこの 面・ふちの 色 → かべの 絵
const wall = (topPx, face, lip, lip2) => (p, v, f, m) => {
  const e = m >= 64 ? m & 15 : 0;
  if (m === SIDE || (m < 64 && m !== TOP) || (!(m & 128) && e & 4 && m !== TOP)) { put(p, face(v)); if (m !== SIDE) { p.hline(0, 15, 0, lip); p.hline(0, 15, 1, lip2); p.hline(0, 15, 15, '#20242e'); if (e & 2) p.vline(15, 0, 15, '#2a3038'); if (e & 8) p.vline(0, 0, 15, '#3a4450'); } return; }
  put(p, topPx(v)); if (e & 1) { p.hline(0, 15, 0, lip); p.hline(0, 15, 1, lip2); } if (e & 4) { p.hline(0, 15, 15, lip); p.hline(0, 15, 14, lip2); } if (e & 2) { p.vline(15, 0, 15, lip); p.vline(14, 0, 15, lip2); } if (e & 8) { p.vline(0, 0, 15, lip); p.vline(1, 0, 15, lip2); }
};
const rockTop = at64((X, Y) => { const n = wide(X, Y, 8, 371), g = mod(X * 0.5 + Y + wave(X, Y, 5), 19); return g < 1 ? '#2c3a4e' : n > 0.62 ? '#4c6078' : n < 0.3 ? '#38485e' : '#42546a'; });
const strata = (C, dk) => (v) => (x, y) => { const X = x + (v & 3) * 16, w = y + Math.sin(X * Math.PI / 32) * 1.4 + cell(x, y, 4, 381) * 1.6, i = Math.floor(w / 4), e = w / 4 - i, c = C[mod(i, 4)]; return mod(X + (i & 1) * 9 + i * 5, 21) < 1 && e > 0.16 ? mix(c, dk, 0.45) : e < 0.2 ? mix(c, '#ffffff', 0.26) : e > 0.84 ? mix(c, dk, 0.4) : c; };
const cavewall = wall(rockTop, strata(['#6a7e96', '#5c7088', '#74889e', '#52667e'], '#1a2436'), '#a8c0d4', '#7088a0');
const cliffRock = strata(['#8a8468', '#7a765e', '#96907a', '#6e6a54'], '#2a2c24'), drip = (v) => (x, y) => { const X = x + (v & 3) * 16, h = 3 + H(X >> 1, 7, 391) * 5 + (H(X >> 2, 9, 391) > 0.76 ? 6 : 0); return y < h - 1 ? (H(X >> 1, y, 393) > 0.6 ? '#7cc860' : X & 1 ? '#4fa052' : '#5cb056') : y < h ? '#2f7444' : cliffRock(v)(x, y); };
const jcliff = wall(mossPx, drip, '#a4dc7c', '#6cb85c');
const jtopPx = at64((X, Y) => { const c = canopyPx(((Y >> 4) << 2) | (X >> 4))(X & 15, Y & 15); return c; }), jface = (v) => (x, y) => { const X = x + (v & 3) * 16, h = 6 + Math.sin(X * 0.8) * 1.6 + H(X >> 1, 3, 395) * 3, k = mod(X, 11); return y < h - 1 ? (H(X >> 1, y >> 1, 397) > 0.62 ? '#58a464' : H(X >> 1, y >> 1, 398) > 0.5 ? '#3c8a58' : '#2c7250') : y < h ? '#174634' : k < 1 ? '#5e4032' : k < 3 ? '#8a6248' : k < 4 ? '#4a3028' : H(X >> 1, y >> 1, 399) > 0.86 ? '#2c6a48' : '#123626'; };
const jwall = wall(jtopPx, jface, '#7cc468', '#4c9850');
// ───── 入江 ─────
const pierPx = at64((X, Y) => { const c = X >> 2, w = X & 3, s = mod(Y + c * 19, 32), k = H(c, 2, 401); return w === 3 ? '#5c5048' : s === 0 ? '#6c6056' : (s === 2 || s === 30) && w === 1 ? '#453c3a' : w === 0 ? '#d4c8b4' : k > 0.6 ? '#b4a692' : k > 0.3 ? '#a89a88' : '#bfb29c'; });
const pier = (p, v, f, m) => { put(p, pierPx(v)); if (m & 1) p.hline(0, 15, 0, '#e8dcc8'); if (m & 4) { p.hline(0, 15, 15, '#3a3236'); p.hline(0, 15, 14, '#6c6056'); } if (m & 2) { p.vline(15, 0, 15, '#453c3a'); p.vline(14, 0, 15, '#8a7c6c'); } if (m & 8) { p.vline(0, 0, 15, '#453c3a'); p.vline(1, 0, 15, '#d4c8b4'); } };
const step = (p, v, f, m) => { water(p, v, f, m); p.ellipse(8, 9.4, 6.8, 5.4, '#2c7c84'); p.ellipse(8, 8.4, 6.6, 5.2, '#7c8878'); p.ellipse(7.8, 7.6, 6.2, 4.6, '#b0b8a4'); p.ellipse(6.6, 6.4, 3.8, 2.4, '#d8dcc8'); p.hline(4, 7, 11, '#5cb056'); p.hline(10, 12, 9, '#5cb056'); p.set(3, 10, '#5cb056'); };
const FLO = [['#ff9ac0', '#fff0b0'], ['#ffffff', '#ffc848'], ['#b49aff', '#fff0c8'], ['#ffc860', '#ffffff']], flowers = (p, v) => { moss(p, v); for (let i = 0; i < 5; i++) { const x = 2 + Math.floor(H(i, v, 411) * 12), y = 2 + Math.floor(H(i, v, 412) * 11), [a, b] = FLO[(i + v) & 3]; p.set(x, y + 2, '#2f7444'); p.set(x - 1, y, a); p.set(x + 1, y, a); p.set(x, y - 1, a); p.set(x, y + 1, a); p.set(x, y, b); } };

// ───── 地図の 見本に 出る 小さな 絵（こまかい 絵が できる まで）─────
const G = { m: moss, e: earth, d: deck, w: wet, p: pier }, dots = (g, ...l) => (p, v, f) => { G[g](p, v, f, 0); for (const [x, y, a, b, c] of l) p.ellipse(x, y, a, b, c); };
const SMALL = {
  FILL: dots('e'), JTREE: dots('m', [8, 13, 3, 3, '#7a5438'], [8, 6, 7.6, 6.4, '#1f5a40'], [6, 5, 4.4, 3.4, '#3c8a58']), BROAD: dots('m', [8, 9, 7, 5, '#2c7250'], [6, 7, 4, 3, '#58a464'], [11, 8, 3.4, 2.6, '#7cc468']), ORCHID: dots('m', [8, 10, 6, 4, '#2c7250'], [5, 6, 2.6, 2.4, '#f08ac0'], [11, 7, 2.6, 2.4, '#ffb0d8']),
  LIANA: dots('m', [8, 8, 1.6, 8, '#7cb444'], [8, 13, 3, 2, '#a8d868']), RIDEBUD: dots('m', [8, 10, 6, 5, '#e87a3c'], [7, 8, 3.6, 3.4, '#ffb868']), RIDEOPEN: dots('m', [8, 9, 7.8, 5.4, '#f08a4c'], [8, 8, 4.4, 2.8, '#ffe0a0']),
  HOUSE1: dots('e', [8, 9, 7.6, 6, '#3c8a50'], [7, 7, 5, 4, '#7ccc60']), HOUSE2: dots('e', [8, 9, 7.6, 6, '#b87a34'], [7, 7, 5, 4, '#f0b860']), HOUSE3: dots('e', [8, 9, 7.6, 6, '#6a5ac0'], [7, 7, 5, 4, '#b0a0f0']),
  BIGDRUM: dots('e', [8, 10, 7, 5, '#a8502c'], [8, 6, 7, 3.4, '#fff0d0']), DRUMS: dots('e', [4, 10, 3.4, 4, '#c8643c'], [12, 10, 3.4, 4, '#4a90c0'], [4, 7, 3.2, 1.6, '#fff0d0'], [12, 7, 3.2, 1.6, '#fff0d0']), LANTERN: dots('e', [8, 11, 1, 4.6, '#7a5434'], [8, 5, 3.6, 4, '#ffc84c'], [7, 4, 1.6, 1.8, '#fff6c8']),
  TABLE: dots('e', [8, 9, 7.8, 4.6, '#a8703c'], [8, 8, 7, 3.4, '#e0ac6c'], [5, 7, 2, 1.6, '#e8506a'], [11, 8, 2, 1.6, '#8ad05a']), POT: dots('e', [8, 11, 6, 3.4, '#5a4a48'], [8, 8, 5.4, 4, '#8a6a5a'], [8, 6, 4.6, 2, '#f08a4c']), LADDER: (p, v, f) => { earth(p, v, f, 0); for (const x of [4, 11]) p.vline(x, 0, 15, '#8a5c34'); for (let y = 1; y < 16; y += 4) p.hline(4, 11, y, '#e0ac6c'); }, POST: dots('d', [8, 9, 2.4, 5, '#8a5c34'], [8, 5, 2.4, 1.6, '#e0ac6c']),
  GARDEN: dots('e', [8, 9, 7.6, 5, '#8a6240'], [4, 7, 2.4, 2.4, '#7ccc60'], [11, 7, 2.4, 2.4, '#7ccc60'], [8, 11, 1.8, 1.6, '#f0803c']), SIGN: dots('e', [8, 12, 1, 3.6, '#7a5434'], [8, 6, 6.4, 4.2, '#c89a64'], [8, 5.6, 5, 3, '#fff0d0']), BASKET: dots('e', [8, 10, 5.6, 4, '#c08c50'], [6, 7, 2, 1.8, '#e8506a'], [10, 7, 2, 1.8, '#f0b83c']),
  CAGE: dots('p', [8, 8, 7.6, 7, '#5a5064'], [8, 9, 5, 5, '#8ab87c']), CAGE_OPEN: dots('p', [8, 8, 7.6, 7, '#7a7084'], [8, 9, 5, 5, '#3a3444']), BARREL: dots('p', [8, 9, 5.4, 6, '#8a5430'], [8, 8, 5, 4.6, '#c0824c']), BARRELS: dots('p', [5, 10, 4.4, 5, '#8a5430'], [11, 10, 4.4, 5, '#8a5430'], [8, 5, 4.4, 4, '#c0824c']), SCRATE: dots('p', [8, 9, 6.4, 6, '#8a6a44'], [8, 8, 5.4, 4.6, '#c09a68']),
  SPOT: dots('p', [8, 11, 1.4, 4.6, '#4a4458'], [8, 5, 3.8, 3.6, '#fff0a0']), POSTER: dots('p', [8, 11, 1, 4.6, '#6a5444'], [8, 6, 5.6, 4.6, '#d85a5a'], [8, 6, 4, 3, '#fff0d0']), ANCHOR: dots('p', [8, 8, 1.6, 7, '#5a6680'], [8, 12, 6, 2.4, '#5a6680']),
};
const GROUND = { MOSS: moss, EARTH: earth, ROOTS: roots, DECK: deck, BRIDGE_H: (p, v) => bridge(p, v, false), BRIDGE_V: (p, v) => bridge(p, v, true), CANOPY: canopy, WATER: water, FOAMW: foamw, WETROCK: wet, CAVEWALL: cavewall, JCLIFF: jcliff, JWALL: jwall, PIER: pier, STEP: step, FLOWERS: flowers };
const named = (o) => Object.fromEntries(Object.entries(o).map(([k, f]) => [t(k), f]));
export const C15C_PAINTERS = { ...named(SMALL), ...named(GROUND) };
export const C15C_FRAMES = named({ WATER: 4, FOAMW: 4, STEP: 4 }), C15C_SPEED = named({ WATER: 260, FOAMW: 200, STEP: 260 });

// ───── となりを 見て、絵を きめる ─────
const MOSSY = of('MOSS', 'FLOWERS', 'JCLIFF', 'JWALL'), SOILY = of('EARTH', 'ROOTS'), WAT = of('WATER', 'FOAMW', 'STEP'), WALLS = of('CAVEWALL', 'JCLIFF', 'JWALL'), AIR = of('CANOPY'), PLACE = of('MOSS', 'FLOWERS', 'CANOPY', 'BRIDGE_H', 'BRIDGE_V', 'WETROCK', 'PIER');
const mossy = (k) => MOSSY.has(k), KEEP = { DECK: of('DECK'), PIER: of('PIER') };
function look(k, at, x, y) {
  const p = ((y & 3) << 2) | (x & 3), v = Math.floor(H(x, y, 17) * 4), open = (same) => { const o = (i, j) => { const q = at(i, j); return q !== -1 && !same.has(q); }; return (o(x, y - 1) ? 1 : 0) | (o(x + 1, y) ? 2 : 0) | (o(x, y + 1) ? 4 : 0) | (o(x - 1, y) ? 8 : 0); };
  if (WALLS.has(k)) return [p, 64 | open(new Set([k, ...(k === t('JWALL') ? [t('CANOPY')] : [])]))]; // 木の 上の 葉とは ひとつづき
  if (k === t('PIER')) return [p, open(KEEP.PIER)];
  if (k === t('DECK')) return [p, near(at, x, y, (q) => AIR.has(q))];
  if (k === t('CANOPY')) return [p, near(at, x, y - 1, (q) => q === t('DECK') || q === t('BRIDGE_H') || q === t('BRIDGE_V'))];
  if (k === t('EARTH') || k === t('ROOTS')) return [p, near(at, x, y, mossy)];
  if (WAT.has(k)) {
    if (k !== t('FOAMW')) { const f = near(at, x, y, (q) => q === t('FOAMW')); if (f) return [p | 32, f]; }
    const m = near(at, x, y, (q) => q !== -1 && !WAT.has(q)); let n = 0, r = 0; if (m) for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const q = at(x + i, y + j); n += SOILY.has(q) ? 1 : mossy(q) ? -1 : 0; r += q === t('WETROCK') || q === t('CAVEWALL') ? 1 : mossy(q) || SOILY.has(q) ? -9 : 0; } return [p | (k === t('FOAMW') ? 0 : r > 0 ? 48 : n > 0 ? 16 : 0), m];
  }
  return PLACE.has(k) ? [p, 0] : [v, 0];
}
const prev = C15A_EXT.look; // 前に 足した 幕の 見方も のこす
C15A_EXT.look = (k, at, x, y) => (k >= 1521 && k <= 1590 ? look(k, at, x, y) : prev?.(k, at, x, y));
C15A_EXT.green = new Set([...(C15A_EXT.green || []), ...of('MOSS', 'FLOWERS', 'JCLIFF', 'JWALL')]);
C15A_EXT.under.push(...[[of('MOSS', 'FLOWERS', 'JCLIFF', 'JWALL', 'WATER', 'FOAMW'), 'MOSS'], [of('EARTH', 'ROOTS'), 'EARTH'], [of('DECK', 'BRIDGE_H', 'BRIDGE_V'), 'DECK'], [of('WETROCK', 'CAVEWALL'), 'WETROCK'], [of('PIER'), 'PIER']].map(([s, k]) => [s, t(k)]));
for (const k of Object.keys(SMALL)) C15A_STAND.add(t(k));
for (const k of ['WATER', 'FOAMW', 'STEP']) C15A_MOVE.add(t(k));

// ───── 2.5D ─────
export const C15C_FLOOR_H = {};
const HI = named({ CAVEWALL: 1.8, JCLIFF: 1.7, JWALL: 1.5 });
export function c15cBlockSpec(id, v) { const h = HI[id]; return h ? { h, top: ['t', id, v & 3, TOP], side: ['t', id, v & 3, SIDE], south: ['t', id, v & 3, SIDE] } : null; }
export const C15C_WALLS = WALLS;
