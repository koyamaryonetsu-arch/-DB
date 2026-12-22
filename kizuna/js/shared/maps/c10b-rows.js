










const grid = (w, h, ch = '#') => Array.from({ length: h }, () => Array(w).fill(ch));
const rectOf = (g) => (x0, y0, x1, y1, ch) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = ch; };
const find = (rows, ch) => { const out = []; rows.forEach((r, y) => [...r].forEach((c, x) => { if (c === ch) out.push({ x, y }); })); return out; };
export const cells10b = find;



export const BLUE1_W = 48, BLUE1_H = 40;
function blue1Grid() {
const g = grid(BLUE1_W, BLUE1_H);
const rect = rectOf(g);

rect(3, 9, 38, 31, '0');

rect(16, 32, 31, 37, '1');

rect(3, 13, 10, 22, '1');

rect(14, 2, 34, 8, '2');
g[1][24] = '2'; // 下り 階段の マス（とびらの おく）

rect(33, 11, 36, 13, '2');
rect(33, 14, 37, 16, '1');

rect(14, 14, 18, 17, '1');

rect(42, 22, 45, 29, '0');
rect(42, 18, 45, 21, '1');
rect(39, 24, 41, 24, '0');
rect(39, 27, 41, 27, '0');

rect(4, 5, 8, 7, '0');
rect(4, 8, 8, 8, '0');
return g;
}
export const BLUE1_ROWS = blue1Grid().map((r) => r.join(''));




export const BLUE1_POS = {
entry: { x: 24, y: 36 }, // いかだで 着く 所（入口の 段）
post: { x: 21, y: 36 }, // いかだ乗り場の 立てふだ
stone: { x: 27, y: 33 }, // はじめの 鐘の そばの 石の 文字
arrive: { x: 18, y: 34, w: 13, h: 3 }, // 着いた 時の 場面
bells: [{ x: 20, y: 33 }, { x: 16, y: 3 }, { x: 43, y: 19 }, { x: 8, y: 15 }],
ramps: [{ x: 24, y: 32 }, { x: 10, y: 18 }, { x: 35, y: 13 }, { x: 35, y: 16 }, { x: 44, y: 21 }, { x: 18, y: 16 }],
dives: [{ x: 20, y: 8, to: { x: 20, y: 9 } }, { x: 29, y: 8, to: { x: 29, y: 9 } }],
key: { x: 26, y: 24 },
door: { x: 24, y: 2 },
down: { x: 24, y: 1 },
flowE: [{ x: 39, y: 27 }, { x: 40, y: 27 }, { x: 41, y: 27 }],
flowW: [{ x: 39, y: 24 }, { x: 40, y: 24 }, { x: 41, y: 24 }],
whirl: [{ x: 5, y: 5 }, { x: 6, y: 5 }, { x: 7, y: 5 }, { x: 5, y: 6 }, { x: 7, y: 6 }, { x: 5, y: 7 }, { x: 6, y: 7 }, { x: 7, y: 7 }, { x: 6, y: 8 }],
plinth: { x: 6, y: 6 },
freeze: { x: 6, y: 8 }, // しらべると 白の 音で こおる うず（となりの 湖の マスから）
chests: [{ x: 5, y: 15 }, { x: 32, y: 4 }, { x: 44, y: 19 }, { x: 34, y: 12 }], // c10b_bc1〜bc4
};

export const heightAt10b = (x, y) => { const ch = BLUE1_ROWS[y]?.[x]; return ch >= '0' && ch <= '2' ? Number(ch) : -1; };


