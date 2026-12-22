




const grid = (w, h, ch) => Array.from({ length: h }, () => Array(w).fill(ch));
const toRows = (g) => g.map((r) => r.join(''));
const fill = (g, x0, y0, x1, y1, ch) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = ch; };
const put = (g, list, ch) => { for (const [x, y] of list) g[y][x] = ch; };
function outline(g, x0, y0, x1, y1, ch = '#') {
for (let x = x0; x <= x1; x++) { g[y0][x] = ch; g[y1][x] = ch; }
for (let y = y0; y <= y1; y++) { g[y][x0] = ch; g[y][x1] = ch; }
}




export const SEA12B = { w: 80, h: 56 };
export const ISLES12B = {
treasure: { x: 16, y: 12, rx: 5, ry: 3, name: '宝箱の島' },
light: { x: 27, y: 41, rx: 4, ry: 3, name: '灯台の小島' },
reef: { x: 42, y: 14, rx: 5, ry: 3, name: '人魚の岩場' },
};
export const BAND12B = { x: 55, w: 4 }; // 大うずの 帯（x 55〜58。ぜんぶの 行）
export const PUSH12B = { x: 52, w: 3, back: 49 }; // 帯の 手前の おし もどされる マス（x 52〜54）→ x 49 へ
export const SEA_POS12B = {
arrive: { x: 3, y: 28 }, // カモメ港から 来て 着く 所（海の 上）
west: { x: 0 }, // 西の はし（ふむと カモメ港へ もどる）
whirl: { x: 46, y: 33 }, // 小さな うず（館の 入口。しらべる）
whirlBack: { x: 46, y: 35 }, // 館から 上がって 来て 着く 所（うずの 南の 海）
lightPier: [{ x: 22, y: 40 }, { x: 22, y: 41 }, { x: 22, y: 42 }], // 灯台の 小島の さん橋の はし（ふむと 島へ）
lightBack: { x: 21, y: 41 }, // 島から もどって 着く 所（海の 上）
reefPier: [{ x: 41, y: 18 }, { x: 42, y: 18 }, { x: 43, y: 18 }], // 人魚の 岩場の さん橋の はし（ふむと 岩場へ）
reefBack: { x: 42, y: 19 },
town: [{ x: 67, y: 27 }, { x: 67, y: 28 }], // しおさいの 港の 入口（ふむと 港へ）
townBack: { x: 64, y: 27 }, // 港から もどって 着く 所（さん橋の 上）
townSea: { x: 61, y: 28 }, // 港から 海へ 出て 着く 所（さん橋の 先の 海）
pirate: { x: 18, y: 11 }, // 海賊の 宝（宝箱の 島。お仕事いらい 48 の あと）
gang: { x: 40, y: 21, w: 10, h: 7 }, // ポケット団の 場面（人魚の 岩場と 小さな うずの 間の 海）
};
const isleD = (I, x, y) => Math.hypot((x + 0.5 - I.x) / I.rx, (y + 0.5 - I.y) / I.ry);
export const SEA_ROWS12B = (() => {
const { w: W, h: H } = SEA12B;
const g = grid(W, H, '%');

for (const [k, I] of Object.entries(ISLES12B)) {
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
const d = isleD(I, x, y);
if (d < 1.55 && g[y][x] === '%') g[y][x] = '~';
if (d < 1) g[y][x] = d < 0.62 ? (k === 'reef' ? 'R' : '.') : 's';
}
}

put(g, [[13, 11], [19, 13], [16, 11]], '4');
put(g, [[12, 12], [20, 11]], 'c');

fill(g, 41, 16, 43, 17, 's');
put(g, [[42, 18], [41, 18], [43, 18]], 'j');

put(g, [[23, 40], [23, 41], [23, 42]], 'j');
put(g, [[22, 40], [22, 41], [22, 42]], 'j');

for (let y = 30; y <= 36; y++) for (let x = 43; x <= 49; x++) if (g[y][x] === '%') g[y][x] = '~';
g[SEA_POS12B.whirl.y][SEA_POS12B.whirl.x] = '@';

for (let y = 0; y < H; y++) for (let x = BAND12B.x; x < BAND12B.x + BAND12B.w; x++) g[y][x] = '@';

for (let y = 0; y < H; y++) {
const coast = 66 + Math.round(Math.sin(y * 0.37) * 1.5 + Math.sin(y * 0.11 + 1) * 1);
for (let x = coast; x < W; x++) {
const k = x - coast;
g[y][x] = k === 0 ? 's' : k < 3 ? '.' : k < 6 ? ((x + y) % 3 ? 'T' : '.') : 'M';
}
for (let x = coast - 2; x < coast; x++) if (g[y][x] === '%') g[y][x] = '~';
}

for (let x = 66; x <= 73; x++) { g[24][x] = 'r'; g[25][x] = 'r'; }

fill(g, 65, 26, 72, 29, ':');
fill(g, 69, 22, 72, 23, 'W'); fill(g, 69, 31, 72, 32, 'W'); fill(g, 74, 26, 75, 29, 'W');
fill(g, 65, 30, 68, 33, '.'); fill(g, 65, 20, 68, 23, '.');
fill(g, 62, 27, 64, 28, 'j');
return toRows(g);
})();



