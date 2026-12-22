










const grid = (w, h, ch = '#') => Array.from({ length: h }, () => Array(w).fill(ch));
const rectOf = (g) => (x0, y0, x1, y1, ch) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = ch; };


export const G1_W = 31, G1_H = 40;
function g1Grid() {
const g = grid(G1_W, G1_H);
const rect = rectOf(g);

rect(2, 33, 28, 37, '.');

rect(8, 3, 22, 32, '~');

rect(2, 3, 6, 32, '.');
rect(24, 3, 28, 32, '.');

rect(2, 28, 3, 29, '#'); rect(5, 24, 6, 25, '#'); rect(2, 12, 3, 13, '#'); rect(5, 8, 6, 8, '#');
rect(27, 28, 28, 29, '#'); rect(24, 24, 25, 25, '#'); rect(27, 17, 28, 18, '#');

rect(2, 18, 6, 19, 'b');
rect(24, 10, 28, 11, 'n');

for (const [x, y] of [[4, 31], [3, 30], [5, 27], [4, 22], [6, 15], [3, 10], [4, 5], [26, 31], [25, 27], [27, 22], [26, 15], [25, 13], [27, 6]]) g[y][x] = 'm';

for (const y of [30, 22, 14, 6]) { g[y][7] = 'L'; g[y][23] = 'R'; }

g[4][6] = 'c'; g[30][28] = 'c'; g[15][2] = 'c';

g[4][26] = 'S';
g[38][15] = 'X'; rect(14, 38, 14, 38, '#'); rect(16, 38, 16, 38, '#');
return g;
}
export const G1_ROWS = g1Grid().map((r) => r.join(''));


export const G2_W = 31, G2_H = 34;
function g2Grid() {
const g = grid(G2_W, G2_H);
const rect = rectOf(g);
rect(2, 27, 28, 31, '.');
rect(8, 3, 22, 26, '~');
rect(2, 3, 6, 26, '.');
rect(24, 3, 28, 26, '.');
rect(2, 22, 3, 23, '#'); rect(5, 11, 6, 12, '#'); rect(27, 22, 28, 23, '#'); rect(24, 15, 25, 16, '#');

rect(2, 16, 6, 17, 'd');

rect(13, 1, 17, 5, '.');
rect(7, 4, 12, 4, 'D'); rect(18, 4, 23, 4, 'D');
g[0][15] = '#';
g[1][15] = 'X';

g[28][5] = 'F';

for (const [x, y] of [[4, 25], [3, 19], [5, 14], [4, 9], [2, 4], [26, 25], [25, 19], [27, 13], [26, 9]]) g[y][x] = 'm';
for (const y of [24, 18, 12, 6]) { g[y][7] = 'L'; g[y][23] = 'R'; }
g[24][2] = 'c'; g[17][28] = 'c'; g[3][6] = 'c';

g[31][15] = 'S';
return g;
}
export const G2_ROWS = g2Grid().map((r) => r.join(''));


export const GRAVE_W = 31, GRAVE_H = 25;
function graveGrid() {
const g = grid(GRAVE_W, GRAVE_H, 'r');
const rect = rectOf(g);
rect(2, 2, 28, 22, 'g');

for (const [x, y] of [[2, 2], [3, 2], [2, 3], [28, 2], [27, 2], [28, 3], [2, 22], [2, 21], [28, 22], [28, 21]]) g[y][x] = 'r';

rect(13, 3, 17, 5, 'H');

for (const [x, y] of [[5, 6], [9, 4], [21, 4], [25, 6], [4, 10], [8, 9], [22, 9], [26, 10], [5, 14], [9, 16], [21, 16], [25, 14],
[4, 19], [8, 20], [22, 20], [26, 19], [11, 7], [19, 7]]) g[y][x] = 'o';

rect(27, 8, 28, 9, 'r');

g[20][13] = 'T';

g[3][4] = 'c'; g[21][27] = 'c';

g[23][15] = 'X';
return g;
}
export const GRAVE_ROWS = graveGrid().map((r) => r.join(''));



export const C9D_POS = {
c9d_g1: {
enter: { x: 15, y: 36 }, // 着く 所（岸から 来た）
exit: { x: 15, y: 38 }, // ピラミッドの 岸への 出口
stairs: { x: 26, y: 4 }, // 2階への 階段
arrive: { x: 11, y: 34, w: 9, h: 3 }, // 着いた 時の 場面
stones: [
{ id: 'g1a', x: 4, y: 21, echo: 2, lane: 'L' }, { id: 'g1b', x: 26, y: 21, echo: 2, lane: 'R' },
{ id: 'g1c', x: 4, y: 6, echo: 3, lane: 'L' }, { id: 'g1d', x: 26, y: 13, echo: 3, lane: 'R' },
],
},
c9d_g2: {
enter: { x: 15, y: 30 }, // 1階から 来た（階段の となり）
stairs: { x: 15, y: 31 }, // 1階への 階段
exit: { x: 15, y: 1 }, // はかばへの 出口
fount: { x: 5, y: 28 },
arrive: { x: 12, y: 28, w: 7, h: 3 },
stones: [
{ id: 'g2a', x: 4, y: 20, echo: 4, lane: 'L' }, { id: 'g2b', x: 26, y: 20, echo: 4, lane: 'R' },

{ id: 'g2c', x: 4, y: 7, echo: 5, lane: 'L' }, { id: 'g2d', x: 26, y: 11, echo: 5, lane: 'R' }, { id: 'g2e', x: 26, y: 6, echo: 5, lane: 'R' },
],
},
c9d_grave: {
enter: { x: 15, y: 21 }, // 着く 所
exit: { x: 15, y: 23 },
arrive: { x: 12, y: 19, w: 7, h: 3 }, // 着いた 時の 場面
mu: { x: 15, y: 12 }, // 魔人の いる 所（まん中）
muScene: { x: 10, y: 14, w: 11, h: 3 }, // 魔人の 場面
hollow: { x: 15, y: 4 }, // 大きな くぼみ
hollowScene: { x: 11, y: 6, w: 9, h: 2 }, // 大きな くぼみの 場面
rock: { x: 27, y: 8 }, // 少年の 立つ 岩
tablet: { x: 13, y: 20 },
},
};

export const SHORE_DOOR9D = { x: 86, y: 3 };
export const SHORE_STONES9D = [{ id: 'sh_l', x: 84, y: 4, echo: 1, lane: 'L' }, { id: 'sh_r', x: 88, y: 4, echo: 1, lane: 'R' }];
export const SHORE_SCENE9D = { x: 84, y: 5, w: 5, h: 2 }; // とびらの 前の 場面
