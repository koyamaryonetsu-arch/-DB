// 第6部 第1章 第2幕の 地図の 形（土地の 係）※ ネタバレ注意
//   *_POS18B の 名前（arrive・north・south・back…）は 台本が 使うので、形を かえても のこす。文字の 表は c18b.js の LEG
//   船団: C がけ / l 岩だな / ~ 谷の 霧 / s 甲板 / r 船べり / = わたり板 / o 荷・物 / L つり合いの かご
//   札の 家: K かべ / k 床 / m しき布 / o 物   びんの 山: W びんの かべ / y 空 / g ガラスの 砂 / a・b・c 青・緑・茶の 坂 / t 布 / S 急な がけ / o 物   たな: w かべ / f 床 / o たな
import { grid, toRows, fill, put, disc } from './c16b-rows.js';
import { hash2 } from '../rng.js';
const R = (x, y, s) => hash2(x, y, s), noise = (x, s) => { const i = Math.floor(x / 4), u = x / 4 - i, a = u * u * (3 - 2 * u); return R(i, 1, s) * (1 - a) + R(i + 1, 1, s) * a; };
// 置き物: [id, x（まん中）, y, よこの マス, 絵, { flag … 印が ついてから 出る・not … 印が つくと なくなる }]。id ごとの 言葉は 台本（docs/part6/serifu-c18b.txt「調べられる 物」）
const item = ([id, x, y, w, k, o = {}]) => ({ id, x, y, w, k, ...o }), scene = (l) => l.map((q) => at(q.k, q.x + (q.w === 2 ? 0.5 : 0), q.y, { ...(q.flag ? { flag: q.flag } : {}), ...(q.not ? { not: q.not } : {}), ...(q.s ? { s: q.s } : {}) }));
const at = (k, x, y, o = {}) => ({ k, x: x + 0.5, y: y + 0.84, ...o }), wallAt = (k, x, y, o = {}) => at(k, x, y, { y: y + 1.03, ...o });

