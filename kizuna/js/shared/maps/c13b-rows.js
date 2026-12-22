




const grid = (w, h, ch) => Array.from({ length: h }, () => Array(w).fill(ch));
const toRows = (g) => g.map((r) => r.join(''));
const fill = (g, x0, y0, x1, y1, ch) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = ch; };
const put = (g, list, ch) => { for (const [x, y] of list) g[y][x] = ch; };
function outline(g, x0, y0, x1, y1, ch = '#') {
for (let x = x0; x <= x1; x++) { g[y0][x] = ch; g[y1][x] = ch; }
for (let y = y0; y <= y1; y++) { g[y][x0] = ch; g[y][x1] = ch; }
}

const rnd = (seed) => { let s = seed >>> 0; return () => { s = (s * 1103515245 + 12345) >>> 0; return (s >>> 8) / 16777216; }; };


export const CAPITAL_NORTH13B = [{ x: 10, y: 0 }, { x: 11, y: 0 }];
export const CAPITAL_BACK13B = { x: 10, y: 2 }; // 北の 道から もどって 着く 所
export const CAPITAL_GUARD13B = { x: 9, y: 2 }; // 北の 門の 番兵





export const FIELD13B = { w: 60, h: 40 };
export const TOWN_BLOCK13B = { x0: 38, y0: 4, x1: 55, y1: 19 }; // 都（ランプール）の 高い かべ
export const VILLAGE_BLOCK13B = { x0: 4, y0: 24, x1: 14, y1: 31 }; // よいやみ村の かきね
export const FOREST_BLOCK13B = { x0: 2, y0: 2, x1: 17, y1: 20 }; // くらやみの森（森の 門の 北）
export const CASTLE_BLOCK13B = { x0: 5, y0: 3, x1: 12, y1: 7 }; // 伯爵の 城（外から 見た かべ）
export const CLIFF_BLOCK13B = { x0: 44, y0: 26, x1: 57, y1: 37 }; // 東の 崖の 山
export const FIELD_POS13B = {
arrive: { x: 20, y: 37 }, // 水の 都から 来て 着く 所
south: [{ x: 20, y: 39 }, { x: 21, y: 39 }], // 南の はし（ふむと 水の 都の 北の 門へ）
town: [{ x: 38, y: 11 }, { x: 38, y: 12 }], // ランプールの 西の 門（ふむと 都へ）
townBack: { x: 36, y: 11 }, // 都から 出て 着く 所
village: [{ x: 14, y: 27 }, { x: 14, y: 28 }], // よいやみ村の 東の 入口
villageBack: { x: 16, y: 27 }, // 村から 出て 着く 所
forestGate: [{ x: 8, y: 20 }, { x: 9, y: 20 }], // 森の 門（場面 3 の あと 開く）
castle: [{ x: 8, y: 7 }, { x: 9, y: 7 }], // 伯爵の 城の とびら（ふむと 城の 1階へ）
castleBack: { x: 8, y: 9 }, // 城から 出て 着く 所
cliff: [{ x: 50, y: 26 }, { x: 51, y: 26 }], // 東の 崖の 登り口
cliffBack: { x: 50, y: 24 }, // 崖から おりて 着く 所
};
export const FIELD_ROWS13B = (() => {
const { w: W, h: H } = FIELD13B;
const g = grid(W, H, '.');

fill(g, 0, 0, W - 1, 1, 'M'); fill(g, 0, H - 2, W - 1, H - 1, 'M');
fill(g, 0, 0, 1, H - 1, 'M'); fill(g, W - 2, 0, W - 1, H - 1, 'M');

const B = TOWN_BLOCK13B;
fill(g, B.x0, B.y0, B.x1, B.y1, 'W');
outline(g, B.x0, B.y0, B.x1, B.y1, '#');

const V = VILLAGE_BLOCK13B;
fill(g, V.x0, V.y0, V.x1, V.y1, 'V');

const F = FOREST_BLOCK13B;
fill(g, F.x0, F.y0, F.x1, F.y1, 'T');
const K = CASTLE_BLOCK13B;
fill(g, K.x0, K.y0, K.x1, K.y1, 'K');
fill(g, 4, 8, 14, 10, '.'); // 城の 前の 広場
fill(g, 8, 11, 9, 19, '='); // 森の 中の 道（2マス）

const C = CLIFF_BLOCK13B;
fill(g, C.x0, C.y0, C.x1, C.y1, 'M');

const r = rnd(13201);
const busy = (x, y) => {
for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
const c = g[y + dy]?.[x + dx];
if (c === undefined || c !== '.') return true;
}
return (x >= 17 && x <= 24) || (y >= 9 && y <= 14 && x <= 38) || (y >= 21 && y <= 30 && x <= 20) || (x >= 46 && x <= 55 && y >= 22 && y <= 26);
};
for (let i = 0; i < 700; i++) {
const x = 2 + Math.floor(r() * (W - 4)), y = 2 + Math.floor(r() * (H - 4));
if (busy(x, y)) continue;
const k = r();
if (k < 0.45) g[y][x] = 'T'; else if (k < 0.62) g[y][x] = 'R'; else if (k < 0.82) g[y][x] = '"'; else g[y][x] = ',';
}

fill(g, 20, 11, 21, H - 1, '=');
fill(g, 20, 11, B.x0 - 1, 12, '=');
fill(g, V.x1 + 1, 27, 19, 28, '=');
for (const p of FIELD_POS13B.town) g[p.y][p.x] = ':';
for (const p of FIELD_POS13B.village) g[p.y][p.x] = ':';
for (const p of FIELD_POS13B.forestGate) g[p.y][p.x] = 'Q';
for (const p of FIELD_POS13B.castle) g[p.y][p.x] = 'k';
for (const p of FIELD_POS13B.cliff) g[p.y][p.x] = '^';

put(g, [[11, 9], [31, 31]], 'c');
return toRows(g);
})();





