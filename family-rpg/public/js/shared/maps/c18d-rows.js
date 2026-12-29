// 第6部 第1章 第4幕の 地図の 形 その1: からの 巣の 森 1〜3階（物語の 係）※ ネタバレ注意。幹・うろは c18d-rooms.js（ここから まとめて 出す）
//   森: W 銀の 木の かべ / D 木の 間の おく / g こけ / f 羽の 地面 / r 道 / R 岩だな（段の さかい）/ w 白い 皮の 枝・k 黒い 皮の 枝（上がって いる 間は 岩だな。'@fw<番号>' で 下がる）/ P 止まり木 / c きしむ 枝の 下 / ~ 水 / n 水に 落ちた 巣の 道 / C 丸い 空き地 / o 物
//   段は 南が 低く、北が 高い。枝を 下げて 上へ、LEDGE（DROPS18D）で いつでも 下へ。文字の 表は c18d.js の LEG_N
import { grid, toRows, fill, put, disc } from './c16b-rows.js';
import { hash2 } from '../rng.js';
import { decoNests18 } from './c18d-nests.js';
export const q = (x, y) => ({ x, y }), it = (id, x, y, w = 1, o = {}) => ({ id, x, y, w, ...o }), at = (k, x, y, w = 1, o = {}) => ({ k, x: x + (w % 2 ? 0.5 : 1), y: y + 0.84, ...o });
export const nz = (x, s) => { const i = Math.floor(x / 4), u = x / 4 - i, a = u * u * (3 - 2 * u); return hash2(i, 1, s) * (1 - a) + hash2(i + 1, 1, s) * a; };
export const stand = (g, l, ch = 'o') => { for (const [, x, y, w = 1] of l) for (let i = 0; i < w; i++) g[y][x - Math.floor((w - 1) / 2) + i] = ch; }, art = (l) => l.map(([k, x, y, w = 1, o]) => at(k, x, y, w || 1, o));
export const line = (y, w = 44) => ({ x: 1, y, w, h: 1 }), rect = (x, y, w, h) => ({ x, y, w, h });

