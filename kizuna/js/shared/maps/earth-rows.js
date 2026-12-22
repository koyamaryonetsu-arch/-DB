












function sheet(w, h, fill) {
const g = Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => (x === 0 || y === 0 || x === w - 1 || y === h - 1 ? '#' : fill)));
const ok = (x, y) => x > 0 && y > 0 && x < w - 1 && y < h - 1;
const api = {
rect(x, y, rw, rh, ch = '.') { for (let j = y; j < y + rh; j++) for (let i = x; i < x + rw; i++) if (ok(i + OX, j + OY)) g[j + OY][i + OX] = ch; return api; },
put(x, y, ch) { const X = x + OX, Y = y + OY; if (X >= 0 && Y >= 0 && X < w && Y < h) g[Y][X] = ch; return api; },
puts(list, ch) { for (const [x, y] of list) api.put(x, y, ch); return api; },

line(x, y, dx, dy, n, ch) { for (let i = 0; i < n; i++) api.put(x + dx * i, y + dy * i, ch); return api; },
rows() { return g.map((r) => r.join('')); },
};
return api;
}
export const EARTH_W = 38;
export const EARTH_H = 28;

export const EARTH_OX = 5;
export const EARTH_OY = 4;
const W = EARTH_W, H = EARTH_H, OX = EARTH_OX, OY = EARTH_OY;



function f1() {
const s = sheet(W, H, '#');
s.rect(9, 13, 10, 5); // 入口の 広間
s.puts([[13, 18], [14, 18]], 'X');
s.rect(3, 8, 22, 5, '~'); // 根の すきまの 谷
s.rect(5, 3, 18, 5); // 北の 広間（下りかいだん）
s.line(14, 8, 0, 1, 5, 'a');
s.put(10, 14, '1').put(17, 7, '1');
s.put(20, 4, '>');
s.put(16, 15, 'L');
s.puts([[9, 2], [10, 2], [11, 2], [12, 2]], 'M');
s.puts([[6, 2], [21, 2], [8, 15], [19, 15]], 'i');


s.rect(4, 16, 5, 1);
s.rect(-2, 13, 6, 6);
s.put(-2, 14, '2');
s.rect(-3, 8, 6, 5, '~');
s.line(0, 8, 0, 1, 5, 'b');
s.rect(-3, 3, 6, 5);
s.puts([[-1, 2], [0, 2]], 'M').puts([[-3, 2], [2, 2]], 'i').put(2, 4, 'O');

s.rect(23, 5, 2, 1);
s.rect(25, 1, 7, 8);
s.rect(25, 9, 3, 3, '~');
s.puts([[27, 2], [30, 2], [30, 7]], 'O').puts([[26, 0], [30, 0]], 'i');

s.rect(19, 16, 2, 1);
s.rect(21, 14, 6, 5);
s.puts([[21, 14], [26, 18]], 'R').put(24, 13, 'i');
return s.rows();
}



function f2() {
const s = sheet(W, H, '~');
s.rect(2, 8, 5, 5); // はじめの 島
s.put(4, 7, '<');
s.line(7, 10, 1, 0, 4, 'A');
s.rect(11, 7, 6, 7); // まん中の 島
s.line(17, 10, 1, 0, 4, 'a');
s.rect(21, 7, 5, 7); // 東の 島（下りかいだん）
s.put(23, 6, '>');
s.put(3, 12, '1').put(12, 7, '1').put(24, 13, '1');
s.put(15, 13, '2');
s.line(13, 14, 0, 1, 2, 'b');
s.rect(12, 16, 4, 3); // 南の 小べや


s.put(13, 7, '3');
s.line(14, 4, 0, 1, 3, 'c');
s.rect(10, 0, 8, 4);
s.puts([[10, 0], [17, 0], [10, 3]], 'O');
s.put(16, 3, '4');
s.line(18, 2, 1, 0, 3, 'd');
s.rect(21, 1, 6, 3);

s.line(26, 10, 1, 0, 2, 'A');
s.rect(28, 8, 4, 5);

s.rect(10, 16, 8, 5);
s.puts([[10, 20], [17, 20]], 'O');
s.put(1, 10, '.');
s.rect(-3, 7, 4, 7);
s.puts([[-3, 7], [-3, 13]], 'O');
return s.rows();
}



