




const grid = (w, h, ch) => Array.from({ length: h }, () => Array(w).fill(ch));
const toRows = (g) => g.map((r) => r.join(''));
const fill = (g, x0, y0, x1, y1, ch) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = ch; };
const put = (g, list, ch) => { for (const [x, y] of list) g[y][x] = ch; };
function outline(g, x0, y0, x1, y1, ch = '#') {
for (let x = x0; x <= x1; x++) { g[y0][x] = ch; g[y1][x] = ch; }
for (let y = y0; y <= y1; y++) { g[y][x0] = ch; g[y][x1] = ch; }
}

const rnd = (seed) => { let s = seed >>> 0; return () => { s = (s * 1103515245 + 12345) >>> 0; return (s >>> 8) / 16777216; }; };




export const FIELD12C = { w: 64, h: 44 };
export const NECK12C = { x0: 24, x1: 29 }; // かれ川の 村（谷の くびれ。道の 北に 村の 入口。道と 川は 村の 前を 通る）
export const FIELD_POS12C = {
arrive: { x: 2, y: 19 }, // しおさいの 港から 来て 着く 所
west: [{ x: 0, y: 19 }, { x: 0, y: 20 }], // 西の はし（ふむと しおさいの 港へ）
villageW: [{ x: 26, y: 18 }], // かれ川の 村の 入口の 西の マス（ふむと 村の 西の はしへ）
villageE: [{ x: 27, y: 18 }], // 入口の 東の マス（ふむと 村の 東の はしへ）
front: { x: 26, y: 19 }, // 村の 入口の 前（道の 上）
backW: { x: 23, y: 19 }, // 村の 西から 出て 着く 所
backE: { x: 30, y: 19 }, // 村の 東から 出て 着く 所
capital: [{ x: 50, y: 19 }, { x: 50, y: 20 }], // 水の 都の 門（ふむと 都へ）
capitalBack: { x: 48, y: 19 }, // 都から 出て 着く 所
door: [{ x: 46, y: 6 }, { x: 47, y: 6 }], // 大ダムの 点検の 戸（王の 話の あと 開く）
doorBack: { x: 46, y: 8 }, // ダムから 出て 着く 所
look: { x: 43, y: 9 }, // 場面 5: 流れ落ちる 水を 見る 所
};
export const RIVER12C = { x: 40, top: 7, y: 24 }; // 川（ダムの 下 x 40〜41 を 南へ → y 24〜25 を 西へ。2マス はば）
export const AQUEDUCT12C = { x: 54, y0: 7, y1: 11 }; // 都へ 水を 送る 水路（x 54〜55）
export const SPILL12C = { x: 40, y0: 3, y1: 6 }; // ダムの かべの、川の 上（水門を 開けると 水が 流れ落ちる）
const isRiver = (x, y) => (x >= RIVER12C.x && x <= RIVER12C.x + 1 && y >= RIVER12C.top && y <= RIVER12C.y + 1)
|| (y >= RIVER12C.y && y <= RIVER12C.y + 1 && x <= RIVER12C.x + 1);
export const FIELD_ROWS12C = (() => {
const { w: W, h: H } = FIELD12C;
const g = grid(W, H, '.');

for (let x = 0; x < W; x++) {
const top = x < 6 ? 9 : x < 12 ? 7 : x < 18 ? 9 : x < 24 ? 11 : x < 30 ? 13 : 2;
const bot = x < 8 ? 31 : x < 16 ? 33 : x < 24 ? 30 : x < 30 ? 28 : x < 44 ? 36 : 38;
for (let y = 0; y <= top; y++) g[y][x] = 'M';
for (let y = bot; y < H; y++) g[y][x] = 'M';
}
fill(g, 0, 0, 1, H - 1, 'M');
fill(g, W - 2, 0, W - 1, H - 1, 'M');

fill(g, 30, 3, W - 3, 6, 'Z');
for (const p of FIELD_POS12C.door) g[p.y][p.x] = 'd';

fill(g, NECK12C.x0, 14, NECK12C.x1, 27, 'T');
fill(g, NECK12C.x0 + 1, 14, NECK12C.x1 - 1, 18, 'W');

fill(g, 50, 12, W - 3, 27, '#');
fill(g, 52, 14, W - 5, 25, 'q');
fill(g, 55, 18, 57, 21, 'Q');

fill(g, AQUEDUCT12C.x, AQUEDUCT12C.y0, AQUEDUCT12C.x + 1, AQUEDUCT12C.y1, 'q');

put(g, [[10, 14], [35, 31]], 'c');

for (const [x0, y0, x1, y1] of [[13, 11, 15, 12], [18, 27, 20, 28], [32, 9, 34, 10], [58, 9, 59, 10], [50, 30, 53, 31], [56, 33, 58, 34]]) fill(g, x0, y0, x1, y1, 'T');
for (const [x0, y0, x1, y1] of [[3, 27, 6, 29], [4, 22, 8, 22], [36, 27, 42, 29], [31, 14, 35, 16]]) fill(g, x0, y0, x1, y1, 'h');

const r = rnd(12201);
const busy = (x, y) => {
for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
const c = g[y + dy]?.[x + dx];
if (c === undefined || c !== '.' || isRiver(x + dx, y + dy)) return true;
}
return Math.abs(y - 19.5) < 4 || (Math.abs(x - 46.5) < 4 && y < 22);
};
for (let i = 0; i < 900; i++) {
const x = 2 + Math.floor(r() * (W - 4)), y = 2 + Math.floor(r() * (H - 4));
if (busy(x, y)) continue;
const k = r();
if (k < 0.55) g[y][x] = 'T'; else if (k < 0.7) g[y][x] = 'R'; else if (k < 0.85) g[y][x] = '"'; else g[y][x] = ',';
}

fill(g, 0, 19, 49, 20, '=');
fill(g, 46, 7, 47, 18, '=');
for (const p of [...FIELD_POS12C.villageW, ...FIELD_POS12C.villageE, ...FIELD_POS12C.capital]) g[p.y][p.x] = ':';

for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (isRiver(x, y)) g[y][x] = 'r';
fill(g, RIVER12C.x, 19, RIVER12C.x + 1, 20, '-');
return toRows(g);
})();
export const isRiver12c = isRiver;




