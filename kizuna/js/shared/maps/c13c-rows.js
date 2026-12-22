




const grid = (w, h, ch) => Array.from({ length: h }, () => Array(w).fill(ch));
const toRows = (g) => g.map((r) => r.join(''));
const fill = (g, x0, y0, x1, y1, ch) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = ch; };
const put = (g, list, ch) => { for (const [x, y] of list) g[y][x] = ch; };
function outline(g, x0, y0, x1, y1, ch = '#') {
for (let x = x0; x <= x1; x++) { g[y0][x] = ch; g[y1][x] = ch; }
for (let y = y0; y <= y1; y++) { g[y][x0] = ch; g[y][x1] = ch; }
}

const rnd = (seed) => { let s = seed >>> 0; return () => { s = (s * 1103515245 + 12345) >>> 0; return (s >>> 8) / 16777216; }; };
const cellsOf = (list) => list.map(([x, y]) => ({ x, y }));


export const CAPITAL_WEST13C = [{ x: 0, y: 28 }, { x: 0, y: 29 }];
export const CAPITAL_BACK13C = { x: 2, y: 28 }; // 西の 山道から もどって 着く 所
export const CAPITAL_GUARD13C = { x: 1, y: 26 }; // 南西の 門の 番兵







export const FIELD13C = { w: 60, h: 40 };
export const TOWN_BLOCK13C = { x0: 22, y0: 4, x1: 39, y1: 16 }; // 都（ウィンデル）の 高い かべ
export const VILLAGE_BLOCK13C = { x0: 4, y0: 27, x1: 14, y1: 34 }; // 粉ひき村の かきね
export const WILDS_BLOCK13C = { x0: 2, y0: 2, x1: 17, y1: 21 }; // 西の 荒れ野（さくの 北）
export const TOWER_BLOCK13C = { x0: 5, y0: 3, x1: 12, y1: 7 }; // たつまきの 塔（外から 見た かべ）
export const PEAK_BLOCK13C = { x0: 44, y0: 3, x1: 57, y1: 15 }; // 山の 上の ほこらの 山
export const FIELD_POS13C = {
arrive: { x: 57, y: 30 }, // 水の 都から 来て 着く 所
east: [{ x: 59, y: 30 }, { x: 59, y: 31 }], // 東の はし（ふむと 水の 都の 南西の 門へ）
town: [{ x: 30, y: 16 }, { x: 31, y: 16 }], // ウィンデルの 南の 門（ふむと 都へ）
townBack: { x: 30, y: 18 }, // 都から 出て 着く 所
village: [{ x: 14, y: 30 }, { x: 14, y: 31 }], // 粉ひき村の 東の 入口
villageBack: { x: 16, y: 30 }, // 村から 出て 着く 所
fence: [{ x: 8, y: 22 }, { x: 9, y: 22 }], // 荒れ野の さく（場面 3 の あと 開く）
tower: [{ x: 8, y: 8 }, { x: 9, y: 8 }], // たつまきの 塔の とびら（ふむと 塔の 1階へ）
towerBack: { x: 8, y: 10 }, // 塔から 出て 着く 所
peak: [{ x: 50, y: 15 }, { x: 51, y: 15 }], // 山の 上の ほこらへの 登り口
peakBack: { x: 50, y: 17 }, // 山から おりて 着く 所
};