// ───── 宙づりの 船団（44×40）3つ ─────  2せきずつ 天びんで つるして ある。荷を うつすと、片方が 上がり、もう 片方が 下がって、わたり板の とどく 先が かわる
//   どの 船にも かごが ある ＝ だれかが 動かして 板が 外れても、自分で もどせる（test/c18b-land.test.js）
export const ROPE_POS18B = [
  { arrive: { x: 22, y: 35 }, south: { x: 22, y: 38 }, north: { x: 22, y: 1 }, back: { x: 22, y: 3 }, talk: { x: 22, y: 33 }, scale: { x: 22, y: 24 } },
  { arrive: { x: 9, y: 35 }, south: { x: 9, y: 38 }, north: { x: 33, y: 1 }, back: { x: 33, y: 3 }, talk: { x: 9, y: 33 }, scale: { x: 12, y: 24 } },
  { arrive: { x: 34, y: 35 }, south: { x: 34, y: 38 }, north: { x: 17, y: 2 }, back: { x: 17, y: 4 }, talk: { x: 34, y: 33 }, scale: { x: 34, y: 25 }, boss: { x: 17, y: 12 }, bossStart: { x: 17, y: 16 }, bossTrig: { x: 9, y: 17, w: 4, h: 1 } }, // 中ボス 綱切り: 一番 大きな 船。北は 札の 家の 戸
];
// 船: x・y（まん中）・rx・ry。pair・lv … つり合いの 組と、荷 0（空）・1（たる）・2（いかり）・3（石）の 時の 高さ（1〜6階）。lv が 数なら いつも その 高さ。計算は shared/c18b-scales.js の heightAt18b と おなじ
export const SHIPS18B = [
  [{ x: 22, y: 25, rx: 9.5, ry: 3.7, pair: 1, lv: [1, 2, 3, 4] }, { x: 33, y: 14, rx: 6.6, ry: 3.7, pair: 1, lv: [3, 2, 1, 1] }, { x: 11, y: 14, rx: 6.6, ry: 3.7, lv: 3 }],
  [{ x: 11, y: 25, rx: 8, ry: 3.7, pair: 2, lv: [1, 2, 3, 4] }, { x: 32, y: 26, rx: 8, ry: 3.7, pair: 2, lv: [3, 2, 1, 1] }, { x: 11, y: 13, rx: 7, ry: 3.7, pair: 3, lv: [5, 4, 3, 2] }, { x: 32, y: 13, rx: 8, ry: 3.7, pair: 3, lv: [1, 2, 3, 4] }],
  [{ x: 33, y: 26, rx: 8, ry: 3.7, pair: 4, lv: [1, 2, 3, 4] }, { x: 11, y: 27, rx: 8, ry: 3.7, pair: 4, lv: [5, 4, 3, 2] }, { x: 36, y: 14, rx: 5.6, ry: 3.7, lv: 4 }, { x: 17, y: 13.5, rx: 10.4, ry: 5.4, pair: 5, lv: [6, 5, 4, 3] }],
];
// わたり板: いつも ある 物（flag なし）と、同じ 高さに なった 時だけ 渡る 物（flag … '@sc<組>:<荷>'）。c18b_rope … 中ボスの 後の、帰り道の 近道
export const PLANKS18B = [
  [{ x: 21, y: 27, w: 2, h: 6 }, { x: 10, y: 5, w: 2, h: 7 }, { x: 29, y: 16, w: 2, h: 9, flag: '@sc1:1' }, { x: 14, y: 16, w: 2, h: 9, flag: '@sc1:2' }, { x: 22, y: 4, w: 2, h: 19, flag: 'c18b_rope' }],
  [{ x: 9, y: 27, w: 2, h: 6 }, { x: 33, y: 5, w: 2, h: 6 }, { x: 17, y: 25, w: 10, h: 2, flag: '@sc2:1|c18b_rope' }, { x: 8, y: 15, w: 2, h: 8, flag: '@sc23:13,22,31' }, { x: 16, y: 13, w: 10, h: 2, flag: '@sc3:2' }, { x: 32, y: 15, w: 2, h: 9, flag: 'c18b_rope' }],
  [{ x: 33, y: 29, w: 2, h: 4 }, { x: 17, y: 5, w: 2, h: 5 }, { x: 17, y: 26, w: 10, h: 2, flag: '@sc4:2' }, { x: 33, y: 16, w: 2, h: 8, flag: '@sc4:3' }, { x: 10, y: 16, w: 2, h: 10, flag: '@sc45:01,12,23' }, { x: 25, y: 15, w: 2, h: 11, flag: 'c18b_rope' }],
];
// つり合いの かご（調べると、荷を 選んで 置く。おなじ 組の かごが、行ける 船の それぞれに ある ＝ だれかが 動かしても、自分で 直せる）
export const SCALES18B = [
  [{ pair: 1, x: 22, y: 24 }, { pair: 1, x: 35, y: 13 }, { pair: 1, x: 8, y: 13 }],
  [{ pair: 2, x: 13, y: 24 }, { pair: 2, x: 28, y: 25 }, { pair: 2, x: 7, y: 12 }, { pair: 3, x: 36, y: 25 }, { pair: 3, x: 13, y: 12 }, { pair: 3, x: 29, y: 12 }],
  [{ pair: 4, x: 37, y: 25 }, { pair: 4, x: 7, y: 26 }, { pair: 4, x: 39, y: 14 }, { pair: 4, x: 13, y: 12 }, { pair: 5, x: 35, y: 13 }, { pair: 5, x: 22, y: 12 }],
];
// 船の 高さの 旗（船べりの すぐ 内がわ。同じ 色 ＝ 同じ 高さ）
const MARK = [[[26, 24], [30, 12], [15, 13]], [[16, 24], [25, 25], [16, 12], [26, 12]], [[29, 25], [17, 26], [33, 13], [9, 14]]];
// 頭の 上から 落ちる 荷（shared/c18b-rules.js）。k … 0 たる・1 いかり・2 石
export const LOADS18B = [
  [{ x: 18, y: 25, at: 0, k: 0 }, { x: 27, y: 25, at: 2900, k: 2 }, { x: 11, y: 15, at: 1400, k: 1 }, { x: 25, y: 4, at: 4300, k: 0 }],
  [{ x: 8, y: 25, at: 0, k: 2 }, { x: 32, y: 27, at: 2300, k: 1 }, { x: 10, y: 14, at: 3700, k: 0 }, { x: 33, y: 14, at: 1100, k: 1 }, { x: 37, y: 3, at: 5000, k: 2 }],
  [{ x: 30, y: 26, at: 0, k: 1 }, { x: 11, y: 28, at: 2700, k: 0 }, { x: 35, y: 15, at: 4100, k: 2 }],
];
export const ROPE_CHESTS18B = [[[36, 15], [31, 36]], [[37, 26], [15, 13]], [[5, 27], [38, 36]]]; // 中身は 物語の 係
// 船団の 調べる 物（fog … 船べり ごしに 下を 見る 所・housedoor … 札の 家の 戸）
export const ROPE_ITEMS18B = [
  [['nails', 19, 27, 1, 'fnails'], ['offplank', 35, 16, 2, 'foff'], ['nameplate', 16, 26, 2, 'fname']],
  [['pins', 28, 28, 3, 'fpins'], ['tally', 36, 15, 1, 'ftally'], ['pulley', 7, 27, 1, 'fpull']],
  [['lifeboat', 14, 29, 3, 'fboat'], ['fog', 38, 16, 1, ''], ['shears', 20, 15, 3, 'fshears', { flag: 'c18b_rope' }], ['housedoor', 17, 1, 1, '']],
].map((l) => l.map(item));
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
  for (const q of SCALES18B[n]) g[q.y][q.x] = 'L'; for (const [x, y] of [...DECO[n], ...MARK[n]]) g[y][x] = 'o'; const P = ROPE_POS18B[n]; for (const q of [P.south, P.north]) g[q.y][q.x] = 'l'; if (n === 2) { fill(g, 11, 0, 23, 1, 'C'); put(g, [[17, 2]], 'l'); } else for (const y of [0]) g[y][P.north.x] = 'C';
  return toRows(g);
});
const hull = (n, s, lv) => { // 腹は 甲板の ふちの すぐ 下から（列ごとの 下はしに そわせる）。甲板は うごかない ので、荷が かわる 間も はなれない
  const x0 = Math.ceil(s.x - s.rx), x1 = Math.floor(s.x + s.rx), low = []; for (let x = x0; x <= x1; x++) { let y = Math.ceil(s.y); while (Math.abs((x - s.x) / s.rx) ** 3 + Math.abs((y + 1 - s.y) / s.ry) ** 3 <= 1) y++; low.push(y + 1); }
  const top = Math.min(...low) - 0.5, w = x1 - x0 + 3, h = Math.max(...low) - top + 1 + lv * 0.5; return { art: 'hull18', lv, x: (x0 + x1) / 2, y: top + h / 2 - 0.5, w, h, edge: low.map((y) => y - top), id: `${n}.${s.x}.${s.y}.${lv}` }; };
