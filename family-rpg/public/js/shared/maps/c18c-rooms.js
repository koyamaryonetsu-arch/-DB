// 第6部 第1章 第3幕の 地図の 形 その2（土地の 係）: しおり場・家の 中 4つ・綱倉の 床下・一番 高い 所。c18c-rows.js から まとめて 出す ※ ネタバレ注意
//   名前（*_ROWS18C・*_POS18C・*_ITEMS18C・HOLD_CHESTS18C）は 台本が 使うので、形を かえても のこす。文字の 表は c18c.js の LEG_E・LEG_I・LEG_L・LEG_S
import { grid, toRows, fill, put, disc } from './c16b-rows.js';
import { hash2 } from '../rng.js';
const q = (x, y) => ({ x, y }), it = (id, x, y, w = 1, o = {}) => ({ id, x, y, w, ...o }), at = (k, x, y, w = 1, o = {}) => ({ k, x: x + (w % 2 ? 0.5 : 1), y: y + 0.84, ...o });
const nz = (x, s) => { const i = Math.floor(x / 4), u = x / 4 - i, a = u * u * (3 - 2 * u); return hash2(i, 1, s) * (1 - a) + hash2(i + 1, 1, s) * a; };
const stand = (g, l, ch = 'o') => { for (const [, x, y, w = 1] of l) for (let i = 0; i < w; i++) g[y][x - Math.floor((w - 1) / 2) + i] = ch; }, art = (l) => l.map(([k, x, y, w = 1, o]) => at(k, x, y, w || 1, o));
const HOME = 'c18c_home', TEAR = 'c18c_tear';

// ───── しおり場（44×30）───── 帆の すそが、大きな 石で 押さえて ある。北が 町（すその 切れ目）・南が 船団からの 道。まわりは 灰色の 空
export const EDGE_POS18C = { arrive: q(22, 25), south: q(22, 28), north: q(22, 1), back: q(22, 3), stand: q(22, 5), chairs: { x: 12, y: 14, n: 11, dx: 2 }, seto: q(22, 9), rest: q(33, 8) };
export const EDGE_ITEMS18C = [it('stone', 7, 12, 3), it('broom', 19, 4), it('sand', 25, 4)];
const DECO_E = [['estone0', 7, 12, 3], ['estone1', 6, 17, 2], ['estone0', 11, 21, 3], ['estone1', 16, 23, 2], ['estone0', 36, 13, 3], ['estone1', 36, 18, 2], ['estone0', 31, 21, 3], ['estone1', 27, 23, 2], ['tbroom', 19, 4], ['esand', 25, 4], ['tlamp0', 17, 6], ['tlamp1', 27, 6], ['troll', 9, 6, 3], ['tcoil', 36, 6], ['tbench', 34, 10, 2]];
export const EDGE_ROWS18C = (() => {
  const W = 44, H = 30, g = grid(W, H, 'y'); disc(g, 22, 12, 18.5, 11.5, 'e'); for (let y = 21; y < H; y++) { const w = 1.6 + nz(y, 2401) * 1.2 + Math.max(0, 25 - y) * 0.7; for (let x = 0; x < W; x++) if (Math.abs(x - 22) <= w) g[y][x] = 'e'; }
  fill(g, 0, 0, W - 1, 2, 'S'); for (const [x0, x1] of [[2, 20], [24, 41]]) for (let x = x0; x <= x1; x++) if (g[3][x] === 'y') g[3][x] = 'S';
  for (let y = 1; y < 4; y++) for (const x of [21, 22, 23]) g[y][x] = 'e'; stand(g, DECO_E); return toRows(g);
})();
export const EDGE_SCENERY18C = art(DECO_E);