export const TOWN_ROWS13B = (() => {
const g = grid(40, 32, ':');
outline(g, 0, 0, 39, 31, '#');

fill(g, 0, 15, 0, 16, ':');

outline(g, 12, 1, 27, 10, '#');
fill(g, 13, 2, 26, 9, '+');
fill(g, 19, 3, 20, 9, 'r');
put(g, [[19, 2], [20, 2]], 'Z');
put(g, [[15, 4], [15, 7], [24, 4], [24, 7]], 'p');
g[10][19] = 'D'; g[10][20] = 'D';

fill(g, 2, 2, 9, 9, '.');
put(g, [[3, 3], [8, 3], [3, 8], [8, 8]], '*');
fill(g, 30, 2, 37, 9, '.');
put(g, [[31, 3], [36, 3], [31, 8], [36, 8]], '*');
put(g, [[5, 5], [33, 5]], 'l');

fill(g, 19, 15, 20, 16, 'L');
put(g, [[15, 13], [24, 13], [15, 18], [24, 18]], 'l');
put(g, [[13, 12], [26, 12], [13, 20], [26, 20]], '*');

outline(g, 1, 19, 7, 24, 'W'); fill(g, 2, 20, 6, 23, '_'); fill(g, 2, 21, 6, 21, 'C'); g[24][4] = 'D';

outline(g, 32, 19, 38, 24, 'W'); fill(g, 33, 20, 37, 23, '_'); fill(g, 33, 21, 35, 21, 'C'); put(g, [[37, 22], [37, 23]], 'B'); g[24][35] = 'D';

outline(g, 9, 25, 14, 29, 'W'); fill(g, 10, 26, 13, 28, '_'); put(g, [[10, 26]], 't'); put(g, [[13, 26]], 'k'); g[25][12] = 'D';

outline(g, 23, 25, 30, 30, 'W'); fill(g, 24, 26, 29, 29, '_'); fill(g, 24, 29, 29, 29, 'S'); g[25][26] = 'D'; g[25][27] = 'D';

put(g, [[3, 28], [35, 28], [19, 29]], '*');
return toRows(g);
})();
export const TOWN_POS13B = {
arrive: { x: 1, y: 15 }, // 西の 門から 入って 着く 所
gate: [{ x: 0, y: 15 }, { x: 0, y: 16 }], // 西の 門（ふむと 北の 暗い 道へ）
scene: { x: 1, y: 13, w: 4, h: 6 }, // 着いて すぐの マス（場面 0〜1）
queen: { x: 19, y: 3 }, // ルミエラ女王（玉座の 前）
queenScene: { x: 17, y: 6, w: 6, h: 2 }, // 女王の 前の マス（場面 2）
queenSpot: { x: 19, y: 7 }, // 場面 6 で 塔から もどって 着く 所
guards: [{ x: 18, y: 11 }, { x: 21, y: 11 }, { x: 16, y: 3 }, { x: 23, y: 3 }],
beacon: { x: 19, y: 15 }, // 大灯台（2×2）
arms: { x: 3, y: 20 }, // 武器と 防具の 店（カウンターの むこう）
tools: { x: 5, y: 20 }, // 道具屋
inn: { x: 34, y: 20 }, // 宿屋
lampman: { x: 12, y: 26 }, // ランプ屋
folks: [{ x: 6, y: 13 }, { x: 29, y: 13 }, { x: 10, y: 17 }, { x: 30, y: 16 }, { x: 16, y: 23 }, { x: 22, y: 23 }],
roofs: [[12, 1, 16, 10, 'blue'], [1, 19, 7, 6, 'red'], [32, 19, 7, 6, 'orange'], [9, 25, 6, 5, 'brown'], [23, 25, 8, 6, 'green']],
};




