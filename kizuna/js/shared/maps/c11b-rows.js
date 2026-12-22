















const grid = (w, h, ch) => Array.from({ length: h }, () => Array(w).fill(ch));
const toRows = (g) => g.map((r) => r.join(''));
const pen = (g) => ({
put: (x, y, ch) => { if (g[y]?.[x] !== undefined) g[y][x] = ch; },
h: (x0, x1, y, ch) => { for (let x = x0; x <= x1; x++) g[y][x] = ch; },
v: (x, y0, y1, ch) => { for (let y = y0; y <= y1; y++) g[y][x] = ch; },
rect: (x0, y0, x1, y1, ch) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = ch; },
});
export const cells11b = (rows, ch) => {
const out = [];
rows.forEach((r, y) => [...r].forEach((c, x) => { if (c === ch) out.push({ x, y }); }));
return out;
};





export const CITY_W11B = 36, CITY_H11B = 44;
export const CITY_ROWS11B = (() => {
const g = grid(CITY_W11B, CITY_H11B, '#');
const p = pen(g);

p.put(17, 1, 'T');
p.v(17, 2, 3, 'b'); p.h(17, 19, 4, 'b'); p.put(20, 4, 'D');
p.h(21, 26, 4, 'f'); p.v(26, 5, 7, 'f'); p.h(17, 29, 8, 'f'); p.put(29, 8, 'c');
p.put(16, 8, 'D'); p.h(10, 15, 8, 'b'); p.v(10, 9, 11, 'b');

p.put(10, 12, 'D'); p.h(11, 27, 12, 'f'); p.put(27, 13, 'f'); p.put(27, 14, 'D');
p.h(14, 26, 14, 'b'); p.put(14, 14, 'c'); p.v(18, 15, 16, 'b'); p.h(18, 23, 17, 'b'); p.put(24, 17, 'D');
p.h(25, 30, 17, 'f'); p.v(30, 18, 19, 'f');

p.v(30, 20, 21, 'f'); p.h(15, 30, 22, 'f'); p.put(14, 22, 'D'); p.h(8, 13, 22, 'b');
p.v(8, 21, 24, 'b'); p.put(8, 21, 'c'); p.h(8, 20, 24, 'b'); p.put(21, 24, 'D'); p.h(22, 28, 24, 'f'); p.put(28, 25, 'f');
p.put(28, 26, 'R'); p.put(17, 26, 'G');


for (const [x, y] of [[18, 3], [11, 9], [19, 16], [9, 23], [17, 15], [19, 15]]) p.put(x, y, 'b'); // おもての 細道（(18, 14) は T の かど）
for (const [x, y] of [[25, 5], [26, 13], [29, 18], [29, 21], [27, 25]]) p.put(x, y, 'f'); // うら道

p.rect(1, 27, 34, 38, '.');
p.rect(1, 39, 34, 42, 'b');
p.put(17, 43, 'P');

p.rect(2, 28, 7, 30, 'H'); p.rect(26, 28, 33, 30, 'H');
p.rect(2, 34, 6, 36, 'H'); p.rect(29, 34, 33, 36, 'H');
p.rect(2, 40, 5, 41, 'H'); p.rect(30, 40, 33, 41, 'H');

p.h(13, 16, 30, 'L'); p.h(19, 22, 30, 'L'); p.put(21, 30, 'E');

p.put(9, 37, 'W');
for (const [x, y] of [[12, 28], [23, 28], [9, 33], [26, 33], [14, 37], [21, 37]]) p.put(x, y, 'n');

p.put(11, 35, 'D'); p.put(24, 35, 'D');
return toRows(g);
})();

export const CITY_CHESTS11B = [
{ id: 'c11b_c1', x: 8, y: 21, side: 0 },
{ id: 'c11b_c2', x: 29, y: 8, side: 1 },
{ id: 'c11b_c3', x: 14, y: 14, side: 0 },
];
export const CITY_POS11B = {
harbor: { x: 17, y: 42 }, // 星の海から 着く 所（おもて）
dock: { x: 17, y: 43 },
gate: { x: 17, y: 26 }, // はかりの門（おもて）
rule: { x: 28, y: 26 }, // うら道の 入口（うら）
tower: { x: 17, y: 1 }, // 名前の 塔の 入口（おもて）
towerBack: { x: 17, y: 2 }, // 塔から 出て 来た 所
plaza: { x: 17, y: 32 },
hook: { x: 21, y: 30 }, // ランプの ない かぎ
door: { x: 11, y: 35 }, // ホタルの 戸
door2: { x: 24, y: 35 },
fount: { x: 9, y: 37 },

inn: { x: 5, y: 31 }, arms: { x: 28, y: 31 }, tools: { x: 31, y: 31 }, guard: { x: 15, y: 27 },
folksF: [{ x: 8, y: 32 }, { x: 25, y: 33 }, { x: 19, y: 39 }, { x: 13, y: 33 }],
hotaru: { x: 12, y: 36 },

shopB: { x: 5, y: 31 }, tomoshibi: { x: 28, y: 32 }, hotaruB: { x: 12, y: 36 },
folksB: [{ x: 8, y: 32 }, { x: 20, y: 35 }, { x: 25, y: 31 }, { x: 31, y: 37 }],

arrive: { x: 14, y: 39, w: 8, h: 3 }, // はとばから 上がった 所（M1・M2）
backIn: { x: 9, y: 33, w: 5, h: 5 }, // うらに 入った 所（U1）
};

