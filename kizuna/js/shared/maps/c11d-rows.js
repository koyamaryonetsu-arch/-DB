










const grid = (w, h, ch) => Array.from({ length: h }, () => Array(w).fill(ch));
const toRows = (g) => g.map((r) => r.join(''));
const pen = (g) => ({
put: (x, y, ch) => { if (g[y]?.[x] !== undefined) g[y][x] = ch; },
rect: (x0, y0, x1, y1, ch) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = ch; },
});
export const cells11d = (rows, ch) => {
const out = [];
rows.forEach((r, y) => [...r].forEach((c, x) => { if (c === ch) out.push({ x, y }); }));
return out;
};



export const SCALE_ROWS11D = (() => {
const g = grid(22, 18, '#');
const p = pen(g);
p.rect(2, 2, 19, 15, '.');
p.rect(10, 2, 11, 15, ':');
p.rect(10, 7, 11, 8, 'S');
for (const [x, y] of [[5, 5], [16, 5], [5, 12], [16, 12]]) p.put(x, y, 'p');
p.put(11, 1, 'G');
p.put(11, 16, ':'); p.put(11, 17, 'E');
p.put(19, 2, 'l');
return toRows(g);
})();
export const SCALE_POS11D = {
arrive: { x: 11, y: 15 }, down: { x: 11, y: 17 }, up: { x: 11, y: 1 }, back: { x: 11, y: 2 },
scale: { x: 10, y: 7 }, // はかり（左上）
queen: { x: 11, y: 4 }, // 女王が 立つ 所（場面の 絵）
lift: { x: 19, y: 2 }, liftBack: { x: 18, y: 3 }, // 光の のぼり台（4階に 着いた あとで 開く）・4階から おりて 来た 所
};



export const CON11D = {
id: 'c11d_t1', name: 'ほしのてんびん', rule: 'basic',

stars: [[0, 0], [4, 0], [8, 0], [0, 3], [4, 3], [8, 3], [4, 6]],
lines: [[0, 1], [1, 2], [0, 3], [1, 4], [2, 5], [3, 4], [4, 5], [4, 6]],
twins: [],
};
export const CON_AT11D = { x: 7, y: 5 }; // 星座の 左上
export const TOWER1_ROWS11D = (() => {
const g = grid(22, 18, '#');
const p = pen(g);
p.rect(3, 2, 19, 14, '.');
const O = CON_AT11D;
p.rect(O.x, O.y, O.x + 8, O.y + 6, ' ');
for (const [x, y] of CON11D.stars) p.put(O.x + x, O.y + y, '*');
p.put(11, 1, 'K');
p.put(11, 15, 'E');
p.put(3, 2, '$'); p.put(19, 2, '$');
return toRows(g);
})();
export const TOWER1_POS11D = { arrive: { x: 11, y: 14 }, down: { x: 11, y: 15 }, up: { x: 11, y: 1 }, back: { x: 11, y: 2 }, land: { x: 11, y: 12 } };






export const TOWER2_ROWS11D = (() => {
const g = grid(22, 16, '#');
const p = pen(g);
p.rect(2, 12, 19, 14, 'b'); // おもての 下の 部屋
p.rect(10, 10, 11, 11, 'L'); // 光の ゆか（2×2）
p.rect(4, 10, 9, 11, 'f'); p.rect(12, 10, 19, 11, 'f'); // うらの ろうか
p.put(18, 11, 'D'); // 戸 1（おもての 下の 部屋 ⇔ うらの ろうか）
p.rect(4, 5, 5, 9, 'f'); // うらの たての ろうか
p.rect(2, 2, 10, 4, 'f'); // うらの 北の 部屋
p.put(11, 3, 'D'); // 戸 2（うらの 北の 部屋 ⇔ おもての 上の 部屋）
p.rect(12, 2, 19, 4, 'b'); // おもての 上の 部屋
p.put(17, 1, 'U');
p.put(10, 15, 'X');
p.put(2, 2, 'c'); p.put(19, 4, 'c');
return toRows(g);
})();
export const TOWER2_CHESTS11D = [{ id: 'c11d_c3', x: 2, y: 2, side: 1 }, { id: 'c11d_c4', x: 19, y: 4, side: 0 }];
export const TOWER2_FLOORS11D = [10, 11].flatMap((x) => [10, 11].map((y) => ({ x, y, f: 'c11d_m1' })));
export const TOWER2_POS11D = { arrive: { x: 10, y: 14 }, down: { x: 10, y: 15 }, up: { x: 17, y: 1 }, back: { x: 17, y: 2 } };

export const TOWER2_SECTIONS11D = [
{ id: 'd2', pair: 'c11d', start: { side: 0, x: 10, y: 14 }, goal: { side: 0, x: 17, y: 1 }, at: () => true },
];




