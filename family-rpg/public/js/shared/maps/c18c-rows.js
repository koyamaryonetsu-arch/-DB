// 第6部 第1章 第3幕の 地図の 形（土地の 係）※ ネタバレ注意
//   *_POS18C の 名前（arrive・south・north・back・ladder…）は 台本が 使うので、形を かえても のこす。文字の 表は c18c.js の LEG
//   町: S 帆の かべ（空に つづく 白い 布）/ z 帆の すそ（低い）/ h 吹きぬけ（下の 段の 屋根と 灯が 見える）/ f 板の 床 / m しき布の 道 / r 手すり / v 段の 正面 / = 段を 下りる 階段 / o 家・物
//   帆の 上: y 夜の 空（帆の 外）/ W 布の 丘 / n 布 / s ぬい目（いつも 安全な 道）/ A〜D 張る・ゆるめる 面 / t 破れ目 / o 物
import { grid, toRows, fill, put } from './c16b-rows.js';
import { hash2 } from '../rng.js';
const R = (x, y, s) => hash2(x, y, s), noise = (x, s) => { const i = Math.floor(x / 4), u = x / 4 - i, a = u * u * (3 - 2 * u); return R(i, 1, s) * (1 - a) + R(i + 1, 1, s) * a; };
const at = (k, x, y, o = {}) => ({ k, x: x + 0.5, y: y + 0.84, ...o });