export const FIELD_MILLS13C = cellsOf([[19, 35], [26, 22], [42, 23], [45, 35], [36, 34], [53, 22]]);
export const FIELD_ROWS13C = (() => {
const { w: W, h: H } = FIELD13C;
const g = grid(W, H, '.');

fill(g, 0, 0, W - 1, 1, 'M'); fill(g, 0, H - 2, W - 1, H - 1, 'M');
fill(g, 0, 0, 1, H - 1, 'M'); fill(g, W - 2, 0, W - 1, H - 1, 'M');

const B = TOWN_BLOCK13C;
fill(g, B.x0, B.y0, B.x1, B.y1, 'W');
outline(g, B.x0, B.y0, B.x1, B.y1, '#');

const V = VILLAGE_BLOCK13C;
fill(g, V.x0, V.y0, V.x1, V.y1, 'V');

const L = WILDS_BLOCK13C;
fill(g, L.x0, L.y0, L.x1, L.y1, 'M');
fill(g, 4, 8, 14, 10, 'a'); // 塔の 前の 荒れ地
fill(g, 8, 11, 9, 21, 'a'); // 荒れ野の 中の 道（2マス）
const K = TOWER_BLOCK13C;
fill(g, K.x0, K.y0, K.x1, K.y1, 'K');

const P = PEAK_BLOCK13C;
fill(g, P.x0, P.y0, P.x1, P.y1, 'M');

for (const m of FIELD_MILLS13C) g[m.y][m.x] = 'm';

const r = rnd(13301);
const busy = (x, y) => {
for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
const c = g[y + dy]?.[x + dx];
if (c === undefined || c !== '.') return true;
}
return (y >= 22 && y <= 33 && x <= 31) || (x >= 28 && x <= 33 && y >= 16) || (y >= 28 && y <= 33) || (x >= 48 && x <= 53 && y >= 15);
};
for (let i = 0; i < 700; i++) {
const x = 2 + Math.floor(r() * (W - 4)), y = 2 + Math.floor(r() * (H - 4));
if (busy(x, y)) continue;
const k = r();
if (k < 0.3) g[y][x] = 'T'; else if (k < 0.55) g[y][x] = 'R'; else if (k < 0.82) g[y][x] = '"'; else g[y][x] = ',';
}

fill(g, V.x1 + 1, 30, W - 1, 31, '=');
fill(g, 30, 17, 31, 31, '=');
fill(g, 8, 23, 9, 25, '=');
fill(g, 8, 24, 29, 25, '=');
fill(g, 50, 16, 51, 29, '=');
for (const p of FIELD_POS13C.town) g[p.y][p.x] = ':';
for (const p of FIELD_POS13C.village) g[p.y][p.x] = ':';
for (const p of FIELD_POS13C.fence) g[p.y][p.x] = 'Q';
for (const p of FIELD_POS13C.tower) g[p.y][p.x] = 'k';
for (const p of FIELD_POS13C.peak) g[p.y][p.x] = '^';

put(g, [[12, 9], [41, 36]], 'c');
return toRows(g);
})();





export const TOWN_ROWS13C = (() => {
const g = grid(40, 32, ':');
outline(g, 0, 0, 39, 31, '#');

fill(g, 19, 31, 20, 31, ':');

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
put(g, [[5, 5], [34, 5]], 'm');

put(g, [[19, 15]], 'G');
put(g, [[14, 13], [25, 13], [14, 18], [25, 18]], 'm');
put(g, [[12, 12], [27, 12], [12, 20], [27, 20]], '*');

outline(g, 1, 18, 7, 23, 'W'); fill(g, 2, 19, 6, 22, '_'); fill(g, 2, 20, 6, 20, 'C'); g[23][4] = 'D';

outline(g, 32, 18, 38, 23, 'W'); fill(g, 33, 19, 37, 22, '_'); fill(g, 33, 20, 35, 20, 'C'); put(g, [[37, 21], [37, 22]], 'B'); g[23][35] = 'D';

outline(g, 4, 25, 11, 29, 'W'); fill(g, 5, 26, 10, 28, '_'); put(g, [[5, 26], [5, 27], [5, 28]], 'u'); g[25][8] = 'D';

outline(g, 28, 25, 35, 29, 'W'); fill(g, 29, 26, 34, 28, '_'); put(g, [[33, 26]], 's'); put(g, [[29, 28], [30, 28]], 'O'); g[25][31] = 'D'; g[25][32] = 'D';

put(g, [[2, 30], [37, 30], [15, 29], [24, 29]], '*');
return toRows(g);
})();
export const TOWN_POS13C = {
arrive: { x: 19, y: 29 }, // 南の 門から 入って 着く 所
gate: [{ x: 19, y: 31 }, { x: 20, y: 31 }], // 南の 門（ふむと 西の 山道へ）
scene: { x: 16, y: 26, w: 8, h: 5 }, // 着いて すぐの マス（場面 0〜1）
king: { x: 19, y: 3 }, // ゼフィル王（玉座の 前）
kingScene: { x: 17, y: 6, w: 6, h: 2 }, // 王の 前の マス（場面 2）
kingSpot: { x: 19, y: 7 }, // 場面 6 で 塔から もどって 着く 所
guards: [{ x: 18, y: 11 }, { x: 21, y: 11 }, { x: 16, y: 3 }, { x: 23, y: 3 }],
mill: { x: 19, y: 15 }, // 大風車
arms: { x: 3, y: 19 }, // 武器と 防具の 店（カウンターの むこう）
tools: { x: 5, y: 19 }, // 道具屋
inn: { x: 34, y: 19 }, // 宿屋
flour: { x: 9, y: 26 }, // 粉屋の おかみ
stone: { x: 33, y: 27 }, // 石うす（2×1 の となり）
folks: [{ x: 6, y: 12 }, { x: 33, y: 12 }, { x: 10, y: 16 }, { x: 29, y: 16 }, { x: 17, y: 22 }, { x: 23, y: 22 }],
roofs: [[12, 1, 16, 10, 'blue'], [1, 18, 7, 6, 'red'], [32, 18, 7, 6, 'orange'], [4, 25, 8, 5, 'brown'], [28, 25, 8, 5, 'green']],
};




