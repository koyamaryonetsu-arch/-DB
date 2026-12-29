// 第6部 第1章 第4幕の 地図の 形 その2: 幹の 中 1・2階・うろ（物語の 係）。c18d-rows.js から まとめて 出す ※ ネタバレ注意
//   幹: # 年輪の かべ / h 幹の 床 / s 足場 / v ふきぬけ / l はしご / L 葉の 船の 乗り場 / b 根の 橋 / K つめの 跡の かべ / w 字の かべ / H 手すり / p しずく / t 止まった 風 / i 内側から 見た 帆 / o 物
//   うろ: B ふちの 木 / O 外の 光 / n 帆 / s ぬい目 / d 一番 古い ぬい目 / D へこんだ 帆（鳥の 所）/ S ふちの 石 / o 物
import { grid, toRows, fill, put, disc } from './c16b-rows.js';
import { hash2 } from '../rng.js';
const q = (x, y) => ({ x, y }), it = (id, x, y, w = 1, o = {}) => ({ id, x, y, w, ...o }), at = (k, x, y, w = 1, o = {}) => ({ k, x: x + (w % 2 ? 0.5 : 1), y: y + 0.84, ...o }), rect = (x, y, w, h) => ({ x, y, w, h });
const nz = (x, s) => { const i = Math.floor(x / 4), u = x / 4 - i, a = u * u * (3 - 2 * u); return hash2(i, 1, s) * (1 - a) + hash2(i + 1, 1, s) * a; };
const stand = (g, l, ch = 'o') => { for (const [, x, y, w = 1] of l) for (let i = 0; i < w; i++) g[y][x - Math.floor((w - 1) / 2) + i] = ch; }, art = (l) => l.map(([k, x, y, w = 1, o]) => at(k, x, y, w || 1, o));