const plank = (n, q0) => { // 甲板・岩だなに かかる 分は かかない
  const q = { ...q0 }, up = q.h > q.w, on = (k) => { for (let i = 0; i < (up ? q.w : q.h); i++) if ('~r='.includes(ROPE_ROWS18B[n][up ? k : q.y + i][up ? q.x + i : k])) return true; return false; };
  if (up) { while (!on(q.y)) { q.y++; q.h--; } while (!on(q.y + q.h - 1)) q.h--; } else { while (!on(q.x)) { q.x++; q.w--; } while (!on(q.x + q.w - 1)) q.w--; }
  return { art: 'plank18', x: q.x + (q.w - 1) / 2, y: q.y + (q.h - 1) / 2, w: q.w, h: q.h, id: `${n}.${q.x}.${q.y}`, ...(q.flag ? { flag: q.flag } : {}) }; };
// 甲板（地面の 高さ）と 船べり（台の 上 up）の 明るさ
const tone = (n, s, lv) => { const X = Math.floor(s.x - s.rx) - 1, Y = Math.floor(s.y - s.ry) - 1, w = Math.ceil(s.rx * 2) + 4, h = Math.ceil(s.ry * 2) + 4, C = [[], []]; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = ROPE_ROWS18B[n][Y + y]?.[X + x]; if (c && 'soLr'.includes(c)) C[c === 'r' ? 1 : 0].push([x, y]); } return C.map((cells, i) => ({ art: 'tone18', lv, cells, x: X + (w - 1) / 2, y: Y + (h - 1) / 2, w, h, id: `${n}.${s.x}.${lv}.${i}`, ...(i ? { up: 0.44 } : {}) })); };
const each = (s, f) => (s.pair ? s.lv.flatMap((lv, n) => [f(lv)].flat().map((q) => ({ ...q, flag: `@sc${s.pair}:${n}` }))) : [f(s.lv)].flat());
const PAD18 = 14; // 谷の 絵は、地図の 外まで つづける（切れ目を 見せない）
export const ROPE_PRINTS18B = SHIPS18B.map((l, n) => { const m = ROPE_ROWS18B[n], w = m[0].length, h = m.length; const side = '~'.repeat(PAD18), row = '~'.repeat(w + PAD18 * 2), gap = Array(PAD18).fill(row); return [{ art: 'valley18', n, pad: PAD18, mask: [...gap, ...m.map((r) => side + r + side), ...gap], x: (w - 1) / 2, y: (h - 1) / 2, w: w + PAD18 * 2, h: h + PAD18 * 2, id: `v${n}` }, ...l.flatMap((s) => each(s, (lv) => [hull(n, s, lv), ...(lv === 3 ? [] : tone(n, s, lv))])), ...PLANKS18B[n].map((q) => plank(n, q))]; });
export const ROPE_SCENERY18B = SHIPS18B.map((l, n) => [
  ...l.flatMap((s, i) => [...each(s, (lv) => at(`fmark${lv}`, ...MARK[n][i]))]), // 高さの 旗（船を つる 綱は render/c18b-valley.js）
  ...SCALES18B[n].flatMap((q) => [0, 1, 2, 3].map((k) => at(`fbask${k}`, q.x, q.y, { flag: `@sc${q.pair}:${k}` }))), ...DECO[n].map(([x, y, k]) => at(k, x, y)), ...scene(ROPE_ITEMS18B[n].filter((q) => q.k)),
  ...(n === 2 ? [at('khouse', 17, 1.4)] : []),
]);
export const TOP_GATE18B = { x: 12, y: 26 }, TOP_BACK18B = { x: 14, y: 24 }; // 第1幕の 頂上の 裏の 下り口（左下の 手すり。帆柱の 帆に かくれない 所。はしごの 先が 見える）

