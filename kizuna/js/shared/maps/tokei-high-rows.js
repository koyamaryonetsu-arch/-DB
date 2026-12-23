









import { sheet, drawClock, CLOCKS } from './tokei-rows.js?v=9cac4326539a';

export const TH_W = 40, TH_H = 28;
export const TH6_W = 42, TH6_H = 27; // 今の 星の塔 6階と おなじ
export const TOP_W = 24, TOP_H = 16;



CLOCKS[7] = { n: 7, cx: 20, cy: 8, R: 4, start: 0, alcoves: [6, 9, 3], enter: 6, goal: 9, levers: [[21, 13], [15, 9], [25, 9]] };

const pillars = (d, list) => { for (const [x, y] of list) d.put(x, y, 'O'); };

export const TH_ROWS = {

6: sheet(TH6_W, TH6_H, (d) => {
d.fill(3, 16, 16, 21, '.'); // 休み所
d.put(8, 22, '>'); d.put(12, 16, 'F'); d.put(15, 21, '$');
d.put(3, 16, 'i'); d.put(16, 16, 'i');
d.put(5, 15, 'M'); d.put(13, 15, 'M');

d.fill(9, 14, 9, 15, '.'); d.fill(3, 8, 14, 13, '.'); d.put(4, 9, '$');
pillars(d, [[7, 10], [11, 10]]);

d.fill(17, 19, 24, 19, '.'); d.fill(25, 14, 25, 19, '.');
d.fill(23, 6, 28, 13, '.');
d.put(24, 8, 'g'); d.put(25, 8, 'g');
d.put(24, 5, 'M'); d.put(27, 13, 'O');

d.put(29, 11, 'Q');

d.fill(30, 6, 38, 12, '.');
d.put(34, 5, '<'); d.put(36, 7, 'g'); d.put(37, 7, 'g'); d.put(38, 12, '$');
pillars(d, [[32, 10]]);
d.put(30, 6, 'i'); d.put(38, 6, 'i');
}),

7: sheet(TH_W, TH_H, (d) => {
d.fill(12, 22, 27, 25, '.'); // 南の 広間
d.put(20, 25, '>'); d.put(26, 24, '$');
pillars(d, [[14, 23], [25, 23]]);
d.put(12, 22, 'i'); d.put(27, 22, 'i');
d.put(16, 21, 'M'); d.put(23, 21, 'M');

d.fill(18, 14, 21, 21, '.');
for (const [y, ch] of [[20, 'p'], [18, 'q'], [16, 'p']]) d.fill(18, y, 21, y, ch);
drawClock(d, CLOCKS[7]);
for (const [x, y] of CLOCKS[7].levers) d.put(x, y, 'L');

d.fill(3, 7, 14, 9, '.');
for (const [x, ch] of [[13, 'q'], [11, 'p'], [9, 'q']]) d.fill(x, 7, x, 9, ch);
d.fill(3, 2, 7, 6, '.');
d.put(4, 2, '<'); d.put(7, 2, 'i');

d.fill(26, 8, 28, 8, '.'); d.fill(29, 5, 34, 11, '.'); d.put(33, 6, '$'); d.put(34, 11, 'i');
}),

8: sheet(TH_W, TH_H, (d) => {
d.fill(6, 18, 33, 25, '.'); // 南の 岸
d.put(20, 25, '>');
pillars(d, [[8, 23], [31, 23]]);
d.put(6, 18, 'i'); d.put(33, 18, 'i');
d.put(5, 19, 'M'); d.put(34, 19, 'M');
d.put(10, 20, 'c'); // ハンドル

d.put(5, 22, '.'); d.fill(2, 20, 4, 24, '.'); d.put(3, 20, 'w');
d.put(34, 22, '.'); d.fill(35, 20, 37, 24, '.'); d.put(37, 20, '$');
d.fill(6, 12, 33, 17, 'r'); // 歯車の ゆか
d.fill(6, 8, 33, 11, '.'); // 北の 岸
d.put(20, 8, '<'); d.put(8, 7, 'k'); d.put(32, 8, '$');
pillars(d, [[12, 9], [28, 9]]);
d.put(6, 8, 'i'); d.put(33, 8, 'i');
}),

9: sheet(TH_W, TH_H, (d) => {
d.fill(12, 20, 27, 25, '.'); // 休み所
d.put(20, 25, '>'); d.put(14, 20, 'F');
d.put(12, 20, 'i'); d.put(27, 20, 'i');
d.put(16, 19, 'M'); d.put(23, 19, 'M');

d.fill(19, 12, 20, 19, '.'); d.fill(14, 6, 25, 11, '.');
d.put(20, 6, '<'); d.put(24, 7, '$');
pillars(d, [[16, 8], [23, 9]]);

d.fill(2, 3, 10, 23, 'z');
d.put(11, 22, 'z'); d.put(12, 22, 'E');
d.fill(2, 18, 9, 18, '#'); d.fill(3, 13, 10, 13, '#'); d.fill(2, 8, 9, 8, '#');
for (const y of [8, 13, 18]) d.fill(4, y, 6, y, 'W');
d.put(3, 4, '$');
d.put(8, 16, 's'); d.put(3, 11, 's'); d.put(8, 6, 's');

d.put(28, 22, 'T'); d.fill(29, 19, 37, 25, '.');
pillars(d, [[30, 20], [36, 20], [30, 24], [36, 24]]);
}),

10: sheet(TH_W, TH_H, (d) => {
d.fill(14, 21, 25, 25, '.'); // 南の へや
d.put(20, 25, '>');
d.put(14, 21, 'i'); d.put(25, 21, 'i');
d.put(16, 20, 'M'); d.put(23, 20, 'M');
d.fill(18, 13, 21, 20, '.');
d.fill(4, 2, 35, 12, '.'); // 心臓の 広間
d.fill(8, 1, 32, 1, 'K'); d.put(20, 1, 'U');
pillars(d, [[7, 4], [32, 4], [7, 10], [32, 10]]);
d.put(5, 3, '$'); d.put(34, 3, '$');
d.put(4, 2, 'i'); d.put(35, 2, 'i');
}),

top: sheet(TOP_W, TOP_H, (d) => {
d.fill(3, 3, 20, 12, '.');
d.put(12, 12, '>'); d.put(12, 4, '$');
for (const x of [5, 9, 14, 18]) d.put(x, 2, 'n');
d.put(3, 3, 'i'); d.put(20, 3, 'i');
}),
};