// ───── 木の 息 ─────  LEAVES 葉の 船（風が 上がる 間に 乗ると to へ）・ROOTS 根の 橋（風が 止まる 間は 歩いて わたる・上がる 間は 体が うき、to の 足場へ）・DROPS 足場の はしから 下へ
export const LEAVES18D = [
  [{ ...rect(13, 41, 2, 2), to: q(13, 32) }, { ...rect(8, 31, 2, 2), to: q(8, 23) }, { ...rect(31, 22, 2, 2), to: q(31, 14) }],
  [{ ...rect(28, 42, 2, 2), to: q(30, 34) }, { ...rect(8, 32, 2, 2), to: q(8, 24) }, { ...rect(30, 23, 2, 2), to: q(25, 15) }],
];
export const ROOTS18D = [
  [{ ...rect(23, 31, 3, 2), to: q(24, 23) }, { ...rect(12, 23, 3, 2), to: q(12, 15) }, { ...rect(25, 13, 3, 2), to: q(26, 7) }],
  [{ ...rect(25, 32, 3, 2), to: q(26, 24) }, { ...rect(11, 23, 3, 2), to: q(12, 15) }],
];
export const DROPS_T18D = [
  [{ ...rect(33, 31, 1, 2), to: q(31, 41) }, { ...rect(6, 24, 1, 1), to: q(12, 32) }, { ...rect(33, 14, 1, 1), to: q(29, 23) }, { ...rect(10, 8, 2, 1), to: q(9, 14) }],
  [{ ...rect(33, 33, 1, 1), to: q(31, 44) }, { ...rect(6, 24, 1, 1), to: q(12, 33) }, { ...rect(7, 17, 2, 1), to: q(16, 24) }],
];
export const TRUNK_POS18D = [
  { arrive: q(19, 44), south: [18, 19, 20].map((x) => q(x, 47)), north: [19, 20].map((x) => q(x, 2)), back: q(20, 5), start: q(19, 41), towa: q(23, 41), leaf: rect(6, 30, 17, 4), words: { x: 10, y: 6, w: 20, h: 1 }, wall: q(15, 5), towa2: q(24, 6), ooiki: q(9, 43), fuura: q(20, 7) },
  { arrive: q(19, 46), south: [18, 19, 20].map((x) => q(x, 49)), north: [31].map((x) => q(x, 3)), back: q(30, 5), tsugi: q(13, 43), shop: q(13, 45), towa: q(24, 43), rest: q(22, 45), twig: q(23, 15), twigTrig: rect(6, 13, 22, 5), claws: q(22, 12), boss: q(20, 4), bossStart: q(20, 7), bossTrig: rect(4, 8, 32, 1), fuura: q(27, 42), fuura2: q(28, 6) },
];
export const TRUNK_CHESTS18D = [[[30, 31], [8, 21]], [[31, 32], [8, 22], [28, 22]]];
const DECO_TR = [
  [['dwords', 17, 3, 0], ['drail', 12, 3, 0], ['dclaw', 33, 37, 0], ['droot', 8, 42, 3], ['droot', 29, 42, 3], ['dknot', 25, 39, 1], ['dkids', 27, 38, 1], ['dtag', 16, 22, 1], ['dknot', 20, 13, 1], ['dfeather', 28, 6, 0], ['dleaf0', 13, 42, 0], ['dleaf0', 8, 32, 0], ['dleaf0', 31, 23, 0], ['dladder', 10, 37, 0], ['dladder', 19, 29, 0], ['dladder', 17, 20, 0], ['dladder', 22, 11, 0]],
  [['dclaw', 24, 12, 0], ['dtsugi', 13, 44, 3], ['dseat', 22, 43, 1], ['dseat', 24, 45, 1], ['dseat', 23, 42, 1], ['dknot', 30, 40, 1], ['dfeather', 18, 25, 0], ['dbranch', 23, 15, 0, { not: 'c18d_m_twig' }], ['dtarumi', 31, 3, 1], ['dleaf0', 28, 43, 0], ['dleaf0', 8, 33, 0], ['dleaf0', 30, 24, 0], ['dladder', 17, 39, 0], ['dladder', 19, 30, 0], ['dladder', 22, 21, 0], ['dladder', 14, 12, 0]],
];
export const TRUNK_ITEMS18D = [
  [it('ring', 16, 37), it('kids', 27, 38), it('tag', 16, 22), it('leaf', 13, 40, 1, { foot: 1 }), it('rakugaki', 9, 20), it('claw1', 33, 38), it('rail', 13, 3), it('words', 15, 3, 3), it('soot', 23, 3)],
  [it('air', 18, 25, 1, { foot: 1 }), it('sap', 28, 25, 1, { foot: 1 }), it('claw2', 23, 12, 3), it('dan3', 16, 36, 1, { foot: 1 }), it('mame', 14, 44, 1, { flag: 'c18d_m_tsugi' }), it('suso', 31, 3, 1, { not: 'c18d_iki' })],
];
// 足場 [x0, y0, x1, y1]・はしご [x, y0, y1]（よこ 2）・下の 床
const TK = [
  { floor: [6, 38, 33, 45], shelf: [[6, 30, 22, 33], [26, 30, 33, 33], [15, 21, 33, 25], [6, 21, 11, 25], [6, 12, 24, 16], [28, 12, 33, 16], [10, 4, 29, 8]], lad: [[10, 34, 37], [19, 26, 29], [17, 17, 20], [22, 9, 11]], h: 48, south: 46, wall: 3 },
  { floor: [6, 40, 33, 47], shelf: [[6, 31, 24, 35], [28, 31, 33, 35], [14, 22, 33, 26], [6, 22, 10, 26], [6, 13, 27, 17], [7, 3, 32, 9]], lad: [[16, 36, 39], [19, 27, 30], [22, 18, 21], [14, 10, 12]], h: 50, south: 48, wall: 2 },
];
export const TRUNK_ROWS18D = TK.map((t, n) => {
  const g = grid(40, t.h, '#'); fill(g, 5, t.wall + 1, 34, t.south - 1, 'v');
  fill(g, ...t.floor, 'h'); for (const s of t.shelf) fill(g, ...s, 's'); for (const [x, a, b] of t.lad) fill(g, x, a, x + 1, b, 'l');
  for (const r of ROOTS18D[n]) fill(g, r.x, r.y, r.x + r.w - 1, r.y + r.h - 1, 'b'); for (const l of LEAVES18D[n]) fill(g, l.x, l.y, l.x + l.w - 1, l.y + l.h - 1, 'L');
  const f = t.floor; fill(g, 5, f[3] + 1, 34, f[3] + 1, '#'); fill(g, 18, f[3] + 1, 20, t.h - 1, 'h'); // 南の 口（根の すきま）
  for (const [x0, y0, x1] of t.shelf) for (let x = x0; x <= x1; x++) { const c = g[y0 - 1][x]; if (c === 'v') g[y0 - 1][x] = 'v'; }
  if (!n) { fill(g, 10, 3, 29, 3, 'w'); g[3][13] = 'H'; g[3][14] = 'H'; fill(g, 19, 0, 20, 3, 's'); put(g, [[16, 37]], '#'); put(g, [[33, 38]], 'K'); put(g, [[9, 20]], '#'); fill(g, 32, 34, 34, 37, 'K', ['v', '#']); }
  else { fill(g, 5, 0, 34, 2, 'i'); fill(g, 21, 11, 26, 12, 'K', ['v']); fill(g, 24, 10, 26, 10, 'K', ['v']); g[25][28] = 'p'; fill(g, 17, 24, 19, 25, 't', ['s']); }
  stand(g, DECO_TR[n].filter((d) => d[3] !== 0)); return toRows(g);
});
export const TRUNK_SCENERY18D = DECO_TR.map(art), TRUNK_PRINTS18D = TK.map((t, n) => [{ art: 'ring18', x: (t.floor[0] + t.floor[2]) / 2, y: (t.floor[1] + t.floor[3]) / 2, w: t.floor[2] - t.floor[0] + 1, h: t.floor[3] - t.floor[1] + 1, mask: Array(t.floor[3] - t.floor[1] + 1).fill('x'.repeat(t.floor[2] - t.floor[0] + 1)), id: `rg${n}` }, ...ROOTS18D[n].map((r, i) => ({ art: 'nebashi18', x: r.x + (r.w - 1) / 2, y: r.y + (r.h - 1) / 2, w: r.w + 4, h: r.h + 1, id: `nb${n}${i}`, seed: n * 3 + i }))]); // 根の 橋: 両はしが 足場を つかむ
export const LEAD_T18D = [
  [[19, 42], [15, 40], [10, 39], [10, 32], [19, 31], [19, 23], [17, 22], [17, 14], [22, 14], [22, 8], [20, 6]],
  [[19, 45], [16, 41], [16, 34], [19, 32], [19, 25], [22, 23], [22, 15]],
];
export const LEAD2_T18D = [[14, 14], [14, 11], [16, 8], [26, 7]]; // 2階: 枝を くわえた 後

