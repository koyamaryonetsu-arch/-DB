









import { fit, spark, bez, flame } from './ch3-draw.js?v=9cac4326539a';

import { addC8rArt } from './c8r-art.js?v=9cac4326539a';

const EYE = ['#ffffff', '#1a1026'];

const pal = (P) => [...new Set([...Object.values(P), ...EYE])];


const TB = {
S: '#f0c84a', SD: '#c0922a', // はだ
G: '#3aa84a', GD: '#1e6a2a', GL: '#8ad88a', // こうら
W: '#f4ecc8', // おなか
K: '#2a2a3a', KL: '#5a5a70', // かぶと
H: '#9a9aaa', HD: '#5a5a6a', B: '#a87040', // トンカチ
O: '#e07a2a', // くつ
};

function tonkachiBro(g0, f) {
const g = fit(g0, 48);
const C = TB;
const k = g.w / g.h;
const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);
const up = f ? 1 : 0;

g.ell(0.58, 0.6, 0.22, 0.24, C.GD);
g.ell(0.6, 0.58, 0.19, 0.21, C.G);
for (const [x, y] of [[0.62, 0.5], [0.68, 0.64], [0.56, 0.66]]) R(x, y, 0.05, C.GL);
g.ell(0.6, 0.79, 0.2, 0.04, C.W);

for (const x of [0.38, 0.56]) {
g.rect(x - 0.04, 0.8, 0.08, 0.1, C.SD);
g.ell(x + 0.01, 0.92, 0.08, 0.05, C.O);
}

g.ell(0.44, 0.64, 0.15, 0.2, C.SD);
g.ell(0.44, 0.63, 0.13, 0.18, C.W);
for (let i = 0; i < 3; i++) g.line([[0.34, 0.56 + i * 0.07], [0.54, 0.56 + i * 0.07]], C.SD, 0.7);

g.line([[0.34, 0.52], [0.24, 0.62], [0.26, 0.7]], C.SD, 3.2);
g.line([[0.34, 0.52], [0.24, 0.62], [0.26, 0.7]], C.S, 2);
R(0.26, 0.71, 0.04, C.S);

const hand = up ? [0.72, 0.46] : [0.66, 0.24];
g.line([[0.52, 0.5], hand], C.SD, 3.2);
g.line([[0.52, 0.5], hand], C.S, 2);
R(hand[0], hand[1], 0.04, C.S);
if (!up) {
g.line([[0.66, 0.26], [0.74, 0.1]], C.B, 2.2);
g.poly([[0.66, 0.02], [0.86, 0.1], [0.82, 0.18], [0.62, 0.1]], C.HD);
g.poly([[0.67, 0.04], [0.84, 0.11], [0.82, 0.15], [0.65, 0.09]], C.H);
} else {

g.line([[0.14, 0.2], [0.24, 0.1]], C.B, 2.2);
g.poly([[0.06, 0.06], [0.2, 0.0], [0.24, 0.06], [0.1, 0.13]], C.HD);
g.poly([[0.08, 0.06], [0.19, 0.02], [0.22, 0.06], [0.1, 0.11]], C.H);
for (const d of [0, 0.05]) g.line([[0.3 + d, 0.16 + d], [0.4 + d, 0.12 + d]], C.GL, 0.8);
}

g.ell(0.42, 0.34, 0.16, 0.15, C.SD);
g.ell(0.41, 0.335, 0.15, 0.14, C.S);
g.ell(0.3, 0.38, 0.07, 0.05, C.S);

g.poly([[0.26, 0.3], [0.3, 0.18], [0.42, 0.13], [0.54, 0.17], [0.58, 0.3]], C.K);
g.ell(0.42, 0.29, 0.17, 0.04, C.KL);
g.ell(0.36, 0.18, 0.04, 0.025, C.KL);

for (const x of [0.36, 0.46]) {
g.ell(x, 0.34, 0.035, 0.05, '#ffffff');
g.ell(x - 0.008, 0.345, 0.018, 0.03, '#1a1026');
}
g.line([[0.28, 0.42], [0.36, 0.44], [0.44, 0.42]], C.SD, 0.9);
}


