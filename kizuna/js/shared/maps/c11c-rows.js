










const grid = (w, h, ch) => Array.from({ length: h }, () => Array(w).fill(ch));
const toRows = (g) => g.map((r) => r.join(''));
const pen = (g) => ({
put: (x, y, ch) => { if (g[y]?.[x] !== undefined) g[y][x] = ch; },
rect: (x0, y0, x1, y1, ch) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = ch; },
});


export const C11C_RANGE = 4;




export const HALL1_ROWS11C = (() => {
const g = grid(24, 20, '#');
const p = pen(g);
p.put(19, 0, 'G');
p.rect(3, 1, 21, 2, '.');
p.rect(4, 3, 5, 3, 'c');
p.rect(3, 4, 6, 6, '.'); p.put(5, 5, 'C'); p.put(3, 4, '$');
p.rect(4, 7, 5, 7, 'b');
p.rect(2, 8, 17, 12, '.'); p.put(5, 10, 'B'); p.put(15, 11, 'D');
p.rect(18, 9, 18, 10, 'd');
p.rect(19, 8, 22, 12, '.'); p.put(21, 10, '$');
p.rect(11, 13, 12, 13, 'a');
p.rect(7, 14, 16, 18, '.'); p.put(12, 16, 'A');
p.put(11, 19, 'E');
return toRows(g);
})();




export const HALL2_ROWS11C = (() => {
const g = grid(24, 20, '#');
const p = pen(g);
p.put(4, 0, 'G');
p.rect(2, 1, 8, 2, '.');
p.rect(3, 3, 4, 3, 'b');
p.rect(2, 4, 21, 6, '.'); p.put(6, 5, 'B'); p.put(21, 4, '$');
p.rect(2, 7, 21, 8, '='); p.rect(15, 7, 16, 8, 'L');
p.rect(14, 9, 17, 12, '.');
p.rect(13, 10, 13, 11, 'c');
p.rect(2, 9, 12, 14, '.'); p.put(12, 9, 'C'); p.put(10, 13, 'C'); p.put(2, 14, '$');
p.rect(6, 15, 7, 15, 'a');
p.rect(4, 16, 11, 18, '.'); p.put(5, 17, 'A');
p.put(7, 19, 'E');
return toRows(g);
})();






export const HALL3_ROWS11C = (() => {
const g = grid(24, 22, '#');
const p = pen(g);
p.put(4, 0, 'G');
p.rect(2, 1, 8, 2, '.');
p.rect(4, 3, 5, 3, 'b');
p.rect(2, 4, 21, 5, '.'); p.put(7, 5, 'B'); p.put(21, 4, '$');
p.rect(2, 6, 10, 7, '='); p.rect(13, 6, 17, 7, '='); p.rect(20, 6, 21, 7, '=');
p.rect(11, 6, 12, 7, 'L');
p.rect(18, 6, 19, 10, '.');
p.rect(18, 11, 19, 12, 'L');
p.rect(18, 13, 19, 13, 'd');
p.rect(9, 8, 13, 9, '.');
p.rect(11, 10, 12, 13, 'l');
p.rect(14, 10, 15, 13, '.'); p.put(14, 10, 'C'); p.put(15, 10, '$');
p.rect(3, 14, 20, 17, '.'); p.put(16, 15, 'D');
p.rect(11, 18, 12, 18, 'a');
p.rect(8, 19, 15, 20, '.'); p.put(9, 20, 'A');
p.put(11, 21, 'E');
return toRows(g);
})();
export const HALL_ROWS11C = { 1: HALL1_ROWS11C, 2: HALL2_ROWS11C, 3: HALL3_ROWS11C };


export const REST_ROWS11C = (() => {
const g = grid(14, 10, '#');
const p = pen(g);
p.rect(2, 2, 11, 7, '.');
p.put(9, 1, 'G');
p.put(6, 3, 'W'); p.put(11, 2, '$');
p.put(6, 9, 'E'); p.rect(6, 8, 6, 8, '.');
return toRows(g);
})();