// ───── 札の 家（30×24）─────  種類ごとに 棚 1つ。まん中の 通り道 → 北の 裏の 戸（びんの 山）。北西の すみに 小さな 木の ドア。東の おく … 寝台の 部屋、東の 手前 … 台所と 机
export const KUGA_POS18B = {
  arrive: { x: 14, y: 20 }, south: { x: 14, y: 22 }, north: { x: 14, y: 2 }, back: { x: 14, y: 4 }, door7: { x: 3, y: 2 }, door7Back: { x: 3, y: 4 },
  kuga: { x: 25, y: 16 }, bed: { x: 24, y: 4 }, father: { x: 24, y: 5 }, mate: { x: 26, y: 6 }, window: { x: 27, y: 2 }, desk: { x: 25, y: 15 }, rest: { x: 22, y: 20 }, peddler: { x: 19, y: 19 }, haruka: { x: 12, y: 17 }, talk: { x: 14, y: 17 },
};
export const KUGA_ITEMS18B = [
  ['umbs', 7, 2, 3, 'kumb'], ['lids', 14, 2, 3, 'klids', { not: 'c18b_kite' }], ['lids', 10, 2, 3, 'klids', { flag: 'c18b_kite' }], ['clock', 18, 2, 3, 'kclocks'], // なべの ふたの たなの 後ろが、裏の 戸
  ['hats', 3, 7, 3, 'khats'], ['shoes', 7, 7, 3, 'kshoes'], ['gloves', 11, 7, 3, 'kgloves'], ['keys', 17, 7, 3, 'kkeys'],
  ['teeth', 2, 11, 1, 'pteeth'], ['mirror', 4, 11, 1, 'pmirror'], ['piano', 6, 11, 1, 'ppiano'], ['ball', 8, 11, 1, 'pball'], ['ring', 10, 11, 1, 'pring'], ['glasses', 17, 11, 3, 'kglasses'],
  ['cradle', 2, 15, 2, 'pcradle'], ['sign', 5, 15, 2, 'psign'], ['report', 8, 15, 1, 'preport'], ['love', 10, 15, 1, 'plove'], ['plate', 12, 15, 1, 'pplate'], ['cage', 16, 15, 1, 'kcage'], ['books', 18, 15, 3, 'kbooks'],
  ['whiteball', 2, 19, 1, 'pwball'], ['yellowumb', 4, 19, 1, 'pyumb'], ['starlamp', 6, 19, 1, 'pstar'], ['buttons', 10, 19, 3, 'kbuttons'],
  ['guest', 14, 11, 1, 'pguest'], ['bell', 17, 19, 1, 'pbell'], ['sack', 17, 21, 1, 'psack', { not: 'c18b_kite' }], ['boots', 11, 21, 1, 'pboots'],
  ['bed', 24, 4, 2, 'kbed', { not: 'c18b_call' }], ['bed', 24, 4, 2, 'kbedf', { flag: 'c18b_call' }], ['cane', 26, 4, 1, 'pcane', { flag: 'c18b_call', s: 0.62 }], ['basin', 22, 3, 1, 'kbasin'],
  ['medicine', 23, 12, 3, 'kmedi'], ['stove', 28, 12, 1, 'kstove'], ['desk', 25, 15, 2, 'kdesk'], ['bag', 28, 15, 1, 'pbag'], ['table', 25, 19, 3, 'ktable'],
].map(item);
// かべに ある 物（y … かべの 一番 下の 列。すぐ 下の マスから 調べる）
export const KUGA_WALL18B = [['door7', 3, 1, 1, 'kdoor7'], ['back', 14, 1, 3, 'kback'], ['window', 27, 1, 1, 'kwin'], ['kite', 25, 1, 1, 'pkite', { flag: 'c18b_kite' }], ['poster', 26, 11, 1, 'pposter']].map(item);
export const SACK_MARKS18B = { x: 17, y: 21 }; // 袋の あった 所の、丸い 砂の 跡 6つ（c18b_kite の 後）
export const KUGA_ROWS18B = (() => {
  const g = grid(30, 24, 'k'); fill(g, 0, 0, 29, 1, 'K'); fill(g, 0, 23, 29, 23, 'K'); fill(g, 0, 0, 0, 23, 'K'); fill(g, 29, 0, 29, 23, 'K'); fill(g, 20, 2, 20, 11, 'K'); fill(g, 21, 10, 28, 11, 'K'); put(g, [[20, 6], [20, 7]], 'k');
  fill(g, 13, 5, 15, 21, 'm'); fill(g, 23, 6, 25, 7, 'm'); fill(g, 23, 20, 27, 21, 'm'); fill(g, 13, 22, 15, 22, 'k'); fill(g, 1, 22, 12, 22, 'K'); fill(g, 16, 22, 28, 22, 'K'); return toRows(g);
})();
export const KUGA_SCENERY18B = [...scene(KUGA_ITEMS18B), ...KUGA_WALL18B.map((q) => wallAt(q.k, q.x, q.y, q.flag ? { flag: q.flag } : {}))];
export const KUGA_PRINTS18B = [{ art: 'marks18', ...SACK_MARKS18B, w: 2.4, h: 1.4, flag: 'c18b_kite' }];