const BK = {
M: '#a8b0c0', MD: '#6a7280', ML: '#e0e6f0', // ブリキの 体
T: '#f4f4f4', // とげ・歯
R: '#c83a3a', RD: '#7a1a1a', // 口の 中
Y: '#ffe066', // 目
E: '#e0b040', ED: '#a07a20', // ゼンマイ
N: '#2a2a3a', // 車・足
F: '#e05030', // かみ
};


function burikiKoopa(g0, f) {
const g = fit(g0, 44);
const C = BK;
const k = g.w / g.h;
const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);
const up = f ? 1 : 0;

g.rect(0.82, 0.42, 0.08, 0.06, C.ED);
const kk = up ? [[0.9, 0.3], [0.98, 0.46], [0.9, 0.6]] : [[0.88, 0.28], [0.98, 0.34], [0.98, 0.56], [0.88, 0.62]];
g.poly(kk, C.E);
R(0.92, 0.45, 0.03, C.ED);

g.ell(0.62, 0.66, 0.24, 0.18, C.MD);
g.ell(0.62, 0.63, 0.22, 0.15, C.M);
for (let i = 0; i < 4; i++) g.poly([[0.46 + i * 0.1, 0.52], [0.5 + i * 0.1, 0.4], [0.54 + i * 0.1, 0.52]], C.T);
g.ell(0.58, 0.58, 0.08, 0.04, C.ML);

for (const x of [0.48, 0.74]) {
R(x, 0.86, 0.08, C.N);
R(x, 0.86, 0.03, C.MD);
}

const jaw = up ? 0.12 : 0.03;

g.poly([[0.04, 0.6 + jaw], [0.46, 0.58], [0.46, 0.76 + jaw * 0.6], [0.1, 0.8 + jaw]], C.MD);
g.poly([[0.06, 0.61 + jaw], [0.44, 0.59], [0.44, 0.72 + jaw * 0.6], [0.12, 0.76 + jaw]], C.M);

g.poly([[0.06, 0.56], [0.44, 0.54], [0.44, 0.6 + jaw * 0.5], [0.06, 0.6 + jaw]], up ? C.R : C.RD);

g.poly([[0.02, 0.56], [0.08, 0.26], [0.3, 0.16], [0.5, 0.22], [0.52, 0.56]], C.MD);
g.poly([[0.04, 0.54], [0.1, 0.28], [0.3, 0.19], [0.48, 0.24], [0.5, 0.54]], C.M);
g.ell(0.22, 0.28, 0.08, 0.04, C.ML);

for (let i = 0; i < 5; i++) {
const x = 0.08 + i * 0.075;
g.poly([[x, 0.55], [x + 0.03, 0.61], [x + 0.06, 0.55]], C.T);
g.poly([[x, 0.61 + jaw], [x + 0.03, 0.56 + jaw], [x + 0.06, 0.61 + jaw]], C.T);
}

R(0.34, 0.36, 0.07, C.Y);
R(0.32, 0.37, 0.03, '#1a1026');
g.poly([[0.24, 0.28], [0.44, 0.3], [0.42, 0.26], [0.26, 0.24]], C.MD);
g.poly([[0.36, 0.18], [0.42, 0.06], [0.46, 0.2]], C.T);
g.poly([[0.46, 0.22], [0.56, 0.12], [0.6, 0.18], [0.54, 0.3]], C.F);

for (const [x, y] of [[0.12, 0.42], [0.42, 0.46], [0.7, 0.7]]) R(x, y, 0.015, C.MD);
}


const DS = {
S: '#8a90a0', SD: '#5e6474', SL: '#b8bec8', SK: '#40444f', // 石
W: '#ffffff', B: '#4a8ae0', // 目
T: '#e8e8e0', M: '#2a1a2a', // 歯・口
};

