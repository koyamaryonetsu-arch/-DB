
















export const RUIN_W = 34, RUIN_H = 26;

function floor(draw) {
const g = Array.from({ length: RUIN_H }, (_, y) => Array.from({ length: RUIN_W }, (_, x) => (x === 0 || y === 0 || x === RUIN_W - 1 || y === RUIN_H - 1 ? '#' : '.')));
const put = (x, y, ch) => { if (x >= 0 && y >= 0 && x < RUIN_W && y < RUIN_H) g[y][x] = ch; };
const h = (y, x0, x1, ch) => { for (let x = x0; x <= x1; x++) put(x, y, ch); };
const v = (x, y0, y1, ch) => { for (let y = y0; y <= y1; y++) put(x, y, ch); };
const fill = (x0, y0, x1, y1, ch) => { for (let y = y0; y <= y1; y++) h(y, x0, x1, ch); };
draw({ put, h, v, fill });
return g.map((r) => r.join(''));
}

const deco = (d, rows) => {
for (const y of rows) for (const x of [6, 27]) d.put(x, y, 'O');
};

export const RUIN_ROWS = {

1: floor((d) => {
d.h(17, 1, 32, '#'); for (const x of [8, 17, 26]) d.put(x, 17, 'd');
d.h(8, 1, 32, '#'); d.h(8, 5, 7, 'h'); d.h(8, 26, 28, 'h');
d.put(17, 4, '>');
d.put(1, 1, 'i'); d.put(32, 1, 'i'); d.put(3, 3, 'M'); d.put(30, 3, 'M');
d.put(27, 6, '$');

d.h(10, 1, 5, '#'); d.v(5, 10, 16, '#'); d.put(5, 13, 'd'); d.put(2, 13, '$');
d.put(11, 11, 'M'); d.put(23, 11, 'M');
deco(d, [12, 20]);
d.h(25, 16, 18, 'X');
}),

2: floor((d) => {
d.put(17, 2, '<');
d.fill(1, 8, 32, 10, 'C'); d.v(10, 8, 10, 'R');
d.h(16, 1, 32, '#'); d.h(16, 20, 22, 'r');
d.put(17, 22, '>');

d.h(4, 25, 32, '#'); d.v(25, 1, 4, '#'); d.put(25, 2, 'h'); d.put(30, 2, '$');

d.h(18, 1, 6, '#'); d.v(6, 18, 24, '#'); d.put(6, 21, 'd'); d.put(2, 21, '$');
d.put(3, 13, 'M'); d.put(30, 13, 'M');
deco(d, [5, 20]);
}),

3: floor((d) => {
d.put(17, 23, '<');
d.h(17, 1, 32, '#'); d.put(17, 17, 'h');
d.h(8, 1, 32, '#'); d.put(17, 8, 'G');
d.put(6, 12, 'S'); d.put(10, 12, 'P'); d.put(14, 12, 'O'); d.put(4, 10, 'U');
d.put(17, 3, '>');
d.put(28, 3, '$'); d.put(29, 14, '$');
d.put(3, 4, 'M'); d.put(24, 20, 'M');
d.fill(20, 10, 22, 11, 'O');
deco(d, [21]);
}),

4: floor((d) => {
d.put(17, 2, '<');
d.fill(11, 8, 23, 8, '#'); d.fill(11, 15, 23, 15, '#'); d.v(11, 8, 15, '#'); d.v(23, 8, 15, '#');
d.put(17, 8, '.'); d.put(17, 15, '.');
d.put(17, 11, 'F'); d.put(13, 9, 'k'); d.put(21, 9, 'k');
d.h(18, 1, 32, '#'); d.put(8, 18, 'd'); d.put(26, 18, 'r');
d.put(17, 22, '>');
d.put(30, 22, '$'); d.put(21, 13, '$');
deco(d, [4, 12]);
}),

5: floor((d) => {
d.put(17, 23, '<');
d.put(4, 20, '1');
d.h(17, 1, 32, '#'); d.put(17, 17, 'A');
d.fill(1, 11, 32, 13, 'C'); d.v(26, 11, 13, 'R');
d.h(8, 1, 32, '#'); d.h(8, 6, 8, 'r');
d.put(17, 3, '>');
d.put(30, 3, '$'); d.put(2, 15, '$');
d.put(10, 20, 'M');
deco(d, [4, 21]);
}),

6: floor((d) => {
d.put(17, 2, '<');
d.put(30, 3, '1');
d.h(6, 1, 32, '#'); d.put(17, 6, 'A');
d.fill(1, 11, 32, 13, 'C'); d.v(6, 11, 13, 'R');
d.put(29, 15, '2');
d.h(17, 1, 32, '#'); d.put(25, 17, 'B');
d.put(17, 22, '>');
d.put(2, 3, '$'); d.put(31, 22, '$');
d.put(3, 8, 'M');
deco(d, [9, 20]);
}),

7: floor((d) => {
d.put(17, 23, '<');
d.h(12, 1, 32, '#'); d.put(17, 12, 'Z');
d.put(6, 19, 'a'); d.put(28, 19, 'b');

d.h(17, 25, 31, '#'); d.h(22, 25, 31, '#'); d.v(25, 17, 22, '#'); d.v(31, 17, 22, '#'); d.put(25, 19, 'd');
d.put(6, 15, 'W'); d.put(6, 22, 'O'); d.put(3, 14, 'U');
d.put(17, 3, 'Y');
d.put(29, 3, '$'); d.put(2, 24, '$');
d.put(17, 15, 'M'); d.put(14, 6, 'M');
deco(d, [5]);
d.put(11, 21, 'O'); d.put(23, 21, 'O');
}),
};


export const BOSS_W = 26, BOSS_H = 20;
export const BOSS_ROWS = (() => {
const g = Array.from({ length: BOSS_H }, () => Array(BOSS_W).fill('#'));
const inHall = (x, y) => ((x - 12.5) / 11) ** 2 + ((y - 7.5) / 6.6) ** 2 <= 1;
for (let y = 1; y <= 14; y++) for (let x = 1; x < BOSS_W - 1; x++) if (inHall(x, y)) g[y][x] = '.';
for (let y = 14; y <= 18; y++) for (let x = 10; x <= 15; x++) g[y][x] = '.';
for (const [x, y] of [[6, 4], [19, 4], [4, 9], [21, 9]]) g[y][x] = 'O';
g[18][12] = '<';
g[2][12] = 'T';
return g.map((r) => r.join(''));
})();