export const TOWER3_ROWS11D = (() => {
const g = grid(22, 16, '#');
const p = pen(g);
p.rect(7, 12, 14, 14, '.'); p.put(12, 13, 'A'); p.put(14, 14, '$');
p.rect(10, 11, 11, 11, 'a');
p.rect(2, 6, 19, 10, '.'); p.put(6, 8, 'C'); p.put(19, 10, '$');
p.rect(4, 5, 5, 5, 'c');
p.rect(2, 2, 7, 4, '.'); p.put(6, 3, 'B');
p.rect(8, 2, 8, 3, 'b');
p.rect(9, 2, 19, 4, '.');
p.put(17, 1, 'G');
p.put(10, 15, 'E');
return toRows(g);
})();
export const TOWER3_POS11D = { arrive: { x: 10, y: 14 }, down: { x: 10, y: 15 }, up: { x: 17, y: 1 }, back: { x: 17, y: 2 } };




export const TOWER4_ROWS11D = (() => {
const g = grid(22, 18, '#');
const p = pen(g);
p.rect(2, 8, 19, 16, '.');
for (let i = 0; i < 7; i++) p.put(5 + i * 2, 11, String(i + 1));
p.rect(4, 7, 17, 7, 'm');
p.rect(10, 7, 11, 7, 'O');
p.rect(4, 2, 17, 6, '.');
p.put(11, 1, 'U');
p.put(15, 14, 'W');
p.put(11, 17, 'E');
p.put(4, 2, '$');
return toRows(g);
})();
export const TOWER4_POS11D = {
arrive: { x: 11, y: 16 }, down: { x: 11, y: 17 }, up: { x: 11, y: 1 }, back: { x: 11, y: 2 }, spring: { x: 15, y: 14 },
pads: Array.from({ length: 7 }, (_, i) => ({ x: 5 + i * 2, y: 11 })),
door: [{ x: 10, y: 7 }, { x: 11, y: 7 }],
duo: { x: 11, y: 3 }, // 鏡と 月の 使いが 立つ 所（場面の 絵）
};



export const THRONE_ROWS11D = (() => {
const g = grid(22, 18, '#');
const p = pen(g);
p.rect(3, 1, 18, 1, 'w');
p.rect(2, 2, 19, 15, '.');
p.rect(10, 4, 11, 16, ':');
p.rect(10, 2, 11, 3, 'T');
for (const [x, y] of [[5, 6], [16, 6], [5, 11], [16, 11]]) p.put(x, y, 'p');
p.put(11, 17, 'E');
p.put(3, 3, '$');
return toRows(g);
})();
export const THRONE_POS11D = { arrive: { x: 11, y: 15 }, down: { x: 11, y: 17 }, queen: { x: 10.5, y: 4.6 }, window: { x: 10.5, y: 2 } };


export const CHESTS11D = {
tower1: [{ id: 'c11d_c1', x: 3, y: 2 }, { id: 'c11d_c2', x: 19, y: 2 }],
tower3: [{ id: 'c11d_c5', x: 14, y: 14 }, { id: 'c11d_c6', x: 19, y: 10 }],
tower4: [{ id: 'c11d_c7', x: 4, y: 2 }],
throne: [{ id: 'c11d_c8', x: 3, y: 3 }],
};


export const SCENES11D = {
enter: { x: 8, y: 3, w: 4, h: 2 }, // 大とびらの 前（c11c_door）: 大とびらの 中へ（場面 0）
tower1: { x: 7, y: 13, w: 9, h: 2 }, // 1階に 着いた（星座の 説明）
tower2: { x: 5, y: 13, w: 12, h: 2 }, // 2階に 着いた（1階を 通った・おもてと うらの 説明）
tower3: { x: 7, y: 13, w: 8, h: 2 }, // 3階に 着いた（2階を 通った・かげの 台の 説明）
tower4: { x: 6, y: 15, w: 11, h: 2 }, // 4階に 着いた（3階を 通った・音の 間の 説明）
duo: { x: 4, y: 4, w: 14, h: 2 }, // 音の とびらの 先（中ボス）
queen: { x: 3, y: 10, w: 16, h: 2 }, // 玉座の 間（さいごの ボス・エンディングの やり直し）
};



export const DOOR_IN11D = [{ x: 9, y: 3 }, { x: 10, y: 3 }];
export const DOOR_BACK11D = { x: 10, y: 4 }; // はかりの 広間から もどった 所

export const CITY_POS11D = {
plaza: { x: 17, y: 33 }, // E2 で 立つ 所
hook: { x: 21, y: 30 }, // アルゴルの ランプ（かぎ）
gate: { x: 17, y: 26 }, // はかりの門
bridgeEnd: { x: 19, y: 42 }, // 星の橋の はし（ふむと 星見の丘へ）
bridgeBack: { x: 19, y: 41 }, // 星見の丘から 来た 所
queen: { x: 17, y: 28 }, mirror: { x: 14, y: 29 }, oboro: { x: 20, y: 29 }, ace: { x: 24, y: 32 },
};

export const HILL_POS11D = { bridge: { x: 63, y: 78 }, spot: { x: 61, y: 83 }, back: { x: 62, y: 80 }, top: { x: 63, y: 76 } };

export const PED8_11D = { x: 20, y: 5 };