function dosshiin(g0, f) {
const g = fit(g0, 44);
const C = DS;
const up = f ? 1 : 0;

for (let i = 0; i < 4; i++) {
const t = 0.18 + i * 0.21;
g.poly([[t - 0.06, 0.12], [t, 0.0], [t + 0.06, 0.12]], C.SD);
g.poly([[t - 0.06, 0.88], [t, 1.0], [t + 0.06, 0.88]], C.SD);
g.poly([[0.12, t - 0.06], [0.0, t], [0.12, t + 0.06]], C.SD);
g.poly([[0.88, t - 0.06], [1.0, t], [0.88, t + 0.06]], C.SD);
}

g.rect(0.1, 0.1, 0.8, 0.8, C.SK);
g.rect(0.12, 0.12, 0.76, 0.76, C.SD);
g.rect(0.14, 0.13, 0.72, 0.72, C.S);
g.rect(0.16, 0.15, 0.3, 0.06, C.SL);

g.line([[0.76, 0.2], [0.72, 0.28], [0.78, 0.34]], C.SD, 0.8);
g.line([[0.2, 0.74], [0.26, 0.7], [0.24, 0.8]], C.SD, 0.8);

g.poly([[0.18, 0.28], [0.46, 0.38], [0.46, 0.43], [0.18, 0.34]], C.SK);
g.poly([[0.82, 0.28], [0.54, 0.38], [0.54, 0.43], [0.82, 0.34]], C.SK);

const eh = up ? 0.05 : 0.09;
for (const x of [0.32, 0.68]) {
g.ell(x, 0.5, 0.1, eh, C.W);
g.ell(x + (x < 0.5 ? 0.03 : -0.03), 0.5, 0.045, eh * 0.8, C.B);
g.ell(x + (x < 0.5 ? 0.03 : -0.03), 0.5, 0.02, eh * 0.45, '#1a1026');
}

const mh = up ? 0.16 : 0.08;
g.rect(0.26, 0.66, 0.48, mh, C.M);
for (let i = 0; i < 6; i++) {
const x = 0.26 + i * 0.08;
g.poly([[x, 0.66], [x + 0.04, 0.66 + 0.05], [x + 0.08, 0.66]], C.T);
g.poly([[x, 0.66 + mh], [x + 0.04, 0.66 + mh - 0.05], [x + 0.08, 0.66 + mh]], C.T);
}
}


const KM = {
R: '#3a5ac8', RD: '#22367e', RL: '#7a9aea', // 青い ローブと ぼうし
W: '#f4f4f8', // ぼうしの ふち・そで
S: '#f0d060', SD: '#c0a030', // 顔（カメの はだ）
G: '#e8e8f0', GL: '#bfe8ff', // めがね
B: '#8a5a2a', BD: '#5a3a1a', // つえ・ほうきの え
J: '#e83a4a', JL: '#ffb0b8', // つえの 先の 赤い 玉
Y: '#f0d070', YD: '#b89030', // ほうきの 先
K: '#2a6a2a', // くつ
T: '#fff6a0', // 星
};


function kamek(g0, f) {
const g = fit(g0, 208);
const C = KM;
const k = g.w / g.h;
const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);
const fly = f >= 2;
const up = f % 2;

const oy = fly ? -0.12 : 0;

if (fly) {
g.line([[0.06, 0.62], [0.78, 0.7]], C.BD, 9);
g.line([[0.06, 0.615], [0.78, 0.695]], C.B, 6);
g.poly([[0.74, 0.62], [0.98, 0.56], [0.99, 0.84], [0.74, 0.78]], C.YD);
g.poly([[0.76, 0.64], [0.97, 0.6], [0.97, 0.8], [0.76, 0.76]], C.Y);
for (let i = 0; i < 5; i++) g.line([[0.78, 0.66 + i * 0.025], [0.96, 0.62 + i * 0.04]], C.YD, 1.5);

for (const [x, y] of [[0.06, 0.78], [0.14, 0.86], [0.02, 0.9]]) g.line([[x, y], [x + 0.12, y - 0.01]], C.RL, 2);
}

if (fly) {
g.poly([[0.36, 0.4], [0.56, 0.4], [0.66, 0.66], [0.3, 0.68]], C.RD);
g.poly([[0.37, 0.41], [0.55, 0.41], [0.64, 0.65], [0.32, 0.66]], C.R);
g.poly([[0.5, 0.62], [0.6, 0.64], [0.58, 0.8], [0.5, 0.78]], C.R);
g.ell(0.54, 0.82, 0.06, 0.03, C.K);
} else {
g.poly([[0.36, 0.4], [0.6, 0.4], [0.76, 0.94], [0.2, 0.94]], C.RD);
g.poly([[0.37, 0.41], [0.59, 0.41], [0.74, 0.93], [0.22, 0.93]], C.R);
g.poly([[0.4, 0.44], [0.46, 0.44], [0.38, 0.9], [0.28, 0.9]], C.RL);
g.rect(0.2, 0.9, 0.56, 0.04, C.W);
for (const x of [0.38, 0.56]) g.ell(x, 0.96, 0.07, 0.03, C.K);
}