function blue2Grid() {
const g = grid(27, 22);
const rect = rectOf(g);
rect(10, 1, 16, 3, '.');
g[1][13] = 'U';
rect(12, 4, 14, 5, '.');
rect(3, 6, 23, 19, '.');
for (const [x, y] of [[3, 6], [4, 6], [3, 7], [23, 6], [22, 6], [23, 7], [3, 19], [23, 19]]) g[y][x] = '#';

for (const [x, y] of [[6, 10], [7, 14], [19, 11], [20, 15], [9, 17], [17, 17]]) g[y][x] = ',';
g[16][13] = 'W'; // 青い 光の 玉（音を 取った あとは わき水 … 水鏡の 広間への 近道）
g[8][5] = 'c'; g[8][21] = 'c';
return g;
}
export const BLUE2_ROWS = blue2Grid().map((r) => r.join(''));
export const BLUE2_POS = {
up: find(BLUE2_ROWS, 'U')[0],
orb: find(BLUE2_ROWS, 'W')[0],
boss: { x: 13, y: 12 }, // 砂の しんし（光の 玉の 前）
bossScene: { x: 8, y: 6, w: 11, h: 2 },
};



export const WHITE1_ROWS = [
'##############################', // 0
'##############################', // 1
'##c..s####...L..D....####...b#', // 2
'##.......#..........s####...##', // 3
'##..O....#..s...O........M..##', // 4
'##s......#..............##..##', // 5
'##...........P......s...######', // 6
'#####.....#........#....######', // 7
'##############.###############', // 8
'##=s.........s..sO.....#######', // 9
'##=....O.....xxx......s.....c#', // 10
'##=s........xx.xx...........##', // 11
'##=.........xxZxx......O....##', // 12
'##=s........xx.xx...........##', // 13
'##=..........xxx.........s..##', // 14
'##=s....P.........s.....######', // 15
'##.......................#####', // 16
'##############.###############', // 17
'###.......s.......s.......####', // 18
'###..s........O.........s.####', // 19
'###.......................####', // 20
'###==========.....=======.####', // 21
'###s......................####', // 22
'###....P..........s....P..####', // 23
'###..s...........s........####', // 24
'###...........U...........####', // 25
'##############################', // 26
];

export const WHITE2_ROWS = [
'##################################', // 0
'##################################', // 1
'##c...s######.....D.....######..c#', // 2
'##........###...........###.....##', // 3
'##..O.....###.L..s..O...###..O..##', // 4
'##....s.........................##', // 5
'##........###..s......s.###..s..##', // 6
'######.######..........x###.....##', // 7
'######.##########.###########.####', // 8
'###....s....x...........s.....####', // 9
'###.........x.O........O......####', // 10
'###..P......x.........P..xx...####', // 11
'###s.....xxxxx.s........xZx...####', // 12
'###.........xZx......s...xx...####', // 13
'###.....s....x...P.........s..####', // 14
'###.....O......................###', // 15
'###s........s...........s.....####', // 16
'#################.################', // 17
'###......s.....=...O.s.......#####', // 18
'###.P..........=.......P.....#####', // 19
'###......O.....=.....O.......#####', // 20
'###s...........=.............#####', // 21
'###.....P......=......s..P...#####', // 22
'###..s.........=.............#####', // 23
'###.......s....=.....s.......#####', // 24
'###........................s.#####', // 25
'###....s.......U.............#####', // 26
'##################################', // 27
'##################################', // 28
'##################################', // 29
];

export const WHITE3_ROWS = (() => {
const g = grid(27, 22);
const rect = rectOf(g);
rect(10, 18, 16, 20, '.');
g[20][13] = 'U';
rect(12, 16, 14, 17, '.');
rect(3, 3, 23, 15, 'm');
for (const [x, y] of [[3, 3], [4, 3], [3, 4], [23, 3], [22, 3], [23, 4], [3, 15], [23, 15]]) g[y][x] = '#';
for (const [x, y] of [[6, 6], [20, 6], [6, 12], [20, 12]]) g[y][x] = 'P';
g[5][13] = 'W'; // 白い 光の 玉
g[4][4] = 'c'; g[4][22] = 'c';
return g.map((r) => r.join(''));
})();



