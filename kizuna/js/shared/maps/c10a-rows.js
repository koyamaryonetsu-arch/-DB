











const grid = (w, h, ch = '#') => Array.from({ length: h }, () => Array(w).fill(ch));
const rectOf = (g) => (x0, y0, x1, y1, ch) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = ch; };


function r1Grid() {
const g = grid(29, 40);
const rect = rectOf(g);

rect(9, 1, 19, 4, '.');
g[1][14] = 'U';

rect(13, 5, 15, 17, '.');
rect(11, 7, 12, 8, '.'); rect(16, 11, 17, 12, '.');

rect(4, 18, 26, 20, 'V');
rect(13, 18, 15, 20, 'B');
g[16][16] = 'L';

rect(13, 21, 15, 33, '.');
rect(9, 34, 19, 37, '.');
g[38][14] = 'D';

rect(4, 9, 12, 10, '.');
rect(2, 9, 3, 31, '.');
rect(4, 30, 12, 31, '.');

g[24][1] = 'c';
g[2][18] = 'c';

rect(20, 24, 26, 30, 'V'); rect(17, 24, 19, 26, '#');
rect(18, 6, 25, 14, 'V');
return g;
}
export const R1_ROWS = r1Grid().map((r) => r.join(''));


function r2Grid() {
const g = grid(31, 46);
const rect = rectOf(g);
rect(10, 1, 20, 4, '.');
g[1][15] = 'U';
rect(14, 5, 16, 13, '.');

rect(3, 14, 27, 16, 'V');
rect(14, 14, 16, 16, 'B');
g[12][17] = 'L';

rect(8, 17, 22, 26, '.');

rect(3, 27, 27, 29, 'V');
rect(14, 27, 16, 29, 'B');
g[25][13] = 'L';
rect(14, 30, 16, 38, '.');
rect(10, 39, 20, 43, '.');
g[44][15] = 'D';

rect(17, 7, 26, 8, '.');
rect(27, 7, 28, 22, '.');
rect(23, 21, 26, 22, '.');

rect(3, 23, 7, 24, '.');
rect(1, 23, 2, 37, '.');
rect(3, 36, 13, 37, '.');

rect(3, 18, 6, 20, '.');
g[19][7] = 'w';
g[19][4] = 'c';

g[2][11] = 'c';
g[42][19] = 'c';

rect(4, 31, 11, 34, 'V');
rect(19, 31, 26, 37, 'V');
return g;
}
export const R2_ROWS = r2Grid().map((r) => r.join(''));


function r3Grid() {
const g = grid(27, 24);
const rect = rectOf(g);
rect(10, 1, 16, 3, '.');
g[1][13] = 'U';
rect(12, 4, 14, 7, '.');

rect(3, 8, 23, 21, '.');
for (const [x, y] of [[3, 8], [4, 8], [3, 9], [23, 8], [22, 8], [23, 9], [3, 21], [3, 20], [23, 21], [23, 20]]) g[y][x] = '#';

rect(4, 19, 8, 21, 'V'); rect(18, 19, 22, 21, 'V');
rect(3, 12, 4, 15, 'V'); rect(22, 12, 23, 15, 'V');

g[19][13] = 'O';

g[9][6] = 'c'; g[9][20] = 'c';
return g;
}
export const R3_ROWS = r3Grid().map((r) => r.join(''));


function g1Grid() {
const g = grid(48, 40);
const rect = rectOf(g);

rect(3, 25, 44, 37, '.');
g[38][24] = 'S';

rect(1, 22, 46, 24, '~');
rect(20, 22, 22, 24, 'l');

rect(3, 12, 44, 21, '.');

rect(1, 11, 46, 11, '=');
g[11][30] = 'v';

rect(12, 2, 44, 10, '.');
g[1][28] = 'N';

rect(3, 2, 9, 7, '.');
rect(10, 2, 11, 10, '#');
rect(3, 8, 9, 10, '#');
g[3][5] = 'O';

g[28][17] = 'b';
g[15][27] = 'b';

g[14][8] = 'm';

rect(41, 28, 44, 32, '#');
rect(42, 29, 44, 31, '.');
g[30][41] = 'i';
g[30][43] = 'c';

g[35][4] = 'c'; g[3][8] = 'c'; g[3][43] = 'c';

for (const [x, y] of [[6, 30], [9, 33], [30, 27], [36, 34], [12, 16], [38, 14], [20, 5], [34, 8], [26, 33], [14, 26]]) if (g[y][x] === '.') g[y][x] = ',';

rect(32, 33, 34, 35, '#'); rect(6, 17, 8, 18, '#'); rect(38, 4, 40, 6, '#');
roots(g, [[4, 31, 'h', 26], [30, 27, 'h', 10], [38, 26, 'v', 11], [10, 19, 'h', 30], [14, 12, 'v', 6], [16, 6, 'h', 18], [36, 2, 'v', 8]]);
return g;
}

function roots(g, list) {
for (const [x0, y0, d, n] of list) for (let i = 0; i < n; i++) {
const x = d === 'h' ? x0 + i : x0, y = d === 'h' ? y0 : y0 + i;
if (g[y]?.[x] === '.' || g[y]?.[x] === ',') g[y][x] = d === 'h' ? 'r' : 'q';
}
}
export const G1_ROWS = g1Grid().map((r) => r.join(''));


