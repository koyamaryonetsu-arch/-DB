// 第6部 第2章 第1幕「根の海」の 地図の 形の 下じき（物語の 係）※ ネタバレ注意（docs/part6/serifu-c19a.txt）
//   ここに ある のは 骨組み: 歩ける 所・しかけの 場所・人と 場面の 立つ 所。置き物・ゆれる ふち・床の 絵は 絵の 係が 足す（しかけの マスと 道は うごかさない。うごかしたら test/c19a-base.test.js）
//   共通の 字: W かべ（森・岩）/ . 地面 / p 道 / ~ 水 / R 段・岩 / o 置き物（通れない）/ k 舟着きの 板
//   種の 島: s 砂 / F 花壇（通れない）/ S 土 / C 根の 穴の 広場　雨の 島: = 石段 / T いつも 水の 水路 / + 分かれ道 / a〜d 水が あったり 干上がったり する 水路 / D 葉の 舟の 乗り場（立てる。舟は 1つ 先の 水に）
//   根の 海: ~ こげる 水 / m もや（中へ 入ると むきが もどる）/ I 島（上がれない）/ r 水の 上に 出た 根
import { grid, toRows, fill, put, disc } from './c16b-rows.js';
import { C19A_MAP as M } from './c19a-flags.js';

const q = (x, y) => ({ x, y }), rect = (x, y, w, h) => ({ x, y, w, h }), row = (x0, x1, y) => Array.from({ length: x1 - x0 + 1 }, (_, i) => q(x0 + i, y));
const box = (g, r, ch) => fill(g, r.x, r.y, r.x + r.w - 1, r.y + r.h - 1, ch);
const path = (...pts) => { const o = []; for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, d] = pts[i], n = Math.max(Math.abs(c - a), Math.abs(d - b)); for (let k = i === 1 ? 0 : 1; k <= n; k++) o.push([a + Math.sign(c - a) * k, b + Math.sign(d - b) * k]); } return o; };
export const SOLID19 = 'W~RoFTabcd+mIr'; // しかけが 開けない かぎり 通れない 字

// ═════════════ 船着き場（26×20）═════════════
export const DOCK_POS19 = { arrive: q(12, 4), up: row(12, 13, 2), kuga: q(9, 11), haruka: q(13, 13), boat: rect(12, 15, 2, 2), start: q(12, 10), water: q(16, 9) };
const DOCK = (() => { const g = grid(26, 20, 'W'); fill(g, 11, 2, 14, 8, 'p'); fill(g, 7, 9, 18, 13, '.'); fill(g, 6, 14, 19, 19, '~'); fill(g, 12, 14, 13, 14, 'k'); fill(g, 4, 9, 6, 19, 'r'); fill(g, 19, 9, 21, 19, 'r'); return toRows(g); })();

// ═════════════ 根の 海（96×72）═════════════  船着き場は 南。種の 島は 東・雨の 島は 西。もやの 向こうに あと 2つ（北）
export const SEA_POS19 = { arrive: q(47, 64), dock: row(47, 48, 67), tane: row(73, 74, 41), taneBack: q(73, 43), ame: row(21, 22, 41), ameBack: q(21, 43), four: rect(1, 52, 94, 1), kane: q(47, 40), nami: rect(1, 46, 94, 3) };
const SEA = (() => {
  const g = grid(96, 72, '~'); fill(g, 0, 0, 95, 0, 'W'); fill(g, 0, 71, 95, 71, 'W'); fill(g, 0, 0, 0, 71, 'W'); fill(g, 95, 0, 95, 71, 'W');
  fill(g, 1, 1, 94, 17, 'm'); disc(g, 30, 9, 9, 5, 'I'); disc(g, 66, 9, 9, 5, 'I');
  disc(g, 74, 33, 12, 8, 'I'); disc(g, 22, 33, 12, 8, 'I'); fill(g, 73, 40, 74, 41, 'k'); fill(g, 21, 40, 22, 41, 'k');
  fill(g, 38, 66, 57, 70, 'W'); fill(g, 46, 66, 49, 67, '~'); fill(g, 47, 67, 48, 67, 'k');
  for (const [x, y, w, h] of [[36, 48, 5, 2], [55, 46, 6, 2], [44, 27, 3, 2], [52, 34, 2, 3], [10, 50, 4, 2], [82, 52, 4, 2], [40, 57, 2, 2], [60, 60, 3, 2]]) fill(g, x, y, x + w - 1, y + h - 1, 'r');
  return toRows(g);
})();