export const CITY_RECT11B = [1, 27, 34, 16];


export const TOWER_W11B = 24;
export const TOWER_H11B = { 1: 20, 2: 20, 3: 26 };

export const TOWER1_ROWS11B = (() => {
const g = grid(TOWER_W11B, TOWER_H11B[1], '#');
const p = pen(g);
p.put(12, 19, 'X');
p.rect(2, 14, 21, 18, 'b');
p.h(2, 19, 15, '.'); p.put(4, 15, 'L'); p.put(20, 15, 'D'); p.put(2, 14, '.');
p.v(2, 11, 13, 'f');
p.rect(2, 8, 5, 10, 'f'); p.rect(6, 8, 10, 10, '.'); p.put(9, 9, 'D');
p.rect(6, 6, 10, 7, 'b'); p.put(7, 6, 'L'); p.put(7, 7, '.'); p.v(7, 4, 5, 'f'); p.put(7, 4, 'c');
p.v(11, 6, 10, 'b'); p.put(11, 8, 'L');
p.h(12, 20, 8, 'f'); p.v(20, 3, 7, 'f'); p.put(20, 2, 'u');
p.put(21, 18, 'c');

p.put(3, 14, '.'); p.put(19, 7, 'f');
return toRows(g);
})();

export const TOWER2_ROWS11B = (() => {
const g = grid(TOWER_W11B, TOWER_H11B[2], '#');
const p = pen(g);
p.rect(2, 15, 21, 18, '.'); p.rect(2, 13, 21, 14, 'K'); p.rect(2, 9, 21, 12, '.'); p.rect(2, 7, 21, 8, 'K'); p.rect(2, 2, 21, 6, '.');
p.put(10, 16, 'D'); p.put(12, 10, 'D'); p.put(8, 4, 'D');
for (const [x, y] of [[6, 16], [4, 10], [18, 10], [14, 3]]) p.put(x, y, 'P');
p.put(20, 18, 'u'); p.put(20, 1, 'U');

p.rect(18, 15, 21, 16, 'f'); p.rect(2, 2, 4, 3, 'b');
p.put(21, 6, 'c'); p.put(2, 12, 'c');
return toRows(g);
})();

export const TOWER3_ROWS11B = (() => {
const g = grid(TOWER_W11B, TOWER_H11B[3], '#');
const p = pen(g);

p.rect(2, 20, 21, 24, 'b'); p.h(5, 11, 21, '.'); p.put(4, 21, 'L'); p.put(12, 21, 'D'); p.put(3, 21, 'f');
p.v(3, 15, 20, 'f');
p.put(20, 25, 'U'); // 下へ（2階の おもてへ）

p.rect(3, 13, 20, 14, 'f'); p.rect(14, 13, 20, 14, '.'); p.put(16, 13, 'D'); p.put(19, 13, 'P'); p.put(20, 14, 'c');
p.rect(14, 13, 15, 14, 'f');
p.rect(3, 11, 20, 12, 'K');

p.rect(3, 8, 20, 10, '.'); p.put(12, 9, 'D'); p.rect(3, 8, 6, 8, 'b'); p.rect(17, 8, 20, 8, 'b');

p.rect(4, 5, 19, 7, 'b'); p.h(5, 18, 4, 'S');
p.rect(5, 1, 18, 3, '='); p.h(4, 19, 0, '|'); p.v(4, 1, 3, '|'); p.v(19, 1, 3, '|');
p.h(11, 12, 4, 'b');

p.put(4, 20, '.');
return toRows(g);
})();
export const TOWER_ROWS11B = { 1: TOWER1_ROWS11B, 2: TOWER2_ROWS11B, 3: TOWER3_ROWS11B };