export const DOOR_ROWS11C = (() => {
const g = grid(20, 16, '#');
const p = pen(g);
p.rect(2, 3, 17, 13, '.');
p.rect(8, 1, 11, 2, 'K');
p.rect(9, 3, 10, 13, ':');
for (const [x, y] of [[4, 5], [15, 5], [4, 10], [15, 10]]) p.put(x, y, 'p');
p.put(17, 3, '$');
p.put(9, 15, 'E'); p.put(9, 14, ':');
return toRows(g);
})();


export const CHESTS11C = {
hall1: [{ id: 'c11c_c1', x: 3, y: 4 }, { id: 'c11c_c2', x: 21, y: 10 }],
hall2: [{ id: 'c11c_c3', x: 2, y: 14 }, { id: 'c11c_c4', x: 21, y: 4 }],
rest: [{ id: 'c11c_c5', x: 11, y: 2 }],
hall3: [{ id: 'c11c_c6', x: 15, y: 10 }, { id: 'c11c_c7', x: 21, y: 4 }],
door: [{ id: 'c11c_c8', x: 17, y: 3 }],
};



export const HALL_POS11C = {
1: { arrive: { x: 11, y: 18 }, down: { x: 11, y: 19 }, up: { x: 19, y: 0 }, back: { x: 19, y: 1 } },
2: { arrive: { x: 7, y: 18 }, down: { x: 7, y: 19 }, up: { x: 4, y: 0 }, back: { x: 4, y: 1 } },
3: { arrive: { x: 11, y: 20 }, down: { x: 11, y: 21 }, up: { x: 4, y: 0 }, back: { x: 4, y: 1 } },
};
export const REST_POS11C = { arrive: { x: 6, y: 8 }, down: { x: 6, y: 9 }, up: { x: 9, y: 1 }, back: { x: 9, y: 2 }, spring: { x: 6, y: 3 } };
export const DOOR_POS11C = { arrive: { x: 9, y: 13 }, down: { x: 9, y: 15 }, door: { x: 9, y: 2 }, boss: { x: 9.5, y: 4.5 } };

export const CARDS11C = { 3: [{ back: { x: 11, y: 14 }, speed: 1.6 }] };


export const SCENES11C = {
hall1: { x: 7, y: 17, w: 10, h: 2 }, // 1階に 着いた（アルゴルの 説明）
hall2: { x: 4, y: 17, w: 8, h: 2 }, // 2階に 着いた（1階を 通った・スピカの 光の 橋）
rest: { x: 2, y: 6, w: 10, h: 3 }, // ひと休みの 部屋に 着いた（2階を 通った・アルゴルの 話）
hall3: { x: 8, y: 19, w: 8, h: 2 }, // 3階に 着いた（見はりの カード）
door: { x: 2, y: 9, w: 16, h: 3 }, // 大とびらの 前（3階を 通った・幕の ボス）
};



export const CITY_POS11C = {
towerFront: { x: 17, y: 2, w: 3, h: 3 }, // 塔の 前の 場面の マス（塔から 出て 来ると ここ）
roof: { x: 19, y: 1 }, // アルゴルが 下りて 来る 屋根（場面の 絵だけ）
hallDoor: { x: 30, y: 36 }, // うらの 町の 小屋の おくの 古い 戸（c11c_join で 開く。回ろう 1階へ）
hallDoorFront: { x: 30, y: 37 }, // 戸の 前（回ろうから 出て 来た 所）
algol: { x: 29, y: 37 }, // 戸の 前の アルゴル（いっしょに 来る 前）
trio: [{ x: 32, y: 38 }, { x: 33, y: 38 }, { x: 33, y: 37 }], // るす番の 3人組（キラジョ・ボヤッチ・ズラッカ）
};
