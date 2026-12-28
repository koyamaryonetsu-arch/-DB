// 第6部 第1章 第2幕の 地図の 形（土地の 係）※ ネタバレ注意
//   *_POS18B の 名前（arrive・north・south・back…）は 台本が 使うので、形を かえても のこす。文字の 表は c18b.js の LEG
//   船団: C がけ / l 岩だな / ~ 谷の 霧 / s 甲板 / r 船べり / = わたり板 / o 荷・物 / L つり合いの 取っ手
//   札の 家: K かべ / k 床 / m しき布 / o 物   びんの 山: W びんの かべ / y 空 / g ガラスの 砂 / a・b・c 青・緑・茶の 坂 / t 布 / S 急な がけ / o 物   たな: w かべ / f 床 / o たな
import { grid, toRows, fill, put, disc } from './c16b-rows.js';
import { hash2 } from '../rng.js';
const R = (x, y, s) => hash2(x, y, s), noise = (x, s) => { const i = Math.floor(x / 4), u = x / 4 - i, a = u * u * (3 - 2 * u); return R(i, 1, s) * (1 - a) + R(i + 1, 1, s) * a; };
const at = (k, x, y, o = {}) => ({ k, x: x + 0.5, y: y + 0.84, ...o }), wallAt = (k, x, y, o = {}) => at(k, x, y, { y: y + 1.03, ...o });

