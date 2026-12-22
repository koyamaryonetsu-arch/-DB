








const grid = (w, h, ch) => Array.from({ length: h }, () => Array(w).fill(ch));
const rectOf = (g) => (x0, y0, x1, y1, ch) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = ch; };
const find = (rows, ch) => { const out = []; rows.forEach((r, y) => [...r].forEach((c, x) => { if (c === ch) out.push({ x, y }); })); return out; };
export const cells10d = find;
const toRows = (g) => g.map((r) => r.join(''));


export const STAIR1_ROWS = (() => {
const g = grid(23, 36, '~');
const rect = rectOf(g);
rect(6, 28, 16, 33, '.'); // おどり場 1（いずみ 1・宝箱）
rect(10, 22, 12, 27, '='); // 段（北へ）
rect(3, 19, 12, 21, '='); // 段（西へ）
rect(3, 12, 5, 18, '='); // 段（北へ）
rect(3, 11, 5, 11, 'G'); // 門 1
rect(3, 6, 5, 10, '='); // 段（北へ）
rect(3, 3, 13, 5, '='); // 段（東へ）
g[2][11] = 'U'; // 星の 階段 2へ
g[34][11] = 'D'; // 星の塔の てっぺんへ
g[29][7] = 'W'; // 星の いずみ 1
g[29][15] = 'c';
return toRows(g);
})();
export const STAIR1_POS = {
entry: { x: 11, y: 32 }, // てっぺんの 光の 階段から 来た 所
fromUp: { x: 11, y: 4 }, // 星の 階段 2から 下りて 来た 所
up: find(STAIR1_ROWS, 'U')[0],
down: find(STAIR1_ROWS, 'D')[0],
wells: [find(STAIR1_ROWS, 'W')[0]],

gates: [{ g: 1, x: 3, y: 11, w: 3, front: { x: 3, y: 12, w: 3, h: 1 }, landing: { x: 11, y: 31 } }],
};


export const STAIR2_ROWS = (() => {
const g = grid(23, 46, '~');
const rect = rectOf(g);
rect(6, 39, 16, 43, '.'); // おどり場 2（いずみ 2）
rect(17, 40, 20, 42, '.'); // わきの 小さな おどり場（宝箱）
rect(10, 33, 12, 38, '='); // 段（北へ）
rect(10, 30, 19, 32, '='); // 段（東へ）
rect(17, 25, 19, 29, '='); // 段（北へ）
rect(17, 24, 19, 24, 'G'); // 門 2
rect(6, 18, 19, 23, '.'); // おどり場 3（いずみ 3）
rect(2, 19, 5, 21, '.'); // わきの 小さな おどり場（宝箱）
rect(10, 10, 12, 17, '='); // 段（北へ）
rect(10, 9, 12, 9, 'G'); // 門 3
rect(10, 4, 12, 8, '='); // 段（北へ）
g[3][11] = 'U'; // 星の 階段 3へ
g[44][11] = 'D'; // 星の 階段 1へ
g[40][7] = 'W'; // 星の いずみ 2
g[19][7] = 'W'; // 星の いずみ 3
g[41][20] = 'c';
g[20][2] = 'c';
return toRows(g);
})();
export const STAIR2_POS = {
entry: { x: 11, y: 42 }, // 星の 階段 1から 上って 来た 所
fromUp: { x: 11, y: 5 },
up: find(STAIR2_ROWS, 'U')[0],
down: find(STAIR2_ROWS, 'D')[0],
wells: [{ x: 7, y: 40 }, { x: 7, y: 19 }],
gates: [
{ g: 2, x: 17, y: 24, w: 3, front: { x: 17, y: 25, w: 3, h: 1 }, landing: { x: 11, y: 41 } },
{ g: 3, x: 10, y: 9, w: 3, front: { x: 10, y: 10, w: 3, h: 1 }, landing: { x: 11, y: 21 } },
],
};


export const STAIR3_ROWS = (() => {
const g = grid(23, 36, '~');
const rect = rectOf(g);
rect(6, 28, 16, 32, '.'); // おどり場 4（いずみ 4）
rect(17, 29, 20, 31, '.'); // わきの 小さな おどり場（宝箱）
rect(10, 20, 12, 27, '='); // 段（北へ）
rect(10, 19, 12, 19, 'G'); // 門 4
rect(10, 10, 12, 18, '='); // 段（北へ）
rect(4, 7, 12, 9, '='); // 段（西へ）
rect(4, 3, 6, 6, '='); // 段（北へ）
g[2][5] = 'U'; // いただきへ
g[33][11] = 'D'; // 星の 階段 2へ
g[29][7] = 'W'; // 星の いずみ 4
g[30][20] = 'c';
return toRows(g);
})();
export const STAIR3_POS = {
entry: { x: 11, y: 31 },
fromUp: { x: 5, y: 4 },
up: find(STAIR3_ROWS, 'U')[0],
down: find(STAIR3_ROWS, 'D')[0],
wells: [find(STAIR3_ROWS, 'W')[0]],
gates: [{ g: 4, x: 10, y: 19, w: 3, front: { x: 10, y: 20, w: 3, h: 1 }, landing: { x: 11, y: 30 } }],
};


export const SUMMIT_ROWS = (() => {
const g = grid(25, 20, '~');
const rect = rectOf(g);
rect(4, 3, 20, 15, 's');
rect(3, 5, 21, 13, 's');
rect(11, 16, 13, 17, 's');
for (const [x, y] of [[4, 3], [20, 3], [4, 15], [20, 15], [3, 5], [21, 5], [3, 13], [21, 13]]) g[y][x] = '*';
g[4][12] = 'O'; // 金色の 光の 玉
g[18][12] = 'D'; // 星の 階段 3へ
g[6][4] = 'c';
g[6][20] = 'c';
return toRows(g);
})();
export const SUMMIT_POS = {
entry: { x: 12, y: 16 },
down: find(SUMMIT_ROWS, 'D')[0],
orb: find(SUMMIT_ROWS, 'O')[0],
boy: { x: 12, y: 7 }, // 少年（光の 玉の 前）
bossScene: { x: 8, y: 11, w: 9, h: 2 },
portal: { x: 12, y: 9 }, // 金の 音の あとの 光の 出口（星の塔の てっぺんへ）
};



export const TOWER1_GOLD10D = [{ x: 13, y: 9 }, { x: 14, y: 9 }];
export const TOWER1_BACK10D = { x: 13, y: 10 }; // てっぺんから 金色の ゆかで もどった 所

export const TOP_GOLD10D = { x: 11, y: 12 };
export const TOP_ARRIVE10D = { x: 12, y: 11 }; // 1階の 金色の ゆか・いただきの 光の 出口から 着く 所
export const TOP_SKYSTAIR10D = { x: 11, y: 2 };
export const TOP_BACK10D = { x: 11, y: 3 }; // 星の 階段 1から 下りて 着く 所
export const TOP_SCENE10D = { x: 4, y: 8, w: 16, h: 5 }; // てっぺんで 音さを 鳴らす 場面の マス（着いた 所の まわり）



export const HILL_SCENE10D = { x: 56, y: 82, w: 11, h: 5 };
export const HILL_BRIDGE10D = { x: 63, y: 78 };
export const HILL_SPOT10D = { x: 61, y: 83 };

export const HILL_STATUES10D = [{ x: 54, y: 79 }, { x: 56, y: 79 }, { x: 58, y: 79 }, { x: 60, y: 79 }];



export const PED_DO10D = 1;
export const PED8_10D = { x: 20, y: 5 };