const hx = 0.24, hy = (up ? 0.36 : 0.48) + oy;
g.line([[0.4, 0.46 + oy], [0.3, 0.5 + oy], [hx, hy]], C.RD, 14);
g.line([[0.4, 0.46 + oy], [0.3, 0.5 + oy], [hx, hy]], C.R, 10);
R(hx, hy, 0.025, C.W);
const tip = up ? [hx - 0.14, hy - 0.2] : [hx - 0.04, hy - 0.26];
g.line([[hx + 0.03, hy + 0.12], tip], C.BD, 6);
g.line([[hx + 0.03, hy + 0.12], tip], C.B, 4);
R(tip[0], tip[1], 0.04, C.J);
R(tip[0] - 0.012, tip[1] - 0.012, 0.015, C.JL);
if (up) {
for (const [dx, dy, s] of [[-0.08, -0.04, 0.035], [-0.02, -0.1, 0.028], [0.06, -0.06, 0.022]]) spark(g, Math.max(0.03, tip[0] + dx), Math.max(0.03, tip[1] + dy), s, C.T, C.W);
}

g.line([[0.56, 0.46 + oy], [0.64, 0.56 + oy], [0.62, 0.62 + oy]], C.RD, 12);
g.line([[0.56, 0.46 + oy], [0.64, 0.56 + oy], [0.62, 0.62 + oy]], C.R, 8);
R(0.62, 0.63 + oy, 0.022, C.W);

g.ell(0.46, 0.33 + oy, 0.1, 0.09, C.SD);
g.ell(0.455, 0.325 + oy, 0.095, 0.085, C.S);
g.poly([[0.34, 0.33 + oy], [0.26, 0.37 + oy], [0.36, 0.4 + oy]], C.S);
g.line([[0.27, 0.37 + oy], [0.37, 0.385 + oy]], C.SD, 1.6);

for (const x of [0.4, 0.49]) {
R(x, 0.31 + oy, 0.035, C.G);
R(x, 0.31 + oy, 0.027, C.GL);
R(x - 0.005, 0.312 + oy, 0.01, '#1a1026');
}
g.line([[0.435, 0.31 + oy], [0.455, 0.31 + oy]], C.G, 1.4);

const lean = fly ? 0.14 : 0.04;
g.poly([[0.32, 0.26 + oy], [0.6, 0.26 + oy], [0.52 + lean, 0.02 + Math.max(0, oy + 0.12)], [0.4 + lean * 0.5, 0.14 + oy * 0.5]], C.RD);
g.poly([[0.34, 0.255 + oy], [0.58, 0.255 + oy], [0.51 + lean, 0.04 + Math.max(0, oy + 0.12)], [0.41 + lean * 0.5, 0.15 + oy * 0.5]], C.R);
g.rect(0.3, 0.25 + oy, 0.32, 0.03, C.W);
}


const BW = {
G: '#3a8a3a', GD: '#1e5a24', GL: '#7ac87a', // こうら
T: '#f4f0e0', TD: '#c8c0a0', // とげ・つの・つめ
S: '#f0b030', SD: '#c07a18', // はだ
W: '#f4e0a0', // おなか・口の まわり
H: '#e04020', HD: '#a02010', // かみ・まゆ
K: '#2a2a3a', KL: '#5a5a6a', // うでわ
C: '#ffd040', CD: '#c08a10', // おうかん
P: '#6a2a8a', PD: '#3e1658', // マント
V: '#9a4ae0', VL: '#e0b0ff', // 黒い 星の かけら（むらさきの 光）
F: '#ff8a2a', FL: '#ffe06a', // 口の 火
M: '#7a1a1a', // 口の 中
};



function bowserBody(g0, ox, oy, s, up, giga) {
const P = ([x, y]) => [ox + x * s, oy + y * s];
const g = {
w: g0.w, h: g0.h,
ell: (x, y, rx, ry, c) => g0.ell(ox + x * s, oy + y * s, rx * s, ry * s, c),
poly: (pts, c) => g0.poly(pts.map(P), c),
line: (pts, c, lw = 1) => g0.line(pts.map(P), c, lw * s),
rect: (x, y, w, h, c) => g0.rect(ox + x * s, oy + y * s, w * s, h * s, c),
};
const C = BW;
const k = g0.w / g0.h;
const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);

