// 第6部 第2章 第2幕「残った音」の 地図の 形の 下じき（物語の 係）※ ネタバレ注意（docs/part6/serifu-c19b.txt）。字と タイルの 表は docs/part6-c19b.md の 2
//   ここに ある のは 骨組み: 歩ける 所・しかけの 場所・人と 場面の 立つ 所。置き物・床の 絵は 絵の 係が 足す（しかけの マスと 道は うごかさない。うごかしたら test/c19b-base.test.js）
//   音の 島（残り足）: M 印の 石 / P 板 / G 戸 / t うすい 床（乗ると 割れて、off だけ ずれた 下の 段 l へ。l は 上と 同じ 形 ＝ 下を 歩いた 形で、残り足が 上を 歩く）/ s 順に ふむ 石 / g すき間（橋が かかる）
//   夕けむりの 島（ふいご）: a〜h 囲いの 中（0 無し ＝ 下の 道・1 うすい ＝ 通れない・2 濃い ＝ 上の 道）/ r 囲いの ふち（low は 0 の 時・high は 2 の 時だけ 開く 口）/ F ふいご / H 石段 / u 高い 道（地面とは H だけで つながる）
import { grid, toRows, fill, put, disc } from './c16b-rows.js';
import { C19B_MAP as M } from './c19b-flags.js';

const q = (x, y) => ({ x, y }), rect = (x, y, w, h = 1) => ({ x, y, w, h }), row = (x0, x1, y) => Array.from({ length: x1 - x0 + 1 }, (_, i) => q(x0 + i, y));
const cells = (x0, y0, x1, y1) => { const o = []; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) o.push([x, y]); return o; };
export const SOLID19B = 'WRo~wGgrFqabc'; // しかけが 開けない かぎり 通れない 字（囲いは a〜c まで 使って いる。f は 床）

// ═════════════ 音の 島 1（舟着き → 塩の 原 → 戸。46×48）═════════════
export const O1_POS19 = { arrive: q(22, 41), south: row(21, 23, 44), north: row(22, 23, 0), back: q(22, 3), okumi: q(31, 38), hashira: q(10, 38), hori: q(29, 33), kago: q(13, 36), ishi: rect(6, 34, 34), start: q(22, 38) };
const O1 = (() => {
  const g = grid(46, 48, 'W'); fill(g, 1, 42, 44, 47, '~'); fill(g, 21, 42, 23, 44, 'k'); fill(g, 6, 28, 39, 41, '.'); fill(g, 6, 5, 39, 23, '.');
  fill(g, 22, 24, 23, 27, 'p'); fill(g, 22, 0, 23, 23, 'p'); fill(g, 22, 28, 23, 41, 'p');
  for (const [x, y, w, h] of [[8, 31, 2, 1], [35, 34, 2, 2], [13, 17, 3, 2], [29, 12, 2, 2], [33, 19, 3, 1], [10, 9, 2, 1], [17, 21, 2, 1]]) fill(g, x, y, x + w - 1, y + h - 1, 'W');
  put(g, [[17, 33]], 'M'); put(g, [[31, 30], [22, 23], [23, 23]], 'P'); put(g, [[22, 26], [23, 26]], 'G'); return toRows(g);
})();
export const O1_ASHI = { marks: [{ id: 'o1m', at: [17, 33] }], doors: [{ id: 'o1d', cells: [[22, 26], [23, 26]], out: [[31, 30]], in: [[22, 23], [23, 23]] }] };
export const O1_CHESTS = [[37, 37], [36, 8]];

