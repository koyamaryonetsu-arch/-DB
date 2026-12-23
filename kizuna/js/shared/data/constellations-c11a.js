










import { C11A_CON } from '../maps/c11a-flags.js?v=920969a41edb';

export const CON_RULE = { basic: 'basic', arrow: 'arrow', twin: 'twin' };

export const CONSTELLATIONS11A = {

[C11A_CON.con0]: {
id: C11A_CON.con0, name: 'ちいさなふね', isle: 0, rule: CON_RULE.basic,
stars: [[0, 0], [2, 0], [4, 0], [0, 2], [2, 2]],
lines: [[0, 1], [1, 2], [0, 3], [3, 4], [1, 4]],
twins: [],
},

[C11A_CON.con1a]: {
id: C11A_CON.con1a, name: 'ほしうさぎ', isle: 1, rule: CON_RULE.basic,
stars: [[0, 0], [4, 0], [0, 2], [2, 2], [4, 2], [2, 4]],
lines: [[0, 1], [0, 2], [1, 4], [2, 3], [3, 4], [3, 5]],
twins: [],
},
[C11A_CON.con1b]: {
id: C11A_CON.con1b, name: 'ほしのいえ', isle: 1, rule: CON_RULE.basic,
stars: [[0, 0], [2, 0], [4, 0], [0, 2], [2, 2], [4, 2], [2, 4]],
lines: [[0, 1], [1, 2], [0, 3], [1, 4], [2, 5], [3, 4], [4, 5], [4, 6]],
twins: [],
},

[C11A_CON.con2a]: {
id: C11A_CON.con2a, name: 'ながれぼしのさかな', isle: 2, rule: CON_RULE.arrow,
stars: [[0, 0], [2, 0], [4, 0], [0, 2], [2, 2], [4, 2]],
lines: [[0, 1], [1, 2, 1], [2, 5], [5, 4], [4, 3, 1], [3, 0], [1, 4]],
twins: [],
},
[C11A_CON.con2b]: {
id: C11A_CON.con2b, name: 'かぜのとり', isle: 2, rule: CON_RULE.arrow,
stars: [[0, 0], [4, 0], [0, 2], [2, 2], [4, 2], [0, 4], [4, 4]],
lines: [[0, 1, 1], [0, 2], [1, 4], [2, 3, 1], [3, 4], [2, 5], [4, 6, 1], [6, 5]],
twins: [],
},

[C11A_CON.con3a]: {
id: C11A_CON.con3a, name: 'ふたごのねこ', isle: 3, rule: CON_RULE.twin,
stars: [[0, 0], [2, 0], [0, 2], [2, 2], [6, 2], [8, 2], [6, 0]],
lines: [[0, 1], [0, 2], [2, 3], [1, 3], [4, 5], [4, 6]],
twins: [[3, 4]],
},
[C11A_CON.con3b]: {
id: C11A_CON.con3b, name: 'おおきなくじら', isle: 3, rule: CON_RULE.twin,
stars: [[0, 0], [2, 0], [0, 2], [2, 2], [6, 0], [8, 0], [6, 2], [8, 2]],
lines: [[0, 1], [0, 2], [1, 3], [2, 3], [4, 5], [4, 6], [5, 7]],
twins: [[3, 6]],
},
};
export const CON_IDS11A = Object.keys(CONSTELLATIONS11A);
export const conOf11a = (id) => CONSTELLATIONS11A[id] || null;


const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
export const CON_DIRS = DIRS;
const sgn = (v) => (v > 0 ? 1 : v < 0 ? -1 : 0);

export function lineDir11a(con, k, from) {
const [a, b] = con.lines[k];
const [p, q] = from === b ? [b, a] : [a, b];
const dx = sgn(con.stars[q][0] - con.stars[p][0]), dy = sgn(con.stars[q][1] - con.stars[p][1]);
return Object.keys(DIRS).find((d) => DIRS[d][0] === dx && DIRS[d][1] === dy);
}

export function lineCells11a(con, k) {
const [a, b] = con.lines[k];
const [x0, y0] = con.stars[a], [x1, y1] = con.stars[b];
const dx = sgn(x1 - x0), dy = sgn(y1 - y0);
const out = [];
for (let x = x0 + dx, y = y0 + dy; x !== x1 || y !== y1; x += dx, y += dy) out.push([x, y]);
return out;
}

export function lineFrom11a(con, i, dir) {
for (let k = 0; k < con.lines.length; k++) {
const [a, b, one] = con.lines[k];
if (a !== i && b !== i) continue;
if (lineDir11a(con, k, i) !== dir) continue;
const to = a === i ? b : a;
return { k, to, blocked: !!one && a !== i };
}
return null;
}

export function landOf11a(con, i) {
for (const [p, q] of con.twins || []) {
if (p === i) return q;
if (q === i) return p;
}
return i;
}

export function movesFrom11a(con, i, used) {
const out = [];
for (const dir of Object.keys(DIRS)) {
const L = lineFrom11a(con, i, dir);
if (L && !L.blocked && !(used & (1 << L.k))) out.push({ k: L.k, to: L.to, dir });
}
return out;
}
export const fullMask11a = (con) => (1 << con.lines.length) - 1;


export function solveFrom11a(con, at, used = 0) {
const all = fullMask11a(con);
const dead = new Set();
const path = [];
const go = (i, u) => {
if (u === all) return true;
const key = i * 65536 + u;
if (dead.has(key)) return false;
for (const m of movesFrom11a(con, i, u)) {
path.push(m);
if (go(landOf11a(con, m.to), u | (1 << m.k))) return true;
path.pop();
}
dead.add(key);
return false;
};
return go(at, used) ? path : null;
}

export function solve11a(con, entries) {
for (const s of entries) {
const path = solveFrom11a(con, s, 0);
if (path) return { start: s, path };
}
return null;
}

export const goodStarts11a = (con, entries) => entries.filter((s) => !!solveFrom11a(con, s, 0));