function g2Grid() {
const g = grid(48, 44);
const rect = rectOf(g);

rect(3, 30, 44, 41, '.');
g[42][24] = 'S';

rect(1, 29, 46, 29, '=');
g[29][12] = 'v';

rect(3, 17, 44, 28, '.');

rect(1, 14, 46, 16, '~');
rect(32, 14, 34, 16, 'l');

rect(3, 2, 38, 13, '.');

rect(19, 2, 28, 8, 'T');
rect(20, 1, 27, 1, 'T');
g[8][23] = 'H'; g[8][24] = 'H';

rect(39, 2, 46, 13, '#');
rect(41, 3, 45, 8, '.');
g[4][44] = 'O';

g[33][16] = 'b';
g[20][30] = 'b';

g[24][41] = 'm';

g[39][4] = 'c'; g[19][43] = 'c'; g[7][43] = 'c';

for (const [x, y] of [[8, 34], [30, 37], [40, 32], [6, 22], [20, 25], [36, 19], [8, 6], [34, 10], [14, 11], [12, 38]]) if (g[y][x] === '.') g[y][x] = ',';
rect(26, 33, 28, 35, '#'); rect(10, 19, 12, 20, '#'); rect(6, 9, 8, 11, '#');
roots(g, [[5, 37, 'h', 18], [30, 31, 'v', 10], [32, 36, 'h', 11], [14, 23, 'h', 22], [40, 18, 'v', 4], [4, 12, 'h', 13], [30, 3, 'v', 9]]);
return g;
}
export const G2_ROWS = g2Grid().map((r) => r.join(''));


const find = (rows, ch) => { const out = []; rows.forEach((r, y) => [...r].forEach((c, x) => { if (c === ch) out.push({ x, y }); })); return out; };
export const cells10a = find;
export const C10A_POS = {
c10r_1: {
up: find(R1_ROWS, 'U')[0], // 火口への 上り 階段
down: find(R1_ROWS, 'D')[0], // 2階への 下り 階段
levers: [{ ...find(R1_ROWS, 'L')[0], n: 1 }],
lava: [{ x0: 13, y0: 18, x1: 15, y1: 20, lever: 1 }],
arrive: { x: 12, y: 2, w: 5, h: 2 }, // 火口から 下りて 来た 時の 場面
},
c10r_2: {
up: find(R2_ROWS, 'U')[0],
down: find(R2_ROWS, 'D')[0],
levers: find(R2_ROWS, 'L').map((p, i) => ({ ...p, n: i + 2 })),
lava: [{ x0: 14, y0: 14, x1: 16, y1: 16, lever: 2 }, { x0: 14, y0: 27, x1: 16, y1: 29, lever: 3 }],
vineWall: find(R2_ROWS, 'w')[0], // おまけの 部屋の つるの かべ
bonus: { x: 4, y: 19 },
},
c10r_3: {
up: find(R3_ROWS, 'U')[0],
orb: find(R3_ROWS, 'O')[0],
boss: { x: 13, y: 15 }, // 科学者と ドリルの メカ（岩を ほって いる）
bossScene: { x: 8, y: 8, w: 11, h: 3 }, // 大きな 間に 入った 所
},
c10g_1: {
south: find(G1_ROWS, 'S')[0], // 大地の下の 根へ もどる
north: find(G1_ROWS, 'N')[0], // 根の国 2へ
buds: [{ x: 17, y: 28, n: 1 }, { x: 27, y: 15, n: 2 }], // つぼみ 1（下の 原）・2（まん中の 原）

leaves: [{ x0: 20, y0: 22, x1: 22, y1: 24, bud: 1 }],
vines: [{ x: 30, y: 11, bud: 2 }],
shrooms: [{ x: 8, y: 14, bud: 2, to: { x: 6, y: 5 }, back: { x: 9, y: 6, to: { x: 9, y: 15 } } }],
lookout: find(G1_ROWS, 'O')[0],
iceBud: find(G1_ROWS, 'i')[0],
bonus: { x: 43, y: 30 },
arrive: { x: 20, y: 34, w: 9, h: 3 }, // 根を のぼって 着いた 時の 場面
},
c10g_2: {
south: find(G2_ROWS, 'S')[0],
buds: [{ x: 16, y: 33, n: 3 }, { x: 30, y: 20, n: 4 }], // つぼみ 3（下の 原）・4（まん中の 原）
leaves: [{ x0: 32, y0: 14, x1: 34, y1: 16, bud: 4 }],
vines: [{ x: 12, y: 29, bud: 3 }],
shrooms: [{ x: 41, y: 24, bud: 4, to: { x: 42, y: 5 }, back: { x: 41, y: 8, to: { x: 40, y: 25 } } }],
lookout: find(G2_ROWS, 'O')[0],
hollow: find(G2_ROWS, 'H'), // 大木の うろ（緑の 音・ささやきの森への 近道）
tree: { x: 23.5, y: 5 }, // 大木の まん中（見はらし台から 見る 所）
boss: { x: 24, y: 11 }, // だんしゃくと 飛ぶ メカ（大木の 前）
bossScene: { x: 17, y: 11, w: 14, h: 3 },
arrive: { x: 20, y: 38, w: 9, h: 3 },
},
};


export const CRATER_STAIRS10A = { map: 'volcano3', x: 15, y: 11 };
export const CRATER_SCENE10A = { x: 10, y: 17, w: 10, h: 4 }; // 火口に 入った 所（R1）

export const UNDER_ROOT10A = { map: 'c9b_under', x: 13, y: 34 };

export const STUMP10A = { map: 'overworld', x: 115, y: 16 };

export const PED_RE10A = 0;
export const PED_FA10A = 3;
export const CRATER_FORK10A = { x: 5, y: 6, w: 14, h: 2 };