// ───── 宙づりの 船団（44×40）3つ ─────  2せきずつ 天びんで つるして ある。荷を うつすと、片方が 上がり、もう 片方が 下がって、わたり板の とどく 先が かわる
//   どの 船にも 取っ手が ある ＝ だれかが 動かして 板が 外れても、自分で もどせる（test/c18b-land.test.js）
export const ROPE_POS18B = [
  { arrive: { x: 22, y: 35 }, south: { x: 22, y: 38 }, north: { x: 22, y: 1 }, back: { x: 22, y: 3 }, talk: { x: 22, y: 33 }, scale: { x: 22, y: 24 } },
  { arrive: { x: 9, y: 35 }, south: { x: 9, y: 38 }, north: { x: 33, y: 1 }, back: { x: 33, y: 3 }, talk: { x: 9, y: 33 }, scale: { x: 12, y: 24 } },
  { arrive: { x: 34, y: 35 }, south: { x: 34, y: 38 }, north: { x: 17, y: 2 }, back: { x: 17, y: 4 }, talk: { x: 34, y: 33 }, scale: { x: 34, y: 25 }, boss: { x: 17, y: 12 }, bossStart: { x: 17, y: 16 }, bossTrig: { x: 9, y: 17, w: 4, h: 1 } }, // 中ボス 綱切り: 一番 大きな 船。北は 札の 家の 戸
];
// 船: x・y（まん中）・rx・ry。flag … 天びん（lift: true … 印が ある 時に 上がる・false … 印が ある 時に 下がる）。gap … 南の 板の 所（腹の 絵を あける）
export const SHIPS18B = [
  [{ x: 22, y: 25, rx: 9.5, ry: 3.7, flag: 'c18b_scale1', lift: true, gap: [21, 22] }, { x: 33, y: 14, rx: 6.6, ry: 3.7, flag: 'c18b_scale1', lift: false, gap: [29, 30] }, { x: 11, y: 14, rx: 6.6, ry: 3.7, gap: [14, 15] }],
  [{ x: 11, y: 25, rx: 8, ry: 3.7, flag: 'c18b_scale2', lift: true, gap: [9, 10] }, { x: 32, y: 26, rx: 8, ry: 3.7, flag: 'c18b_scale2', lift: false }, { x: 11, y: 13, rx: 7, ry: 3.7, flag: 'c18b_scale3', lift: true, gap: [8, 9] }, { x: 32, y: 13, rx: 8, ry: 3.7, flag: 'c18b_scale3', lift: false }],
  [{ x: 33, y: 26, rx: 8, ry: 3.7, flag: 'c18b_scale4', lift: true, gap: [33, 34] }, { x: 11, y: 27, rx: 8, ry: 3.7, flag: 'c18b_scale4', lift: false }, { x: 36, y: 14, rx: 5.6, ry: 3.7, gap: [33, 34] }, { x: 17, y: 13.5, rx: 10.4, ry: 5.4, flag: 'c18b_scale5', lift: false, gap: [10, 11] }],
];
// わたり板: いつも ある 物（flag なし）と、天びんで つけかわる 物（on: true … 印が ある 時だけ・false … 無い 時だけ）
export const PLANKS18B = [
  [{ x: 21, y: 27, w: 2, h: 6 }, { x: 10, y: 5, w: 2, h: 7 }, { x: 29, y: 16, w: 2, h: 9, flag: 'c18b_scale1', on: false }, { x: 14, y: 16, w: 2, h: 9, flag: 'c18b_scale1', on: true }],
  [{ x: 9, y: 27, w: 2, h: 6 }, { x: 33, y: 5, w: 2, h: 6 }, { x: 17, y: 25, w: 10, h: 2, flag: 'c18b_scale2', on: false }, { x: 8, y: 15, w: 2, h: 8, flag: 'c18b_scale2', on: true }, { x: 16, y: 13, w: 10, h: 2, flag: 'c18b_scale3', on: true }],
  [{ x: 33, y: 29, w: 2, h: 4 }, { x: 17, y: 5, w: 2, h: 5 }, { x: 17, y: 26, w: 10, h: 2, flag: 'c18b_scale4', on: false }, { x: 33, y: 16, w: 2, h: 8, flag: 'c18b_scale4', on: true }, { x: 10, y: 16, w: 2, h: 10, flag: 'c18b_scale5', on: true }, { x: 24, y: 15, w: 2, h: 11, flag: 'c18b_rope', on: true }], // 最後の 板は、中ボスの あとの 近道
];
// 取っ手（調べると 印が ついたり 消えたりする。おなじ 印の 取っ手が、行ける 船の それぞれに ある）
export const SCALES18B = [
  [{ flag: 'c18b_scale1', x: 22, y: 24 }, { flag: 'c18b_scale1', x: 35, y: 13 }, { flag: 'c18b_scale1', x: 8, y: 13 }],
  [{ flag: 'c18b_scale2', x: 13, y: 24 }, { flag: 'c18b_scale2', x: 28, y: 25 }, { flag: 'c18b_scale2', x: 7, y: 12 }, { flag: 'c18b_scale3', x: 35, y: 25 }, { flag: 'c18b_scale3', x: 13, y: 12 }, { flag: 'c18b_scale3', x: 29, y: 12 }],
  [{ flag: 'c18b_scale4', x: 36, y: 25 }, { flag: 'c18b_scale4', x: 7, y: 26 }, { flag: 'c18b_scale4', x: 38, y: 14 }, { flag: 'c18b_scale5', x: 35, y: 13 }, { flag: 'c18b_scale5', x: 14, y: 26 }, { flag: 'c18b_scale5', x: 23, y: 12 }],
];
// 頭の 上から 落ちる 荷（shared/c18b-rules.js）。k … 0 たる・1 いかり・2 石
export const LOADS18B = [
  [{ x: 18, y: 25, at: 0, k: 0 }, { x: 27, y: 25, at: 2900, k: 2 }, { x: 11, y: 15, at: 1400, k: 1 }, { x: 25, y: 4, at: 4300, k: 0 }],
  [{ x: 8, y: 25, at: 0, k: 2 }, { x: 32, y: 27, at: 2300, k: 1 }, { x: 10, y: 14, at: 3700, k: 0 }, { x: 33, y: 14, at: 1100, k: 1 }, { x: 37, y: 3, at: 5000, k: 2 }],
  [{ x: 30, y: 26, at: 0, k: 1 }, { x: 11, y: 28, at: 2700, k: 0 }, { x: 35, y: 15, at: 4100, k: 2 }],
];
export const ROPE_CHESTS18B = [[[36, 15], [31, 36]], [[37, 26], [15, 13]], [[5, 27], [38, 36]]]; // 中身は 物語の 係
const LEDGE = [[[13, 32, 32, 39], [8, 0, 33, 5]], [[3, 32, 17, 39], [24, 0, 41, 5]], [[26, 32, 41, 39], [7, 0, 28, 5]]];
const DECO = [ // 船の 上・岩だなの 置き物（歩けない マス）: [x, y, 絵]
  [[17, 23, 'fcrate0'], [26, 23, 'fnet'], [31, 13, 'flamp0'], [12, 12, 'flamp0'], [17, 35, 'fboards'], [28, 34, 'fwinch'], [15, 2, 'fwinch'], [28, 2, 'fcrate1']],
  [[7, 23, 'flamp0'], [31, 24, 'fcrate1'], [10, 11, 'fnet'], [32, 11, 'flamp0'], [13, 35, 'fwinch'], [28, 2, 'fboards'], [38, 1, 'fcrate0']],
  [[30, 24, 'flamp0'], [10, 25, 'fnet'], [37, 12, 'fcrate0'], [30, 35, 'fboards'], [12, 9, 'flamp0'], [22, 9, 'flamp0'], [25, 2, 'flamp0'], [10, 3, 'fcrate1']],
];
export const ROPE_ROWS18B = [0, 1, 2].map((n) => {
  const W = 44, H = 40, g = grid(W, H, '~'); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const e = Math.min(x, W - 1 - x); if (e < 1 + noise(y, 2201 + n + (x > 22 ? 9 : 0)) * 1.6) g[y][x] = 'C'; }
  for (const [x0, y0, x1, y1] of LEDGE[n]) { const low = y1 > 20; for (let x = x0; x <= x1; x++) { const m = Math.min(x - x0, x1 - x), w = m < 3 ? (3 - m) * 0.9 : noise(x, 2221 + n + y0) * 1.2; for (let y = low ? y0 + Math.round(w) : 0; y <= (low ? H - 1 : y1 - Math.round(w)); y++) g[y][x] = low ? (y > H - 2 ? 'C' : 'l') : y < 1 ? 'C' : 'l'; } }
  const deck = grid(W, H, 0); for (const s of SHIPS18B[n]) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (Math.abs((x - s.x) / s.rx) ** 3 + Math.abs((y - s.y) / s.ry) ** 3 <= 1) deck[y][x] = 1;
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (deck[y][x]) g[y][x] = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]].some(([a, b]) => !deck[y + b][x + a]) ? 'r' : 's';
  for (const p of PLANKS18B[n]) if (!p.flag) for (let y = p.y; y < p.y + p.h; y++) for (let x = p.x; x < p.x + p.w; x++) if ('~r'.includes(g[y][x])) g[y][x] = '=';
  for (const q of SCALES18B[n]) g[q.y][q.x] = 'L'; for (const [x, y] of DECO[n]) g[y][x] = 'o'; const P = ROPE_POS18B[n]; for (const q of [P.south, P.north]) g[q.y][q.x] = 'l'; if (n === 2) { fill(g, 11, 0, 23, 1, 'C'); put(g, [[17, 2]], 'l'); } else for (const y of [0]) g[y][P.north.x] = 'C';
  return toRows(g);
});
const hull = (s, up) => ({ art: up ? 'hullu18' : 'hulld18', x: s.x, y: s.y + s.ry + (up ? 1.6 : 0.7), w: s.rx * 2 + 1, h: up ? 4 : 2.2, gap: s.gap && [s.gap[0] - s.x + s.rx, s.gap[1] + 1 - s.x + s.rx], id: `${s.x}.${s.y}` });
export const ROPE_PRINTS18B = SHIPS18B.map((l) => l.flatMap((s) => (s.flag ? [{ ...hull(s, s.lift), flag: s.flag }, { ...hull(s, !s.lift), not: s.flag }] : [hull(s, true)])));
export const ROPE_SCENERY18B = SHIPS18B.map((l, n) => [
  ...l.flatMap((s) => [-1, 1].map((d) => at('fsling', s.x + d * (s.rx - 2.4), s.y - s.ry + 0.5, { flip: d > 0 }))), // 船を つる 綱（船首と 船尾）
  ...SCALES18B[n].flatMap((q) => [at('fscale0', q.x, q.y, { not: q.flag }), at('fscale1', q.x, q.y, { flag: q.flag })]), ...DECO[n].map(([x, y, k]) => at(k, x, y)),
  ...(n === 2 ? [at('khouse', 17, 1.4)] : []),
]);
export const TOP_GATE18B = { x: 10, y: 21 }, TOP_BACK18B = { x: 13, y: 21 }; // 第1幕の 頂上の 裏の 下り口