// ───── うろ（44×40）─────  南の すそから 入る。まん中の おくに 二羽
export const TOP_POS18D = {
  arrive: q(22, 35), south: [21, 22, 23].map((x) => q(x, 38)), stop: q(22, 32), shiro: q(21, 14), fuura: q(25, 13), front: q(23, 16), old: q(9, 24), oldStand: q(10, 26), towa: q(34, 23), towaStop: q(24, 33), haruka: q(31, 24), kuga: q(31, 20), tsugi: q(16, 33), homori: q(13, 30), hold: rect(4, 20, 14, 10),
};
const DECO_U = [['dstone0', 6, 21, 2], ['dstone1', 6, 27, 1], ['dstone0', 9, 31, 2], ['dstone1', 37, 28, 1], ['dstone0', 35, 31, 2], ['dstone1', 5, 16, 1], ['dstone0', 38, 14, 2], ['dshade', 35, 22, 3], ['dtwigs', 23, 14, 1], ['dbark0', 3, 10, 1], ['dbark1', 40, 9, 1], ['dbark0', 4, 33, 1], ['dbark1', 40, 33, 1]];
export const TOP_ITEMS18D = [it('old', 9, 24, 3, { foot: 1 }), it('name', 28, 28, 1, { foot: 1 }), it('dent', 18, 14, 2), it('twigs', 23, 14), it('stone', 6, 21, 2), it('hikari', 22, 4, 5, { foot: 1 }), it('e', 32, 21, 1, { foot: 1 }), it('musubi', 35, 24, 1, { foot: 1 })];
export const TOP_SEAMS18D = [[[22, 37], [22, 30], [23, 22], [23, 17]], [[22, 30], [15, 27], [10, 25]], [[22, 30], [30, 26], [36, 25]], [[23, 22], [14, 18], [6, 14]], [[23, 22], [32, 17], [39, 12]]];
export const TOP_ROWS18D = (() => {
  const w = 44, h = 40, g = grid(w, h, 'B'); fill(g, 6, 0, 37, 3, 'O'); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (((x - 21.5) / (19.4 - nz(y, 2401) * 1.4)) ** 2 + ((y - 19) / (16 - nz(x, 2403) * 1.2)) ** 2 <= 1) g[y][x] = 'n';
  fill(g, 21, 33, 23, 39, 'n'); for (let y = 3; y < 7; y++) for (let x = 9; x < 35; x++) if (g[y][x] === 'B' && (g[y + 1]?.[x] !== 'B' || y < 5)) g[y][x] = 'O';
  for (const l of TOP_SEAMS18D) for (let i = 1; i < l.length; i++) { const [a, b] = l[i - 1], [c, d] = l[i], k = Math.max(Math.abs(c - a), Math.abs(d - b)) * 2; for (let j = 0; j <= k; j++) { const x = Math.round(a + (c - a) * j / k), y = Math.round(b + (d - b) * j / k); if (g[y]?.[x] === 'n') g[y][x] = 's'; } }
  fill(g, 7, 24, 11, 24, 'd', ['n', 's']); fill(g, 18, 11, 23, 14, 'D'); fill(g, 24, 12, 26, 13, 'D'); stand(g, DECO_U.filter((d) => d[0] !== 'dtwigs' && d[0] !== 'dstone0' && d[0] !== 'dstone1' && !/^dbark/.test(d[0]))); stand(g, DECO_U.filter((d) => /^dstone/.test(d[0])), 'S'); stand(g, DECO_U.filter((d) => d[0] === 'dtwigs')); return toRows(g);
})();
export const TOP_SCENERY18D = art(DECO_U.map((d) => (d[0] === 'dtwigs' ? [...d, { flag: 'c18d_m_uro' }] : d)));
export const TOP_PRINTS18D = [{ art: 'uro18', x: 21.5, y: 19.5, w: 44, h: 40, mask: TOP_ROWS18D.map((r) => r.replace(/[BO]/g, '.')), dents: [[21.5, 14.4, 3.6, 2.4], [25.5, 13.4, 1.9, 1.4]], old: [[7.2, 24.6], [8.4, 24.3], [9.6, 24.75], [10.7, 24.35], [11.9, 24.6]], id: 'uro' }];