export const VILLAGE_ROWS13B = (() => {
const g = grid(28, 20, '.');
outline(g, 0, 0, 27, 19, 'T');

put(g, [[27, 9], [27, 10]], ':');

fill(g, 12, 9, 26, 10, '=');
fill(g, 12, 3, 13, 10, '=');

outline(g, 3, 2, 9, 6, 'W'); fill(g, 4, 3, 8, 5, '_'); put(g, [[4, 3]], 'B'); put(g, [[8, 3]], 't'); g[6][6] = 'D';
outline(g, 17, 2, 23, 6, 'W'); fill(g, 18, 3, 22, 5, '_'); put(g, [[18, 3], [22, 3]], 'B'); g[6][20] = 'D';
outline(g, 3, 9, 9, 12, 'W'); fill(g, 4, 10, 8, 11, '_'); put(g, [[8, 10]], 'O'); g[12][6] = 'D';
fill(g, 6, 7, 6, 8, '='); fill(g, 20, 7, 20, 8, '=');

put(g, [[16, 13]], 'w');

put(g, [[5, 7], [22, 7], [10, 12], [24, 12]], 'o');
put(g, [[11, 14], [19, 14], [11, 17], [19, 17]], 'L');

put(g, [[5, 16], [8, 17], [22, 16], [24, 17]], ',');
put(g, [[25, 3]], 'c');
return toRows(g);
})();
export const VILLAGE_POS13B = {
arrive: { x: 25, y: 9 }, // 東から 来て 着く 所
east: [{ x: 27, y: 9 }, { x: 27, y: 10 }], // 東の 入口（ふむと 北の 暗い 道へ）
scene: { x: 23, y: 1, w: 4, h: 18 }, // 村に 入って すぐの マス（場面 3。入口の はば ぜんぶ）
granny: { x: 6, y: 3 }, // ともしびばあさん（家の 中）
kids: [{ x: 14, y: 12 }, { x: 17, y: 11 }, { x: 15, y: 15 }], // こわがる 子どもたち
chief: { x: 6, y: 10 }, // 村の おじさん（家の 中）
folks: [{ x: 10, y: 7 }, { x: 24, y: 14 }],
stars: { x: 15, y: 16 }, // 星見の 原っぱ（場面 6 の さいご）
lanterns: [{ x: 11, y: 14 }, { x: 19, y: 14 }, { x: 11, y: 17 }, { x: 19, y: 17 }],
roofs: [[3, 2, 7, 5, 'brown'], [17, 2, 7, 5, 'red'], [3, 9, 7, 4, 'orange']],
};



export const CLIFF_ROWS13B = (() => {
const g = grid(20, 24, 'M');

fill(g, 9, 17, 10, 23, '=');
fill(g, 3, 17, 10, 18, '=');
fill(g, 3, 11, 4, 18, '=');
fill(g, 3, 11, 16, 12, '=');
fill(g, 15, 6, 16, 12, '=');

fill(g, 4, 2, 16, 6, '.');
put(g, [[4, 2], [16, 2]], 'R');
put(g, [[7, 5], [12, 5]], ',');
put(g, [[9, 23], [10, 23]], '>');
put(g, [[2, 14]], 'c');
return toRows(g);
})();
export const CLIFF_POS13B = {
out: [{ x: 9, y: 23 }, { x: 10, y: 23 }], // 下への 口（ふむと 北の 暗い 道へ）
arrive: { x: 9, y: 22 }, // 道から 来て 着く 所
dawn: { x: 10, y: 3 }, // 朝日のかけら（光る もの）
top: { x: 10, y: 5 }, // 崖の 上（光る ものの 前）
};





export const CASTLE1_ROWS = (() => {
const g = grid(26, 18, '.');
outline(g, 0, 0, 25, 17);
fill(g, 1, 6, 24, 6, '#');
put(g, [[12, 6], [13, 6]], 'D');
put(g, [[6, 6], [19, 6]], 'P');
put(g, [[12, 2], [13, 2]], '<');
fill(g, 12, 7, 13, 16, 'r');
put(g, [[5, 10], [5, 13], [20, 10], [20, 13]], 'p');
put(g, [[8, 7], [17, 7], [9, 1], [16, 1]], 'j');
put(g, [[2, 9]], 'i');
put(g, [[12, 17], [13, 17]], 'E');
put(g, [[3, 2], [22, 15]], 'c');
return toRows(g);
})();

