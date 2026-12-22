








import { fit, spark, bez, flame } from './ch3-draw.js?v=d0c8a3112ff6';

import { addC8cArt } from './c8c-art.js?v=d0c8a3112ff6';

const EYE = ['#ffffff', '#1a1026'];

const pal = (P) => [...new Set([...Object.values(P), ...EYE])];


const KB = {
B: '#4a3a6a', BD: '#2e2448', BL: '#6a5a8e', // 体の 毛
M: '#c8b8e0', // 口の まわり
C: '#c83a3a', CD: '#8a2020', S: '#e8e0d0', // 首わと とげ
F: '#4ab8ff', FL: '#bfefff', FD: '#2a6ad8', // 青い 火
N: '#1a1026', T: '#ff8aa0', // 鼻・舌
Y: '#ffe066', // 目
};

function kerberos(g0, f) {
const g = fit(g0, 48);
const C = KB;
const k = g.w / g.h;
const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);
const up = f ? 1 : 0;

g.line([[0.78, 0.66], [0.9, 0.56], [0.92, 0.42]], C.BD, 3);
flame(g, 0.92, 0.44, 0.1, 0.16 + up * 0.04, up ? 0.02 : -0.02, [C.FD, C.F, C.FL]);

for (const x of [0.62, 0.74]) {
g.poly([[x - 0.05, 0.72], [x + 0.05, 0.72], [x + 0.05, 0.92], [x - 0.06, 0.92]], C.BD);
g.ell(x, 0.93, 0.06, 0.03, C.BD);
}

g.ell(0.58, 0.68, 0.24, 0.16, C.BD);
g.ell(0.57, 0.66, 0.22, 0.14, C.B);
g.ell(0.5, 0.62, 0.1, 0.06, C.BL);

for (const x of [0.38, 0.5]) {
g.poly([[x - 0.05, 0.72], [x + 0.05, 0.72], [x + 0.05, 0.93], [x - 0.05, 0.93]], C.B);
g.ell(x, 0.94, 0.06, 0.03, C.BL);
}

g.ell(0.4, 0.55, 0.2, 0.05, C.CD);
g.ell(0.4, 0.54, 0.19, 0.04, C.C);
for (const x of [0.25, 0.33, 0.41, 0.49, 0.56]) g.poly([[x - 0.015, 0.53], [x, 0.49], [x + 0.015, 0.53]], C.S);

const head = (cx, cy, r, look) => {
R(cx, cy, r, C.BD);
R(cx - 0.005, cy - 0.005, r * 0.92, C.B);

g.poly([[cx - r * 0.8, cy - r * 0.3], [cx - r * 0.9, cy - r * 1.3], [cx - r * 0.2, cy - r * 0.8]], C.BD);
g.poly([[cx + r * 0.8, cy - r * 0.3], [cx + r * 0.9, cy - r * 1.3], [cx + r * 0.2, cy - r * 0.8]], C.BD);

g.ell(cx, cy + r * 0.45 * k, r * 0.55, r * 0.38, C.M);
R(cx, cy + r * 0.18, r * 0.16, C.N);

if (up) {
g.ell(cx, cy + r * 0.72 * k, r * 0.32, r * 0.24, C.N);
g.ell(cx, cy + r * 0.82 * k, r * 0.18, r * 0.1, C.T);
} else g.line([[cx - r * 0.25, cy + r * 0.6 * k], [cx, cy + r * 0.7 * k], [cx + r * 0.25, cy + r * 0.6 * k]], C.N, 0.8);

for (const s of [-1, 1]) {
g.ell(cx + s * r * 0.4, cy - r * 0.2, r * 0.16, r * 0.2, C.Y);
g.ell(cx + s * r * 0.4 + look * r * 0.05, cy - r * 0.18, r * 0.07, r * 0.12, C.N);
}
};
head(0.18, 0.4 - up * 0.02, 0.11, -1);
head(0.62, 0.38 - up * 0.02, 0.11, 1);
head(0.4, 0.36, 0.15, 0);