// ───── びんの 山（44×44）3つ ─────  段（砂 ＝ 走れる）と、びんの 坂（走ると くずれる）が かわりばんこ。坂の わきの 急な がけに 布を おろすと、走れる 近道に なる
export const BOTTLE_POS18B = [
  { arrive: { x: 22, y: 40 }, south: { x: 22, y: 42 }, north: { x: 13, y: 2 }, back: { x: 13, y: 3 }, talk: { x: 22, y: 38 }, sign: { x: 16, y: 37 } },
  { arrive: { x: 30, y: 40 }, south: { x: 30, y: 42 }, north: { x: 34, y: 2 }, back: { x: 34, y: 4 }, talk: { x: 30, y: 38 }, sign: { x: 26, y: 37 } },
  { arrive: { x: 22, y: 40 }, south: { x: 22, y: 42 }, north: { x: 22, y: 2 }, back: { x: 22, y: 4 }, talk: { x: 22, y: 38 }, boss: { x: 22, y: 9 }, bossStart: { x: 22, y: 14 }, bossTrig: { x: 13, y: 16, w: 19, h: 1 }, view: { x: 22, y: 5 } }, // 山の 上。ボス 声集め（view … 山と 月を 見わたす 所）
];
// 巻いた 布（調べると 印が つき、急な がけに 布が おりる）: 上の 段の 所・布の マス
export const CLOTHS18B = [
  [{ flag: 'c18b_cloth2', x: 15, y: 12, strip: { x: 12, y: 14, w: 2, h: 9 } }],
  [{ flag: 'c18b_cloth3', x: 19, y: 24, strip: { x: 21, y: 26, w: 2, h: 10 } }, { flag: 'c18b_cloth4', x: 24, y: 9, strip: { x: 21, y: 11, w: 2, h: 10 } }],
  [{ flag: 'c18b_cloth5', x: 35, y: 25, strip: { x: 37, y: 27, w: 2, h: 10 } }],
];
export const LAID18B = [[{ x: 28, y: 28, w: 2, h: 8 }], [], []]; // クガが はじめから しいて ある 布（台本 7-3。印は いらない。1階の 入口から 見える 所）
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
// びんの 山の 調べる 物（stormwall … 山の はしで、すぐ そばを 流れる 嵐の かべ・moongap … 夜だけ）
export const BOTTLE_ITEMS18B = [
  [['foot', 20, 39, 1, 'gone0'], ['broken', 19, 25, 1, 'gbroke'], ['clothstone', 27, 27, 1, 'gstone']],
  [['small', 33, 25, 1, 'gflower'], ['fat', 11, 22, 1, 'gfat'], ['buried', 12, 9, 1, 'gburied']],
  [['carved', 26, 38, 1, 'gcarved'], ['stormwall', 38, 25, 1, ''], ['moongap', 22, 1, 1, 'ggap', { night: true, flag: '@night' }]],
].map((l) => l.map(item));
export const SHELF_ITEMS18B = [['letter', 14, 10, 1, 'gletter'], ['book', 11, 8, 1, 'gbook'], ['cups', 7, 10, 1, 'gcups'], ['forty', 19, 9, 5, 'gforty'], ['ladder', 3, 14, 1, 'gback']].map(item), SHELF_WALL18B = [['window', 22, 1, 1, 'gswin']].map(item);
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
  for (const s of LAID18B[n]) { fill(g, s.x - 1, s.y, s.x + s.w, s.y + s.h - 1, 'W'); fill(g, s.x, s.y, s.x + s.w - 1, s.y + s.h - 1, 't'); }
  if (n === 1) fill(g, 33, 3, 35, 6, 't'); // はじめから しいて ある 布（走れる 事が 分かる）
  const open = (x, y) => g[y]?.[x] && !'yW'.includes(g[y][x]); const rim = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (g[y][x] === 'y') { let d = 9; for (let j = -3; j < 4; j++) for (let i = -3; i < 4; i++) if (open(x + i, y + j)) d = Math.min(d, Math.max(Math.abs(i), Math.abs(j))); if (d < 2 || (d < 4 && R(x, y, 2341 + n) > 0.12 * d)) rim.push([x, y]); } put(g, rim, 'W');
  for (let k = 0; k < 3; k++) { const add = []; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (g[y][x] === 'y') { let c = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (g[y + j][x + i] === 'W') c++; if (c > 4) add.push([x, y]); } put(g, add, 'W'); } // かべの 中の 穴を うめる
  for (const [x, y, , w] of GDECO[n]) for (let i = 0; i < w; i++) g[y][x - (w >> 1) + i] = 'o'; for (const q of [P.south, P.north, P.arrive, P.back]) g[q.y][q.x] = 'g'; return toRows(g);
});
export const BOTTLE_SCENERY18B = GDECO.map((l, n) => [...scene(BOTTLE_ITEMS18B[n].filter((q) => q.k)), ...l.map(([x, y, k]) => at(k, x, y)), ...(n === 0 ? [at('garch', 22, 36.9)] : []), ...LAID18B[n].flatMap((s) => [at('gpeg', s.x - 0.6, s.y - 0.7), at('gpeg', s.x + s.w - 0.4, s.y - 0.7), at('gpeg', s.x - 0.6, s.y + s.h - 0.1), at('gpeg', s.x + s.w - 0.4, s.y + s.h - 0.1)]), ...CLOTHS18B[n].flatMap((q) => [at('groll', q.x, q.y, { not: q.flag }), at('gpeg', q.x, q.y, { flag: q.flag }), at('gpeg', q.strip.x - 0.6, q.strip.y - 0.7, { flag: q.flag }), at('gpeg', q.strip.x + q.strip.w - 0.4, q.strip.y - 0.7, { flag: q.flag })])]);
const HEAPS = LAND.map((l, n) => l.filter((q) => 'abc'.includes(q[4])).map(([x0, y0, x1, y1], i) => { const X = x0 - 1, w = x1 - x0 + 3, h = y1 - y0 + 1; return { art: 'heap18', x: X + (w - 1) / 2, y: y0 + (h - 1) / 2, w, h, seed: 2400 + n * 40 + i * 13, mask: BOTTLE_ROWS18B[n].slice(y0, y1 + 1).map((r) => r.slice(X, X + w).replace(/[^abc]/g, '.')), id: `h${n}.${i}` }; })); // 坂の びんの 絵（坂 1つに 1まい）
export const BOTTLE_PRINTS18B = LAND.map((l, n) => [...HEAPS[n], ...l.filter((q) => q[4] === 'g' && q[2] - q[0] > 8).flatMap(([x0, y0, x1, y1], i) => Array.from({ length: Math.floor((x1 - x0) / 6) }, (_, j) => ({ art: 'pool18', x: x0 + 2.5 + j * 6 + R(j, i, 2351 + n) * 2, y: y0 + 1.4 + R(j, i, 2353 + n) * (y1 - y0 - 2.4), w: 5, h: 3, c: Math.floor(R(j, i, 2355 + n) * 3), id: `c${Math.floor(R(j, i, 2355 + n) * 3)}` })))]); // 足もとに 落ちる 色の 光

