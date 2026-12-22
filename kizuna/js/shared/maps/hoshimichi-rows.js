

















export const HM_W = 40, HM_H = 30;

function floor(draw) {
const g = Array.from({ length: HM_H }, (_, y) => Array.from({ length: HM_W }, (_, x) => (x === 0 || y === 0 || x === HM_W - 1 || y === HM_H - 1 ? '#' : '.')));
const put = (x, y, ch) => { if (x >= 0 && y >= 0 && x < HM_W && y < HM_H) g[y][x] = ch; };
const h = (y, x0, x1, ch) => { for (let x = x0; x <= x1; x++) put(x, y, ch); };
const v = (x, y0, y1, ch) => { for (let y = y0; y <= y1; y++) put(x, y, ch); };
const fill = (x0, y0, x1, y1, ch) => { for (let y = y0; y <= y1; y++) h(y, x0, x1, ch); };

const path = (pts, ch) => {
for (let i = 0; i < pts.length - 1; i++) {
const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
if (ax === bx) v(ax, Math.min(ay, by), Math.max(ay, by), ch);
else h(ay, Math.min(ax, bx), Math.max(ax, bx), ch);
}
};
draw({ put, h, v, fill, path });
return g.map((r) => r.join(''));
}

const deco = (d, rows, xs = [5, 34]) => {
for (const y of rows) for (const x of xs) d.put(x, y, 'O');
};


export const MIST_ROUTES = {
1: [[20, 20], [20, 18], [23, 18], [23, 16], [17, 16], [17, 14], [20, 14], [20, 12]],
3: [[20, 14], [20, 15], [12, 15], [12, 17], [26, 17], [26, 19], [20, 19], [20, 20]],
6: [[3, 19], [3, 16], [9, 16], [9, 18], [15, 18], [15, 13], [5, 13], [5, 9], [12, 9], [12, 6]],
};