export const LIGHT_ROWS12B = [
'~~~~~~~~~~~~~~~~~~~~~~',
'~~~~~~ssssssssss~~~~~~',
'~~~~ssssssssssssss~~~~',
'~~~ss............ss~~~',
'~~ss..............ss~~',
'~~s..WWWWWWW.......s~~',
'~~s..W__B__W.......s~~',
'~~s..W_____W..,....s~~',
'~~s..WWWDWWW.......s~~',
'~~s.....==.....4...s~~',
'~~s.....=====......s~~',
'~~ss...,....==....ss~~',
'~~~s.....R...=....s~~~',
'~~~ss........=...ss~~~',
'~~~~ssss....jjjsss~~~~',
'~~~~~~~~~~~~jjj~~~~~~~',
'~~~~~~~~~~~~jjj~~~~~~~',
'~~~~~~~~~~~~~~~~~~~~~~',
];
export const LIGHT_POS12B = {
arrive: { x: 13, y: 14 }, // 海から 来て 着く 所
dock: [{ x: 12, y: 16 }, { x: 13, y: 16 }, { x: 14, y: 16 }], // ふむと 大うずの 海へ
tower: { x: 14, y: 4 }, // 灯台の 絵（足もと。3×2マスを ふさぐ）
keeper: { x: 11, y: 4 }, // 灯台もりの トーマじい
bed: { x: 8, y: 6 }, // 灯台もりの ベッド（ひと休み）
nagi: { x: 16, y: 10 }, // 灯台もりの 孫（お仕事いらい 48）
};



export const REEF_ROWS12B = [
'~~~~~~~~~~~~~~~~~~~~~~~~~~',
'~~~~~~~~~RRRRRRRR~~~~~~~~~',
'~~~RR~~~RRssssssRR~~~RR~~~',
'~~~RR~~Rssssssssss~~~RR~~~',
'~~~~~~~sssssssssssss~~~~~~',
'~~o~~~sssssssssssssss~~k~~',
'~~~~~ssssss~~~~~sssss~~~~~',
'~~~~ssssss~~~~~~~sssss~~~~',
'~~~ssssss~~~oo~~~~sssss~~~',
'~~~sssss~~~~~~~~~~~ssss~~~',
'~~~cssss~~~~~~~~~~~sssss~~',
'~~~sssss~~~k~~~~~~~sssss~~',
'~~~~sssss~~~~~~~~~sssss~~~',
'~~~~~ssssss~~~~~sssssss~~~',
'~~~~~~sssssssssssssss~~~~~',
'~~~~~~~~~~~sjjjs~~~~~~~~~~',
'~~~~~~~~~~~~jjj~~~~~~~~~~~',
'~~~~~~~~~~~~jjj~~~~~~~~~~~',
];
export const REEF_POS12B = {
arrive: { x: 13, y: 15 },
dock: [{ x: 12, y: 17 }, { x: 13, y: 17 }, { x: 14, y: 17 }],
chief: { x: 13, y: 3 }, // 人魚の 長（岩の 上の 砂）
shell: { x: 13, y: 5 }, // 声の 入った 貝（場面 6）
mermaids: [{ x: 5, y: 10 }, { x: 21, y: 8 }, { x: 8, y: 13 }, { x: 19, y: 12 }],
scene: { x: 7, y: 14, w: 13, h: 1 }, // 着いて すぐの マス（場面 3・6）
kids: [{ x: 18, y: 4 }, { x: 19, y: 5 }], // 人魚の 子ども（お仕事いらい 47）
};