g.poly([[0.3, 0.3], [0.7, 0.3], [0.86, 0.98], [0.14, 0.98]], C.PD);
g.poly([[0.32, 0.31], [0.68, 0.31], [0.82, 0.97], [0.18, 0.97]], C.P);

g.ell(0.62, 0.56, 0.3, 0.3, C.GD);
g.ell(0.63, 0.55, 0.27, 0.27, C.G);
for (const [x, y] of [[0.6, 0.36], [0.78, 0.44], [0.86, 0.6], [0.8, 0.76], [0.66, 0.72], [0.7, 0.56]]) {
R(x, y, 0.045, C.TD);
g.poly([[x - 0.03, y], [x, y - 0.08], [x + 0.03, y]], C.T);
}
g.ell(0.63, 0.83, 0.26, 0.04, C.W);

for (const x of [0.36, 0.6]) {
g.ell(x, 0.86, 0.1, 0.1, C.SD);
g.ell(x, 0.85, 0.09, 0.09, C.S);
for (const d of [-0.05, 0, 0.05]) g.poly([[x + d - 0.015, 0.93], [x + d, 0.99], [x + d + 0.015, 0.93]], C.T);
}

g.ell(0.44, 0.62, 0.2, 0.24, C.SD);
g.ell(0.44, 0.61, 0.18, 0.22, C.W);
for (let i = 0; i < 4; i++) g.line([[0.3, 0.48 + i * 0.07], [0.58, 0.48 + i * 0.07]], C.TD, 1.6);

const gr = giga ? 0.07 : 0.04;
R(0.44, 0.44, gr * 1.6, C.V);
spark(g, 0.44, 0.44, gr, C.K, C.VL);

const armL = up ? [[0.3, 0.42], [0.16, 0.3], [0.1, 0.16]] : [[0.3, 0.42], [0.14, 0.5], [0.12, 0.64]];
const armR = up ? [[0.58, 0.42], [0.74, 0.3], [0.82, 0.18]] : [[0.58, 0.42], [0.72, 0.52], [0.74, 0.64]];
for (const pts of [armL, armR]) {
g.line(pts, C.SD, 20);
g.line(pts, C.S, 15);
const [x, y] = pts[1];
R(x, y, 0.05, C.K);
for (let i = 0; i < 4; i++) {
const a = (i / 4) * Math.PI * 2;
g.poly([[x + Math.cos(a) * 0.04, y + Math.sin(a) * 0.04 * k], [x + Math.cos(a) * 0.08, y + Math.sin(a) * 0.08 * k], [x + Math.cos(a + 0.5) * 0.045, y + Math.sin(a + 0.5) * 0.045 * k]], C.KL);
}
const [hx, hy] = pts[2];
R(hx, hy, 0.045, C.S);
for (const d of [-0.03, 0, 0.03]) g.poly([[hx + d - 0.012, hy - 0.03], [hx + d, hy - 0.075], [hx + d + 0.012, hy - 0.03]], C.T);
}

const hx = 0.42, hy = 0.22;
g.ell(hx, hy, 0.16, 0.14, C.SD);
g.ell(hx - 0.005, hy - 0.005, 0.15, 0.13, C.S);

g.ell(hx - 0.06, hy + 0.08, 0.13, up ? 0.08 : 0.06, C.W);
if (up) {
g.ell(hx - 0.07, hy + 0.1, 0.09, 0.05, C.M);
flame(g, hx - 0.2, hy + 0.12, 0.08, -0.08, -0.04, [C.F, C.FL]);
} else g.line([[hx - 0.17, hy + 0.08], [hx - 0.06, hy + 0.11], [hx + 0.04, hy + 0.09]], C.M, 2);
for (const d of [-0.14, 0.02]) g.poly([[hx + d, hy + 0.06], [hx + d + 0.02, hy + 0.11], [hx + d + 0.04, hy + 0.06]], C.T);

R(hx - 0.13, hy + 0.01, 0.025, C.SD);
for (const dx of [-0.06, 0.04]) {
g.ell(hx + dx, hy - 0.03, 0.035, 0.04, '#ffffff');
g.ell(hx + dx - 0.01, hy - 0.025, 0.015, 0.025, '#1a1026');
}
g.poly([[hx - 0.12, hy - 0.1], [hx + 0.1, hy - 0.08], [hx + 0.1, hy - 0.05], [hx - 0.11, hy - 0.06]], C.HD);