export const VILLAGE_ROWS12C = (() => {
const g = grid(30, 22, '.');
outline(g, 0, 0, 29, 21, 'T');
put(g, [[1, 1]], 'T');

outline(g, 2, 2, 8, 6, 'W'); fill(g, 3, 3, 7, 5, '_'); put(g, [[3, 3]], 'B'); put(g, [[6, 3]], 't'); g[6][5] = 'D';
outline(g, 19, 2, 26, 6, 'W'); fill(g, 20, 3, 25, 5, '_'); put(g, [[21, 3], [22, 3]], 't'); put(g, [[25, 3]], 'O'); g[6][22] = 'D';

fill(g, 11, 2, 17, 7, ':'); g[4][14] = 'w';

outline(g, 2, 12, 8, 16, 'W'); fill(g, 3, 13, 7, 15, '_'); put(g, [[3, 15], [7, 15]], 'B'); g[12][5] = 'D';
outline(g, 19, 12, 26, 16, 'W'); fill(g, 20, 13, 25, 15, '_'); put(g, [[20, 14], [21, 14], [22, 14]], 'C'); put(g, [[25, 15]], 'B'); g[12][24] = 'D';

fill(g, 0, 9, 29, 10, '=');
fill(g, 5, 7, 5, 8, '='); fill(g, 22, 7, 22, 8, '='); fill(g, 13, 8, 15, 8, ':');
fill(g, 5, 11, 5, 11, '='); fill(g, 24, 11, 24, 11, '=');

fill(g, 0, 17, 29, 18, 'r');
fill(g, 14, 17, 15, 18, '|');
fill(g, 3, 19, 8, 20, 'h'); fill(g, 19, 19, 25, 20, 'h');
put(g, [[11, 14], [17, 13]], ','); put(g, [[11, 19]], 'c'); put(g, [[10, 12]], 'x'); put(g, [[18, 7]], 'O');
return toRows(g);
})();
export const VILLAGE_POS12C = {
arriveW: { x: 1, y: 9 }, // 西から 来て 着く 所
arriveE: { x: 28, y: 9 }, // 東から 来て 着く 所
west: [{ x: 0, y: 9 }, { x: 0, y: 10 }], // 西の はし（ふむと かれ川の 道の 西へ）
east: [{ x: 29, y: 9 }, { x: 29, y: 10 }], // 東の はし（ふむと 道の 東へ）
well: { x: 14, y: 4 }, // 井戸
granny: { x: 7, y: 3 }, // スイばあ（家の 中）
mio: { x: 3, y: 5 }, // ミオ（水が もどった あと。おばあちゃんの 家）
chief: { x: 23, y: 5 }, // 村長
inn: { x: 21, y: 13 }, // 宿屋の 人（カウンターの むこう）
sick: [{ x: 3, y: 15 }, { x: 7, y: 15 }], // 具合の わるい 人（ベッドの 上。お仕事いらい 52）
nurse: { x: 7, y: 13 }, // 看病する 人（52 の いらい人）
cook: { x: 20, y: 4 }, // 村の 料理番（お仕事いらい 51）
folks: [{ x: 10, y: 7 }, { x: 17, y: 11 }, { x: 12, y: 19 }, { x: 22, y: 19 }],
sceneW: { x: 1, y: 8, w: 3, h: 4 }, // 西から 着いて すぐの マス（場面 0 の 村）
sceneE: { x: 26, y: 8, w: 3, h: 4 }, // 東から 着いて すぐの マス（場面 5 の 村）
roofs: [[2, 2, 7, 5, 'red'], [19, 2, 8, 5, 'teal'], [2, 12, 7, 5, 'orange'], [19, 12, 8, 5, 'blue']],
};