// ───── 家の 中 ─────（かべ 2マス・床・まん中に しき布。家の 物も みな まっすぐ）
const inside = (w, h, mats, deco) => { const g = grid(w, h, '#'); fill(g, 1, 2, w - 2, h - 2, 'f'); for (const m of mats) fill(g, ...m, 'm'); stand(g, deco); return toRows(g); };
export const TOWA_POS18C = { arrive: q(9, 11), south: q(9, 12), towa: q(9, 5), table: q(5, 8), seto: q(13, 9) };
export const TOWA_ITEMS18C = [it('bowls', 5, 3, 2), it('sail', 9, 3, 3), it('pins', 12, 3), it('spool', 14, 3), it('stove', 2, 3)];
const DECO_TW = [['istove', 2, 3], ['ibowl', 5, 3, 2], ['isail', 9, 3, 3], ['ipins', 12, 3], ['tspool', 14, 3], ['tspool', 15, 3], ['itable', 5, 7, 3], ['troll', 14, 6, 3], ['tpot0', 1, 11], ['tlamp0', 16, 10]];
export const TOWA_ROWS18C = inside(18, 14, [[8, 6, 10, 12]], DECO_TW), TOWA_SCENERY18C = art(DECO_TW);
export const GUEST_POS18C = { arrive: q(20, 15), south: q(20, 16), ring: q(20, 9), kanna: q(8, 6), yonaga: q(34, 13), sawara: q(29, 6), wall: q(16, 13) };
export const GUEST_ITEMS18C = [it('nails', 16, 2, 9), it('kanna', 7, 4, 2), it('pods', 14, 9)];
const BEDS = [[3, 4], [11, 4], [24, 4], [32, 4], [36, 4], [3, 8], [3, 12], [8, 12], [27, 12], [31, 12], [36, 9]], DECO_G = [['inails0', 16, 2, 9, { not: HOME }], ['inails1', 16, 2, 9, { flag: HOME }], ['ishelf', 7, 4, 2], ['ipod', 14, 9], ...BEDS.flatMap(([x, y]) => [['ibed0', x, y, 2, { not: HOME }], ['ibed1', x, y, 2, { flag: HOME }]]), ['tlamp1', 22, 5], ['itable', 25, 9, 3], ['tshoe', 24, 15, 0], ['tpot1', 38, 15], ['tbuck', 1, 15]];
export const GUEST_ROWS18C = inside(40, 18, [[19, 5, 21, 16], [8, 9, 12, 10], [22, 10, 33, 10]], DECO_G.filter((d) => d[3] !== 0)), GUEST_SCENERY18C = art(DECO_G);
export const HALL_POS18C = { arrive: q(12, 13), south: q(12, 14), pan: q(12, 4) };
export const HALL_ITEMS18C = [it('pan', 12, 3, 3)];
const DECO_H = [['ipan', 12, 3, 3], ['ibowl', 7, 3, 2], ['ibowl', 16, 3, 2], ['tstall0', 20, 3, 4], ['istove', 3, 3], ['ihtab', 5, 8, 4], ['ihtab', 18, 8, 4], ['ihtab', 5, 12, 4], ['ihtab', 18, 12, 4], ['tlamp1', 9, 6], ['tlamp0', 15, 6]];
export const HALL_ROWS18C = inside(24, 16, [[11, 5, 13, 14]], DECO_H), HALL_SCENERY18C = art(DECO_H);
export const WIN_POS18C = { arrive: q(7, 9), south: q(7, 10), desk: q(7, 5), window: q(10, 3) };
export const WIN_ITEMS18C = [it('desk', 7, 4, 2)];
const DECO_W = [['iwin', 10, 2, 2], ['idesk', 7, 4, 2], ['ibowl', 4, 3, 2], ['istove', 1, 3], ['ibed1', 2, 7, 2], ['tpot0', 12, 5], ['tpot1', 12, 9]];
export const WIN_ROWS18C = inside(14, 12, [[6, 6, 8, 10]], DECO_W), WIN_SCENERY18C = art(DECO_W);