// ───── 帆の 下の 町（54×50。北ほど 上の 段）─────
export const TOWN_POS18C = {
  arrive: { x: 26, y: 45 }, south: { x: 26, y: 48 }, square: { x: 26, y: 41 }, // しおり場から
  towa: { x: 26, y: 9 }, guest: { x: 12, y: 38 }, hall: { x: 41, y: 38 }, window: { x: 45, y: 22 }, // 戸の 前（家の 戸は 1つ 北）
  ladder: { x: 37, y: 5 }, ladderOut: { x: 37, y: 6 }, // 帆の 上への はしご
};
// 段: y0〜y1 床、下の はしに 手すり、その 下 2マスが 段の 正面
export const TIERS18C = [{ y0: 4, y1: 12, x0: 11, x1: 42 }, { y0: 16, y1: 28, x0: 4, x1: 49 }, { y0: 32, y1: 46, x0: 3, x1: 50 }];
export const STAIRS18C = [{ x: 25, y: 13, w: 3, h: 3 }, { x: 8, y: 29, w: 3, h: 3 }, { x: 43, y: 29, w: 3, h: 3 }];
export const SHAFTS18C = [{ x: 30, y: 19, w: 8, h: 6 }, { x: 4, y: 3, w: 6, h: 9 }, { x: 44, y: 3, w: 6, h: 9 }]; // 吹きぬけ（家が 上下する 所）
// 家: [絵, まん中 x, 足もと y, よこの マス, 名前]
export const HOUSES18C = [
  ['htowa', 26, 8, 7, 'towa'], ['hguest', 12, 37, 12, 'guest'], ['hhall', 41, 37, 11, 'hall'], ['hwin', 45, 21, 6, 'window'],
  ['hcab', 8, 21, 7], ['hbar', 16, 21, 5], ['hrnd', 23, 21, 6], ['hbow', 40, 21, 4],
];
// つるされて ゆっくり 上下する 家（絵だけ）: 吹きぬけの 中。z … 大きさ・a … 上下の はば（マス）・s … はやさ・r … 綱の 所
export const HUNG18C = [{ k: 'hbow', x: 34, y: 23.4, a: 1.5, s: 0.16, z: 0.86, r: [-20, 20] }, { k: 'hrnd', x: 7, y: 9.6, a: 1.8, s: 0.12, z: 0.9, r: [-38, 38] }, { k: 'hbar', x: 47, y: 10, a: 1.6, s: 0.14, z: 0.9, r: [-25, 25] }];
const DECO_T = [ // 置き物: [絵, x, y, よこの マス（0 … ふめる）]
  ['tlamp0', 21, 11, 1], ['tlamp1', 31, 11, 1], ['troll', 15, 6, 3], ['tspool', 18, 6, 1], ['troll', 14, 10, 3], ['tbench', 33, 8, 2], ['tpot0', 30, 8, 1], ['tpot1', 22, 8, 1], ['twind', 40, 9, 2], ['tladder', 37, 4, 1],
  ['tline', 12, 26, 5], ['tline', 19, 27, 5], ['tshoe', 8, 23, 0], ['tshoe', 23, 23, 0], ['tpot0', 12, 21, 1], ['tpot1', 19, 21, 1], ['tpot0', 42, 21, 1], ['tlamp0', 28, 18, 1], ['tlamp1', 28, 26, 1], ['tlamp0', 39, 26, 1], ['tbench', 44, 26, 2], ['twind', 31, 17, 2], ['tbuck', 6, 25, 1], ['tbroom', 48, 21, 1],
  ['tstall0', 19, 42, 4], ['tstall1', 33, 42, 4], ['tstall2', 19, 36, 4], ['tlamp0', 23, 45, 1], ['tlamp1', 29, 45, 1], ['tlamp1', 22, 34, 1], ['tlamp0', 30, 34, 1], ['tbench', 34, 36, 2], ['tbuck', 47, 37, 1], ['tpot0', 6, 37, 1], ['tpot1', 34, 37, 0], ['tshoe', 12, 40, 0], ['tline', 9, 44, 5], ['troll', 44, 44, 3], ['tspool', 47, 44, 1], ['tbroom', 5, 41, 1],
];
export const TOWN_ROWS18C = (() => {
  const W = 54, H = 50, g = grid(W, H, 'S'), P = TOWN_POS18C;
  for (const q of SHAFTS18C.slice(1)) fill(g, q.x, q.y, q.x + q.w - 1, q.y + q.h - 1, 'h');
  for (const t of TIERS18C) for (let y = t.y0; y <= t.y1; y++) { const a = Math.round(noise(y, 2251) * 1.6), b = Math.round(noise(y, 2253) * 1.6); fill(g, t.x0 + a, y, t.x1 - b, y, 'f', ['S', 'h']); }
  for (const t of TIERS18C.slice(0, 2)) { fill(g, t.x0, t.y1 + 1, t.x1, t.y1 + 1, 'r'); fill(g, t.x0, t.y1 + 2, t.x1, t.y1 + 3, 'v'); }
  { const q = SHAFTS18C[0]; fill(g, q.x, q.y, q.x + q.w - 1, q.y + q.h - 1, 'h'); fill(g, q.x - 1, q.y - 1, q.x + q.w, q.y - 1, 'r'); fill(g, q.x - 1, q.y + q.h, q.x + q.w, q.y + q.h, 'r'); fill(g, q.x - 1, q.y, q.x - 1, q.y + q.h - 1, 'r'); fill(g, q.x + q.w, q.y, q.x + q.w, q.y + q.h - 1, 'r'); }
  // しき布の 道: 家の 戸と 階段を つなぐ
  fill(g, 25, 9, 27, 12, 'm'); fill(g, 25, 16, 27, 27, 'm'); fill(g, 6, 24, 27, 25, 'm', ['f']); fill(g, 25, 27, 46, 28, 'm', ['f']); fill(g, 8, 25, 10, 28, 'm', ['f']); fill(g, 44, 22, 45, 28, 'm', ['f']); fill(g, 8, 32, 10, 40, 'm', ['f']); fill(g, 43, 32, 45, 34, 'm', ['f']); fill(g, 8, 39, 45, 40, 'm', ['f']); fill(g, 25, 39, 27, 47, 'm', ['f', 'S']);
  for (const q of STAIRS18C) fill(g, q.x, q.y, q.x + q.w - 1, q.y + q.h - 1, '=');
  for (const [, x, y, w, id] of HOUSES18C) { const a = x - Math.floor((w - 1) / 2); fill(g, a, y - 1, a + w - 1, y, 'o'); if (id) g[y][P[id].x] = 'd'; }
  for (const [, x, y, w] of DECO_T) for (let i = 0; i < w; i++) g[y][x - Math.floor((w - 1) / 2) + i] = 'o';
  put(g, [[P.ladder.x, P.ladder.y]], 'f'); put(g, [[P.south.x, P.south.y]], 'm');
  const S = g.map((r) => [...r]); for (let y = 1; y < H; y++) for (let x = 0; x < W; x++) if (S[y][x] === 'S' && [1, 2, 3].some((d) => S[y - d] && S[y - d][x] !== 'S')) g[y][x] = 'z'; // 手前（南）に 立つ 帆は 低い すそ（後ろの 物を かくさない）
  for (let x = 0; x < W; x++) for (const y of [48, 49]) if (g[y][x] === 'S') g[y][x] = 'z'; return toRows(g);
})();
const half = (w) => (w % 2 ? 0 : 0.5);
export const TOWN_SCENERY18C = [...HOUSES18C.map(([k, x, y, w]) => at(k, x + half(w), y)), ...DECO_T.map(([k, x, y, w]) => at(k, x + half(w || 1), y))];
// 家を つる 綱の つづき（白い 布の 空へ きえる。render/c18c-air.js）: [x, y（家の 足もと）]
const ROPE_AT = { htowa: [46], hguest: [86, 30], hhall: [76, 0], hwin: [38], hcab: [46], hbar: [25], hrnd: [38], hbow: [20] }; // 絵の 中の 綱の 所（まん中から 何ドット）
export const TOWN_LINES18C = HOUSES18C.flatMap(([k, x, y, w]) => ROPE_AT[k].flatMap((d) => (d ? [-d, d] : [0])).map((d) => [x + 0.5 + half(w) + d / 16, y + 0.84]));
const tiles = (rows, ch) => { const l = []; rows.forEach((r, y) => [...r].forEach((c, x) => { if (ch.includes(c)) l.push([x, y]); })); return l; };
export const TOWN_PRINTS18C = [
  { art: 'under18', mask: TOWN_ROWS18C, x: 26.5, y: 24.5, w: 54, h: 50, id: 't' },
  ...TIERS18C.slice(0, 2).map((t, i) => ({ art: 'tier18', x: (t.x0 + t.x1) / 2, y: t.y1 + 2.5, w: t.x1 - t.x0 + 1, h: 2, id: `t${i}`, seed: i })),
  ...STAIRS18C.map((q, i) => ({ art: 'stair18', x: q.x + (q.w - 1) / 2, y: q.y + (q.h - 1) / 2, w: q.w, h: q.h, id: `s${i}` })),
];