if (up) for (const [x, y] of [[0.08, 0.26], [0.4, 0.12], [0.74, 0.24]]) {
g.line([[x - 0.03, y], [x - 0.06, y - 0.06]], C.FL, 0.8);
g.line([[x + 0.03, y], [x + 0.06, y - 0.06]], C.FL, 0.8);
}
}


const BF = {
W: '#ece6d6', WD: '#b8b0a0', WL: '#ffffff', // ホネ
K: '#2a2a3a', // 目の あな・口の 中
E: '#4ab8ff', EL: '#bfefff', // 青く 光る 目
B: '#7a8aa8', // 水の あわ
};

function boneFish(g0, f) {
const g = fit(g0, 48);
const C = BF;
const k = g.w / g.h;
const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);
const up = f ? 1 : 0;

const ty = up ? -0.06 : 0.04;
g.poly([[0.8, 0.5], [0.97, 0.3 + ty], [0.93, 0.5], [0.97, 0.72 + ty], [0.8, 0.52]], C.WD);
g.line([[0.82, 0.5], [0.95, 0.34 + ty]], C.W, 1);
g.line([[0.82, 0.52], [0.95, 0.68 + ty]], C.W, 1);

g.line([[0.36, 0.5], [0.82, 0.51]], C.WD, 2.4);
g.line([[0.36, 0.49], [0.82, 0.5]], C.W, 1.2);

for (let i = 0; i < 5; i++) {
const x = 0.42 + i * 0.08, s = 1 - i * 0.12;
g.line(bez([[x, 0.49], [x - 0.02, 0.36 * s + 0.5 * (1 - s)], [x + 0.03, 0.28 + (1 - s) * 0.16]], 5), C.W, 1.4);
g.line(bez([[x, 0.52], [x - 0.02, 0.64 * s + 0.5 * (1 - s)], [x + 0.03, 0.72 - (1 - s) * 0.16]], 5), C.W, 1.4);
}

g.poly([[0.5, 0.3], [0.56, 0.16], [0.62, 0.3]], C.WD);
g.poly([[0.52, 0.7], [0.56, 0.82], [0.62, 0.7]], C.WD);

g.ell(0.22, 0.48, 0.2, 0.22, C.WD);
g.ell(0.22, 0.46, 0.19, 0.2, C.W);
g.ell(0.16, 0.38, 0.06, 0.05, C.WL);

R(0.2, 0.4, 0.075, C.K);
R(0.2, 0.4, 0.045, C.E);
R(0.19, 0.39, 0.018, C.EL);

const jy = up ? 0.12 : 0.04;
g.poly([[0.03, 0.54], [0.3, 0.56], [0.28, 0.6 + jy], [0.06, 0.6 + jy]], C.K);
g.poly([[0.03, 0.6 + jy], [0.3, 0.6 + jy], [0.3, 0.66 + jy], [0.08, 0.68 + jy]], C.WD);
for (let i = 0; i < 4; i++) {
const x = 0.06 + i * 0.06;
g.poly([[x, 0.54], [x + 0.02, 0.6], [x + 0.04, 0.54]], C.WL);
g.poly([[x, 0.6 + jy], [x + 0.02, 0.55 + jy], [x + 0.04, 0.6 + jy]], C.WL);
}

for (const [x, y, r] of [[0.06, 0.18, 0.025], [0.12, 0.08, 0.018], [0.3, 0.14, 0.014]]) R(x, y - up * 0.03, r, C.B);
}


const BS = {
F: '#4ab8ff', FD: '#2a6ad8', FL: '#9ae6ff', FW: '#e6f8ff', // 青い 火
K: '#16224a', // 目・口
P: '#ffc0d8', // ほっぺ
};

function blueSoul(g0, f) {
const g = fit(g0, 40);
const C = BS;
const k = g.w / g.h;
const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);
const sw = f ? -0.08 : 0.06;