// ───── 札の 家（30×24）─────  種類ごとに 棚 1つ。まん中の 通り道 → 北の 裏の 戸（びんの 山）。北西の すみに 小さな 木の ドア。東の おく … 寝台の 部屋、東の 手前 … 台所と 机
export const KUGA_POS18B = {
  arrive: { x: 14, y: 20 }, south: { x: 14, y: 22 }, north: { x: 14, y: 2 }, back: { x: 14, y: 4 }, door7: { x: 3, y: 2 }, door7Back: { x: 3, y: 4 },
  kuga: { x: 24, y: 16 }, bed: { x: 24, y: 4 }, father: { x: 24, y: 5 }, mate: { x: 26, y: 6 }, window: { x: 27, y: 2 }, desk: { x: 25, y: 14 }, rest: { x: 23, y: 19 }, peddler: { x: 17, y: 20 }, haruka: { x: 12, y: 18 }, talk: { x: 14, y: 17 },
};
// 札の 付いた 物: x（まん中）・y・w（よこの マス）・k（絵）。調べる 言葉は 物語の 係（名前は id）
export const KUGA_ITEMS18B = [
  ['umb', 7, 2], ['hats', 11, 2], ['clocks', 18, 2],
  ['shoes', 3, 7], ['gloves', 7, 7], ['keys', 11, 7], ['spoons', 17, 7],
  ['kettles', 3, 11], ['glasses', 7, 11], ['toys', 11, 11], ['music', 17, 11],
  ['frames', 3, 15], ['buttons', 7, 15], ['books', 11, 15], ['lamps', 17, 15],
  ['bags', 3, 19], ['oars', 7, 19], ['bells', 11, 19],
].map(([id, x, y]) => ({ id, x, y, w: 3, k: `k${id}` })).concat([
  { id: 'bed', x: 24, y: 4, w: 2, k: 'kbed' }, { id: 'cage', x: 28, y: 9, w: 1, k: 'kcage' }, { id: 'wheel', x: 22, y: 9, w: 1, k: 'kwheel' }, { id: 'stove', x: 28, y: 14, w: 1, k: 'kstove' }, { id: 'desk', x: 24, y: 14, w: 2, k: 'kdesk' }, { id: 'table', x: 25, y: 18, w: 3, k: 'ktable' }, { id: 'chairs', x: 27, y: 21, w: 3, k: 'kchairs' }, { id: 'basin', x: 22, y: 3, w: 1, k: 'kbasin' },
]);
const span = (q) => Array.from({ length: q.w }, (_, i) => q.x - Math.floor((q.w - 1) / 2) + i);
export const KUGA_ROWS18B = (() => {
  const g = grid(30, 24, 'k'); fill(g, 0, 0, 29, 1, 'K'); fill(g, 0, 23, 29, 23, 'K'); fill(g, 0, 0, 0, 23, 'K'); fill(g, 29, 0, 29, 23, 'K'); fill(g, 20, 2, 20, 11, 'K'); fill(g, 21, 10, 28, 11, 'K'); put(g, [[20, 6], [20, 7]], 'k');
  fill(g, 13, 5, 15, 21, 'm'); fill(g, 23, 6, 25, 7, 'm'); fill(g, 23, 19, 27, 20, 'm'); fill(g, 13, 22, 15, 22, 'k'); fill(g, 1, 22, 12, 22, 'K'); fill(g, 16, 22, 28, 22, 'K');
  for (const q of KUGA_ITEMS18B) for (const x of span(q)) g[q.y][x] = 'o'; return toRows(g);
})();
export const KUGA_SCENERY18B = [...KUGA_ITEMS18B.map((q) => at(q.k, q.x + (q.w === 2 ? 0.5 : 0), q.y)), wallAt('kdoor7', 3, 1), wallAt('kback', 14, 1), wallAt('kwin', 27, 1), wallAt('kwin', 23, 13 - 2), wallAt('kpict', 22.6, 1)];

