// 第6部 第1章 第3幕の 地図の 形（土地の 係）※ ネタバレ注意
//   *_POS18C の 名前（arrive・south・north・back・ladder…）は 台本が 使うので、形を かえても のこす。文字の 表は c18c.js の LEG
//   町: S 帆の かべ（空に つづく 白い 布）/ z 帆の すそ（低い）/ h 吹きぬけ（下の 段の 屋根と 灯が 見える）/ f 板の 床 / m しき布の 道 / r 手すり / v 段の 正面 / = 段を 下りる 階段 / o 家・物 / k 綱倉の 床の 戸
//   帆の 上: y 夜の 空（帆の 外）/ W 布の 丘 / H 丘の 上の 歩ける 高い 所 / O そこの 物 / n 布 / s ぬい目（いつも 安全な 道）/ A〜D 張る・ゆるめる 面 / t 破れ目 / o 物
import { grid, toRows, fill, put } from './c16b-rows.js';
import { hash2 } from '../rng.js';
const R = (x, y, s) => hash2(x, y, s), noise = (x, s) => { const i = Math.floor(x / 4), u = x / 4 - i, a = u * u * (3 - 2 * u); return R(i, 1, s) * (1 - a) + R(i + 1, 1, s) * a; };
const at = (k, x, y, o = {}) => ({ k, x: x + 0.5, y: y + 0.84, ...o });