// ═════════════ 種の 島 1（浜 → 川 → 岩 → 北。44×48）═════════════
export const T1_POS19 = { arrive: q(22, 40), south: row(21, 23, 43), north: row(22, 23, 1), back: q(22, 4), ishi: q(20, 37), hakobe: q(24, 35), okumi: q(31, 40), hashira: q(7, 38), tsuchi: rect(8, 31, 29, 1), fuusen: rect(8, 16, 21, 1), start: q(22, 38) };
const T1 = (() => {
  const g = grid(44, 48, 'W'); fill(g, 1, 42, 42, 47, '~'); fill(g, 5, 35, 38, 41, 's'); fill(g, 21, 42, 23, 43, 'k'); fill(g, 8, 28, 36, 34, '.');
  fill(g, 8, 25, 36, 27, '~'); fill(g, 8, 14, 28, 24, '.'); fill(g, 29, 14, 31, 24, '~'); fill(g, 32, 15, 37, 23, '.');
  fill(g, 8, 11, 28, 13, 'R'); fill(g, 10, 4, 34, 10, '.'); fill(g, 22, 1, 23, 3, 'p'); fill(g, 22, 28, 23, 41, 'p', ['.', 's']); return g;
})();
export const T1_SOIL = [
  { id: 't1a', fit: 'h', a: [22, 29], b: [22, 23], over: rect(22, 25, 2, 3) },
  { id: 't1b', fit: 'f', a: [15, 15], b: [15, 9], over: rect(15, 11, 1, 3) },
  { id: 't1c', fit: 'h', a: [27, 19], b: [33, 19], over: rect(29, 19, 3, 2) },
];
export const T1_SEED = [{ id: 't1h', kind: 'h', home: [25, 30] }, { id: 't1f', kind: 'f', home: [12, 20] }];
export const T1_CHESTS = [[36, 16], [32, 6]];

// ═════════════ 種の 島 2（花壇。46×50）═════════════
export const T2_POS19 = { arrive: q(22, 47), south: row(22, 23, 49), north: row(22, 23, 0), back: q(22, 3), hakobe: q(21, 29), ippon: q(25, 31), ie: q(35, 8), ido: q(31, 9), hana: rect(10, 38, 27, 1), kyou: rect(10, 24, 27, 1), start: q(22, 36) };
const T2 = (() => {
  const g = grid(46, 50, 'W'); fill(g, 13, 4, 38, 45, '.'); fill(g, 22, 0, 23, 49, 'p'); fill(g, 4, 8, 9, 16, '.'); fill(g, 10, 6, 12, 18, 'R');
  for (let y = 14; y <= 42; y += 4) for (const x of [15, 26, 32]) fill(g, x, y, x + (x === 15 ? 5 : 3), y + 1, 'F'); // 花壇（間は 2マス いじょう）
  fill(g, 33, 5, 37, 7, 'o'); put(g, [[31, 8]], 'o'); return g;
})();
export const T2_SOIL = [{ id: 't2a', fit: 'l', a: [13, 12], b: [8, 12], over: rect(10, 12, 3, 2) }];
export const T2_SEED = [{ id: 't2l', kind: 'l', home: [36, 36] }];
export const T2_CHESTS = [[5, 10], [37, 44], [14, 5]];

// ═════════════ 種の 島 3（根の 穴。46×50）═════════════
export const T3_POS19 = { arrive: q(22, 46), south: row(22, 23, 49), boss: q(24, 9), bossTrig: rect(12, 15, 27, 1), bossStart: q(24, 13), ana: q(24, 6), hakobe: q(20, 11), start: q(24, 13) };
const T3 = (() => {
  const g = grid(46, 50, 'W'); fill(g, 6, 40, 38, 47, '.'); fill(g, 22, 48, 23, 49, 'p'); fill(g, 6, 37, 24, 39, '~'); fill(g, 6, 26, 24, 36, '.'); fill(g, 25, 26, 27, 36, 'R'); fill(g, 28, 26, 38, 36, '.');
  fill(g, 28, 23, 38, 25, '~'); fill(g, 12, 14, 38, 22, '.'); disc(g, 24.5, 9, 13, 7, 'C'); fill(g, 6, 23, 10, 25, 'R'); fill(g, 5, 16, 10, 22, '.'); fill(g, 11, 3, 11, 25, 'W'); return g;
})();
export const T3_SOIL = [
  { id: 't3a', fit: 'h', a: [12, 41], b: [12, 35], over: rect(12, 37, 2, 3) },
  { id: 't3b', fit: 'l', a: [23, 30], b: [29, 30], over: rect(25, 30, 3, 2) },
  { id: 't3c', fit: 'h', a: [33, 27], b: [33, 21], over: rect(33, 23, 2, 3) },
  { id: 't3e', fit: 'f', a: [8, 27], b: [8, 21], over: rect(8, 23, 1, 3) },
];
export const T3_SEED = [{ id: 't3h', kind: 'h', home: [20, 43] }, { id: 't3l', kind: 'l', home: [18, 33] }, { id: 't3f', kind: 'f', home: [30, 18] }];
export const T3_CHESTS = [[7, 18]];