// ───── 綱倉の 床下（32×26。魔物が 出る）─────  綱の たなの 間を ぬう。どの 角も 行き止まりに しない
export const HOLD_POS18C = { arrive: q(16, 21), south: q(16, 23) };
export const HOLD_CHESTS18C = [[5, 4], [26, 6]];
const RACKS = [[6, 7, 6], [14, 7, 9], [6, 12, 3], [12, 12, 6], [21, 12, 6], [4, 17, 9], [20, 17, 9]], DECO_L = [['hlamp', 10, 4], ['hlamp', 21, 10], ['hlamp', 3, 14], ['hlamp', 28, 15], ['hlamp', 13, 21], ['hlamp', 19, 21], ['tcoil', 18, 3], ['tcoil', 20, 3], ['tcoil', 4, 21], ['tcoil', 6, 21], ['troll', 26, 21, 3], ['tspool', 11, 10], ['tbuck', 28, 10]];
export const HOLD_ROWS18C = (() => { const g = grid(32, 26, '#'); fill(g, 2, 3, 29, 22, 'f'); fill(g, 15, 23, 17, 23, 'f'); for (const [x, y, w] of RACKS) fill(g, x, y, x + w - 1, y + 1, 'o'); stand(g, DECO_L); return toRows(g); })();
export const HOLD_SCENERY18C = [...RACKS.flatMap(([x, y, w]) => Array.from({ length: w / 3 }, (_, i) => at('hrack', x + 1 + i * 3, y + 1))), ...art(DECO_L)];

// ───── 一番 高い 所（40×32）─────  tear … 裂け目。c18c_tear の 後は、長い もどる ぬい目
export const TOP_POS18C = { arrive: q(20, 28), south: q(20, 30), tear: { x: 20, y: 10, w: 9 }, haruka: q(20, 11), towa: q(18, 12), start: q(20, 16), line: { x: 1, y: 19, w: 38, h: 1 } };
export const TOP_ITEMS18C = [it('seam', 20, 9, 3, { flag: TEAR }), it('needle', 17, 10, 1, { flag: TEAR })];
export const TOP_SEAMS18C = [[[20, 31], [20, 24], [18, 20], [19, 14]], [[19, 20], [10, 18], [4, 20]], [[19, 20], [29, 18], [36, 19]]], TOP_HOLE18C = { x0: 16, y0: 9, x1: 24, y1: 10 };
const DECO_P = [['smast', 6, 12], ['smast', 33, 12], ['slamp', 22, 27], ['slamp', 25, 14], ['spile', 11, 23, 2], ['sbask', 14, 12]];
export const TOP_ROWS18C = (() => {
  const W = 40, H = 32, g = grid(W, H, 'y'); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (((x - 19.5) / (18 - nz(y, 2403))) ** 2 + ((y - 15) / (12.6 - nz(x, 2405))) ** 2 <= 1 || (Math.abs(x - 20) < 3 && y > 20)) g[y][x] = 'n';
  for (const [x, y, a, b] of [[8, 5, 7, 2.4], [30, 5, 8, 2.6], [3, 14, 3, 3], [36, 14, 3, 3]]) disc(g, x, y, a, b, 'W', ['n']);
  for (const l of TOP_SEAMS18C) for (let i = 1; i < l.length; i++) { const [a, b] = l[i - 1], [c, d] = l[i], k = Math.max(Math.abs(c - a), Math.abs(d - b)) * 2, v = Math.abs(d - b) > Math.abs(c - a); for (let j = 0; j <= k; j++) for (const o of [0, 1]) { const x = Math.round(a + (c - a) * j / k) + (v ? o : 0), y = Math.round(b + (d - b) * j / k) + (v ? 0 : o); if (g[y]?.[x] === 'n') g[y][x] = 's'; } }
  fill(g, TOP_HOLE18C.x0, TOP_HOLE18C.y0, TOP_HOLE18C.x1, TOP_HOLE18C.y1, 'x'); stand(g, DECO_P); put(g, [[20, 30], [21, 30], [20, 28]], 's'); return toRows(g);
})();
export const TOP_SCENERY18C = [...art(DECO_P), at('sneedle', 17, 10, 1, { flag: TEAR })];
const box = { x: 19.5, y: 15.5, w: 40, h: 32 }, lamps = [[20, 10, 6], [10, 22, 4], [30, 23, 4], [33, 9, 3], [7, 10, 3]];
export const TOP_PRINTS18C = [{ art: 'sail18', part: 'floor', mask: TOP_ROWS18C, seams: TOP_SEAMS18C, ...box, lamps, id: 'ft' }, { art: 'sail18', part: 'hill', mask: TOP_ROWS18C, ...box, lamps, up: 1.02, id: 'ht' }, { art: 'tear18', x: 20, y: 9.5, w: 11, h: 3.6, seed: 77, id: 'tt', not: TEAR }, { art: 'mend18', x: 20, y: 9.5, w: 12, h: 3, id: 'mt', flag: TEAR }];