export const CASTLE2_ROWS = (() => {
const g = grid(30, 14, '.');
outline(g, 0, 0, 29, 13);
put(g, [[5, 0], [9, 0], [13, 0], [17, 0], [21, 0], [5, 13], [9, 13], [13, 13], [17, 13], [21, 13]], 'P');
put(g, [[8, 4], [8, 9], [14, 4], [14, 9]], 'p');
fill(g, 26, 1, 26, 12, '#');
put(g, [[26, 6], [26, 7]], 'D');
fill(g, 3, 6, 25, 7, 'r');
put(g, [[11, 1], [17, 12], [27, 12], [28, 12]], 'j');
put(g, [[1, 1], [2, 1]], '>');
put(g, [[27, 1], [28, 1]], '<');
put(g, [[1, 12]], 'c');
return toRows(g);
})();

export const CASTLE3_ROWS = (() => {
const g = grid(24, 20, '.');
outline(g, 0, 0, 23, 19);
fill(g, 1, 6, 22, 6, '#');
put(g, [[11, 6], [12, 6]], 'D');
put(g, [[11, 2], [12, 2]], '<');
for (const y of [9, 13]) { fill(g, 4, y, 8, y, 'k'); fill(g, 15, y, 19, y, 'k'); }
put(g, [[4, 16], [19, 16]], 'j');
put(g, [[20, 17]], 'i');
put(g, [[1, 18], [2, 18]], '>');
put(g, [[3, 3], [20, 11]], 'c');
return toRows(g);
})();

export const CASTLE4_ROWS = (() => {
const g = grid(22, 16, '.');
outline(g, 0, 0, 21, 15);
fill(g, 14, 1, 14, 14, '#');
put(g, [[14, 7], [14, 8]], 'D');
put(g, [[17, 2], [18, 2]], '<');
put(g, [[4, 5], [4, 10], [9, 5], [9, 10]], 'p');
put(g, [[0, 7], [13, 0]], 'P');
put(g, [[6, 2]], 'i');
put(g, [[20, 5]], 'j');
put(g, [[1, 14], [2, 14]], '>');
put(g, [[10, 12]], 'c');
return toRows(g);
})();
export const CASTLE_ROWS13B = [CASTLE1_ROWS, CASTLE2_ROWS, CASTLE3_ROWS, CASTLE4_ROWS];


export const CASTLE_POS13B = [
{ up: [{ x: 12, y: 2 }, { x: 13, y: 2 }], down: [], out: [{ x: 12, y: 17 }, { x: 13, y: 17 }], arrive: { x: 12, y: 16 }, back: { x: 12, y: 3 },
candle: { x: 2, y: 9 }, door: [{ x: 12, y: 6 }, { x: 13, y: 6 }] },
{ up: [{ x: 27, y: 1 }, { x: 28, y: 1 }], down: [{ x: 1, y: 1 }, { x: 2, y: 1 }], arrive: { x: 1, y: 2 }, back: { x: 27, y: 2 },
door: [{ x: 26, y: 6 }, { x: 26, y: 7 }], boss: { x: 23, y: 6 }, scene: { x: 19, y: 1, w: 2, h: 12 } },
{ up: [{ x: 11, y: 2 }, { x: 12, y: 2 }], down: [{ x: 1, y: 18 }, { x: 2, y: 18 }], arrive: { x: 1, y: 17 }, back: { x: 11, y: 3 },
candle: { x: 20, y: 17 }, door: [{ x: 11, y: 6 }, { x: 12, y: 6 }] },
{ up: [{ x: 17, y: 2 }, { x: 18, y: 2 }], down: [{ x: 1, y: 14 }, { x: 2, y: 14 }], arrive: { x: 1, y: 13 }, back: { x: 17, y: 3 },
candle: { x: 6, y: 2 }, door: [{ x: 14, y: 7 }, { x: 14, y: 8 }] },
];



export const TOWER_ROWS13B = (() => {
const g = grid(16, 14, '.');
outline(g, 0, 0, 15, 13, 'B');
put(g, [[7, 12], [8, 12]], '>');
put(g, [[3, 3], [12, 3]], 'j');
put(g, [[13, 10]], 'c');
return toRows(g);
})();
export const TOWER_POS13B = {
down: [{ x: 7, y: 12 }, { x: 8, y: 12 }], // 下への 階段（ふむと 4階へ）
arrive: { x: 7, y: 11 }, // 4階から 上って 着く 所
boss: { x: 7, y: 3 }, // 伯爵（塔の 上の 北。大きな すがた）
scene: { x: 1, y: 6, w: 14, h: 2 }, // ボスの 場面（屋上の はば ぜんぶ）
};