// ───── フウラの 重さ ─────  枝: c 色（w 白 ＝ フウラが 降りると もどる・k 黒 ＝ もどらない）/ 枝の マス x,y,w,h（よこ 2）/ perch 止まり木（フウラの とまる 所）/ call そこから 呼べる マス（上の 段からも）
const br = (id, map, c, x, y, h, perch, call, o = {}) => ({ id, map, c, x, y, w: 2, h, perch: q(...perch), call: call.map(([a, b]) => q(a, b)), ...o });
export const BRANCH18D = [
  br(1, 0, 'k', 22, 29, 3, [25, 33], [[25, 33], [26, 33]]),
  br(2, 0, 'w', 13, 16, 3, [16, 20], [[16, 20], [17, 20], [15, 15]]), br(3, 0, 'k', 30, 16, 3, [28, 20], [[28, 20], [27, 20]]),
  br(4, 1, 'w', 14, 29, 3, [11, 33], [[11, 33], [10, 33], [12, 28]]), br(5, 1, 'k', 17, 19, 3, [14, 23], [[14, 23], [13, 23]]),
  br(6, 2, 'k', 18, 36, 3, [15, 40], [[15, 40], [14, 40]]), br(7, 2, 'w', 32, 36, 3, [30, 40], [[30, 40], [29, 40], [34, 35]]),
];
// 段から 下りる 所（ふむと 下の 段へ。いつでも・フウラが いなくても）
export const DROPS18D = [
  [{ ...rect(10, 15, 2, 1), to: q(10, 21) }, { ...rect(34, 15, 2, 1), to: q(34, 20) }, { ...rect(14, 28, 2, 1), to: q(14, 33) }],
  [{ ...rect(10, 28, 1, 1), to: q(9, 34) }, { ...rect(28, 18, 2, 1), to: q(27, 33) }],
  [{ ...rect(36, 35, 1, 1), to: q(36, 41) }, { ...rect(12, 35, 2, 1), to: q(12, 41) }],
];
// 落ちる 巣（きしむ 枝の 下。きまりは shared/c18d-rules.js の fallAt）
export const FALLS18D = [
  [rect(25, 11, 3, 2), rect(33, 7, 3, 2)], [rect(20, 12, 3, 2), rect(30, 10, 3, 2), rect(11, 13, 3, 2)], [rect(20, 31, 3, 2), rect(27, 27, 3, 2)],
];
export const RAFT18D = { ...rect(31, 37, 3, 2), step: rect(28, 36, 3, 4), chest: q(36, 37) }; // 2階: 水の 上へ 巣が 落ちて、道に なる
export const NEST_POS18D = [
  { arrive: q(23, 42), south: [22, 23, 24].map((x) => q(x, 45)), north: [29, 30, 31].map((x) => q(x, 0)), back: q(30, 3), start: q(23, 39), towa: q(19, 37), haruka: q(27, 38), two: rect(8, 21, 30, 1), eda: rect(21, 12, 18, 1), perch: rect(21, 32, 9, 3), edaTo: q(23, 13) },
  { arrive: q(23, 42), south: [22, 23, 24].map((x) => q(x, 45)), north: [22, 23, 24].map((x) => q(x, 0)), back: q(23, 3), rest: q(20, 38), towa: q(24, 36), seats: q(17, 36), side: q(33, 14), seatTrig: rect(8, 37, 23, 1), kuro: q(9, 34) },
  { arrive: q(20, 48), south: [19, 20, 21].map((x) => q(x, 51)), north: [33, 34].map((x) => q(x, 5)), back: q(31, 7), boss: q(23, 23), bossStart: q(23, 28), bossTrig: line(29), towa: q(28, 30), pass: line(17), nest: q(23, 5), nestStart: q(23, 13), trig: line(14) },
];
export const NEST_CHESTS18D = [[[9, 38], [16, 12]], [[36, 37], [18, 24], [36, 11]], [[36, 31], [11, 27]]];
// 置き物: [絵, x, y, よこの マス（0 … ふめる）, 印]
const tr = (l) => l.map(([x, y], i) => [`dtree${(x + y + i) % 3}`, x, y, 1]);
const K = (n) => ['dperch', BRANCH18D[n - 1].perch.x, BRANCH18D[n - 1].perch.y, 0], AFTER = 'c18d_nest', KARI = 'c18d_kari';
const DECO_N = [
  [...tr([[14, 36], [31, 36], [12, 24], [22, 22], [35, 23], [24, 7], [37, 12], [17, 40], [30, 40]]), ['dnest0', 20, 35, 1], ['dnest1', 29, 34, 1], ['dnestt', 34, 39, 1], ['dnestw', 11, 35, 1], ['dnest0', 25, 22, 1], ['dnest2', 18, 23, 3], ['dnest1', 32, 24, 1], ['dnest0', 11, 13, 1], ['dnest2', 27, 7, 3], ['dbare', 36, 10, 1], K(1), K(2), K(3)],
  [...tr([[14, 41], [30, 33], [26, 34], [12, 24], [20, 26], [24, 9], [14, 10], [35, 14], [27, 15], [32, 7]]), ['dseat', 16, 36, 1], ['dseat', 17, 36, 1], ['dseat', 18, 36, 1], ['dseat', 19, 36, 1], ['dnestk', 21, 34, 1], ['dcup', 13, 38, 1], ['dnestt', 28, 34, 1], ['dnests', 16, 13, 1], ['dnestr', 26, 10, 1], ['dold', 10, 10, 2], ['dbare', 18, 9, 1], ['dnest1', 10, 26, 1], ['dnest2', 33, 16, 3], ['dnesth', 29, 13, 1], K(4), K(5)],
  [...tr([[13, 46], [28, 46], [26, 41], [12, 30], [34, 26], [15, 24], [16, 10], [30, 10], [33, 31], [31, 33]]), ['dnest1', 24, 43, 1], ['dnest0', 11, 43, 1], ['dnest3', 23, 22, 5], ['dnest0', 28, 25, 1], ['dnestk', 14, 26, 1], ['dfnest', 23, 4, 5], ['dnest2', 33, 43, 3], K(6), K(7)],
].map((l, n) => [...l, ...decoNests18(n), ...['dfall0', 'dfall1', 'dfall2', ...[1, 2, 3, 4, 5, 6, 7].map((i) => `dlost${i}`)].map((k) => [k, 2, 2, 0, { flag: '@never18' }])]); // @never18 … 置き物の 絵の 表に だけ（落ちる 巣・背負った 巣。client/c18d-play.js が 出す）
export const NEST_ITEMS18D = [
  [it('low', 20, 35), it('tea', 25, 22), it('tub', 29, 34), it('pot', 34, 39), it('two', 11, 35), it('trunk', 14, 36), it('ato', 36, 10), it('hane', 28, 36, 1, { foot: 1 })],
  [it('seat', 16, 36, 1, {}), it('seat', 18, 36), it('mud', 21, 34), it('cup', 13, 38), it('thread', 28, 34), it('shine', 16, 13), it('red', 26, 10), it('none', 18, 9), it('old', 10, 10, 2), it('bone', 28, 38, 1, { foot: 1 }), it('kisi', 23, 13, 1, { foot: 1 })],
  [it('three', 23, 22, 5, { flag: KARI }), it('kuro', 28, 25, 1, { flag: KARI }), it('orita', 25, 25, 1, { flag: KARI, foot: 1 }), it('fnest', 23, 4, 5, { flag: AFTER }), it('kara', 19, 7, 1, { flag: AFTER, foot: 1 }), it('clear', 27, 11, 1, { foot: 1 })],
];
const W = 46, wob = (y, s, n = 2) => Math.round(nz(y, s) * n);
// 段: [y0, y1, x0, x1]（はしは 少し ゆれる）・さかい [y0, y1]
const TERR = [
  { h: 46, land: [[32, 42, 7, 38], [19, 28, 7, 38], [11, 15, 8, 18], [4, 15, 21, 38]], crag: [[29, 31, 8, 37], [16, 18, 9, 37]], path: [[22, 32, 24, 45], [22, 26, 24, 28], [14, 24, 30, 25], [13, 19, 14, 24], [30, 19, 31, 24], [24, 12, 32, 13], [29, 0, 31, 13]] },
  { h: 46, land: [[32, 43, 7, 38], [22, 28, 9, 20], [5, 18, 8, 38]], crag: [[29, 31, 8, 37], [19, 21, 9, 37]], path: [[22, 34, 24, 45], [13, 34, 24, 35], [14, 25, 18, 26], [17, 14, 18, 18], [17, 13, 32, 14], [22, 0, 24, 13]] },
  { h: 52, land: [[39, 49, 8, 37], [21, 35, 9, 29], [29, 35, 32, 38], [14, 20, 20, 26]], crag: [[36, 38, 9, 37]], path: [[19, 41, 21, 51], [18, 39, 32, 40], [18, 28, 19, 35], [18, 28, 24, 29], [22, 12, 24, 30]] },
];
export const NEST_ROWS18D = TERR.map((t, n) => {
  const g = grid(W, t.h, 'W'); for (let y = 0; y < t.h; y++) for (let x = 0; x < W; x++) if ((x < 4 || x > W - 5) && hash2(x, y, 2371 + n) < 0.7) g[y][x] = 'D';
  for (const [y0, y1, x0, x1] of t.land) for (let y = y0; y <= y1; y++) fill(g, x0 + wob(y, 2375 + n), y, x1 - wob(y, 2379 + n), y, 'g');
  for (const [y0, y1, x0, x1] of t.crag) fill(g, x0, y0, x1, y1, 'R');
  if (n === 2) { disc(g, 23, 8, 11, 7, 'C'); fill(g, 22, 13, 24, 20, 'g', ['W', 'D']); fill(g, 31, 6, 34, 8, 'C'); fill(g, 33, 5, 34, 5, 'C'); }
  for (const [x0, y0, x1, y1] of t.path) fill(g, x0, y0, x1, y1, 'r', n === 2 ? ['W', 'D', 'g'] : ['W', 'D', 'g']);
  for (let y = 0; y < t.h; y++) for (let x = 0; x < W; x++) if (g[y][x] === 'g' && nz(x + y * 0.7, 2383 + n) + nz(y * 1.3, 2387 + n) > 1.12) g[y][x] = 'f';
  for (const b of BRANCH18D.filter((v) => v.map === n)) fill(g, b.x, b.y, b.x + 1, b.y + b.h - 1, b.c);
  if (n === 1) { fill(g, 31, 34, 33, 41, '~'); fill(g, 34, 33, 38, 33, 'W'); fill(g, 31, 33, 38, 33, 'W'); fill(g, 31, 42, 38, 43, 'W'); fill(g, 34, 34, 37, 41, 'g'); fill(g, 31, 37, 33, 38, 'n'); }
  for (const f of FALLS18D[n]) fill(g, f.x, f.y, f.x + f.w - 1, f.y + f.h - 1, 'c', ['g', 'f', 'r']);
  stand(g, DECO_N[n].filter((d) => d[3] !== 0)); for (const b of BRANCH18D.filter((v) => v.map === n)) put(g, [[b.perch.x, b.perch.y]], 'P'); return toRows(g);
});
// 枝の 絵: 上（0）・下がった（1）。フウラが とまって いる 絵は 人の 絵（c18a_fuura_eda）
export const NEST_SCENERY18D = DECO_N.map((l, n) => [...BRANCH18D.filter((b) => b.map === n).flatMap((b) => [0, 1].map((v) => at(`d${b.c === 'w' ? 'w' : 'b'}br${v}`, b.x, b.y + b.h - 1, 2, { [v ? 'flag' : 'not']: `@fw${b.id}` }))), ...art(l)]);
export const NEST_PRINTS18D = [[], [], [{ art: 'nestring18', x: 23, y: 8, w: 24, h: 15, id: 'ring' }]];
// 前を 歩く フウラの 道（南 → 北。world/c18d-play.js）。森の 段は くちばしと 足で 登る。歩ける 所と 枝の 上だけを 通す: test/c18d-lead.test.js
export const LEAD18D = [
  [[23, 40], [23, 25], [29, 22], [31, 15], [30, 12], [30, 3]],
  [[23, 41], [23, 35], [15, 34], [15, 27], [15, 24], [17, 22], [18, 17], [21, 14], [23, 11], [23, 3]],
  [[20, 47], [20, 42], [19, 40], [19, 34], [20, 30], [23, 31]],
];
export const LEAD2_18D = [[23, 26], [26, 23], [26, 21], [23, 20], [23, 15]]; // 3階: 借り巣の 後（まん中の 巣は よけて 通る）
export * from './c18d-rooms.js';