// ═════════════ 音の 島 2（家と、毎晩の 石 → うすい 床。48×50）═════════════
export const O2_POS19 = { arrive: q(23, 46), south: row(23, 24, 49), north: row(23, 24, 0), back: q(23, 3), ishi: q(39, 41), sae: q(38, 41), koshi: q(33, 43), ie: [q(11, 44), q(17, 45)], hori: q(29, 41), hadashi: q(20, 42), yuka: rect(6, 38, 24), start: q(23, 44) };
const OFF2 = [14, 0]; // うすい 床 → 下の 段
const O2 = (() => {
  const g = grid(48, 50, 'W'); fill(g, 6, 35, 29, 47, '.'); fill(g, 30, 38, 42, 47, '.'); fill(g, 6, 5, 31, 26, '.'); fill(g, 32, 5, 41, 22, '.'); fill(g, 23, 35, 24, 49, 'p'); fill(g, 23, 0, 24, 26, 'p');
  fill(g, 20, 27, 27, 34, 't'); fill(g, 16, 29, 19, 30, '.'); fill(g, 34, 27, 41, 34, 'l'); fill(g, 30, 29, 33, 30, 'l'); fill(g, 36, 35, 37, 37, 'l');
  for (const [x, y] of [[22, 31], [23, 31], [25, 29]]) put(g, [[x, y], [x + OFF2[0], y + OFF2[1]]], 'R'); // 上にも 下にも 同じ 岩
  fill(g, 7, 38, 15, 43, 'w'); fill(g, 8, 39, 14, 42, 'f'); fill(g, 11, 43, 11, 43, 'f');
  for (const [x, y, w, h] of [[36, 39, 2, 1], [41, 40, 1, 3], [10, 20, 3, 2], [33, 9, 2, 3], [15, 10, 2, 1], [28, 17, 2, 2], [9, 7, 2, 1]]) fill(g, x, y, x + w - 1, y + h - 1, 'W');
  put(g, [[21, 37]], 'M'); return toRows(g);
})();
export const O2_ASHI = { marks: [{ id: 'o2m', at: [21, 37] }], thin: { cells: cells(20, 27, 27, 34).filter(([x, y]) => O2[y][x] === 't'), off: OFF2 } };
export const O2_CHESTS = [[16, 29], [39, 7]]; // 1つ目は、残り足に 遠回りさせると 取れる

// ═════════════ 音の 島 3（順に ふむ 石と 橋 → くぼ地。46×48）═════════════
export const O3_POS19 = { arrive: q(22, 44), south: row(22, 23, 47), boss: q(23, 6), bossTrig: rect(10, 12, 27), bossStart: q(23, 11), ana: q(23, 4), naru: q(37, 16), naruStart: q(35, 17), hashi: rect(6, 41, 34), start: q(23, 12) };
const O3 = (() => {
  const g = grid(46, 48, 'W'); fill(g, 6, 30, 39, 45, '.'); fill(g, 22, 30, 23, 47, 'p'); fill(g, 12, 22, 33, 29, 'g'); fill(g, 6, 14, 39, 21, '.'); disc(g, 23, 8, 14, 6, 'C'); fill(g, 22, 14, 23, 20, 'p'); fill(g, 0, 0, 45, 1, 'W');
  for (const [x, y, w, h] of [[28, 38, 3, 2], [33, 43, 2, 1], [34, 31, 2, 2], [11, 17, 2, 1], [30, 18, 2, 1]]) fill(g, x, y, x + w - 1, y + h - 1, 'W');
  put(g, [[13, 44]], 'M'); put(g, [[13, 40], [18, 37], [13, 34], [8, 37]], 's'); put(g, [[22, 21], [23, 21]], 'P'); return toRows(g);
})();
export const O3_ASHI = { marks: [{ id: 'o3m', at: [13, 44] }], spans: [{ id: 'o3b', stones: [[13, 40], [18, 37], [13, 34], [8, 37]], cells: [29, 28, 27, 26, 25, 24, 23, 22].map((y) => [[22, y], [23, y]]), in: [[22, 21], [23, 21]] }] };
export const O3_CHESTS = [[37, 35], [8, 19]];