export const TOWER_CHESTS11B = {
1: [{ id: 'c11b_c4', x: 7, y: 4, side: 1 }, { id: 'c11b_c5', x: 21, y: 18, side: 0 }],
2: [{ id: 'c11b_c6', x: 21, y: 6, side: 1 }, { id: 'c11b_c7', x: 2, y: 12, side: 0 }],
3: [{ id: 'c11b_c8', x: 20, y: 14, side: 1 }],
};

export const TOWER_FLOORS11B = {
1: [{ x: 4, y: 15, f: 'c11b_d1' }, { x: 11, y: 8, f: 'c11b_d2' }, { x: 7, y: 6, f: 'c11b_d3' }],
3: [{ x: 4, y: 21, f: 'c11b_d6' }],
};

export const TOWER_LAMPS11B = {
2: [
{ x: 6, y: 16, f: 'c11b_d4', c: 'a' }, { x: 4, y: 10, f: 'c11b_d4', c: 'a' },
{ x: 18, y: 10, f: 'c11b_d5', c: 'b' }, { x: 14, y: 3, f: 'c11b_d5', c: 'b' },
],
3: [{ x: 19, y: 13, f: 'c11b_d7', c: 'a' }],
};

export const TOWER_BRIDGES11B = {
2: [{ x: 5, y: 13, f: 'c11b_d4' }, { x: 5, y: 14, f: 'c11b_d4' }, { x: 17, y: 7, f: 'c11b_d5' }, { x: 17, y: 8, f: 'c11b_d5' }],
3: [{ x: 10, y: 11, f: 'c11b_d7' }, { x: 10, y: 12, f: 'c11b_d7' }],
};

export const TOWER_POS11B = {
1: { arrive: { x: 12, y: 17 }, exit: { x: 12, y: 19 }, up: { x: 20, y: 2 }, upSide: 1, back: { x: 20, y: 3 } },
2: { arrive: { x: 20, y: 17 }, down: { x: 20, y: 18 }, downSide: 1, up: { x: 20, y: 1 }, upSide: 0, back: { x: 20, y: 2 } },
3: { arrive: { x: 20, y: 23 }, down: { x: 20, y: 25 }, downSide: 0, hall: { x: 12, y: 9 }, shelf: { x: 12, y: 5 }, spicaLamp: { x: 11, y: 4 }, terrace: { x: 12, y: 2 } },
};

export const TOWER3_SCENES11B = {
keeper: { x: 3, y: 8, w: 18, h: 3 }, // 番人（上の 広間に 入る）
shelf: { x: 4, y: 5, w: 16, h: 3 }, // ランプの たな
terrace: { x: 5, y: 1, w: 14, h: 3 }, // テラス（オボロ）
enter: { x: 2, y: 15, w: 20, h: 4 }, // 1階（塔に 入った）
};



export const C11B_SECTIONS = [
{ id: 'c1', pair: 0, start: { side: 1, x: 28, y: 25 }, goal: { side: 1, x: 30, y: 19 }, at: (s, x, y) => y >= 19 && y <= 25 },
{ id: 'c2', pair: 0, start: { side: 1, x: 30, y: 18 }, goal: { side: 0, x: 10, y: 11 }, at: (s, x, y) => y >= 11 && y <= 18 },
{ id: 'c3', pair: 0, start: { side: 0, x: 10, y: 10 }, goal: { side: 0, x: 17, y: 2 }, at: (s, x, y) => y >= 1 && y <= 10 },
{ id: 't1', pair: 1, start: { side: 0, x: 12, y: 17 }, goal: { side: 1, x: 20, y: 3 }, at: () => true },
{ id: 't2', pair: 2, start: { side: 1, x: 20, y: 17 }, goal: { side: 0, x: 20, y: 2 }, at: () => true },
{ id: 't3', pair: 3, start: { side: 0, x: 20, y: 23 }, goal: { side: 0, x: 12, y: 8 }, at: (s, x, y) => y >= 8 },
];



export const SEA_MOON11B = { x0: 25, y0: 3, x1: 38, y1: 9 }; // 三日月の 岩の はんい
export const SEA_MOON_PIER11B = { x: 31, y: 10 }; // はとば（ふむと 月の都へ）
export const SEA_MOON_OUT11B = { x: 31, y: 11 }; // 都から 出た 時の 海の マス
export const SEA_NORTH_CUR11B = { x: 34, y0: 33, y1: 16 }; // 北へ 流れる 星の 流れ（x 34。y 33 → 16。17 の 先 y 15 で 止まる）
export const SEA_SCENE0_11B = { x: 27, y: 38, w: 10, h: 3 }; // 門の 前の 場面 0 の マス（前の 幕の 船長の 場面と 同じ 所）