// ───── 帆の 上（48×44）─────  夜。ぬい目の 上は いつも 安全
//   PANELS18C … 張る・ゆるめる 面。tight が 真 ＝ はじめ 張って いる。reel … 巻き上げ機の 立つ 所（行ける 側に かならず ある）
export const SAIL_POS18C = [{ arrive: { x: 23, y: 40 }, south: { x: 23, y: 42 }, north: { x: 30, y: 2 }, back: { x: 30, y: 4 } }];
export const PANELS18C = [[
  { id: 1, ch: 'A', x: 6, y: 27, w: 13, h: 9, tight: false, reel: [{ x: 20, y: 34 }] },
  { id: 2, ch: 'B', x: 27, y: 22, w: 14, h: 9, tight: true, reel: [{ x: 25, y: 29 }] },
  { id: 3, ch: 'C', x: 9, y: 9, w: 14, h: 9, tight: false, reel: [{ x: 24, y: 19 }] },
]];
// ぬい目の 道（マスの 列。ここだけは 破れない・沈まない）
export const SEAMS18C = [[
  [[23, 43], [23, 36], [21, 32], [23, 26], [23, 20], [26, 15], [26, 9], [30, 6], [30, 1]], [[23, 36], [32, 35], [42, 33]], [[23, 20], [14, 21], [5, 23]], [[26, 15], [35, 16], [43, 14]], [[26, 9], [18, 6], [8, 5]],
]];
const TEARS18C = [[{ x: 34, y: 38, w: 3, h: 2 }, { x: 15, y: 24, w: 3, h: 2 }, { x: 37, y: 11, w: 3, h: 2 }]];
const HILLS = [[[4, 37, 9, 5], [38, 40, 9, 4], [2, 24, 4, 4], [44, 25, 5, 6], [31, 19, 5, 2.2], [3, 12, 4, 7], [44, 7, 5, 6], [17, 38, 3, 2.4], [38, 3, 5, 2.4], [14, 2, 9, 2]]];
const DECO_S = [[['smast', 29, 33, 1], ['smast', 8, 20, 1], ['smast', 33, 8, 1], ['slamp', 25, 40, 1], ['slamp', 32, 3, 1], ['sbask', 20, 40, 1], ['spile', 40, 20, 2]]];
export const SAIL_ROWS18C = PANELS18C.map((panels, n) => {
  const W = 48, H = 44, g = grid(W, H, 'y');
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const e = Math.min(x, W - 1 - x), v = Math.min(y, H - 1 - y); if (e >= 1 + noise(y, 2301 + n) * 2 && v >= (Math.abs(x - 23) < 2 && y > 20 ? 0 : 1 + noise(x, 2303 + n) * 1.4)) g[y][x] = 'n'; }
  for (const [cx, cy, rx, ry] of HILLS[n]) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (g[y][x] === 'n' && ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) g[y][x] = 'W';
  for (const p of panels) fill(g, p.x, p.y, p.x + p.w - 1, p.y + p.h - 1, p.ch, ['n', 'W']);
  for (const t of TEARS18C[n]) fill(g, t.x, t.y, t.x + t.w - 1, t.y + t.h - 1, 't', ['n', 'W']);
  for (const l of SEAMS18C[n]) for (let i = 1; i < l.length; i++) { const [a, b] = l[i - 1], [c, d] = l[i], k = Math.max(Math.abs(c - a), Math.abs(d - b)) * 2; for (let j = 0; j <= k; j++) { const x = Math.round(a + (c - a) * j / k), y = Math.round(b + (d - b) * j / k); for (const o of [0, 1]) { const X = Math.abs(d - b) > Math.abs(c - a) ? x + o : x, Y = Math.abs(d - b) > Math.abs(c - a) ? y : y + o; if (g[Y]?.[X] && g[Y][X] !== 'y') g[Y][X] = 's'; } } }
  const P = SAIL_POS18C[n]; for (const p of panels) put(g, p.reel.map((q) => [q.x, q.y]), 'o'); for (const [, x, y, w] of DECO_S[n]) for (let i = 0; i < w; i++) g[y][x + i] = 'o';
  put(g, [[P.south.x, P.south.y], [P.south.x + 1, P.south.y], [P.north.x, P.north.y], [P.arrive.x, P.arrive.y], [P.back.x, P.back.y]], 's'); return toRows(g);
});
export const TEARS_18C = TEARS18C;
export const SAIL_SCENERY18C = PANELS18C.map((l, n) => [...l.flatMap((p) => p.reel.flatMap((q) => [at('sreel0', q.x, q.y, { [p.tight ? 'flag' : 'not']: `@tn${p.id}` }), at('sreel1', q.x, q.y, { [p.tight ? 'not' : 'flag']: `@tn${p.id}` })])), ...DECO_S[n].map(([k, x, y, w]) => at(k, x + half(w), y))]);
// 絵: 布の 丘の 上（台の 上 up）・下の 面。張る 面は、'@tn<番号>' ＝ はじめと 反対に なって いる
const LAMPS18C = [[[10, 31, 5], [33, 27, 6], [16, 13, 6], [29, 40, 4], [38, 15, 4], [23, 23, 3.4], [40, 36, 4], [27, 5, 4], [6, 8, 3.4], [44, 22, 3]]]; // 下の 町の 灯（x, y, 大きさ）
const NAMES18C = [[['春風', 33, 13, -0.1, 2.6], ['大漁', 14, 36.4, 0.08, 2.4], ['二代目大漁', 34, 37.4, 0.03, 2], ['青い帆', 18, 23, -0.05, 1.8]]]; // 帆に のこる 船の 名前（うすく）
export const SAIL_PRINTS18C = SAIL_ROWS18C.map((m, n) => { const w = 48, h = 44, box = { x: (w - 1) / 2, y: (h - 1) / 2, w, h }, common = { lamps: LAMPS18C[n] };
  return [{ art: 'sail18', part: 'floor', mask: m, seams: SEAMS18C[n], names: NAMES18C[n], ...box, ...common, id: `f${n}` }, { art: 'sail18', part: 'hill', mask: m, ...box, ...common, up: 1.02, id: `h${n}` },
    ...PANELS18C[n].flatMap((p) => [true, false].map((tight) => ({ art: 'panel18', tight, ch: p.ch, mask: m.slice(p.y, p.y + p.h).map((r) => r.slice(p.x, p.x + p.w)), px: p.x, py: p.y, x: p.x + (p.w - 1) / 2, y: p.y + (p.h - 1) / 2, w: p.w, h: p.h, ...common, id: `p${n}.${p.id}.${+tight}`, [tight === p.tight ? 'not' : 'flag']: `@tn${p.id}` }))),
    ...TEARS18C[n].map((t, i) => ({ art: 'tear18', x: t.x + (t.w - 1) / 2, y: t.y + (t.h - 1) / 2, w: t.w + 1, h: t.h + 1, seed: n * 9 + i, id: `r${n}.${i}` }))]; });