export const CAPITAL_ROWS12C = (() => {
const g = grid(40, 32, ':');
outline(g, 0, 0, 39, 31, '#');

fill(g, 0, 15, 0, 16, ':');

outline(g, 12, 1, 27, 10, '#');
fill(g, 13, 2, 26, 9, '+');
fill(g, 19, 3, 20, 9, 'r');
put(g, [[19, 2], [20, 2]], 'Z');
put(g, [[15, 4], [15, 7], [24, 4], [24, 7]], 'p');
g[10][19] = 'D'; g[10][20] = 'D';

fill(g, 15, 12, 24, 19, ':');
fill(g, 19, 15, 20, 16, 'Q');
put(g, [[15, 12], [24, 12], [15, 19], [24, 19]], '*');

fill(g, 8, 12, 9, 30, 'q'); fill(g, 30, 12, 31, 30, 'q');
for (const y of [15, 16, 25, 26]) { g[y][8] = '-'; g[y][9] = '-'; g[y][30] = '-'; g[y][31] = '-'; }

fill(g, 2, 2, 9, 9, '.'); fill(g, 30, 2, 37, 9, '.');
put(g, [[3, 3], [7, 7], [33, 4], [36, 8]], '*');
put(g, [[4, 6], [35, 3]], 'T');

outline(g, 1, 19, 7, 24, 'W'); fill(g, 2, 20, 6, 23, '_'); fill(g, 2, 21, 6, 21, 'C'); g[24][4] = 'D';

outline(g, 32, 19, 38, 24, 'W'); fill(g, 33, 20, 37, 23, '_'); fill(g, 33, 21, 35, 21, 'C'); put(g, [[37, 22], [37, 23]], 'B'); g[24][35] = 'D';

outline(g, 12, 22, 17, 27, 'W'); fill(g, 13, 23, 16, 26, '_'); put(g, [[13, 23]], 'B'); put(g, [[16, 26]], 't'); g[22][14] = 'D';
outline(g, 22, 22, 27, 27, 'W'); fill(g, 23, 23, 26, 26, '_'); put(g, [[26, 23]], 'k'); put(g, [[23, 26]], 't'); g[22][25] = 'D';
put(g, [[19, 29], [20, 29]], 'Y');
return toRows(g);
})();
export const CAPITAL_POS12C = {
arrive: { x: 1, y: 15 }, // 西の 門から 入って 着く 所
gate: [{ x: 0, y: 15 }, { x: 0, y: 16 }], // 西の 門（ふむと かれ川の 道へ）
scene: { x: 1, y: 13, w: 4, h: 6 }, // 着いて すぐの マス（場面 1）
king: { x: 19, y: 3 }, // ミズハ王（玉座の 前）
kingScene: { x: 17, y: 6, w: 6, h: 2 }, // 王の 前の マス（場面 2）
guards: [{ x: 18, y: 11 }, { x: 21, y: 11 }, { x: 16, y: 3 }, { x: 23, y: 3 }],
mio: { x: 18, y: 17 }, // ミオ（ふん水の そば）
arms: { x: 3, y: 20 }, // 武器と 防具の 店（カウンターの むこう）
tools: { x: 5, y: 20 }, // 道具屋
inn: { x: 34, y: 20 }, // 宿屋
plumber: { x: 24, y: 25 }, // 水道係（お仕事いらい 50 の ヒントの 人）
folks: [{ x: 13, y: 14 }, { x: 26, y: 17 }, { x: 5, y: 12 }, { x: 34, y: 13 }, { x: 20, y: 21 }, { x: 4, y: 28 }],
roofs: [[12, 1, 16, 10, 'blue'], [1, 19, 7, 6, 'red'], [32, 19, 7, 6, 'orange'], [12, 22, 6, 6, 'teal'], [22, 22, 6, 6, 'blue']],
};