g.poly([[0.24, 0.58], [0.3 + sw, 0.3], [0.5 + sw * 1.6, 0.04], [0.6 + sw, 0.28], [0.76, 0.58]], C.FD);
g.poly([[0.3, 0.58], [0.36 + sw, 0.34], [0.5 + sw * 1.4, 0.12], [0.56 + sw, 0.32], [0.7, 0.58]], C.F);
g.poly([[0.4, 0.58], [0.44 + sw * 0.6, 0.4], [0.5 + sw, 0.24], [0.54 + sw * 0.6, 0.42], [0.6, 0.58]], C.FL);

g.ell(0.5, 0.66, 0.27, 0.22, C.FD);
g.ell(0.5, 0.65, 0.25, 0.2, C.F);
g.ell(0.44, 0.58, 0.1, 0.07, C.FL);
R(0.4, 0.55, 0.025, C.FW);

for (const s of [-1, 1]) {
g.ell(0.5 + s * 0.09, 0.66, 0.035, 0.05, C.K);
R(0.5 + s * 0.09 - 0.01, 0.65, 0.01, C.FW);
g.line([[0.5 + s * 0.04, 0.6], [0.5 + s * 0.13, 0.62]], C.K, 0.8);
g.ell(0.5 + s * 0.15, 0.73, 0.035, 0.02, C.P);
}
g.ell(0.5, 0.76, 0.025, 0.018, C.K);

for (const [x, y, r] of [[0.12, 0.42, 0.04], [0.88, 0.5, 0.035], [0.84, 0.18, 0.028]]) {
R(x + sw * 0.4, y, r, C.F);
R(x + sw * 0.4, y + 0.01, r * 0.5, C.FW);
}
}


const PN = {
P: '#e87aa8', PD: '#b84a7a', PL: '#ffb0cc', // ピンクの はだ
H: '#f4e8c8', HD: '#c8b890', // つの
W: '#7a4a8a', WD: '#4a2a5a', // こうもりの つばさ
M: '#5a1a2a', T: '#ffffff', // 口・歯
Y: '#ffe066', // 目
R: '#ff4a3a', // おこった 顔・あせ
S: '#bfefff', // なみだ・あせ
};


function pain(g0, f) {
const g = fit(g0, 176);
const C = PN;
const k = g.w / g.h;
const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);
const fr = f >= 2;
const up = f % 2;
const b = up ? -0.03 : 0;

for (const s of [-1, 1]) {
const tip = fr ? 0.06 : 0.14;
g.poly([[0.5 + s * 0.16, 0.42 + b], [0.5 + s * 0.44, tip + b], [0.5 + s * 0.42, 0.3 + b], [0.5 + s * 0.36, 0.26 + b], [0.5 + s * 0.32, 0.4 + b], [0.5 + s * 0.24, 0.36 + b], [0.5 + s * 0.2, 0.5 + b]], C.WD);
g.poly([[0.5 + s * 0.17, 0.43 + b], [0.5 + s * 0.42, tip + 0.04 + b], [0.5 + s * 0.4, 0.29 + b], [0.5 + s * 0.35, 0.28 + b], [0.5 + s * 0.31, 0.41 + b], [0.5 + s * 0.24, 0.38 + b], [0.5 + s * 0.21, 0.48 + b]], C.W);
}

for (const x of [0.4, 0.6]) {
g.ell(x, 0.92, 0.08, 0.05, C.PD);
g.ell(x, 0.9, 0.065, 0.04, C.P);
for (const d of [-0.035, 0, 0.035]) R(x + d, 0.94, 0.012, C.H);
}

g.ell(0.5, 0.66 + b, 0.27, 0.25, C.PD);
g.ell(0.49, 0.65 + b, 0.26, 0.24, C.P);
g.ell(0.5, 0.72 + b, 0.16, 0.14, C.PL);
R(0.5, 0.72 + b, 0.012, C.PD);