export const HM_ROWS = {

1: floor((d) => {
d.h(21, 1, 38, '#'); d.put(20, 21, 'E');
d.fill(1, 12, 38, 20, '#'); d.fill(8, 12, 32, 20, 'm'); d.path(MIST_ROUTES[1], 'r');
d.h(11, 1, 38, '#'); d.put(20, 11, '.');
d.put(20, 3, '>');
d.put(3, 3, '$'); d.put(36, 25, '$');
d.put(12, 2, 'M'); d.put(28, 23, 'M');
d.put(1, 1, 'i'); d.put(38, 1, 'i');
deco(d, [5, 8, 24]);
d.h(29, 19, 21, 'X');
}),

2: floor((d) => {
d.put(20, 27, '<');
d.fill(1, 19, 38, 20, 'w');
d.h(9, 1, 38, '#'); d.put(20, 9, '.');
d.put(20, 10, 'S'); d.put(16, 10, 'O');
d.v(19, 4, 8, '#'); d.v(21, 4, 8, '#'); d.put(20, 6, 'd');
d.h(3, 1, 18, '#'); d.h(3, 22, 38, '#');
d.put(34, 2, '>');
d.put(3, 25, '$'); d.put(36, 12, '$');
d.put(10, 23, 'M'); d.put(30, 14, 'M');
deco(d, [13, 16, 24]);
}),

3: floor((d) => {
d.put(20, 2, '<');
d.put(30, 7, 't');
d.fill(1, 9, 38, 11, 'C'); d.v(30, 9, 11, 'b');
d.fill(1, 14, 38, 20, '#'); d.fill(8, 14, 32, 20, 'm'); d.path(MIST_ROUTES[3], 'r');
d.put(20, 13, 'E');
d.h(21, 1, 38, '#'); d.put(20, 21, '.');
d.put(20, 25, 'F'); d.put(34, 26, '>');
d.put(3, 4, '$'); d.put(36, 12, '$');
d.put(10, 2, 'M'); d.put(6, 24, 'M');
deco(d, [4], [5, 14, 25]);
}),

4: floor((d) => {
d.put(20, 27, '<');
d.h(22, 1, 38, '#'); d.put(20, 22, '.');
d.v(3, 5, 21, '#'); d.v(36, 5, 21, '#');
d.fill(1, 5, 2, 21, '#'); d.fill(37, 5, 38, 21, '#');
d.h(4, 1, 38, '#'); d.put(20, 4, 'G');
d.put(20, 2, '>');
for (const [x, y] of [[7, 8], [32, 8], [7, 17], [32, 17]]) d.put(x, y, 'O');
d.put(6, 26, '$'); d.put(33, 26, '$');
d.put(10, 24, 'M');
deco(d, [25], [14, 26]);
}),

5: floor((d) => {
d.put(20, 2, '<');
d.put(8, 5, 'q');
d.h(11, 1, 38, '#'); d.put(20, 11, '.');
d.fill(1, 12, 19, 17, '#'); d.fill(21, 12, 38, 17, '#');

d.put(20, 13, 'Q'); d.put(20, 14, 'Q'); d.put(21, 12, 'P'); d.put(20, 15, 'd');
d.h(18, 1, 38, '#'); d.put(20, 18, '.');
d.put(20, 26, '>');
d.put(3, 4, '$'); d.put(36, 24, '$');
d.put(32, 3, 'M'); d.put(12, 21, 'M');
deco(d, [4, 8, 22, 26], [5, 34]);
}),

6: floor((d) => {
d.put(20, 27, '<');
d.put(8, 25, '1'); d.put(32, 25, '2');
d.h(20, 1, 38, '#'); d.put(3, 20, 'E'); d.put(20, 20, 'Z');
d.fill(1, 5, 18, 19, '#'); d.fill(2, 6, 17, 19, 'm'); d.path(MIST_ROUTES[6], 'r');
d.h(5, 1, 38, '#'); d.put(12, 5, '.'); d.put(30, 5, '.');
d.v(19, 5, 19, '#'); d.v(21, 5, 19, '#'); d.v(20, 5, 19, '.');
for (const [x, y] of [[25, 9], [29, 9], [33, 9], [25, 14], [29, 14], [33, 14]]) d.put(x, y, 'O');
d.put(20, 2, '>');
d.put(36, 17, '$'); d.put(3, 23, '$');
d.put(14, 23, 'M'); d.put(26, 2, 'M');
deco(d, [23, 27], [5, 34]);
}),

7: floor((d) => {
d.put(20, 2, '<');
d.fill(1, 9, 38, 10, 'w');
d.h(20, 1, 38, '#'); d.put(28, 20, '.');
d.put(28, 19, 'S'); d.put(32, 19, 'O');
d.h(21, 1, 38, '#'); d.put(28, 21, '.');
d.h(22, 1, 38, '#'); d.put(28, 22, 'd');
d.put(12, 25, 'F'); d.put(34, 27, '>');
d.put(3, 4, '$'); d.put(36, 15, '$');
d.put(10, 2, 'M'); d.put(20, 26, 'M');
deco(d, [5, 14], [5, 34]);
}),

8: floor((d) => {
d.put(20, 27, '<');
d.h(22, 1, 38, '#'); d.put(20, 22, '.');
d.fill(1, 1, 38, 21, '#');
for (let y = 2; y <= 21; y++) for (let x = 2; x <= 37; x++) if (((x - 19.5) / 16) ** 2 + ((y - 11) / 9.5) ** 2 <= 1) d.put(x, y, '.');
d.v(20, 19, 21, '.');
d.put(20, 4, 'T');
for (const [x, y] of [[10, 6], [29, 6], [7, 13], [32, 13]]) d.put(x, y, 'O');
d.put(4, 25, '$'); d.put(35, 25, '$');
d.put(14, 24, 'M');
deco(d, [25], [9, 30]);
}),
};