// ═════════════ 夕けむりの 島 1（舟着き・えんとつの 海を 見下ろす 所・最初の ふいご。48×48）═════════════
//   囲いの 口: low … けむりが 無い 時の 口・high … 濃い 時の 口。ふいごは stand に 立って いれば、どちらを 向いて いても 押せる。from の けむりが 全部、みぞの 先の to へ
const room = (id, x, y, w, h, first, low, high = []) => ({ id, box: rect(x, y, w, h), first, low, high });
const court = (g, r) => { const b = r.box; fill(g, b.x - 1, b.y - 1, b.x + b.w, b.y + b.h, 'r'); fill(g, b.x, b.y, b.x + b.w - 1, b.y + b.h - 1, r.id); };
export const K1_POS19 = { arrive: q(23, 42), south: row(22, 24, 45), north: row(23, 24, 0), back: q(23, 3), miru: rect(6, 38, 36), fuigo: rect(6, 30, 36), start: q(23, 40) };
export const K1_ROOMS = [room('a', 17, 21, 4, 4, 1, [[18, 25], [19, 25], [18, 20], [19, 20]]), room('b', 27, 21, 4, 4, 1, [], [[26, 22], [26, 23], [31, 22], [31, 23]])];
// ふいごの 台。横向きの 物は、上下を 低い 石積みに（手前の 高い かべで、ふいごが かくれる ため）
const stand19 = (g, l) => { for (const f of l) if ('LR'.includes(f.dir)) put(g, [[f.at[0], f.at[1] - 1], [f.at[0], f.at[1] + 1], [f.at[0], f.at[1] + 2]].filter(([x, y]) => g[y][x] === 'W'), 'r'); put(g, l.map((f) => f.at), 'F'); };
export const K1_FUIGO = [{ id: 'k1f', at: [15, 22], dir: 'R', stand: [14, 22], from: 'a', to: 'b' }];
const K1 = (() => {
  const g = grid(48, 48, 'W'); fill(g, 0, 43, 47, 47, '~'); fill(g, 22, 43, 24, 45, 'k'); fill(g, 6, 28, 41, 42, '.'); fill(g, 23, 28, 24, 42, 'p'); fill(g, 11, 20, 14, 27, '.'); fill(g, 18, 26, 19, 29, 'p');
  fill(g, 17, 15, 24, 19, '.'); fill(g, 23, 20, 24, 20, 'H'); fill(g, 23, 21, 25, 24, 'u'); fill(g, 32, 14, 34, 24, 'u'); fill(g, 32, 13, 34, 13, 'H'); fill(g, 6, 5, 41, 12, '.'); fill(g, 23, 0, 24, 12, 'p');
  for (const r of K1_ROOMS) court(g, r); stand19(g, K1_FUIGO); for (const [x, y, w, h] of [[9, 32, 2, 2], [33, 31, 2, 2], [30, 37, 2, 1], [14, 7, 2, 2], [28, 8, 2, 2]]) fill(g, x, y, x + w - 1, y + h - 1, 'W'); return toRows(g);
})();
export const K1_DROPS = [{ ...rect(38, 12, 2), to: [38, 29] }, { ...rect(17, 16, 1, 2), to: [12, 21] }]; // 段から 下りる（いつでも）
export const K1_CHESTS = [[8, 37], [9, 7]];