function dam(W, H, boxes, marks) {
const g = grid(W, H, '#');
fill(g, 1, 1, W - 2, H - 2, '.');
for (const b of boxes) {
outline(g, b[0], b[1], b[2], b[3]);
put(g, b[4], b[5] || '.');
}
for (const [ch, list] of Object.entries(marks)) put(g, list, ch);
return toRows(g);
}

export const DAM1_ROWS = dam(28, 20,
[[4, 4, 13, 10, [[8, 10], [9, 10]]], [15, 10, 24, 16, [[19, 10], [20, 10]]]],
{ '<': [[1, 1], [2, 1]], '>': [[8, 6], [9, 6]], c: [[26, 1], [1, 18]], P: [[17, 13], [20, 13], [23, 13]], p: [[0, 6], [0, 7], [27, 4], [27, 5], [10, 0], [11, 0]] });

export const DAM2_ROWS = dam(26, 19,
[[4, 4, 21, 14, [[21, 9], [21, 10]], 'S'], [7, 7, 18, 11, [[7, 8], [7, 9]]]],
{ '<': [[1, 1], [2, 1]], '>': [[16, 9], [17, 9]], c: [[5, 13], [1, 17]], L: [[24, 2]], p: [[0, 9], [0, 10], [25, 14], [25, 15]] });

export const DAM3_ROWS = dam(24, 18,
[[4, 4, 19, 13, [[11, 4], [12, 4]]]],
{ '<': [[21, 16], [22, 16]], '>': [[11, 11], [12, 11]], c: [[22, 1], [1, 16]], p: [[0, 8], [0, 9], [23, 5], [23, 6]] });

export const DAM4_ROWS = dam(22, 17,
[[4, 4, 17, 12, [[4, 7], [4, 8]], 'S']],
{ '<': [[19, 1], [20, 1]], '>': [[15, 8], [16, 8]], c: [[16, 5], [20, 15]], L: [[1, 6]], p: [[21, 10], [21, 11], [8, 16], [9, 16]] });

export const CONTROL_ROWS12C = (() => {
const g = grid(20, 16, '#');
fill(g, 1, 1, 18, 14, '.');
fill(g, 1, 0, 18, 0, 'G');
put(g, [[9, 1], [10, 1]], 'K');
put(g, [[2, 1], [3, 1], [16, 1], [17, 1]], 'K');
put(g, [[1, 5], [1, 6], [18, 5], [18, 6], [1, 10], [1, 11], [18, 10], [18, 11]], 'P');
put(g, [[9, 14], [10, 14]], '<');
return toRows(g);
})();
export const DAM_ROWS12C = [DAM1_ROWS, DAM2_ROWS, DAM3_ROWS, DAM4_ROWS, CONTROL_ROWS12C];

export const DAM_POS12C = [
{ up: [{ x: 1, y: 1 }, { x: 2, y: 1 }], down: [{ x: 8, y: 6 }, { x: 9, y: 6 }], arrive: { x: 2, y: 2 }, back: { x: 8, y: 7 },
pumps: [{ x: 17, y: 13 }, { x: 20, y: 13 }, { x: 23, y: 13 }], keeper: { x: 21, y: 15 } },
{ up: [{ x: 1, y: 1 }, { x: 2, y: 1 }], down: [{ x: 16, y: 9 }, { x: 17, y: 9 }], arrive: { x: 2, y: 2 }, back: { x: 15, y: 9 },
lever: { x: 24, y: 2, gate: [{ x: 21, y: 9 }, { x: 21, y: 10 }], mark: 'lever2' } },
{ up: [{ x: 21, y: 16 }, { x: 22, y: 16 }], down: [{ x: 11, y: 11 }, { x: 12, y: 11 }], arrive: { x: 21, y: 15 }, back: { x: 11, y: 10 },
bubble: { x: 11, y: 8 }, scene: { x: 6, y: 5, w: 12, h: 2 } },
{ up: [{ x: 19, y: 1 }, { x: 20, y: 1 }], down: [{ x: 15, y: 8 }, { x: 16, y: 8 }], arrive: { x: 20, y: 2 }, back: { x: 14, y: 8 },
lever: { x: 1, y: 6, gate: [{ x: 4, y: 7 }, { x: 4, y: 8 }], mark: 'lever4' } },
{ up: [{ x: 9, y: 14 }, { x: 10, y: 14 }], down: [], arrive: { x: 9, y: 13 }, back: null,
machine: { x: 9, y: 4 }, scene: { x: 3, y: 8, w: 14, h: 2 }, panel: [{ x: 9, y: 1 }, { x: 10, y: 1 }] },
];