// ═════════════ 雨の 島 1（段の 水路。44×46）═════════════
export const A1_POS19 = { arrive: q(22, 41), south: row(21, 23, 44), north: row(33, 34, 11), back: q(33, 14), tsuyu: q(22, 36), toyo: q(18, 34), hashira: q(10, 15), ha: rect(5, 9, 2, 1), utsuwa: [q(26, 38), q(28, 38), q(30, 38), q(32, 38)], start: q(22, 39) };
export const A1_RUN = [{
  id: 'a1', dock: [22, 8], trunk: path([22, 9], [22, 15]), joints: [{ id: 'a1j', at: [22, 16], box: rect(22, 16, 2, 2), first: 'R' }],
  arms: {
    a1L: { joint: 'a1j', side: 'L', ch: 'a', cells: [rect(14, 16, 8, 2), rect(14, 18, 2, 13)], path: path([21, 16], [14, 16], [14, 30]), land: [14, 31] },
    a1R: { joint: 'a1j', side: 'R', ch: 'b', cells: [rect(24, 16, 7, 2), rect(29, 18, 2, 13)], path: path([24, 16], [29, 16], [29, 30]), land: [29, 31] },
  },
}];
const runs = (g, l) => { for (const r of l) { for (const [x, y] of r.trunk) for (const d of [0, 1]) g[r.flat ? y + d : y][r.flat ? x : x + d] = 'T'; for (const a of Object.values(r.arms)) for (const c of a.cells) box(g, c, a.ch); for (const j of r.joints) box(g, j.box, '+'); g[r.dock[1]][r.dock[0]] = 'D'; } return g; };
const A1 = (() => { const g = grid(44, 46, 'W'); fill(g, 5, 31, 38, 42, '='); fill(g, 21, 43, 23, 44, 'k'); fill(g, 5, 9, 6, 30, '='); fill(g, 5, 6, 26, 8, '='); fill(g, 9, 15, 13, 18, '='); fill(g, 31, 12, 37, 20, '='); fill(g, 33, 11, 34, 11, '='); return runs(g, A1_RUN); })();
export const A1_CHESTS = [[9, 18], [37, 41]];

// ═════════════ 雨の 島 2（さかさの 船。46×48）═════════════
export const A2_POS19 = { arrive: q(22, 44), south: row(22, 23, 47), north: row(24, 25, 18), back: q(26, 21), toyo: q(19, 40), nedoko: [q(26, 39), q(29, 39)], tsugi: q(22, 38), koshi: rect(8, 43, 31, 1), start: q(22, 41), nemuru: q(26, 40) };
export const A2_RUN = [{
  id: 'a2', dock: [22, 8], trunk: path([22, 9], [22, 13]),
  joints: [{ id: 'a2j', at: [22, 14], box: rect(22, 14, 2, 2), first: 'R' }, { id: 'a2k', at: [30, 14], box: rect(30, 14, 2, 2), first: 'L', arm: 'a2T' }],
  arms: {
    a2L: { joint: 'a2j', side: 'L', ch: 'a', cells: [rect(12, 14, 10, 2), rect(12, 16, 2, 20)], path: path([21, 14], [12, 14], [12, 35]), land: [12, 36] },
    a2T: { joint: 'a2j', side: 'R', ch: 'b', cells: [rect(24, 14, 6, 2)], path: path([24, 14], [29, 14]) }, // つぎの 分かれ道へ
    a2M: { joint: 'a2k', side: 'L', ch: 'c', cells: [rect(30, 16, 2, 20)], path: path([30, 16], [30, 35]), land: [30, 36] },
    a2R: { joint: 'a2k', side: 'R', ch: 'd', cells: [rect(32, 14, 6, 2), rect(36, 16, 2, 9)], path: path([32, 14], [36, 14], [36, 24]), land: [36, 25] },
  },
}];
const A2 = (() => { const g = grid(46, 48, 'W'); fill(g, 7, 36, 39, 45, '='); fill(g, 22, 46, 23, 47, 'p'); fill(g, 5, 9, 6, 37, '='); fill(g, 5, 6, 26, 8, '='); fill(g, 8, 13, 11, 17, '='); fill(g, 24, 19, 29, 23, '='); fill(g, 24, 18, 25, 18, '='); fill(g, 34, 25, 39, 29, '='); return runs(g, A2_RUN); })();
export const A2_DROPS = [{ ...rect(35, 29, 2, 1), to: [35, 37] }]; // 島の ふちから 下の 段へ（いつでも おりられる）
export const A2_CHESTS = [[9, 14], [38, 27]];