for (const s of [-1, 1]) {
const pts = fr
? [[0.5 + s * 0.22, 0.56 + b], [0.5 + s * 0.38, 0.4 + b + (up ? s * 0.06 : -s * 0.06)], [0.5 + s * 0.4, 0.26 + b + (up ? s * 0.06 : -s * 0.06)]]
: up
? [[0.5 + s * 0.22, 0.56 + b], [0.5 + s * 0.34, 0.42 + b], [0.5 + s * 0.36, 0.3 + b]]
: [[0.5 + s * 0.22, 0.56], [0.5 + s * 0.33, 0.66], [0.5 + s * 0.3, 0.78]];
g.line(pts, C.PD, 13);
g.line(pts, C.P, 9);
const [hx, hy] = pts[2];
R(hx, hy, 0.045, C.PD);
R(hx, hy - 0.004, 0.038, C.P);
}

const hy = 0.36 + b;
R(0.5, hy, 0.19, C.PD);
R(0.49, hy - 0.005, 0.18, fr ? C.R : C.P);
R(0.43, hy - 0.08, 0.05, C.PL);

for (const s of [-1, 1]) {
g.poly([[0.5 + s * 0.08, hy - 0.16], [0.5 + s * 0.12, hy - 0.3], [0.5 + s * 0.15, hy - 0.14]], C.HD);
g.poly([[0.5 + s * 0.09, hy - 0.16], [0.5 + s * 0.12, hy - 0.27], [0.5 + s * 0.135, hy - 0.15]], C.H);
g.poly([[0.5 + s * 0.16, hy - 0.02], [0.5 + s * 0.3, hy - 0.1], [0.5 + s * 0.18, hy + 0.06]], C.PD);
}

for (const s of [-1, 1]) {
if (fr) {
R(0.5 + s * 0.07, hy - 0.04, 0.04, '#ffffff');
R(0.5 + s * 0.07, hy - 0.04, 0.015, '#1a1026');
} else {
g.ell(0.5 + s * 0.07, hy - 0.03, 0.035, 0.03, C.Y);
g.ell(0.5 + s * 0.07, hy - 0.025, 0.012, 0.02, '#1a1026');
g.poly([[0.5 + s * 0.03, hy - 0.08], [0.5 + s * 0.12, hy - 0.06], [0.5 + s * 0.11, hy - 0.05], [0.5 + s * 0.03, hy - 0.065]], C.PD);
}
}

R(0.5, hy + 0.02, 0.025, C.PD);
if (fr) {
g.ell(0.5, hy + 0.1, 0.08, 0.05, C.M);
for (let i = 0; i < 4; i++) g.poly([[0.44 + i * 0.03, hy + 0.06], [0.455 + i * 0.03, hy + 0.09], [0.47 + i * 0.03, hy + 0.06]], C.T);

for (const s of [-1, 1]) g.poly([[0.5 + s * 0.2, hy - 0.12], [0.5 + s * 0.23, hy - 0.06], [0.5 + s * 0.2, hy - 0.04], [0.5 + s * 0.17, hy - 0.06]], C.S);
} else {
g.poly([[0.4, hy + 0.06], [0.6, hy + 0.06], [0.56, hy + 0.11], [0.44, hy + 0.11]], C.M);
for (let i = 0; i < 5; i++) g.poly([[0.41 + i * 0.037, hy + 0.06], [0.428 + i * 0.037, hy + 0.09], [0.446 + i * 0.037, hy + 0.06]], C.T);
}
}


const PC = {
B: '#4ac0b8', BD: '#2a8a88', BL: '#9ae8e0', // 青みどりの はだ
H: '#f4e8c8', HD: '#c8b890', // つの
M: '#1a3a3a', T: '#ffffff', // 口・歯
Y: '#ffe066', // 目
R: '#ff6a5a', // あわてた 顔
S: '#e8f8ff', // あせ
K: '#2a5a68', // しっぽの 先
};


function panic(g0, f) {
const g = fit(g0, 160);
const C = PC;
const k = g.w / g.h;
const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);
const fr = f >= 2;
const up = f % 2;
const lean = up ? 0.03 : 0;