export const WHITE1_OWLS = [
{ x: 14, y: 19, dirs: ['down', 'left', 'up', 'right'], ease: 1 },
{ x: 7, y: 10, dirs: ['right', 'down', 'right', 'up'], ease: 1 },
{ x: 23, y: 12, dirs: ['left', 'up', 'left', 'down'], ease: 0 },
{ x: 4, y: 4, dirs: ['down', 'right', 'up', 'right'], ease: 1 },
{ x: 16, y: 4, dirs: ['down', 'left', 'down', 'right'], ease: 0 },
{ x: 17, y: 9, dirs: ['left', 'down', 'left', 'up'], ease: 0 }, // けものの 間の 出口を 見はる
];
export const WHITE2_OWLS = [
{ x: 9, y: 20, dirs: ['right', 'up', 'left', 'up'], ease: 1 },
{ x: 21, y: 20, dirs: ['left', 'up', 'right', 'down'], ease: 0 },
{ x: 14, y: 10, dirs: ['down', 'right', 'up', 'left'], ease: 1 },
{ x: 23, y: 10, dirs: ['left', 'down', 'right', 'down'], ease: 0 },
{ x: 8, y: 15, dirs: ['up', 'right', 'up', 'left'], ease: 0 },
{ x: 4, y: 4, dirs: ['right', 'down', 'right', 'up'], ease: 1 },
{ x: 20, y: 4, dirs: ['down', 'left', 'down', 'right'], ease: 0 },
{ x: 29, y: 4, dirs: ['down', 'left', 'up', 'left'], ease: 0 },
{ x: 19, y: 18, dirs: ['left', 'up', 'left', 'down'], ease: 0 }, // 雪の 回ろうの 出口を 見はる
];

export const WHITE1_ROOMS = [
{ x0: 1, y0: 18, x1: 28, y1: 25, ent: { x: 14, y: 25 }, battle: 0 },
{ x0: 1, y0: 9, x1: 28, y1: 17, ent: { x: 14, y: 16 }, battle: 0 },
{ x0: 1, y0: 1, x1: 28, y1: 8, ent: { x: 14, y: 7 }, battle: 0 },
];
export const WHITE2_ROOMS = [
{ x0: 1, y0: 18, x1: 32, y1: 27, ent: { x: 16, y: 25 }, battle: 1 },
{ x0: 1, y0: 9, x1: 32, y1: 17, ent: { x: 17, y: 16 }, battle: 1 },
{ x0: 1, y0: 1, x1: 32, y1: 8, ent: { x: 17, y: 7 }, battle: 2 },
];
export const WHITE1_POS = {
up: find(WHITE1_ROWS, 'U')[0],
down: find(WHITE1_ROWS, 'D')[0],
lever: find(WHITE1_ROWS, 'L')[0],
beasts: find(WHITE1_ROWS, 'Z'),
melt: find(WHITE1_ROWS, 'M')[0], // 青の 音で とける 氷の かべ（おまけ）
bonus: find(WHITE1_ROWS, 'b')[0],
arrive: { x: 11, y: 23, w: 7, h: 2 }, // 氷の 下に 着いた 時の 場面（入口の 前）
};
export const WHITE2_POS = {
up: find(WHITE2_ROWS, 'U')[0],
down: find(WHITE2_ROWS, 'D')[0],
lever: find(WHITE2_ROWS, 'L')[0],
beasts: find(WHITE2_ROWS, 'Z'),
};
export const WHITE3_POS = {
up: find(WHITE3_ROWS, 'U')[0],
orb: find(WHITE3_ROWS, 'W')[0],
boss: { x: 13, y: 7 }, // 白い マントの かい盗（光の 玉の 前）
bossScene: { x: 9, y: 11, w: 9, h: 2 },
iceStairs: { x: 13, y: 17 }, // 岸への 氷の 階段（白の 音の あと）
};



export const HALL_ARRIVE10B = { map: 'temple_hall', x: 13, y: 9 };

export const LAKE_STAIRS10B = { map: 'north', x: 24, y: 61 };
export const LAKE_SIGN10B = { map: 'north', x: 25, y: 59 };
export const LAKE_LAND10B = { x: 25, y: 61 }; // 氷の 下から 上って 来た 時に 着く 所
export const LAKE_SCENE10B = { x: 25, y: 60, w: 1, h: 1 }; // 夜の 湖の 場面（小島に 入った 所）

export const SHORE_STAIRS10B = { map: 'north', x: 24, y: 70 };

export const PED_SO10B = 4;
export const PED_LA10B = 5;