// ───── 帆の 下の 町（54×50。北ほど 上の 段）─────
export const TOWN_POS18C = {
  arrive: { x: 26, y: 45 }, south: { x: 26, y: 48 }, back: { x: 26, y: 46 }, square: { x: 26, y: 41 }, // しおり場から
  towa: { x: 26, y: 9 }, guest: { x: 12, y: 38 }, hall: { x: 41, y: 38 }, window: { x: 45, y: 22 }, // 戸の 前（家の 戸は 1つ 北）
  hold: { x: 47, y: 41 }, // 綱倉の 床の 戸（1段目）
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
  ['tlamp0', 21, 11, 1], ['tlamp1', 31, 11, 1], ['troll', 15, 6, 3], ['tspool', 18, 6, 1], ['troll', 14, 10, 3], ['tbench', 33, 8, 2], ['tpot0', 30, 8, 1], ['tpot1', 22, 8, 1], ['tbell', 40, 8, 1], ['tladder', 37, 4, 1],
  ['tline', 12, 26, 5], ['tline', 19, 27, 5], ['tshoe', 8, 23, 0], ['tshoe', 23, 23, 0], ['tpot0', 12, 21, 1], ['tpot1', 19, 21, 1], ['tpot0', 42, 21, 1], ['tlamp0', 28, 18, 1], ['tlamp1', 28, 26, 1], ['tlamp0', 39, 26, 1], ['tbench', 44, 26, 2], ['tclock', 31, 17, 1], ['twind', 36, 17, 2], ['tbroom', 16, 26, 1], ['tbuck', 6, 25, 1], ['tbroom', 48, 21, 1],
  ['tstall0', 19, 42, 4], ['tstall1', 33, 42, 4], ['tstall2', 19, 36, 4], ['tlamp0', 23, 45, 1], ['tlamp1', 29, 45, 1], ['tlamp1', 22, 34, 1], ['tlamp0', 30, 34, 1], ['tbench', 34, 36, 2], ['tbuck', 47, 37, 1], ['tpot0', 6, 37, 1], ['tpot1', 34, 37, 0], ['tshoe', 12, 40, 0], ['tline', 9, 44, 5], ['twind', 12, 34, 2], ['troll', 44, 44, 3], ['tboard', 47, 44, 1], ['tcoil', 49, 42, 1], ['tcoil', 45, 41, 1], ['tbroom', 5, 41, 1],
];
// 調べる 物（id が 台本 c18c_x_<id>）。どれも 上の 家・置き物の 所
const it = (id, x, y, w = 1, o = {}) => ({ id, x, y, w, ...o }), q = (x, y) => ({ x, y });
export const TOWN_ITEMS18C = [
  it('stall', 20, 42), it('beans', 34, 42), it('oil', 12, 34, 2), it('board', 47, 44), it('rope', 49, 42), // 1段目
  it('round', 21, 21), it('wash', 12, 26, 3), it('stick', 16, 26), it('sign', 39, 37), it('post', 28, 26), it('clock', 31, 17), it('win', 43, 21), it('narabi', 8, 21), // 2段目
  it('ladder', 37, 4), it('bell', 40, 8), // 3段目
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
  put(g, [[P.ladder.x, P.ladder.y]], 'f'); put(g, [[P.south.x, P.south.y]], 'm'); put(g, [[P.hold.x, P.hold.y]], 'k');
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


// ───── 帆の 上 1〜3階（48×44）─────  夜。ぬい目の 上は いつも 安全
//   PANELS18C … 張る・ゆるめる 面（id は 3つの 階を 通して 1〜9）。tight が 真 ＝ はじめ 張って いる・'@tn<id>' ＝ はじめと 反対
//     reel 巻き上げ機（行ける 側に かならず ある）・hop 張って いる 時に はずむ 所 → to 高い 所・pit ゆるんで いる 時の 底・chest 底の 宝
//   DROPS18C … 高い 所から、いつでも 下の ぬい目へ おりる 所・TEARS18C … 破れ目（back ＝ 落ちた 人が 着く 下の 階の ぬい目の 上）
const sail = (o = {}) => ({ arrive: q(23, 40), south: q(23, 42), north: q(30, 2), back: q(30, 4), ...o }), line = (y) => ({ x: 1, y, w: 46, h: 1 });
export const SAIL_POS18C = [
  sail({ names: [line(33), line(24), line(12)] }), sail({ names: [line(33)], tsugi: q(27, 20), shop: q(25, 22) }), sail({ boss: q(26, 14), bossStart: q(26, 19), bossTrig: line(21) }),
];
const pane = (id, x, y, w, h, tight, reel, o = {}) => ({ id, ch: 'ABC'[(id - 1) % 3], x, y, w, h, tight, reel: reel.map(([a, b]) => q(a, b)), ...o }), hop = (x, y, w, h, a, b) => [{ x, y, w, h, to: q(a, b) }], pit = (x, y, chest = true) => ({ pit: q(x, y), ...(chest ? { chest: q(x, y - 1) } : {}) });
export const PANELS18C = [
  [pane(1, 6, 27, 13, 9, false, [[20, 34]], { hop: hop(7, 33, 3, 2, 6, 39), pit: q(12, 31) }), pane(2, 27, 22, 14, 9, true, [[25, 29]], { hop: hop(32, 22, 3, 2, 32, 19), ...pit(34, 27) }), pane(3, 9, 9, 14, 9, true, [[21, 19]], { hop: hop(9, 12, 2, 3, 5, 12), ...pit(16, 14) })],
  [pane(4, 6, 25, 13, 9, false, [[20, 33]], { hop: hop(8, 25, 3, 2, 7, 22), pit: q(12, 29) }), pane(5, 5, 10, 13, 9, true, [[9, 21]], { hop: hop(8, 10, 3, 2, 9, 6), ...pit(11, 15) }), pane(6, 30, 17, 13, 9, false, [[29, 27]], { hop: hop(38, 17, 3, 2, 39, 9), ...pit(36, 22) })],
  [pane(7, 6, 27, 13, 8, false, [[20, 32]], { hop: hop(10, 27, 3, 2, 10, 24), pit: q(12, 31) }), pane(8, 30, 32, 13, 8, true, [[28, 34]], { hop: hop(36, 32, 3, 2, 39, 25), ...pit(36, 36) }), pane(9, 33, 5, 12, 8, false, [[31, 12]], pit(39, 9))],
];
export const DROPS18C = [
  [{ x: 9, y: 39, w: 1, h: 2, to: q(13, 40) }, { x: 34, y: 18, w: 2, h: 1, to: q(35, 16) }, { x: 5, y: 9, w: 2, h: 1, to: q(9, 6) }],
  [{ x: 10, y: 22, w: 1, h: 1, to: q(15, 22) }, { x: 11, y: 5, w: 1, h: 2, to: q(24, 8) }, { x: 37, y: 9, w: 1, h: 2, to: q(37, 14) }],
  [{ x: 14, y: 23, w: 1, h: 2, to: q(26, 25) }, { x: 41, y: 26, w: 2, h: 1, to: q(41, 29) }],
];
const HIGH = [[[4, 38, 9, 40], [30, 18, 35, 19], [4, 9, 6, 13]], [[5, 21, 10, 22], [6, 5, 11, 6], [37, 9, 41, 10]], [[8, 23, 14, 24], [36, 24, 42, 26]]]; // 高い 所（x0, y0, x1, y1）。まわり 1マスは 丘
// ぬい目の 道（マスの 列。ここだけは 破れない・沈まない）
export const SEAMS18C = [
  [[[23, 43], [23, 36], [21, 32], [23, 26], [23, 20], [26, 15], [26, 9], [30, 6], [30, 1]], [[23, 36], [32, 35], [42, 33]], [[23, 39], [18, 40], [12, 40]], [[23, 20], [14, 21], [5, 23]], [[26, 15], [35, 16], [43, 14]], [[26, 9], [18, 6], [8, 5]]],
  [[[23, 43], [23, 35], [27, 30], [27, 21], [22, 15], [24, 8], [30, 5], [30, 1]], [[27, 30], [35, 32], [42, 31]], [[27, 21], [20, 22], [14, 22]], [[22, 15], [30, 13], [39, 14]], [[23, 39], [14, 38], [6, 39]]],
  [[[23, 43], [23, 34], [26, 28], [26, 20], [26, 9], [30, 6], [30, 1]], [[23, 38], [14, 38], [6, 40]], [[26, 28], [34, 30], [42, 29]], [[26, 20], [34, 18], [42, 19]], [[26, 18], [16, 17], [8, 15]]],
];
const tear = (n, x, y, a, b) => ({ x, y, w: 3, h: 2, back: n ? q(a, b) : { map: 'town', ...TOWN_POS18C.ladderOut } });
export const TEARS18C = [[tear(0, 34, 38), tear(0, 15, 24), tear(0, 37, 11)], [tear(1, 35, 36, 33, 35), tear(1, 15, 34, 18, 40), tear(1, 31, 9, 30, 15)], [tear(2, 9, 19, 18, 22), tear(2, 32, 23, 33, 32), tear(2, 15, 10, 23, 12), tear(2, 10, 36, 14, 38)]];
const HILLS = [
  [[38, 40, 9, 4], [44, 25, 5, 6], [44, 7, 5, 6], [2, 18, 3, 3], [38, 3, 5, 2.4], [14, 2, 9, 2]],
  [[41, 40, 7, 4], [3, 34, 4, 3], [45, 24, 3, 6], [14, 2, 8, 2], [3, 15, 3, 5], [31, 40, 4, 3], [43, 3, 5, 3]],
  [[43, 41, 6, 3], [3, 33, 3.4, 4], [45, 22, 4, 3], [7, 8, 7, 5], [20, 3, 5, 2.6], [4, 20, 4, 3]],
];
const DECO_S = [ // [絵, x, y, よこの マス, 印]
  [['smast', 29, 33, 1], ['smast', 8, 20, 1], ['smast', 33, 8, 1], ['slamp', 25, 40, 1], ['slamp', 32, 3, 1], ['sbask', 20, 41, 1], ['spile', 41, 20, 2], ['tbroom', 26, 38, 1]],
  [['smast', 21, 28, 1], ['smast', 26, 12, 1], ['slamp', 25, 41, 1], ['slamp', 32, 3, 1], ['spile', 38, 28, 2], ['sbask', 24, 19, 1], ['sday', 29, 20, 1]],
  [['smast', 19, 25, 1], ['smast', 31, 26, 1], ['slamp', 25, 41, 1], ['slamp', 32, 3, 1], ['spile', 15, 12, 2], ['smast', 36, 15, 1]],
];
export const SAIL_ITEMS18C = [
  [it('name', 15, 37), it('below', 30, 40), it('sbroom', 26, 38)], [it('today', 29, 20), it('patch', 16, 36), it('reel', 29, 27)], [it('thin', 27, 40), it('powder', 26, 12, 1, { flag: 'c18c_moth' })],
];
export const SAIL_CHESTS18C = [[[6, 40], [34, 26], [16, 13]], [[7, 5], [11, 14], [36, 21]], [[38, 24], [36, 35], [39, 8]]];
export const SAIL_ROWS18C = PANELS18C.map((panels, n) => {
  const W = 48, H = 44, g = grid(W, H, 'y');
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const e = Math.min(x, W - 1 - x), v = Math.min(y, H - 1 - y); if (e >= 1 + noise(y, 2301 + n) * 2 && v >= (Math.abs(x - 23) < 2 && y > 20 ? 0 : 1 + noise(x, 2303 + n) * 1.4)) g[y][x] = 'n'; }
  for (const [cx, cy, rx, ry] of HILLS[n]) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (g[y][x] === 'n' && ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) g[y][x] = 'W';
  for (const p of panels) fill(g, p.x, p.y, p.x + p.w - 1, p.y + p.h - 1, p.ch, ['n', 'W']);
  for (const t of TEARS18C[n]) fill(g, t.x, t.y, t.x + t.w - 1, t.y + t.h - 1, 't', ['n', 'W']);
  for (const l of SEAMS18C[n]) for (let i = 1; i < l.length; i++) { const [a, b] = l[i - 1], [c, d] = l[i], k = Math.max(Math.abs(c - a), Math.abs(d - b)) * 2; for (let j = 0; j <= k; j++) { const x = Math.round(a + (c - a) * j / k), y = Math.round(b + (d - b) * j / k); for (const o of [0, 1]) { const X = Math.abs(d - b) > Math.abs(c - a) ? x + o : x, Y = Math.abs(d - b) > Math.abs(c - a) ? y : y + o; if (g[Y]?.[X] && g[Y][X] !== 'y') g[Y][X] = 's'; } } }
  for (const [a, b, c, d] of HIGH[n]) { fill(g, a - 1, b - 1, c + 1, d + 1, 'W', ['n', 'W', 'y']); fill(g, a, b, c, d, 'H'); }
  const P = SAIL_POS18C[n]; for (const p of panels) for (const r of p.reel) g[r.y][r.x] = g[r.y][r.x] === 'H' ? 'O' : 'o'; for (const [, x, y, w] of DECO_S[n]) for (let i = 0; i < w; i++) g[y][x + i] = 'o';
  put(g, [[P.south.x, P.south.y], [P.south.x + 1, P.south.y], [P.north.x, P.north.y], [P.arrive.x, P.arrive.y], [P.back.x, P.back.y]], 's'); return toRows(g);
});
export const SAIL_SCENERY18C = PANELS18C.map((l, n) => [...l.flatMap((p) => p.reel.flatMap((r) => { const up = SAIL_ROWS18C[n][r.y][r.x] === 'O' ? { up: 1 } : {}; return [at('sreel0', r.x, r.y, { ...up, [p.tight ? 'flag' : 'not']: `@tn${p.id}` }), at('sreel1', r.x, r.y, { ...up, [p.tight ? 'not' : 'flag']: `@tn${p.id}` })]; })), ...DECO_S[n].map(([k, x, y, w]) => at(k, x + half(w), y))]);
// 絵: 布の 丘の 上（台の 上 up）・下の 面。張る 面は、'@tn<番号>' ＝ はじめと 反対に なって いる
const LAMPS18C = [ // 下の 町の 灯（x, y, 大きさ）
  [[10, 31, 5], [33, 27, 6], [16, 13, 6], [29, 40, 4], [38, 15, 4], [23, 23, 3.4], [40, 36, 4], [27, 5, 4], [6, 8, 3.4], [44, 22, 3]],
  [[12, 29, 5], [36, 21, 5], [11, 14, 5], [30, 36, 4], [24, 11, 3.4], [40, 12, 3.4], [22, 25, 3], [8, 41, 3.4]], [[12, 31, 4.4], [36, 36, 4.4], [39, 8, 4.4], [26, 14, 4], [20, 40, 3], [44, 27, 2.6]],
];
const NAMES18C = [ // 帆に のこる 船の 名前（うすく）
  [['春風', 33, 13, -0.1, 2.6], ['大漁', 14, 37.6, 0.06, 2.2], ['二代目大漁', 34, 37.4, 0.03, 2], ['青い帆', 18, 23, -0.05, 1.8]],
  [['福丸', 34, 28.6, -0.04, 2], ['名なし', 17, 36, 0.05, 1.7], ['明け六つ', 33, 11, 0.04, 1.8]], [['宝丸', 32, 21, -0.05, 2.2], ['二人船', 16, 21, 0.05, 1.8], ['八重', 22, 40.6, 0, 1.6]],
], COVERS18C = [[], [[17, 36, 6.4, 2.3, 0.05]], []];
export const SAIL_PRINTS18C = SAIL_ROWS18C.map((m, n) => { const w = 48, h = 44, box = { x: (w - 1) / 2, y: (h - 1) / 2, w, h }, common = { lamps: LAMPS18C[n] };
  return [{ art: 'sail18', part: 'floor', mask: m, seams: SEAMS18C[n], names: NAMES18C[n], covers: COVERS18C[n], ...box, ...common, id: `f${n}` }, { art: 'sail18', part: 'hill', mask: m, drops: DROPS18C[n], ...box, ...common, up: 1.02, id: `h${n}` },
    ...PANELS18C[n].flatMap((p) => [true, false].map((tight) => ({ art: 'panel18', tight, ch: p.ch, hop: p.hop, mask: m.slice(p.y, p.y + p.h).map((r) => r.slice(p.x, p.x + p.w)), px: p.x, py: p.y, x: p.x + (p.w - 1) / 2, y: p.y + (p.h - 1) / 2, w: p.w, h: p.h, ...common, id: `p${n}.${p.id}.${+tight}`, [tight === p.tight ? 'not' : 'flag']: `@tn${p.id}` }))),
    ...TEARS18C[n].map((t, i) => ({ art: 'tear18', x: t.x + (t.w - 1) / 2, y: t.y + (t.h - 1) / 2, w: t.w + 1, h: t.h + 1, seed: n * 9 + i, id: `r${n}.${i}` }))]; });

