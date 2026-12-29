// 第6部 第2章 第1幕の 置き物と、地面に しく 絵（絵の 係）※ ネタバレ注意。maps/c19a.js の 終わりで decor19(maps) を 1回 よぶ（maps に 地図が 無ければ 何も しない）
//   絵の 名前は docs/part6-c19a-art.md。scenery の x・y は 根もと（マス。まん中が .5）、prints の x・y は 絵の まん中の マス。通れる 所は かえない（木は かべの 上だけ）
import { hash2 } from '../../shared/rng.js';
import { C19A_MAP as M } from './c19a-flags.js';
import { C19A_MARK as K } from './c19a-names.js';
import { C19A_ROWS as R, C19A_POS as P, PLAY19 } from './c19a-rows.js';

const H = (x, y, s) => hash2(x, y, 1913 + s), at = (id, x, y) => R[id][y]?.[x] ?? 'W', s = (k, x, y, o = {}) => ({ k, x, y, ...o });
// 森・段の ふち: 歩ける 所の 北の かべの 手前と、東西の かべの 1マス 中に 木。南の かべには、低い 草だけ（人を かくさない）
const edge = (id, wall, tall, low, sd, clear = []) => {
  const l = [], g = (x, y) => !wall.includes(at(id, x, y)), w = R[id][0].length, h = R[id].length, far = (x, y, d) => clear.every(([a, b, r = 2.2]) => Math.hypot(x - a, (y - b) * 1.2) > r) && l.every((q) => Math.hypot(q.x - x, (q.y - y) * 1.3) > d), pick = (L, x, y) => L[(l.length * 3 + Math.floor(H(x, y, sd) * 2.99)) % L.length];
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    if (g(x, y)) continue; const X = x + 0.5 + (H(x, y, sd + 1) - 0.5) * 0.7, S = { s: 0.86 + H(x, y, sd + 2) * 0.3, ...(H(x, y, sd + 3) > 0.5 ? { flip: true } : {}) };
    if (g(x, y + 1) && at(id, x, y + 1) !== 'p') { if (far(X, y + 1.03, tall === WET ? 3.4 : 2.3)) l.push(s(pick(H(x, y, sd + 4) < 0.74 ? tall : low, x, y), X, y + 1.03, S)); } // 北の かべ
    else if ((g(x - 2, y) && !g(x - 1, y)) || (g(x + 2, y) && !g(x + 1, y))) { if (H(x, y, sd + 5) < (tall === WET ? 0.32 : 0.6) && far(X, y + 0.9, tall === WET ? 5 : 3)) l.push(s(pick(tall, x, y), X, y + 0.9, { s: S.s, ...(g(x + 2, y) ? { flip: true } : {}) })); } // 葉は 外がわへ
    else if (g(x, y - 1) && low.length && H(x, y, sd + 6) < 0.4 && far(X, y + 0.8, 2)) l.push(s(pick(low, x, y), X, y + 0.8, { ...S, s: S.s * 0.72 }));
  } return l;
};
const TREES = ['qski0', 'qski1', 'qski2', 'qski3', 'qski4', 'qski5', 'qski2', 'qski1'], LOW = ['qskusa0', 'qskusa1'], WET = ['qaki0', 'qaki1'], STONE = ['qakoke'];
const near = (id, ...l) => [...l.flat(2).filter((p) => p?.x !== undefined).map((p) => [p.x + 0.5, p.y + 0.5, 2.6])];
// 橋つる・はしご木が、すき間に かかった 所
const grown = (id) => (PLAY19[id].soils || []).flatMap((q) => { const [k, art] = { h: ['h', 'tsuru19'], l: ['l', 'hasigo19'] }[q.fit] || []; if (!k) return []; const o = q.over; return [{ art, x: o.x + (o.w - 1) / 2, y: o.y + (o.h - 1) / 2, w: o.w + 2, h: o.h + 2, flag: `@g19:${q.id}:${k}` }]; });
const niji = (l) => l.map(([x, y, w, h]) => ({ art: 'niji19', x, y, w, h, flag: K.amai }));
// 花壇（c19a-rows.js の F）に、立って いる 花。種が 舞った 後は 葉だけ
const beds = [14, 18, 22, 26, 30, 34, 38, 42].flatMap((y) => [[15, 6], [26, 4], [32, 4]].flatMap(([x, w]) => Array.from({ length: w === 6 ? 3 : 2 }, (_, i) => s('qskusa1', x + 1 + i * 2 + (H(x + i, y, 71) - 0.5) * 0.5, y + 0.9 + H(x + i, y, 72) * 0.5, { s: 0.7 + H(x + i, y, 73) * 0.16, not: K.tmai }))));
const ROOTS = [[36, 48, 5, 2], [55, 46, 6, 2], [44, 27, 3, 2], [10, 50, 4, 2], [82, 52, 4, 2], [60, 60, 3, 2]];