function f3() {
const s = sheet(W, H, '~');
s.rect(2, 6, 7, 6); // 西の 島
s.put(4, 5, '<');
s.put(7, 7, 'S').put(3, 10, 'U').put(6, 11, '1');
s.line(9, 8, 1, 0, 11, '.'); // 石の 道
s.put(14, 8, 'o');
s.rect(20, 6, 6, 6); // 東の 島（下りかいだん）
s.put(23, 12, '>');
s.rect(12, 1, 5, 3); // 北の 島（ゴーレム）
s.put(14, 3, 'G');
s.line(14, 4, 0, 1, 4, 'A');
s.line(5, 12, 0, 1, 3, 'a');
s.rect(3, 15, 5, 3); // 南の 小べや


s.put(1, 9, '.');
s.rect(-3, 5, 4, 8);
s.puts([[-3, 5], [-3, 12]], 'O');
s.put(26, 9, '.');
s.rect(27, 5, 5, 8);
s.puts([[27, 12], [31, 12]], 'O');

s.rect(9, 0, 11, 1).rect(9, 1, 3, 3).rect(17, 1, 3, 3);
s.puts([[9, 0], [19, 0]], 'O');

s.put(7, 15, '2');
s.line(5, 18, 0, 1, 2, 'b');
s.rect(2, 20, 7, 3);
return s.rows();
}



function f4() {
const s = sheet(W, H, '#');
s.rect(10, 14, 8, 4); // はじめの へや
s.put(13, 18, '<');
s.rect(13, 10, 2, 4); // まん中の 通路
s.puts([[13, 9], [14, 9]], '=');
s.rect(10, 3, 8, 6); // おくの へや（下りかいだん）
s.put(16, 4, '>');

s.rect(3, 15, 7, 1).rect(3, 5, 1, 10).rect(2, 2, 4, 3);
s.put(3, 3, 'x');
s.rect(5, 9, 3, 3).put(4, 10, '.');

s.rect(18, 15, 7, 1).rect(24, 5, 1, 10).rect(22, 2, 4, 3);
s.put(24, 3, 'y');
s.rect(20, 9, 3, 3).put(23, 10, '.');
s.puts([[11, 2], [16, 2]], 'i');


s.rect(25, 12, 2, 1);
s.rect(27, 9, 5, 5);
s.put(29, 10, 'G').put(27, 11, 'S');
s.put(29, 14, 'o');
s.rect(27, 15, 5, 3);
s.puts([[26, 16], [30, 18]], 'i');

s.rect(0, 15, 3, 1);
s.rect(-3, 16, 5, 6);
s.puts([[-2, 17], [0, 17], [-2, 20], [0, 20]], 'O');

s.puts([[13, 2], [14, 2]], '.');
s.rect(9, -2, 10, 4);
s.puts([[9, -2], [9, 1], [18, 1]], 'O');
return s.rows();
}



function f5() {
const s = sheet(W, H, '#');
s.rect(3, 10, 14, 7); // 休み所の 広間
s.put(5, 17, '<');
s.put(9, 11, 'F').put(3, 10, 'k').put(4, 10, 'k');
s.rect(17, 12, 2, 1); // 東の へやへの 通路
s.rect(19, 10, 7, 4); // 東の へや（上り下りの ゆか）
s.put(20, 12, 'G').put(23, 12, 'P').put(24, 10, 'L').put(21, 10, 'S');
s.rect(11, 8, 2, 2); // 北の へやへの 通路
s.rect(8, 3, 8, 5); // 北の へや
s.line(10, 3, 0, 1, 5, 'r');
s.put(8, 4, '>');
s.puts([[6, 9], [14, 9]], 'i');


s.put(2, 13, '.');
s.rect(-3, 9, 5, 9);
s.puts([[-3, 9], [1, 9], [-3, 17], [1, 17], [-1, 13]], 'R');
s.put(22, 14, '.');
s.rect(19, 15, 7, 5);
s.puts([[19, 19], [25, 15]], 'k');
s.put(16, 5, '.');
s.rect(17, 1, 8, 6);
s.puts([[18, 2], [23, 2], [18, 5], [23, 5]], 'O');
return s.rows();
}