export const VILLAGE_ROWS13C = (() => {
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

fill(g, 3, 15, 8, 17, 'h'); fill(g, 19, 15, 24, 17, 'h');

put(g, [[11, 14], [11, 17], [16, 17], [24, 13]], 'm');
put(g, [[2, 15]], 'n');
put(g, [[25, 3]], 'c');
return toRows(g);
})();
export const VILLAGE_POS13C = {
arrive: { x: 25, y: 9 }, // 東から 来て 着く 所
east: [{ x: 27, y: 9 }, { x: 27, y: 10 }], // 東の 入口（ふむと 西の 山道へ）
scene: { x: 23, y: 1, w: 4, h: 18 }, // 村に 入って すぐの マス（場面 3。入口の はば ぜんぶ）
elder: { x: 6, y: 3 }, // 風見じいさん（家の 中）
kids: [{ x: 14, y: 12 }, { x: 18, y: 11 }, { x: 14, y: 15 }], // 村の 子どもたち
miller: { x: 6, y: 10 }, // 粉ひきの おじさん（家の 中）
folks: [{ x: 10, y: 7 }, { x: 22, y: 12 }],
wind: { x: 15, y: 15 }, // 場面 6 の さいご（風車の 前）
mills: cellsOf([[11, 14], [11, 17], [16, 17], [24, 13]]),
vane: { x: 2, y: 15 }, // 丘の 小さな 風車（お仕事いらい 62）
roofs: [[3, 2, 7, 5, 'brown'], [17, 2, 7, 5, 'red'], [3, 9, 7, 4, 'orange']],
};



export const PEAK_ROWS13C = (() => {
const g = grid(20, 24, 'M');

fill(g, 9, 17, 10, 23, '=');
fill(g, 9, 17, 16, 18, '=');
fill(g, 15, 11, 16, 18, '=');
fill(g, 3, 11, 16, 12, '=');
fill(g, 3, 6, 4, 12, '=');

fill(g, 3, 2, 16, 6, '.');
put(g, [[3, 2], [16, 2]], 'R');
put(g, [[6, 5], [13, 5]], ',');
put(g, [[9, 2], [10, 2]], 'H');
put(g, [[9, 23], [10, 23]], '>');
put(g, [[17, 14]], 'c');
return toRows(g);
})();
export const PEAK_POS13C = {
out: [{ x: 9, y: 23 }, { x: 10, y: 23 }], // 下への 口（ふむと 西の 山道へ）
arrive: { x: 9, y: 22 }, // 道から 来て 着く 所
shrine: [{ x: 9, y: 2 }, { x: 10, y: 2 }], // 古い ほこら
boots: { x: 10, y: 3 }, // 金のくつ（ほこらの 前で 光る もの）
top: { x: 10, y: 5 }, // 山の 上（光る ものの 前）
};





export const TOWER1_ROWS = (() => {
const g = grid(26, 18, '.');
outline(g, 0, 0, 25, 17);
fill(g, 1, 7, 24, 9, 'O');
fill(g, 12, 7, 13, 9, 'g');
put(g, [[12, 2], [13, 2]], '<');
fill(g, 12, 10, 13, 16, 'r');
put(g, [[5, 13], [20, 13], [6, 3], [19, 3]], 'p');
put(g, [[0, 4], [25, 4], [0, 13], [25, 13]], 'x');
put(g, [[2, 12]], 'L');
put(g, [[12, 17], [13, 17]], 'E');
put(g, [[22, 3], [3, 15]], 'c');
return toRows(g);
})();