const tail = bez([[0.56, 0.74], [0.86, 0.8], [0.92, 0.56], [0.78, 0.5 + (fr ? -0.08 : 0)]], 12);
g.line(tail, C.BD, 7);
g.line(tail, C.B, 4);
const [tx, ty] = tail[tail.length - 1];
g.poly([[tx - 0.04, ty], [tx, ty - 0.05], [tx + 0.04, ty], [tx, ty + 0.03]], C.K);

for (const s of [-1, 1]) {
const pts = [[0.5 + s * 0.06, 0.72], [0.5 + s * 0.1 + (fr ? s * 0.04 : 0), 0.84], [0.5 + s * 0.08, 0.95]];
g.line(pts, C.BD, 7);
g.line(pts, C.B, 4.5);
g.ell(0.5 + s * 0.11, 0.96, 0.06, 0.02, C.BD);
}

g.poly([[0.42 + lean, 0.42], [0.58 + lean, 0.42], [0.62, 0.74], [0.38, 0.74]], C.BD);
g.poly([[0.43 + lean, 0.43], [0.57 + lean, 0.43], [0.6, 0.73], [0.4, 0.73]], C.B);
g.ell(0.5, 0.62, 0.07, 0.08, C.BL);

for (const s of [-1, 1]) {
const pts = fr
? [[0.5 + s * 0.08 + lean, 0.45], [0.5 + s * 0.22, 0.32 + (up ? s * 0.03 : -s * 0.03)], [0.5 + s * 0.24, 0.16 + (up ? s * 0.03 : -s * 0.03)]]
: [[0.5 + s * 0.08 + lean, 0.46], [0.5 + s * 0.16, 0.56], [0.5 + s * (up ? 0.04 : 0.08), 0.6]];
g.line(pts, C.BD, 6);
g.line(pts, C.B, 3.8);
const [hx, hy] = pts[2];
R(hx, hy, 0.03, C.BD);
for (const d of [-0.03, 0, 0.03]) g.line([[hx, hy], [hx + d, hy + (fr ? -0.05 : 0.04)]], C.BD, 2);
}

const hx = 0.5 + lean, hy = 0.28;
g.ell(hx, hy, 0.14, 0.13, C.BD);
g.ell(hx - 0.005, hy - 0.005, 0.13, 0.12, fr ? C.R : C.B);
g.ell(hx - 0.05, hy - 0.06, 0.04, 0.025, C.BL);

for (const s of [-1, 1]) {
g.poly([[hx + s * 0.1, hy - 0.04], [hx + s * 0.3, hy + (fr ? -0.16 : 0.06)], [hx + s * 0.12, hy + 0.04]], C.BD);
g.poly([[hx + s * 0.11, hy - 0.02], [hx + s * 0.26, hy + (fr ? -0.12 : 0.05)], [hx + s * 0.12, hy + 0.02]], C.BL);
}

g.poly(bez([[hx - 0.03, hy - 0.1], [hx - 0.02, hy - 0.22], [hx + 0.08, hy - 0.26]], 6).concat([[hx + 0.03, hy - 0.1]]), C.HD);
g.poly(bez([[hx - 0.015, hy - 0.11], [hx - 0.005, hy - 0.2], [hx + 0.06, hy - 0.24]], 6).concat([[hx + 0.015, hy - 0.11]]), C.H);

for (const s of [-1, 1]) {
R(hx + s * 0.05, hy - 0.01, fr ? 0.045 : 0.04, '#ffffff');
R(hx + s * 0.05 + (fr ? 0 : s * 0.01), hy - 0.01, fr ? 0.012 : 0.02, '#1a1026');
if (!fr) g.line([[hx + s * 0.02, hy - 0.06], [hx + s * 0.09, hy - 0.07]], C.BD, 2);
}