function f6() {
const s = sheet(W, H, '~');
s.rect(2, 7, 6, 7); // 西の 島
s.put(4, 6, '<');
s.put(6, 10, 'G').put(5, 8, 'S').put(3, 8, 'U').put(3, 13, '1');
s.line(8, 10, 1, 0, 2, 'a');
s.rect(10, 7, 5, 7); // まん中の 島
s.put(12, 13, '1');
s.line(15, 10, 1, 0, 2, 'A');
s.rect(17, 7, 6, 7); // 東の 島（下りかいだん）
s.put(20, 13, '1');
s.put(21, 6, '>');


s.put(11, 7, '2');
s.line(12, 4, 0, 1, 3, 'b');
s.rect(9, 0, 8, 4);
s.puts([[9, 0], [9, 3]], 'O');

s.rect(11, 14, 1, 2);
s.rect(8, 16, 9, 4);
s.puts([[8, 16], [16, 16], [8, 19], [16, 19]], 'O');
s.rect(23, 13, 2, 1);
s.rect(25, 11, 6, 5);
return s.rows();
}



function f7() {
const s = sheet(W, H, '#');
s.rect(2, 13, 6, 5); // はじめの へや
s.put(4, 18, '<');
s.rect(8, 15, 10, 1); // 長い 通路
s.rect(17, 6, 1, 9);
s.rect(9, 8, 5, 4).rect(14, 10, 3, 1); // わきの 小べや
s.rect(12, 2, 8, 4); // 北の 大どうくつ（西）
s.rect(20, 2, 1, 4, '~');
s.put(20, 3, 'g');
s.rect(21, 2, 5, 4); // 北の 大どうくつ（東。下りかいだん）
s.put(24, 6, '>');
s.puts([[2, 12], [7, 12]], 'i');


s.rect(4, 6, 2, 7);
s.rect(1, 1, 8, 5);
s.puts([[2, 2], [7, 2], [2, 5]], 'O');
s.rect(9, 3, 3, 1);

s.put(12, 16, '.');
s.rect(9, 17, 8, 5);
s.puts([[9, 17], [16, 17], [9, 21], [16, 21]], 'O');
s.rect(18, 12, 2, 1);
s.rect(20, 9, 7, 6);
s.puts([[20, 9], [20, 14], [26, 14]], 'R');
return s.rows();
}


function f8() {
const s = sheet(W, H, '#');
s.rect(12, 13, 4, 5); // 入口の 通路
s.put(13, 18, '<');
s.rect(4, 3, 20, 10); // 祭だんの 大広間
s.puts([[13, 3], [14, 3]], 'T');
s.puts([[7, 5], [20, 5], [7, 10], [20, 10]], 'O');
s.puts([[5, 2], [9, 2], [18, 2], [22, 2]], 'i');


s.rect(8, 14, 12, 4);
s.puts([[9, 14], [18, 14]], 'O');
s.put(7, 16, '.').rect(1, 14, 6, 5);
s.put(20, 16, '.').rect(21, 14, 6, 5);
s.puts([[1, 18], [26, 18]], 'i');
s.put(3, 6, '.').rect(0, 4, 3, 6);
s.put(24, 6, '.').rect(25, 4, 3, 6);
s.puts([[1, 4], [1, 9], [26, 4], [26, 9]], 'O');
return s.rows();
}

export const EARTH_ROWS = { 1: f1(), 2: f2(), 3: f3(), 4: f4(), 5: f5(), 6: f6(), 7: f7(), 8: f8() };