// ───── 上の たな（24×18）─────  北の かべに 札の 付いた たな 3つ（四十四本）、まん中に 帳面、東の すみに 札の 無い 四十本
export const SHELF_POS18B = { arrive: { x: 11, y: 14 }, south: { x: 11, y: 16 }, north: { x: 11, y: 4 }, back: { x: 11, y: 5 }, book: { x: 11, y: 8 }, forty: { x: 19, y: 9 }, shelves: [{ x: 4, y: 2 }, { x: 11, y: 2 }, { x: 17, y: 2 }], kuga: { x: 9, y: 9 }, chair: { x: 9, y: 8 }, haruka: { x: 13, y: 10 }, talk: { x: 11, y: 11 } };
export const SHELF_ROWS18B = (() => {
  const g = grid(24, 18, 'f'); fill(g, 0, 0, 23, 1, 'w'); fill(g, 0, 17, 23, 17, 'w'); fill(g, 0, 0, 0, 17, 'w'); fill(g, 23, 0, 23, 17, 'w'); fill(g, 1, 16, 9, 16, 'w'); fill(g, 13, 16, 22, 16, 'w');
  for (const q of SHELF_POS18B.shelves) fill(g, q.x - 3, q.y, q.x + 3, q.y, 'o'); put(g, [[3, 7], [20, 13], [8, 4], [9, 8]], 'o'); return toRows(g);
})();
export const SHELF_SCENERY18B = [...SHELF_POS18B.shelves.map((q, i) => at(`gshelf${i}`, q.x, q.y)), ...scene(SHELF_ITEMS18B), ...SHELF_WALL18B.map((q) => wallAt(q.k, q.x, q.y)), at('gladder', 8, 4), at('glamp0', 3, 7), at('glamp0', 20, 13), at('gstool', 9, 8)];
export const SHELF_PRINTS18B = [{ art: 'pool18', x: 11, y: 9, w: 9, h: 6, c: 3, id: 'c3' }, { art: 'pool18', x: 5, y: 4, w: 6, h: 3, c: 0, id: 'c0' }, { art: 'pool18', x: 18, y: 4, w: 6, h: 3, c: 2, id: 'c2' }];