if (fr) {
g.ell(hx, hy + 0.07, 0.05, 0.045, C.M);
g.poly([[hx - 0.03, hy + 0.04], [hx - 0.02, hy + 0.06], [hx - 0.01, hy + 0.04]], C.T);
g.poly([[hx + 0.01, hy + 0.04], [hx + 0.02, hy + 0.06], [hx + 0.03, hy + 0.04]], C.T);
for (const s of [-1, 1]) g.poly([[hx + s * 0.14, hy - 0.12], [hx + s * 0.16, hy - 0.07], [hx + s * 0.13, hy - 0.06], [hx + s * 0.12, hy - 0.08]], C.S);
} else {
g.line([[hx - 0.05, hy + 0.06], [hx - 0.02, hy + 0.075], [hx + 0.02, hy + 0.07], [hx + 0.05, hy + 0.05]], C.M, 2.4);
g.poly([[hx - 0.01, hy + 0.072], [hx, hy + 0.09], [hx + 0.012, hy + 0.071]], C.T);
}
}


const HD = {
S: '#8a96b0', SD: '#5a6480', SL: '#b8c2d8', // 青白い はだ
R: '#2a2a3a', RD: '#16161e', RL: '#4a4a62', // 黒い ローブ
G: '#5a5a70', // かたの ぬの
K: '#d8d0b8', KD: '#9a9278', // ドクロの とめ金
B: '#4ab8ff', BD: '#2a6ad8', BL: '#bfefff', BW: '#ffffff', // 青い 炎
O: '#ff8a2a', OD: '#e0301a', OL: '#ffe06a', // 赤い 炎
Y: '#ffd040', // 目
M: '#3a1a2a', T: '#f4f0e0', // 口・歯
};


function hades(g0, f) {
const g = fit(g0, 248);
const C = HD;
const k = g.w / g.h;
const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);
const red = f >= 2;
const up = f % 2;
const fc = red ? [C.OD, C.O, C.OL] : [C.BD, C.B, C.BL];

const hh = red ? 0.2 + up * 0.02 : 0.15 + up * 0.02;
const hx0 = 0.5;
const tufts = red
? [[-0.15, 0.2, 0.75, -0.05], [-0.08, 0.17, 1.0, -0.02], [0, 0.16, 1.08, 0], [0.08, 0.17, 1.0, 0.03], [0.15, 0.2, 0.75, 0.05]]
: [[-0.1, 0.21, 0.7, -0.03], [-0.04, 0.19, 1.0, -0.01], [0.03, 0.19, 0.95, 0.01], [0.09, 0.21, 0.7, 0.03]];
for (const [dx, by, s, lean] of tufts) flame(g, hx0 + dx, by + 0.04, red ? 0.12 : 0.1, hh * s, lean, fc);

g.poly([[0.38, 0.4], [0.62, 0.4], [0.8, 0.98], [0.2, 0.98]], C.RD);
g.poly([[0.39, 0.41], [0.61, 0.41], [0.78, 0.97], [0.22, 0.97]], C.R);
g.poly([[0.42, 0.44], [0.47, 0.44], [0.38, 0.96], [0.28, 0.96]], C.RL);
for (let i = 0; i < 4; i++) g.line([[0.32 + i * 0.1, 0.97], [0.44 + i * 0.04, 0.6]], C.RD, 1.2);

for (let i = 0; i < 6; i++) flame(g, 0.25 + i * 0.1, 0.99, 0.06, 0.05, 0, red ? [C.OD, C.O] : [C.BD, C.B]);

g.poly([[0.34, 0.4], [0.5, 0.42], [0.66, 0.72], [0.58, 0.76], [0.44, 0.5], [0.32, 0.5]], C.G);
g.line([[0.36, 0.42], [0.62, 0.74]], C.SL, 1);

const armR = red && up
? [[0.62, 0.44], [0.78, 0.4], [0.9, 0.3]]
: up ? [[0.62, 0.44], [0.74, 0.52], [0.84, 0.46]] : [[0.62, 0.44], [0.7, 0.58], [0.68, 0.7]];
const armL = red && up ? [[0.38, 0.44], [0.22, 0.4], [0.1, 0.3]] : [[0.38, 0.44], [0.3, 0.58], [0.34, 0.7]];
for (const pts of [armL, armR]) {
g.line(pts, C.RD, 18);
g.line(pts, C.R, 14);
const [x, y] = pts[2];
R(x, y, 0.035, C.SD);
R(x, y - 0.004, 0.03, C.S);
for (const d of [-0.025, 0, 0.025]) g.line([[x, y], [x + d, y - 0.045]], C.S, 2.4);
}