const SCENERY = {
  [M.dock]: [s('qne0', 6.6, 13.9), s('qne0', 19.5, 13.9, { flip: true }), s('qne0', 5.4, 18.6, { s: 0.8 }), s('qne0', 20.6, 18.6, { s: 0.8, flip: true }), s('qkui0', 11.5, 14.98), s('qkui1', 14.6, 14.98), s('qkui1', 11.4, 17.4, { flip: true }), s('qshizumi', 16.9, 18.2, { s: 0.9 })],
  [M.sea]: [...ROOTS.map(([x, y, w, h]) => s('qneW', x + w / 2, y + h - 0.1, { s: w / 5 + 0.1 })), s('qneW', 53, 36.9, { s: 0.6 }), s('qneW', 41, 58.9, { s: 0.6, flip: true }),
    ...[[66, 28, 2], [70, 26.6, 5], [75, 26, 1], [80, 27.4, 0], [83, 30, 3], [64.4, 32, 4], [69, 31, 3], [74, 30.6, 2], [78.6, 32, 5], [84, 34.6, 1], [65, 36.4, 1], [70, 36.6, 0], [76.6, 36.4, 4], [80.8, 37.2, 2], [69.4, 39.8, 5], [78.4, 39.8, 3]].map(([x, y, n], i) => s(`qski${n}`, x, y, { s: 1.05 + (i % 3) * 0.1 })),
    s('qafune', 22.4, 31.4, { s: 0.92 }), ...[[13, 34], [16.6, 38], [31.6, 34.4], [28, 38.4]].map(([x, y], i) => s(`qaki${i % 2}`, x, y))],
  [M.t1]: [...edge(M.t1, 'W', TREES, LOW, 1, [...near(M.t1, P[M.t1].south, P[M.t1].north), [22.5, 3, 3]]), s('qstarai', 34.4, 42.7, { s: 0.92 })],
  [M.t2]: [...edge(M.t2, 'Wo', TREES, LOW, 11, [...near(M.t2, P[M.t2].south, P[M.t2].north), [35.5, 7, 5], [31.5, 8, 2.6]]), s('qsie', 35.5, 7.96), s('qsido', 31.5, 8.96), s('qshouki', 38.3, 7.98), ...beds],
  [M.t3]: [...edge(M.t3, 'W', TREES, LOW, 21, [...near(M.t3, P[M.t3].south), [24.5, 9, 15]]), ...[[11.6, 6.6], [10.8, 9.6], [11.4, 12.8], [15, 4.2]].flatMap(([x, y]) => [s('qskata', x, y), s('qskata', 49 - x, y, { flip: true })]), s('qskata', 19.6, 2.6, { s: 0.9 }), s('qskata', 29.4, 2.6, { s: 0.9, flip: true })],
  [M.a1]: [s('qafune', 34, 10.98), ...edge(M.a1, 'WR', WET, STONE, 31, [...near(M.a1, P[M.a1].south, P[M.a1].north), [34, 11, 8], [22.5, 16, 3], [14.5, 16, 2.4], [29.5, 16, 2.4]])],
  [M.a2]: [s('qahara', 22, 36.02), s('qahashi', 35.9, 36.02), s('qahashi', 9.5, 36.02, { s: 0.66 }), ...edge(M.a2, 'WR', WET, STONE, 41, [[23, 38, 1], ...Array.from({ length: 36 }, (_, i) => [5 + i, 36.5, 2]), ...near(M.a2, P[M.a2].north), [23, 14, 3], [30, 14, 4]]).filter((q) => q.y < 34)],
  [M.a3]: edge(M.a3, 'WR', WET, STONE, 51, [...near(M.a3, P[M.a3].south), [30, 5, 5], [36, 7, 2], [18, 26, 3], [27, 26, 3], [33, 13, 3]]),
};
const PRINTS = {
  [M.dock]: [{ art: 'ato19', x: 16, y: 10.6, w: 2.4, h: 4.2 }],
  [M.sea]: [{ art: 'ne19', x: 47.5, y: 35.5, w: 96, h: 72 }, { art: 'kane19', x: 47, y: 40, w: 5, h: 4 }],
  [M.t1]: [...grown(M.t1), { art: 'mizo19', x: 7, y: 40.2, w: 1.4, h: 3.6 }],
  [M.t2]: grown(M.t2),
  [M.t3]: [{ art: 'nehiro19', x: 24, y: 8.4, w: 25, h: 13.6 }, { art: 'uzu19', x: 24, y: 8.6, w: 23, h: 12, flag: K.tmai }, ...grown(M.t3)],
  [M.a1]: [{ art: 'sure19', x: 11.6, y: 16.2, w: 3, h: 1.6 }, ...niji([[22, 34.6, 22, 7], [34, 14.6, 6, 4.4]])],
  [M.a2]: niji([[26.5, 21, 5.4, 3.6], [36.5, 27, 5, 3.4], [15, 6.6, 9, 3]]),
  [M.a3]: niji([[22, 39.4, 22, 7], [33.6, 23.6, 11, 6], [31.6, 7.2, 14, 7]]),
};
export function decor19(maps) { for (const id of Object.keys(SCENERY)) { const m = maps[id]; if (m) { m.scenery = [...(m.scenery || []), ...SCENERY[id]]; m.prints = [...(m.prints || []), ...PRINTS[id]]; } } }