// ═════════════ 夕けむりの 島 2（宿の 外と 中・柱・ふいご 三つ。48×50）═════════════
export const K2_POS19 = { arrive: q(10, 46), south: row(10, 11, 49), north: row(10, 11, 0), back: q(10, 3), yado: rect(32, 13, 10, 7), door: row(36, 37, 19), out: q(36, 21), inn: q(37, 46), exit: row(37, 38, 48), hashira: q(34, 21), touji: q(37, 43), taku: rect(33, 43, 3, 2), isu: [q(39, 22), q(40, 22)], kutsu: q(39, 21), start: q(36, 24) };
export const K2_ROOMS = [room('a', 23, 34, 4, 4, 1, [[22, 35], [22, 36], [27, 35], [27, 36]]), room('b', 23, 24, 4, 4, 0, [], [[27, 25], [27, 26], [22, 25], [22, 26]]), room('c', 23, 15, 4, 4, 1, [], [[27, 16], [27, 17], [22, 16], [22, 17]])];
export const K2_FUIGO = [
  { id: 'k2f', at: [24, 39], dir: 'U', stand: [24, 40], from: 'a', to: 'b' },
  { id: 'k2g', at: [24, 29], dir: 'U', stand: [24, 30], from: 'b', to: 'c' },
  { id: 'k2h', at: [24, 13], dir: 'D', stand: [24, 12], from: 'c', to: 'b' },
];
const K2 = (() => {
  const g = grid(48, 50, 'W'); fill(g, 5, 33, 19, 47, '.'); fill(g, 10, 33, 11, 49, 'p'); fill(g, 20, 35, 21, 36, 'p'); fill(g, 20, 40, 27, 42, '.'); // 舟着きの 側
  fill(g, 30, 8, 42, 38, '.'); fill(g, 28, 35, 29, 36, 'p'); fill(g, 21, 30, 29, 31, '.'); fill(g, 21, 9, 29, 12, '.'); // 宿の 庭
  fill(g, 29, 25, 29, 26, 'H'); fill(g, 28, 25, 28, 26, 'u'); fill(g, 29, 16, 29, 17, 'H'); fill(g, 28, 16, 28, 17, 'u');
  fill(g, 5, 4, 19, 28, '.'); fill(g, 14, 13, 21, 20, 'W'); fill(g, 16, 15, 20, 18, 'u'); fill(g, 21, 16, 21, 17, 'u'); fill(g, 21, 25, 21, 26, 'u'); fill(g, 20, 25, 20, 26, 'H'); fill(g, 10, 0, 11, 27, 'p'); // 出口の 側・高い 所の 箱
  for (const r of K2_ROOMS) court(g, r); stand19(g, K2_FUIGO);
  fill(g, 32, 13, 41, 19, 'o'); fill(g, 36, 19, 37, 19, 'p'); fill(g, 30, 40, 45, 49, 'w'); fill(g, 31, 42, 44, 47, 'f'); fill(g, 37, 48, 38, 48, 'f'); // 宿（外・中）
  for (const [x, y, w, h] of [[7, 37, 2, 1], [15, 42, 2, 2], [32, 31, 2, 2], [40, 27, 2, 1], [7, 9, 2, 2], [16, 24, 2, 1]]) fill(g, x, y, x + w - 1, y + h - 1, 'W'); return toRows(g);
})();
export const K2_DROPS = [{ ...rect(7, 28, 2), to: [7, 34] }, { ...rect(17, 18, 2), to: [17, 22] }, { ...rect(21, 30, 1, 2), to: [18, 34] }];
export const K2_CHESTS = [[17, 16], [41, 10]]; // 1つ目は、けむりを c へ 寄せると 取れる