function shell(W, H, boxes, marks) {
const g = grid(W, H, '#');
fill(g, 1, 1, W - 2, H - 2, '.');
for (const b of boxes) {
outline(g, b[0], b[1], b[2], b[3]);
put(g, b[4], b[5] || '.');
}
for (const [ch, list] of Object.entries(marks)) put(g, list, ch);
return toRows(g);
}

export const SHELL1_ROWS = shell(28, 20,
[[4, 4, 23, 15, [[8, 15], [9, 15]]], [7, 7, 20, 12, [[17, 7], [18, 7]]]],
{ '<': [[1, 1], [2, 1]], '>': [[8, 10], [9, 10]], c: [[26, 1], [22, 14]], o: [[13, 18], [20, 18], [19, 8]], k: [[1, 9], [26, 10]] });

export const SHELL2_ROWS = shell(26, 19,
[[4, 4, 21, 14, [[21, 9], [21, 10]], 'B'], [7, 7, 18, 11, [[7, 8], [7, 9]]]],
{ '<': [[1, 1], [2, 1]], '>': [[16, 9], [17, 9]], c: [[5, 13], [1, 17]], V: [[24, 9]], R: [[24, 8]], o: [[12, 17]], k: [[1, 9]] });

export const SHELL3_ROWS = shell(24, 18,
[[4, 4, 19, 13, [[11, 4], [12, 4]]]],
{ '<': [[21, 16], [22, 16]], '>': [[11, 11], [12, 11]], c: [[22, 1], [1, 16]], o: [[5, 12], [18, 12]], k: [[18, 5], [5, 5]] });

export const SHELL4_ROWS = shell(22, 17,
[[4, 4, 17, 12, [[4, 7], [4, 8]], 'B']],
{ '<': [[19, 1], [20, 1]], '>': [[15, 8], [16, 8]], c: [[16, 5], [20, 15]], V: [[1, 7]], R: [[1, 6]], o: [[5, 11], [16, 11]], k: [[10, 15]] });


export const HALL_ROWS12B = [
'####################',
'#kk,,,,,,YY,,,,,,kk#',
'#k,,,,,,,,,,,,,,,,k#',
'#,,,o,,,,,,,,,,o,,,#',
'#,,,,,,,,,,,,,,,U,,#',
'#,,,,,,,,,,,,,,,,,,#',
'#k,,,,,,,,,,,,,,,,k#',
'#,,,,,,,,,,,,,,,,,,#',
'#,,o,,,,,,,,,,,,o,,#',
'#,,,,,,,,,,,,,,,,,,#',
'#k,,,,,,,,,,,,,,,,k#',
'#,,,,,,,,,,,,,,,,,,#',
'#,,,,o,,,,,,,,o,,,,#',
'#,,,,,,,,,,,,,,,,,,#',
'#kk,,,,,,<<,,,,,,kk#',
'####################',
];
export const SHELL_ROWS12B = [SHELL1_ROWS, SHELL2_ROWS, SHELL3_ROWS, SHELL4_ROWS, HALL_ROWS12B];