export const TOWER2_ROWS = (() => {
const g = grid(30, 14, '.');
outline(g, 0, 0, 29, 13);
put(g, [[5, 0], [9, 0], [13, 0], [17, 0], [21, 0], [5, 13], [9, 13], [13, 13], [17, 13], [21, 13]], 'x');
put(g, [[8, 4], [8, 9], [14, 4], [14, 9]], 'p');
fill(g, 26, 1, 26, 12, '#');
put(g, [[26, 6], [26, 7]], 'D');
fill(g, 3, 6, 25, 7, 'r');
put(g, [[1, 1], [2, 1]], '>');
put(g, [[27, 1], [28, 1]], '<');
put(g, [[1, 12]], 'c');
return toRows(g);
})();

export const TOWER3_ROWS = (() => {
const g = grid(24, 20, '.');
outline(g, 0, 0, 23, 19);
fill(g, 10, 1, 13, 18, 'O');
fill(g, 10, 9, 13, 10, 'g');
put(g, [[20, 2], [21, 2]], '<');
put(g, [[1, 18], [2, 18]], '>');
put(g, [[5, 7], [18, 13]], 'p');
put(g, [[0, 5], [23, 5], [0, 14], [23, 14]], 'x');
put(g, [[3, 3]], 'L');
put(g, [[7, 16], [20, 16]], 'c');
return toRows(g);
})();

export const TOWER4_ROWS = (() => {
const g = grid(22, 16, '.');
outline(g, 0, 0, 21, 15);
fill(g, 12, 1, 14, 14, 'O');
fill(g, 12, 7, 14, 8, 'g');
put(g, [[17, 2], [18, 2]], '<');
put(g, [[1, 14], [2, 14]], '>');
put(g, [[4, 5], [4, 10], [9, 5], [9, 10]], 'p');
put(g, [[0, 7], [21, 7]], 'x');
put(g, [[6, 2]], 'L');
put(g, [[9, 12]], 'c');
return toRows(g);
})();
export const TOWER_ROWS13C = [TOWER1_ROWS, TOWER2_ROWS, TOWER3_ROWS, TOWER4_ROWS];
const gustOf = (rows) => rows.flatMap((r, y) => [...r].map((c, x) => (c === 'g' ? { x, y } : null)).filter(Boolean));


export const TOWER_POS13C = [
{ up: [{ x: 12, y: 2 }, { x: 13, y: 2 }], down: [], out: [{ x: 12, y: 17 }, { x: 13, y: 17 }], arrive: { x: 12, y: 16 }, back: { x: 12, y: 3 },
lever: { x: 2, y: 12 }, gust: gustOf(TOWER1_ROWS), door: [] },
{ up: [{ x: 27, y: 1 }, { x: 28, y: 1 }], down: [{ x: 1, y: 1 }, { x: 2, y: 1 }], arrive: { x: 1, y: 2 }, back: { x: 27, y: 2 },
gust: [], door: [{ x: 26, y: 6 }, { x: 26, y: 7 }], boss: { x: 23, y: 6 }, scene: { x: 19, y: 1, w: 2, h: 12 } },
{ up: [{ x: 20, y: 2 }, { x: 21, y: 2 }], down: [{ x: 1, y: 18 }, { x: 2, y: 18 }], arrive: { x: 1, y: 17 }, back: { x: 20, y: 3 },
lever: { x: 3, y: 3 }, gust: gustOf(TOWER3_ROWS), door: [] },
{ up: [{ x: 17, y: 2 }, { x: 18, y: 2 }], down: [{ x: 1, y: 14 }, { x: 2, y: 14 }], arrive: { x: 1, y: 13 }, back: { x: 17, y: 3 },
lever: { x: 6, y: 2 }, gust: gustOf(TOWER4_ROWS), door: [] },
];



export const TOP_ROWS13C = (() => {
const g = grid(16, 14, '.');
outline(g, 0, 0, 15, 13, 'B');
put(g, [[7, 12], [8, 12]], '>');
put(g, [[3, 3], [12, 3]], 'p');
put(g, [[13, 10]], 'c');
return toRows(g);
})();
export const TOP_POS13C = {
down: [{ x: 7, y: 12 }, { x: 8, y: 12 }], // 下への 階段（ふむと 4階へ）
arrive: { x: 7, y: 11 }, // 4階から 上って 着く 所
boss: { x: 7, y: 3 }, // 魔女（塔の 上の 北。大きな すがた）
scene: { x: 1, y: 6, w: 14, h: 2 }, // ボスの 場面（屋上の はば ぜんぶ）
};