// ═════════════ 夕けむりの 島 3（古い えんとつの 根元・ふいご 三つ。46×48）═════════════  けむりは a → b → c → a の 輪
export const K3_POS19 = { arrive: q(22, 44), south: row(22, 23, 47), boss: q(20, 7), bossTrig: rect(27, 3, 1, 11), bossStart: q(25, 9), ana: q(20, 5), start: q(28, 9) };
export const K3_ROOMS = [
  room('a', 9, 28, 6, 4, 1, [[9, 32], [10, 32], [9, 27], [10, 27]], [[13, 32], [14, 32], [13, 27], [14, 27], [15, 29], [15, 30]]),
  room('b', 25, 28, 6, 4, 1, [[25, 32], [26, 32], [25, 27], [26, 27]], [[29, 32], [30, 32], [29, 27], [30, 27]]),
  room('c', 33, 17, 4, 4, 1, [], [[34, 21], [35, 21], [34, 16], [35, 16]]),
];
export const K3_FUIGO = [
  { id: 'k3f', at: [7, 29], dir: 'R', stand: [6, 29], from: 'a', to: 'b' },
  { id: 'k3g', at: [23, 29], dir: 'R', stand: [22, 29], from: 'b', to: 'c' },
  { id: 'k3h', at: [38, 18], dir: 'L', stand: [39, 18], from: 'c', to: 'a' },
];
const K3 = (() => {
  const g = grid(46, 48, 'W'); fill(g, 5, 36, 38, 45, '.'); fill(g, 4, 28, 6, 36, '.'); fill(g, 22, 36, 23, 47, 'p'); // 入口の 側
  fill(g, 5, 17, 30, 24, '.'); fill(g, 31, 24, 41, 25, '.'); fill(g, 39, 16, 41, 25, '.'); fill(g, 20, 25, 22, 31, '.'); // まん中
  for (const x of [9, 25]) { fill(g, x, 33, x + 1, 35, 'p'); fill(g, x, 25, x + 1, 26, 'p'); fill(g, x + 4, 33, x + 5, 34, 'u'); fill(g, x + 4, 35, x + 5, 35, 'H'); fill(g, x + 4, 26, x + 5, 26, 'u'); fill(g, x + 4, 25, x + 5, 25, 'H'); }
  fill(g, 16, 28, 18, 31, 'u'); fill(g, 34, 22, 35, 22, 'u'); fill(g, 34, 23, 35, 23, 'H'); fill(g, 34, 15, 35, 15, 'u'); fill(g, 34, 14, 35, 14, 'H'); // 高い 道
  fill(g, 26, 5, 38, 13, '.'); disc(g, 20, 8, 12, 5, 'C'); fill(g, 9, 10, 13, 13, '.', ['W']); fill(g, 0, 0, 45, 1, 'W'); // 灰の 広場
  for (const r of K3_ROOMS) court(g, r); stand19(g, K3_FUIGO); for (const [x, y, w, h] of [[8, 40, 2, 2], [31, 39, 3, 1], [13, 19, 2, 2], [36, 7, 2, 2]]) fill(g, x, y, x + w - 1, y + h - 1, 'W'); return toRows(g);
})();
export const K3_DROPS = [{ ...rect(10, 13, 2), to: [10, 18] }, { ...rect(16, 31, 2), to: [16, 37] }];
export const K3_CHESTS = [[18, 29], [6, 21]]; // 1つ目は、けむりを a へ 寄せると 取れる

export const C19B_ROWS = { [M.o1]: O1, [M.o2]: O2, [M.o3]: O3, [M.k1]: K1, [M.k2]: K2, [M.k3]: K3 };
export const C19B_POS = { [M.o1]: O1_POS19, [M.o2]: O2_POS19, [M.o3]: O3_POS19, [M.k1]: K1_POS19, [M.k2]: K2_POS19, [M.k3]: K3_POS19 };
export const C19B_CHEST_SPOTS = { [M.o1]: O1_CHESTS, [M.o2]: O2_CHESTS, [M.o3]: O3_CHESTS, [M.k1]: K1_CHESTS, [M.k2]: K2_CHESTS, [M.k3]: K3_CHESTS };
export const SEA_POS19B = { oto: row(30, 31, 15), otoBack: q(30, 17), kemuri: row(66, 67, 15), kemuriBack: q(66, 17), lanes: [rect(26, 14, 9, 4), rect(62, 14, 9, 4)] }; // 根の 海（c19a_sea）の 北の 島の 舟着き・もやを 抜けられる 筋
// しかけの ある 地図（c19b-rules.js へ わたす 形）
const book = (id, o) => ({ id, rows: C19B_ROWS[id], solid: SOLID19B, start: [C19B_POS[id].arrive.x, C19B_POS[id].arrive.y], ...o }), pq = (p) => [p.x, p.y];
export const PLAY19B = {
  [M.o1]: book(M.o1, { ashi: O1_ASHI }), [M.o2]: book(M.o2, { ashi: O2_ASHI }), [M.o3]: book(M.o3, { ashi: O3_ASHI }),
  [M.k1]: book(M.k1, { rooms: K1_ROOMS, fuigo: K1_FUIGO, drops: K1_DROPS }),
  [M.k2]: book(M.k2, { rooms: K2_ROOMS, fuigo: K2_FUIGO, drops: K2_DROPS, links: [...K2_POS19.door.map((p) => [pq(p), pq(K2_POS19.inn)]), ...K2_POS19.exit.map((p) => [pq(p), pq(K2_POS19.out)])] }),
  [M.k3]: book(M.k3, { rooms: K3_ROOMS, fuigo: K3_FUIGO, drops: K3_DROPS }),
};