// ★ ここから 下は、まだ かりの 四角い 部屋（見本の あとで、同じ 名前の まま 作る）
const room = (w, h) => Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => (x && y && x < w - 1 && y < h - 1 ? 'f' : '#')).join(''));
// ───── しおり場 ─────  chairs … いすの 列（11。左から）
export const EDGE_ROWS18C = room(44, 30);
export const EDGE_POS18C = { arrive: q(22, 25), south: q(22, 28), north: q(22, 1), back: q(22, 3), stand: q(22, 5), chairs: { x: 12, y: 14, n: 11, dx: 2 }, seto: q(22, 9), rest: q(33, 8) };
export const EDGE_ITEMS18C = [it('stone', 7, 12, 3), it('broom', 19, 4), it('sand', 25, 4)];
// ───── 家の 中 ─────
export const TOWA_ROWS18C = room(18, 14), TOWA_POS18C = { arrive: q(9, 11), south: q(9, 12), towa: q(9, 5), table: q(5, 7), seto: q(13, 9) };
export const TOWA_ITEMS18C = [it('bowls', 4, 6, 2), it('sail', 9, 3, 3), it('pins', 12, 4), it('spool', 14, 4), it('stove', 3, 3)];
export const GUEST_ROWS18C = room(40, 18), GUEST_POS18C = { arrive: q(20, 15), south: q(20, 16), ring: q(20, 9), kanna: q(8, 6), yonaga: q(34, 12), sawara: q(29, 6), wall: q(16, 13) };
export const GUEST_ITEMS18C = [it('nails', 16, 2, 9), it('kanna', 7, 4, 2), it('pods', 14, 9)];
export const HALL_ROWS18C = room(24, 16), HALL_POS18C = { arrive: q(12, 13), south: q(12, 14), pan: q(12, 4) };
export const HALL_ITEMS18C = [it('pan', 12, 3, 3)];
export const WIN_ROWS18C = room(14, 12), WIN_POS18C = { arrive: q(7, 9), south: q(7, 10), desk: q(7, 5), window: q(10, 2) };
export const WIN_ITEMS18C = [it('desk', 7, 4, 2)];
// ───── 綱倉の 床下（魔物が 出る）─────
export const HOLD_ROWS18C = room(32, 26), HOLD_POS18C = { arrive: q(16, 21), south: q(16, 23) };
export const HOLD_CHESTS18C = [[5, 4], [26, 6]];
export const TOP_ROWS18C = room(40, 32), TOP_POS18C = { arrive: q(20, 28), south: q(20, 30), tear: { x: 20, y: 10, w: 9 }, haruka: q(20, 11), towa: q(18, 12), start: q(20, 16), line: { x: 1, y: 19, w: 38, h: 1 } };
export const TOP_ITEMS18C = [it('seam', 20, 9, 3, { flag: 'c18c_tear' }), it('needle', 17, 10, 1, { flag: 'c18c_tear' })];
// 第2幕の 地図との つなぎ目（かりの 所。土地の 係が 決め直して よい）: 船団 3階の 奥、町側の 道
export const TOWN_GATE18C = q(8, 1), TOWN_BACK18C = q(9, 2);