for (let i = 0; i < 4; i++) g.poly([[hx + 0.02 + i * 0.03, hy - 0.12], [hx + 0.16 + i * 0.03, hy - 0.2 + i * 0.05], [hx + 0.08 + i * 0.03, hy - 0.04]], i % 2 ? C.HD : C.H);

for (const dx of [-0.08, 0.08]) g.poly([[hx + dx - 0.03, hy - 0.11], [hx + dx + (dx < 0 ? -0.05 : 0.05), hy - 0.24], [hx + dx + 0.03, hy - 0.1]], C.T);

g.poly([[hx - 0.07, hy - 0.11], [hx - 0.08, hy - 0.2], [hx - 0.04, hy - 0.15], [hx, hy - 0.22], [hx + 0.04, hy - 0.15], [hx + 0.08, hy - 0.2], [hx + 0.07, hy - 0.11]], C.CD);
g.poly([[hx - 0.06, hy - 0.115], [hx - 0.07, hy - 0.18], [hx - 0.04, hy - 0.14], [hx, hy - 0.2], [hx + 0.04, hy - 0.14], [hx + 0.07, hy - 0.18], [hx + 0.06, hy - 0.115]], C.C);
R(hx, hy - 0.13, 0.012, C.V);
}
function bowser(g0, f) {
const g = fit(g0, 248);
const C = BW;
const giga = f >= 2;
const up = f % 2;
if (giga) {

for (const [x, y, r] of [[0.2, 0.3, 0.12], [0.84, 0.24, 0.1], [0.12, 0.7, 0.1], [0.9, 0.66, 0.12]]) g.ell(x, y, r, r, C.PD);
for (const [x, y] of [[0.1, 0.12], [0.9, 0.1], [0.06, 0.48], [0.95, 0.42]]) spark(g, x, y, 0.035, C.V, C.VL);
bowserBody(g, 0.02, 0.02, 0.96, up, true);
} else bowserBody(g, 0.18, 0.3, 0.7, up, false);
}


const AX = {
W: '#8a5a2a', WD: '#5a3a1a', // 木の 柱
M: '#c8ccd8', MD: '#7a8090', ML: '#f4f6fa', // オノの 刃
N: '#5a5a6a', // くさり
R: '#c83a3a', // 赤い ひも
};

function bridgeAxe(g0, f) {
const g = fit(g0, 36);
const C = AX;
const up = f ? 1 : 0;

g.rect(0.42, 0.3, 0.16, 0.7, C.WD);
g.rect(0.45, 0.3, 0.08, 0.7, C.W);

for (let i = 0; i < 4; i++) g.ell(0.32 - i * 0.08, 0.62 + i * 0.08, 0.05, 0.025, C.N);

g.line([[0.5, 0.36], [0.5, 0.04]], C.WD, 3);
g.poly([[0.5, 0.06], [0.94, 0.0], [0.98, 0.18], [0.92, 0.34], [0.5, 0.28]], C.MD);
g.poly([[0.52, 0.08], [0.9, 0.03], [0.94, 0.18], [0.88, 0.3], [0.52, 0.25]], C.M);
g.poly([[0.86, 0.04], [0.94, 0.18], [0.88, 0.3], [0.9, 0.16]], C.ML);
g.rect(0.44, 0.12, 0.12, 0.06, C.R);
if (up) spark(g, 0.9, 0.1, 0.1, C.ML, '#ffffff');
}

export function addC8cArt(ART) {

ART.tonkachi_bro = { size: [48, 48], pal: pal(TB), draw: tonkachiBro };
ART.buriki_koopa = { size: [44, 40], pal: pal(BK), draw: burikiKoopa };
ART.dosshiin = { size: [44, 46], pal: pal(DS), draw: dosshiin };

ART.c8_kamek = { size: [208, 224], npc: 0.6, pal: pal(KM), draw: kamek };
ART.c8_bowser = { size: [248, 240], npc: 0.6, pal: pal(BW), draw: bowser };

ART.c8_axe = { size: [36, 52], pal: pal(AX), draw: bridgeAxe };

addC8rArt(ART);
}
void bez;