if (up) {
const balls = red ? [armL[2], armR[2]] : [armR[2]];
for (const [x, y] of balls) {
R(x, y - 0.08, 0.06, fc[0]);
R(x, y - 0.085, 0.045, fc[1]);
R(x, y - 0.09, 0.025, fc[2]);
spark(g, x + 0.04, y - 0.13, 0.025, fc[2], C.BW);
}
}

R(0.62, 0.42, 0.04, C.KD);
R(0.62, 0.415, 0.034, C.K);
for (const s of [-1, 1]) R(0.62 + s * 0.013, 0.41, 0.009, C.RD);
g.rect(0.607, 0.43, 0.026, 0.008, C.RD);

g.poly([[0.42, 0.2], [0.58, 0.2], [0.6, 0.3], [0.54, 0.4], [0.5, 0.42], [0.46, 0.4], [0.4, 0.3]], C.SD);
g.poly([[0.425, 0.205], [0.575, 0.205], [0.592, 0.3], [0.535, 0.39], [0.5, 0.41], [0.465, 0.39], [0.408, 0.3]], C.S);
g.poly([[0.43, 0.22], [0.48, 0.21], [0.45, 0.32], [0.42, 0.3]], C.SL);

for (const s of [-1, 1]) g.poly([[0.5 + s * 0.085, 0.26], [0.5 + s * 0.13, 0.22], [0.5 + s * 0.09, 0.3]], C.SD);

for (const s of [-1, 1]) {
const tilt = red ? 0.022 : 0.01;
g.poly([[0.5 + s * 0.065, 0.265 - tilt], [0.5 + s * 0.02, 0.272], [0.5 + s * 0.022, 0.285], [0.5 + s * 0.062, 0.28 - tilt * 0.4]], C.Y);
g.ell(0.5 + s * 0.04, 0.277, 0.007, 0.008, '#1a1026');
g.line([[0.5 + s * 0.075, 0.25 - tilt], [0.5 + s * 0.015, 0.262]], C.SD, 2.4);
}
g.line([[0.5, 0.29], [0.497, 0.33], [0.505, 0.335]], C.SD, 1.2);

if (red) {
g.poly([[0.44, 0.35], [0.56, 0.35], [0.54, 0.39], [0.5, 0.405], [0.46, 0.39]], C.M);
for (let i = 0; i < 4; i++) g.poly([[0.455 + i * 0.026, 0.35], [0.468 + i * 0.026, 0.37], [0.481 + i * 0.026, 0.35]], C.T);
} else {
g.poly([[0.44, 0.35], [0.56, 0.34], [0.54, 0.37], [0.46, 0.375]], C.M);
for (let i = 0; i < 5; i++) g.poly([[0.448 + i * 0.022, 0.352 - i * 0.002], [0.458 + i * 0.022, 0.368], [0.468 + i * 0.022, 0.35 - i * 0.002]], C.T);
}

for (const dx of [-0.06, 0, 0.06]) flame(g, 0.5 + dx, 0.22, 0.06, red ? 0.1 : 0.06, dx * 0.2, fc.slice(1));
}

export function addC8bArt(ART) {

ART.kerberos = { size: [48, 44], pal: pal(KB), draw: kerberos };
ART.bone_fish = { size: [48, 36], pal: pal(BF), draw: boneFish };
ART.blue_soul = { size: [40, 48], pal: pal(BS), draw: blueSoul };

ART.c8_painpanic = { size: [176, 176], npc: 0.6, pal: pal(PN), draw: pain };
ART.c8_panicle = { size: [160, 200], npc: 0.6, pal: pal(PC), draw: panic };
ART.c8_hades = { size: [248, 248], npc: 0.6, pal: pal(HD), draw: hades };

addC8cArt(ART);
}