// ═════════════ 雨の 島 3（一番 上の 段。46×48）═════════════
export const A3_POS19 = { arrive: q(22, 44), south: row(22, 23, 47), boss: q(30, 6), bossTrig: rect(33, 11, 6, 1), bossStart: q(34, 9), ana: q(30, 5), toyo: q(33, 9), tsuyu: q(34, 9), start: q(30, 9), hi: q(36, 7) };
export const A3_RUN = [
  {
    id: 'a3', flat: true, dock: [13, 25], trunk: path([14, 25], [17, 25]), joints: [{ id: 'a3j', at: [18, 25], box: rect(18, 25, 2, 2), first: 'L' }],
    arms: {
      a3L: { joint: 'a3j', side: 'L', ch: 'a', cells: [rect(20, 25, 8, 2), rect(26, 27, 2, 9)], path: path([20, 25], [26, 25], [26, 35]), land: [26, 36] },
      a3R: { joint: 'a3j', side: 'R', ch: 'b', cells: [rect(18, 27, 2, 9)], path: path([18, 27], [18, 35]), land: [18, 36] },
    },
  },
  {
    id: 'a4', dock: [32, 20], trunk: path([32, 19], [32, 15]), joints: [{ id: 'a4j', at: [32, 13], box: rect(32, 13, 2, 2), first: 'R' }],
    arms: {
      a4L: { joint: 'a4j', side: 'L', ch: 'c', cells: [rect(20, 13, 12, 2)], path: path([31, 13], [20, 13]), land: [19, 13] },
      a4R: { joint: 'a4j', side: 'R', ch: 'd', cells: [rect(34, 13, 5, 2), rect(37, 15, 2, 5)], path: path([34, 13], [37, 13], [37, 19]), land: [37, 20] },
    },
  },
];
const A3 = (() => { const g = grid(46, 48, 'W'); fill(g, 5, 36, 39, 45, '='); fill(g, 22, 46, 23, 47, 'p'); fill(g, 5, 28, 6, 35, '='); fill(g, 5, 23, 13, 27, '='); fill(g, 28, 20, 39, 28, '='); fill(g, 20, 29, 23, 33, '='); fill(g, 13, 11, 19, 16, '='); fill(g, 24, 3, 39, 11, '='); fill(g, 34, 12, 38, 12, '='); return runs(g, A3_RUN); })();
export const A3_DROPS = [{ ...rect(14, 16, 2, 1), to: [10, 24] }];
export const A3_CHESTS = [[22, 32], [14, 12]];

const soil = (g, l, s) => { for (const v of l) put(g, [v.a, v.b], 'S'); return toRows(g); };
export const C19A_ROWS = { [M.dock]: DOCK, [M.sea]: SEA, [M.t1]: soil(T1, T1_SOIL), [M.t2]: soil(T2, T2_SOIL), [M.t3]: soil(T3, T3_SOIL), [M.a1]: toRows(A1), [M.a2]: toRows(A2), [M.a3]: toRows(A3) };
export const C19A_POS = { [M.dock]: DOCK_POS19, [M.sea]: SEA_POS19, [M.t1]: T1_POS19, [M.t2]: T2_POS19, [M.t3]: T3_POS19, [M.a1]: A1_POS19, [M.a2]: A2_POS19, [M.a3]: A3_POS19 };
export const C19A_CHEST_SPOTS = { [M.t1]: T1_CHESTS, [M.t2]: T2_CHESTS, [M.t3]: T3_CHESTS, [M.a1]: A1_CHESTS, [M.a2]: A2_CHESTS, [M.a3]: A3_CHESTS };
// しかけの ある 地図（c19a-rules.js へ わたす 形）
const book = (id, o) => ({ id, rows: C19A_ROWS[id], solid: SOLID19, start: [C19A_POS[id].arrive.x, C19A_POS[id].arrive.y], ...o });
export const PLAY19 = {
  [M.t1]: book(M.t1, { soils: T1_SOIL, seeds: T1_SEED }), [M.t2]: book(M.t2, { soils: T2_SOIL, seeds: T2_SEED }), [M.t3]: book(M.t3, { soils: T3_SOIL, seeds: T3_SEED }),
  [M.a1]: book(M.a1, { runs: A1_RUN }), [M.a2]: book(M.a2, { runs: A2_RUN, drops: A2_DROPS }), [M.a3]: book(M.a3, { runs: A3_RUN, drops: A3_DROPS }),
};