// ───── びんの 山（44×44）3つ ─────  段（砂 ＝ 走れる）と、びんの 坂（走ると くずれる）が かわりばんこ。坂の わきの 急な がけに 布を おろすと、走れる 近道に なる
export const BOTTLE_POS18B = [
  { arrive: { x: 22, y: 40 }, south: { x: 22, y: 42 }, north: { x: 13, y: 2 }, back: { x: 13, y: 3 }, talk: { x: 22, y: 38 }, sign: { x: 16, y: 37 } },
  { arrive: { x: 30, y: 40 }, south: { x: 30, y: 42 }, north: { x: 34, y: 2 }, back: { x: 34, y: 4 }, talk: { x: 30, y: 38 }, sign: { x: 26, y: 37 } },
  { arrive: { x: 22, y: 40 }, south: { x: 22, y: 42 }, north: { x: 22, y: 2 }, back: { x: 22, y: 4 }, talk: { x: 22, y: 38 }, boss: { x: 22, y: 9 }, bossStart: { x: 22, y: 14 }, bossTrig: { x: 13, y: 16, w: 19, h: 1 }, view: { x: 22, y: 5 } }, // 山の 上。ボス 声集め（view … 山と 月を 見わたす 所）
];
// 巻いた 布（調べると 印が つき、急な がけに 布が おりる）: 上の 段の 所・布の マス
export const CLOTHS18B = [
  [{ flag: 'c18b_cloth1', x: 31, y: 26, strip: { x: 28, y: 28, w: 2, h: 8 } }, { flag: 'c18b_cloth2', x: 15, y: 12, strip: { x: 12, y: 14, w: 2, h: 9 } }],
  [{ flag: 'c18b_cloth3', x: 19, y: 24, strip: { x: 21, y: 26, w: 2, h: 10 } }, { flag: 'c18b_cloth4', x: 24, y: 9, strip: { x: 21, y: 11, w: 2, h: 10 } }],
  [{ flag: 'c18b_cloth5', x: 35, y: 25, strip: { x: 37, y: 27, w: 2, h: 10 } }],
];
// びんの 坂（くずれた 時に 流される 先 back）
export const SLIDES18B = [
  [{ x: 5, y: 28, w: 18, h: 8, back: { x: 13, y: 37 } }, { x: 21, y: 14, w: 19, h: 9, back: { x: 30, y: 24 } }, { x: 6, y: 4, w: 16, h: 5, back: { x: 13, y: 10 } }],
  [{ x: 23, y: 26, w: 16, h: 10, back: { x: 31, y: 37 } }, { x: 5, y: 11, w: 15, h: 10, back: { x: 12, y: 22 } }, { x: 24, y: 15, w: 12, h: 6, back: { x: 29, y: 22 } }],
  [{ x: 7, y: 27, w: 29, h: 10, back: { x: 21, y: 38 } }, { x: 11, y: 17, w: 23, h: 6, back: { x: 22, y: 24 } }],
];
export const SLEEPERS18B = [[[9, 31], [18, 33], [27, 17], [35, 20], [16, 6]], [[27, 30], [35, 33], [8, 14], [16, 18], [33, 17]], [[11, 31], [22, 33], [31, 30], [16, 19], [28, 20]]]; // 眠って いる 魔物の 所
export const BOTTLE_CHESTS18B = [[[37, 11], [6, 25]], [[29, 13], [7, 8]], [[9, 24], [15, 39]]];
const GDECO = [ // [x, y, 絵, よこの マス]
  [[18, 40, 'gsign0', 1], [15, 37, 'gsign0', 1], [30, 37, 'gsign1', 1], [27, 26, 'glamp0', 1], [33, 40, 'gpile0', 3], [11, 40, 'gbig0', 1], [24, 26, 'gbig1', 1], [35, 25, 'gpile1', 3], [18, 10, 'gbig2', 3], [27, 10, 'glamp0', 1], [8, 26, 'glamp0', 1], [33, 10, 'gpile2', 3], [17, 2, 'glamp0', 1], [21, 3, 'gpile1', 1]],
  [[25, 38, 'gsign0', 1], [34, 40, 'gbig1', 1], [23, 40, 'glamp0', 1], [9, 24, 'gpile0', 3], [15, 22, 'glamp0', 1], [35, 23, 'gbig0', 1], [26, 24, 'gsign0', 1], [30, 8, 'glamp0', 1], [14, 8, 'gpile2', 3], [18, 8, 'gbig2', 1], [37, 9, 'gsign1', 1]],
  [[17, 39, 'gsign0', 1], [27, 40, 'glamp0', 1], [31, 39, 'gbig0', 1], [13, 24, 'glamp0', 1], [30, 24, 'gpile0', 3], [12, 10, 'gbig1', 1], [32, 10, 'gbig0', 1], [15, 6, 'glamp0', 1], [29, 6, 'glamp0', 1], [25, 3, 'gone0', 1], [19, 3, 'gone2', 1]],
];
const LAND = [ // [x0, y0, x1, y1, 文字]
  [[7, 36, 36, 42, 'g'], [6, 28, 21, 35, 'a'], [5, 23, 38, 27, 'g'], [22, 14, 38, 22, 'b'], [6, 9, 38, 13, 'g'], [7, 4, 20, 8, 'c'], [6, 1, 22, 3, 'g']],
  [[19, 36, 38, 42, 'g'], [24, 26, 37, 35, 'b'], [5, 21, 38, 25, 'g'], [6, 11, 18, 20, 'a'], [5, 7, 39, 10, 'g'], [25, 15, 34, 20, 'c'], [26, 13, 33, 14, 'g'], [32, 1, 36, 6, 'g']],
  [[11, 37, 38, 42, 'g'], [8, 27, 34, 36, 'a'], [6, 23, 38, 26, 'g'], [12, 17, 32, 22, 'b'], [20, 1, 24, 4, 'g']],
];
export const BOTTLE_ROWS18B = [0, 1, 2].map((n) => {
  const W = 44, H = 44, g = grid(W, H, 'y'), P = BOTTLE_POS18B[n];
  LAND[n].forEach(([x0, y0, x1, y1, c], i) => { for (let y = y0; y <= y1; y++) { const a = Math.round(noise(y, 2301 + n * 20 + i) * 2.2 - 0.6), b = Math.round(noise(y, 2311 + n * 20 + i) * 2.2 - 0.6), w = x1 - x0 > 8; for (let x = x0 + (w ? a : 0); x <= x1 - (w ? b : 0); x++) g[y][x] = c; } });
  if (n === 2) { disc(g, 22.5, 10, 14.5, 7.4, 'g'); // 山の 上
    for (let y = 27; y < 37; y++) for (let x = 7; x < 36; x++) if (g[y][x] === 'a') { const v = x + Math.sin(y * 0.7) * 1.6; g[y][x] = v < 16.5 ? 'a' : v < 26 ? 'b' : 'c'; } for (let y = 17; y < 23; y++) for (let x = 10; x < 35; x++) if (g[y][x] === 'b') { const v = x - Math.sin(y * 0.8) * 1.6; g[y][x] = v < 19 ? 'c' : v < 26 ? 'a' : 'b'; }
    for (const [x, y] of [[14, 32], [21, 30], [29, 33], [17, 20], [27, 19]]) { put(g, [[x, y], [x + 1, y]], 'W'); } } // 坂の 中の びんの 山（よけて 歩く）
  for (const q of CLOTHS18B[n]) { const s = q.strip; fill(g, s.x - 1, s.y, s.x + s.w, s.y + s.h - 1, 'W'); fill(g, s.x, s.y, s.x + s.w - 1, s.y + s.h - 1, 'S'); g[q.y][q.x] = 'o'; }
  if (n === 1) fill(g, 33, 3, 35, 6, 't'); // はじめから しいて ある 布（走れる 事が 分かる）
  const open = (x, y) => g[y]?.[x] && !'yW'.includes(g[y][x]); const rim = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (g[y][x] === 'y') { let d = 9; for (let j = -3; j < 4; j++) for (let i = -3; i < 4; i++) if (open(x + i, y + j)) d = Math.min(d, Math.max(Math.abs(i), Math.abs(j))); if (d < 2 || (d < 4 && R(x, y, 2341 + n) > 0.12 * d)) rim.push([x, y]); } put(g, rim, 'W');
  for (const [x, y, , w] of GDECO[n]) for (let i = 0; i < w; i++) g[y][x - (w >> 1) + i] = 'o'; for (const q of [P.south, P.north, P.arrive, P.back]) g[q.y][q.x] = 'g'; return toRows(g);
});
export const BOTTLE_SCENERY18B = GDECO.map((l, n) => [...l.map(([x, y, k]) => at(k, x, y)), ...(n === 0 ? [at('garch', 22, 36.9)] : []), ...CLOTHS18B[n].flatMap((q) => [at('groll', q.x, q.y, { not: q.flag }), at('gpeg', q.x, q.y, { flag: q.flag }), at('gpeg', q.strip.x - 0.6, q.strip.y - 0.7, { flag: q.flag }), at('gpeg', q.strip.x + q.strip.w - 0.4, q.strip.y - 0.7, { flag: q.flag })])]);
export const BOTTLE_PRINTS18B = LAND.map((l, n) => l.filter((q) => q[4] === 'g' && q[2] - q[0] > 8).flatMap(([x0, y0, x1, y1], i) => Array.from({ length: Math.floor((x1 - x0) / 6) }, (_, j) => ({ art: 'pool18', x: x0 + 2.5 + j * 6 + R(j, i, 2351 + n) * 2, y: y0 + 1.4 + R(j, i, 2353 + n) * (y1 - y0 - 2.4), w: 5, h: 3, c: Math.floor(R(j, i, 2355 + n) * 3), id: `c${Math.floor(R(j, i, 2355 + n) * 3)}` })))); // 足もとに 落ちる 色の 光