export const SHELL_POS12B = [
{ up: [{ x: 1, y: 1 }, { x: 2, y: 1 }], down: [{ x: 8, y: 10 }, { x: 9, y: 10 }], arrive: { x: 2, y: 2 }, back: { x: 10, y: 10 } },
{ up: [{ x: 1, y: 1 }, { x: 2, y: 1 }], down: [{ x: 16, y: 9 }, { x: 17, y: 9 }], arrive: { x: 2, y: 2 }, back: { x: 15, y: 9 },
rock: { x: 24, y: 8, vent: { x: 24, y: 9 }, gate: [{ x: 21, y: 9 }, { x: 21, y: 10 }], mark: 'rock2' } },
{ up: [{ x: 21, y: 16 }, { x: 22, y: 16 }], down: [{ x: 11, y: 11 }, { x: 12, y: 11 }], arrive: { x: 21, y: 15 }, back: { x: 11, y: 10 },
eels: { x: 11, y: 8 }, scene: { x: 6, y: 5, w: 12, h: 2 } },
{ up: [{ x: 19, y: 1 }, { x: 20, y: 1 }], down: [{ x: 15, y: 8 }, { x: 16, y: 8 }], arrive: { x: 20, y: 2 }, back: { x: 14, y: 8 },
rock: { x: 1, y: 6, vent: { x: 1, y: 7 }, gate: [{ x: 4, y: 7 }, { x: 4, y: 8 }], mark: 'rock4' } },
{ up: [{ x: 9, y: 14 }, { x: 10, y: 14 }], down: [], arrive: { x: 9, y: 13 }, back: null,
witch: { x: 9, y: 4 }, scene: { x: 3, y: 9, w: 14, h: 2 }, bubble: { x: 16, y: 4 } },
];




export const TOWN_ROWS12B = [
'TTTTTTTTTTTTTTrrTTTTTTTTTTTTTT',
'~~~~~..........rr...........TT',
'~~~~.WWWWWWW...rr...WWWWWWWW.T',
'~~~s.W_B_B_W...rr...W______W.T',
'~~~s.W_____W...rr...WCCCCCCW.T',
'~~~s.W_t___W...rr...W______W.T',
'~~~s.WWWDWWW...rr...WWWDWWWW.T',
'~~~s....=......rr......=.....T',
'~~ss....=====..rr..=====.....T',
'~jjjj:::::::::::--::::::::::FT',
'~jjjj:::::::::::--::::::::::!T',
'~~~s....=......rr...w..=.....T',
'~~~s....=......rr......=.....T',
'~~~s.WWWDWWW...rr...WWWDWWW..T',
'~~~s.W_____W...rr...W_____W..T',
'~~~s.W_____W...rr...W__t__W..T',
'~~~s.WxxOx_W...rr...W_B___W..T',
'~~~s.WWWWWWW...rr...WWWWWWW..T',
'~~~s..*........rr.......*....T',
'~~~ss..........rr....4.......T',
'~~~~ssssss.....rr...........TT',
'TTTTTTTTTTTTTTTrrTTTTTTTTTTTTT',
];
export const TOWN_POS12B = {
arrive: { x: 6, y: 9 }, // 海から 来て 着く 所（さん橋の 東の はし）
dock: [{ x: 1, y: 9 }, { x: 1, y: 10 }], // さん橋の 先（ふむと 大うずの 海へ）
ship: { x: 2, y: 8 }, // 家族の 船（さん橋の 北に うかぶ。話すと カモメ港へ）
scene: { x: 5, y: 8, w: 4, h: 4 }, // 着いて すぐの マス（場面 7）
inn: { x: 10, y: 4 }, // 宿屋の 人（カウンター なし。部屋の 中）
arms: { x: 23, y: 3 }, // 武具屋（カウンターの むこう）
tools: { x: 26, y: 3 }, // 道具屋（カウンターの むこう）
clerk: { x: 9, y: 14 }, // 港の 荷物係（お仕事いらい 49）
folks: [{ x: 13, y: 7 }, { x: 19, y: 12 }, { x: 11, y: 18 }, { x: 25, y: 11 }, { x: 18, y: 4 }],
roofs: [[5, 2, 7, 5, 'teal'], [20, 2, 8, 5, 'orange'], [5, 13, 7, 5, 'red'], [20, 13, 7, 5, 'blue']],
gate: { x: 28, y: 9 }, // 東の はしの さく（この 先は 水の国の 都。続きは アップデートで）
};