// ───── 上の たな（24×18）─────  北の かべに 札の 付いた たな 3つ（四十四本）、まん中に 帳面、東の すみに 札の 無い 四十本
export const SHELF_POS18B = { arrive: { x: 11, y: 14 }, south: { x: 11, y: 16 }, north: { x: 11, y: 4 }, back: { x: 11, y: 5 }, book: { x: 11, y: 8 }, forty: { x: 19, y: 9 }, shelves: [{ x: 4, y: 2 }, { x: 11, y: 2 }, { x: 18, y: 2 }], kuga: { x: 9, y: 9 }, haruka: { x: 13, y: 10 }, talk: { x: 11, y: 11 } };
export const SHELF_ROWS18B = (() => {
  const g = grid(24, 18, 'f'); fill(g, 0, 0, 23, 1, 'w'); fill(g, 0, 17, 23, 17, 'w'); fill(g, 0, 0, 0, 17, 'w'); fill(g, 23, 0, 23, 17, 'w'); fill(g, 1, 16, 9, 16, 'w'); fill(g, 13, 16, 22, 16, 'w');
  for (const q of SHELF_POS18B.shelves) fill(g, q.x - 3, q.y, q.x + 3, q.y, 'o'); fill(g, 17, 9, 21, 9, 'o'); put(g, [[11, 8], [3, 7], [3, 12], [20, 13], [8, 4], [15, 8]], 'o'); return toRows(g);
})();
export const SHELF_SCENERY18B = [...SHELF_POS18B.shelves.map((q, i) => at(`gshelf${i}`, q.x, q.y)), at('gforty', 19, 9), at('gbook', 11, 8), at('gladder', 8, 4), at('glamp0', 3, 7), at('glamp0', 20, 13), at('gstool', 3, 12), at('gstool', 15, 8)];
export const SHELF_PRINTS18B = [{ art: 'pool18', x: 11, y: 9, w: 9, h: 6, c: 3, id: 'c3' }, { art: 'pool18', x: 5, y: 4, w: 6, h: 3, c: 0, id: 'c0' }, { art: 'pool18', x: 18, y: 4, w: 6, h: 3, c: 2, id: 'c2' }];
