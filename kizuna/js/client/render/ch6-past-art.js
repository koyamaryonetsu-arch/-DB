


import { fit, spark } from './ch3-draw.js?v=fa5bfdad8296';


const DEER = {
B: '#8a5a3a', BL: '#b0805a', BD: '#5a3a22', // 毛
M: '#4e8a34', ML: '#86c456', // こけ
A: '#d8c8a0', AD: '#a08a64', // ツノ
E: '#1a1010', W: '#f4ecd8', // 目・白い 毛
};

function mossDeer(g0, f) {
const g = fit(g0, 64);
const C = DEER;
const k = g.w / g.h;
const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);
const dy = f ? 0.06 : 0;

for (const [x, c] of [[0.74, C.BD], [0.64, C.B], [0.38, C.BD], [0.3, C.B]]) {
g.line([[x, 0.62], [x + 0.01, 0.8], [x, 0.94]], c, 3.4);
g.ell(x, 0.95, 0.03, 0.02, C.E);
}

g.ell(0.54, 0.56, 0.27, 0.16, C.BD);
g.ell(0.54, 0.54, 0.26, 0.15, C.B);
g.ell(0.5, 0.62, 0.18, 0.06, C.BL);

for (const [x, r] of [[0.42, 0.06], [0.52, 0.07], [0.62, 0.06], [0.71, 0.05]]) g.ell(x, 0.41, r, r * 0.6, C.M);
for (const [x, r] of [[0.46, 0.03], [0.6, 0.035]]) g.ell(x, 0.39, r, r * 0.6, C.ML);

g.ell(0.8, 0.48, 0.04, 0.05, C.W);

g.poly([[0.32, 0.5], [0.24, 0.3 + dy], [0.32, 0.26 + dy], [0.4, 0.46]], C.B);
g.ell(0.24, 0.3 + dy, 0.09, 0.07, C.B);
g.poly([[0.17, 0.3 + dy], [0.07, 0.36 + dy], [0.1, 0.4 + dy], [0.2, 0.36 + dy]], C.BL);
R(0.08, 0.37 + dy, 0.02, C.E);
R(0.22, 0.28 + dy, 0.018, C.E);
g.poly([[0.28, 0.24 + dy], [0.33, 0.18 + dy], [0.31, 0.27 + dy]], C.BD);

const ax = 0.26, ay = 0.24 + dy;
const tip = f ? -0.1 : 0;
for (const s of [0, 1]) {
const x0 = ax - s * 0.04;
g.line([[x0, ay], [x0 - 0.04 + tip, ay - 0.1], [x0 - 0.1 + tip, ay - 0.16]], s ? C.AD : C.A, 2.2);
g.line([[x0 - 0.04 + tip, ay - 0.1], [x0 + 0.02 + tip, ay - 0.18]], s ? C.AD : C.A, 1.6);
g.line([[x0 - 0.07 + tip, ay - 0.13], [x0 - 0.06 + tip, ay - 0.2]], s ? C.AD : C.A, 1.2);
}
for (const [x, y] of [[0.2, 0.12], [0.27, 0.08], [0.15, 0.1]]) g.ell(x + tip, y + dy, 0.03, 0.02, C.M);
g.ell(0.24 + tip, 0.1 + dy, 0.015, 0.012, C.ML);
}


const MOTH = {
W: '#e0a040', WL: '#f4cc70', WD: '#a86a20', // はね
B: '#5a3a22', BL: '#8a6040', // 体
E: '#fff0a0', S: '#ffffff', // 目・光
};

function amberMoth(g0, f) {
const g = fit(g0, 56);
const C = MOTH;
const k = g.w / g.h;
const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);
const up = f ? -0.1 : 0;
for (const s of [-1, 1]) {

g.poly([[0.5 + s * 0.06, 0.42], [0.5 + s * 0.44, 0.14 + up], [0.5 + s * 0.48, 0.34 + up], [0.5 + s * 0.3, 0.56], [0.5 + s * 0.08, 0.54]], C.WD);
g.poly([[0.5 + s * 0.08, 0.43], [0.5 + s * 0.42, 0.18 + up], [0.5 + s * 0.45, 0.33 + up], [0.5 + s * 0.29, 0.53], [0.5 + s * 0.09, 0.52]], C.W);

g.poly([[0.5 + s * 0.06, 0.56], [0.5 + s * 0.34, 0.6 - up * 0.3], [0.5 + s * 0.3, 0.84], [0.5 + s * 0.1, 0.74]], C.WD);
g.poly([[0.5 + s * 0.08, 0.58], [0.5 + s * 0.31, 0.62 - up * 0.3], [0.5 + s * 0.28, 0.8], [0.5 + s * 0.11, 0.72]], C.WL);

R(0.5 + s * 0.27, 0.36 + up * 0.6, 0.07, C.WD);
R(0.5 + s * 0.27, 0.36 + up * 0.6, 0.05, C.WL);
g.line([[0.5 + s * 0.27, 0.36 + up * 0.6], [0.5 + s * 0.27, 0.31 + up * 0.6]], C.B, 0.8);
g.line([[0.5 + s * 0.27, 0.36 + up * 0.6], [0.5 + s * 0.3, 0.37 + up * 0.6]], C.B, 0.8);
}

g.ell(0.5, 0.56, 0.06, 0.22, C.B);
for (let i = 0; i < 3; i++) g.line([[0.45, 0.6 + i * 0.07], [0.55, 0.6 + i * 0.07]], C.BL, 0.8);

R(0.5, 0.33, 0.07, C.BL);
for (const s of [-1, 1]) {
R(0.5 + s * 0.04, 0.32, 0.022, C.E);
g.line([[0.5 + s * 0.03, 0.27], [0.5 + s * 0.1, 0.12], [0.5 + s * 0.15, 0.1]], C.B, 1);
}

spark(g, f ? 0.2 : 0.82, f ? 0.7 : 0.18, 0.035, C.E, C.S);
}


const SPROUT = {
T: '#7a5a3a', TL: '#a07a50', TD: '#4e3a24', // みき
L: '#4ea040', LL: '#86d060', LD: '#2e6a28', // 葉
N: '#c87a30', NL: '#e8a050', // 木の実
E: '#1a1208', F: '#f0e0b0', // 目・顔の あかり
};

function elderSprout(g0, f) {
const g = fit(g0, 48);
const C = SPROUT;
const k = g.w / g.h;
const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);

for (const [x, d] of [[0.34, -1], [0.46, -0.3], [0.56, 0.3], [0.68, 1]]) g.line([[x, 0.78], [x + d * 0.06, 0.9], [x + d * 0.1, 0.95]], C.TD, 2.4);

g.poly([[0.3, 0.42], [0.7, 0.42], [0.74, 0.82], [0.26, 0.82]], C.TD);
g.poly([[0.32, 0.43], [0.68, 0.43], [0.71, 0.8], [0.29, 0.8]], C.T);
for (const x of [0.38, 0.5, 0.62]) g.line([[x, 0.5], [x + 0.01, 0.76]], C.TL, 0.8);

g.ell(0.41, 0.55, 0.05, 0.05, C.E);
g.ell(0.59, 0.55, 0.05, 0.05, C.E);
R(0.42, 0.54, 0.015, C.F);
R(0.6, 0.54, 0.015, C.F);
g.ell(0.5, 0.67, 0.06, f ? 0.035 : 0.02, C.E);

for (const s of [-1, 1]) {
g.line([[0.5 + s * 0.18, 0.52], [0.5 + s * 0.34, 0.46 + (f ? -0.04 : 0.02)], [0.5 + s * 0.42, 0.38]], C.TD, 2);
g.ell(0.5 + s * 0.42, 0.36, 0.06, 0.04, C.L);
}

const sw = f ? 0.03 : -0.03;
g.ell(0.5 + sw, 0.28, 0.3, 0.14, C.LD);
g.ell(0.5 + sw, 0.25, 0.27, 0.12, C.L);
for (const [x, y] of [[0.34, 0.22], [0.5, 0.17], [0.65, 0.23]]) g.ell(x + sw, y, 0.07, 0.04, C.LL);

for (const [x, y] of [[0.4, 0.33], [0.6, 0.32]]) {
R(x + sw, y, 0.05, C.N);
R(x + sw - 0.015, y - 0.015, 0.018, C.NL);
}
g.line([[0.5 + sw, 0.12], [0.52 + sw, 0.05]], C.TD, 1.2);
}


const HARE = {
W: '#f4f2f8', WL: '#ffffff', WD: '#c8c4d8', // 毛
P: '#f0a0b8', E: '#c8304a', // 耳の 中・目
G: '#e0b040', GD: '#a07a20', GL: '#fff0b0', K: '#2a1a14', // 時計・針
V: '#4a6ab8', // チョッキ
};

function tokiHare(g0, f) {
const g = fit(g0, 40);
const C = HARE;
const k = g.w / g.h;
const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);

const s = f ? 0.08 : 0;
g.line([[0.6, 0.76], [0.72 + s, 0.9]], C.WD, 3.2);
g.line([[0.46, 0.76], [0.32 - s, 0.9]], C.WD, 3.2);
g.ell(0.74 + s, 0.92, 0.07, 0.03, C.W);
g.ell(0.3 - s, 0.92, 0.07, 0.03, C.W);

g.ell(0.54, 0.62, 0.2, 0.18, C.WD);
g.ell(0.54, 0.6, 0.19, 0.17, C.W);
g.poly([[0.42, 0.5], [0.66, 0.5], [0.68, 0.72], [0.4, 0.72]], C.V);
g.ell(0.78, 0.6, 0.06, 0.06, C.WL);

R(0.4, 0.36, 0.14, C.W);
g.ell(0.3, 0.42, 0.06, 0.05, C.WL);
R(0.24, 0.42, 0.02, C.P);
R(0.36, 0.33, 0.028, C.E);

const ear = f ? 0.06 : 0;
g.poly([[0.42, 0.24], [0.48 + ear, 0.02], [0.54 + ear, 0.04], [0.5, 0.26]], C.WD);
g.poly([[0.44, 0.24], [0.49 + ear, 0.05], [0.52 + ear, 0.06], [0.49, 0.24]], C.P);
g.poly([[0.34, 0.24], [0.34 + ear, 0.04], [0.4 + ear, 0.04], [0.42, 0.25]], C.W);

g.line([[0.4, 0.48], [0.46, 0.56]], C.GD, 1);
R(0.46, 0.64, 0.1, C.GD);
R(0.46, 0.64, 0.08, C.GL);
g.line([[0.46, 0.64], [0.46, 0.58]], C.K, 0.9);
g.line([[0.46, 0.64], [0.51, 0.66]], C.K, 0.9);
R(0.46, 0.53, 0.02, C.G);
}


const SPRITE = {
S: '#e0c07a', SL: '#f4dca0', SD: '#b0904a', SH: '#fff4d0', // 砂
E: '#3a2a10', B: '#7ad0e0', // 目・ほっぺの 光
};

function sandSprite(g0, f) {
const g = fit(g0, 36);
const C = SPRITE;
const k = g.w / g.h;
const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);

for (let i = 0; i < 4; i++) g.ell(0.5 + (i % 2 ? 0.03 : -0.03) * (f ? -1 : 1), 0.6 + i * 0.09, 0.24 - i * 0.05, 0.05, i % 2 ? C.SD : C.S);

g.ell(0.5, 0.46, 0.25, 0.2, C.SD);
g.ell(0.5, 0.44, 0.24, 0.19, C.S);
g.ell(0.42, 0.36, 0.08, 0.05, C.SL);

g.poly([[0.38, 0.3], [0.5, 0.06], [0.62, 0.3]], C.S);
g.poly([[0.44, 0.28], [0.5, 0.12], [0.54, 0.28]], C.SL);

for (const s of [-1, 1]) {
R(0.5 + s * 0.09, 0.44, 0.035, C.E);
R(0.5 + s * 0.15, 0.52, 0.03, C.B);
}
g.ell(0.5, 0.54, 0.04, 0.02, C.SD);

for (const s of [-1, 1]) g.line([[0.5 + s * 0.22, 0.46], [0.5 + s * 0.36, 0.38 + (f ? 0.06 : 0)]], C.SD, 2);

const a0 = f ? 0.8 : 0;
for (let i = 0; i < 6; i++) {
const a = a0 + (i * Math.PI) / 3;
R(0.5 + Math.cos(a) * 0.42, 0.45 + Math.sin(a) * 0.32, 0.025, i % 2 ? C.SH : C.SL);
}
}


const SCORP = {
B: '#c0904a', BL: '#e0b46a', BD: '#7a5428', // からだ
G: '#a8d8e8', GL: '#e0f4ff', S: '#f0d080', // 砂時計の ガラス・砂
E: '#c8202a', K: '#3a2410', // 目・足
};

function glassScorpion(g0, f) {
const g = fit(g0, 60);
const C = SCORP;
const k = g.w / g.h;
const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);

for (let i = 0; i < 4; i++) {
const x = 0.38 + i * 0.09;
g.line([[x, 0.66], [x - 0.04, 0.78], [x - 0.07, 0.9]], C.K, 1.6);
}

for (let i = 0; i < 4; i++) g.ell(0.42 + i * 0.1, 0.64, 0.09, 0.08, i % 2 ? C.BD : C.B);
g.ell(0.5, 0.6, 0.18, 0.04, C.BL);

const up = f ? -0.08 : 0;
const pts = [[0.78, 0.6], [0.88, 0.5], [0.9, 0.36 + up], [0.84, 0.24 + up], [0.74, 0.2 + up]];
pts.forEach(([x, y], i) => g.ell(x, y, 0.055 - i * 0.004, 0.06 - i * 0.004, i % 2 ? C.BD : C.B));

const [hx, hy] = [0.66, 0.16 + up];
g.poly([[hx - 0.05, hy - 0.08], [hx + 0.05, hy - 0.08], [hx, hy]], C.G);
g.poly([[hx - 0.05, hy + 0.08], [hx + 0.05, hy + 0.08], [hx, hy]], C.G);
g.poly([[hx - 0.03, hy + 0.07], [hx + 0.03, hy + 0.07], [hx, hy + 0.02]], C.S);
g.line([[hx - 0.06, hy - 0.09], [hx + 0.06, hy - 0.09]], C.BD, 1.4);
g.line([[hx - 0.06, hy + 0.09], [hx + 0.06, hy + 0.09]], C.BD, 1.4);
g.ell(hx - 0.02, hy - 0.05, 0.012, 0.02, C.GL);

g.ell(0.28, 0.62, 0.09, 0.08, C.B);
R(0.24, 0.58, 0.018, C.E);
R(0.3, 0.57, 0.018, C.E);

const op = f ? 0.05 : 0.01;
for (const [y0, c] of [[0.56, C.B], [0.68, C.BD]]) {
g.line([[0.24, y0], [0.14, y0 - 0.06]], c, 2.4);
g.poly([[0.14, y0 - 0.06], [0.03, y0 - 0.12 - op], [0.06, y0 - 0.05]], c);
g.poly([[0.14, y0 - 0.06], [0.03, y0 + 0.01 + op], [0.07, y0 - 0.05]], c);
}
}


const GOLEM = {
S: '#c8a868', SL: '#e4c88a', SD: '#8a6e3e', SDD: '#5a4626', // 砂の 体
E: '#80e8ff', G: '#a8d8e8', // 目・ガラスの かざり
};

function sandGolem(g0, f) {
const g = fit(g0, 60);
const C = GOLEM;
const k = g.w / g.h;
const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);

for (const s of [-1, 1]) {
g.poly([[0.5 + s * 0.06, 0.76], [0.5 + s * 0.24, 0.76], [0.5 + s * 0.28, 0.96], [0.5 + s * 0.02, 0.96]], C.SD);
g.ell(0.5 + s * 0.15, 0.95, 0.15, 0.03, C.SDD);
}

g.ell(0.5, 0.56, 0.3, 0.24, C.SD);
g.ell(0.5, 0.54, 0.28, 0.22, C.S);
g.ell(0.42, 0.46, 0.1, 0.06, C.SL);

g.poly([[0.44, 0.5], [0.56, 0.5], [0.5, 0.58]], C.G);
g.poly([[0.44, 0.66], [0.56, 0.66], [0.5, 0.58]], C.G);
g.poly([[0.47, 0.65], [0.53, 0.65], [0.5, 0.6]], C.SL);

g.line([[0.24, 0.5], [0.14, 0.66], [0.12, 0.78]], C.SD, 5);
g.ell(0.12, 0.8, 0.08, 0.07, C.SD);
const [fx, fy] = f ? [0.9, 0.18] : [0.88, 0.8];
g.line([[0.76, 0.5], [0.86, f ? 0.36 : 0.66], [fx, fy + (f ? 0.06 : -0.02)]], C.SD, 5);
g.ell(fx, fy, 0.08, 0.07, C.S);

for (let i = 0; i < 3; i++) R(fx - 0.02 + i * 0.02, fy + 0.1 + i * 0.05, 0.012, C.SL);

g.ell(0.5, 0.25, 0.14, 0.11, C.SD);
g.ell(0.5, 0.24, 0.13, 0.1, C.S);
g.rect(0.4, 0.22, 0.2, 0.04, C.SDD);
for (const s of [-1, 1]) R(0.5 + s * 0.05, 0.24, 0.02, C.E);
}


const BEETLE = {
B: '#3a5a7a', BL: '#5a82a8', BD: '#223a52', // こうら
G: '#c8a040', GL: '#f0d070', GD: '#8a6a20', // 歯車
E: '#ff7040', K: '#1a2430', // 目・足
};

function gear(g, x, y, r, n, a, c, cIn, cHole) {
const k = g.w / g.h;
const pts = [];
for (let i = 0; i < n * 2; i++) {
const t = a + (i * Math.PI) / n;
const rr = i % 2 ? r * 0.8 : r;
pts.push([x + Math.cos(t) * rr, y + Math.sin(t) * rr * k]);
}
g.poly(pts, c);
g.ell(x, y, r * 0.62, r * 0.62 * k, cIn);
g.ell(x, y, r * 0.24, r * 0.24 * k, cHole);
}

function gearBeetle(g0, f) {
const g = fit(g0, 56);
const C = BEETLE;

for (let i = 0; i < 3; i++) {
const x = 0.36 + i * 0.14;
g.line([[x, 0.66], [x - 0.04, 0.82], [x - 0.08, 0.9]], C.K, 1.8);
}

g.ell(0.56, 0.56, 0.3, 0.2, C.BD);
g.ell(0.56, 0.54, 0.28, 0.18, C.B);
g.line([[0.56, 0.38], [0.56, 0.72]], C.BD, 1);
g.ell(0.48, 0.46, 0.1, 0.05, C.BL);

gear(g, 0.62, 0.36, 0.14, 8, f ? 0.4 : 0, C.GD, C.G, C.GD);
gear(g, 0.78, 0.46, 0.08, 6, f ? -0.5 : 0, C.GD, C.GL, C.GD);

g.ell(0.27, 0.58, 0.1, 0.09, C.BD);
const up = f ? -0.08 : 0;
g.poly([[0.24, 0.52], [0.08, 0.36 + up], [0.06, 0.28 + up], [0.12, 0.34 + up], [0.26, 0.48]], C.B);
gear(g, 0.08, 0.3 + up, 0.05, 6, f ? 0.6 : 0, C.GD, C.G, C.GD);
g.ell(0.22, 0.58, 0.022, 0.03, C.E);
}


const SENT = {
S: '#9a9a8a', SL: '#c4c4b0', SD: '#5e5e52', SDD: '#3a3a32', // 石
M: '#5a8a4a', E: '#80f0ff', // こけ・目
W: '#a08a5a', WD: '#6a5a3a', T: '#d8e0e8', // やりの え・先
};

function ruinSentinel(g0, f) {
const g = fit(g0, 56);
const C = SENT;
const k = g.w / g.h;
const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);

for (const s of [-1, 1]) g.rect(0.5 + s * 0.1 - 0.07, 0.78, 0.14, 0.18, s < 0 ? C.SDD : C.SD);

g.poly([[0.3, 0.4], [0.7, 0.4], [0.66, 0.8], [0.34, 0.8]], C.SDD);
g.poly([[0.32, 0.41], [0.68, 0.41], [0.64, 0.78], [0.36, 0.78]], C.S);
for (const y of [0.52, 0.64]) g.line([[0.34, y], [0.66, y]], C.SD, 1);

R(0.5, 0.58, 0.07, C.SD);
R(0.5, 0.58, 0.05, C.SL);
g.line([[0.5, 0.58], [0.5, 0.54]], C.SDD, 0.8);
g.line([[0.5, 0.58], [0.53, 0.6]], C.SDD, 0.8);

for (const [x, y] of [[0.36, 0.42], [0.64, 0.7], [0.4, 0.76]]) g.ell(x, y, 0.04, 0.02, C.M);

const d = f ? -0.05 : 0;
const sy = f ? 0.56 : 0.6;
g.line([[0.66, 0.46], [0.74, 0.58]], C.SD, 4);
g.line([[0.34, 0.46], [0.26 + d, 0.56]], C.SD, 4);
g.line([[0.86 + d, sy], [0.16 + d, sy]], C.WD, 2.4);
g.line([[0.86 + d, sy], [0.18 + d, sy]], C.W, 1.2);
g.poly([[0.16 + d, sy - 0.04], [0.05 + d, sy], [0.16 + d, sy + 0.04]], C.T);

g.poly([[0.38, 0.38], [0.4, 0.2], [0.5, 0.12], [0.6, 0.2], [0.62, 0.38]], C.SDD);
g.poly([[0.4, 0.37], [0.42, 0.21], [0.5, 0.14], [0.58, 0.21], [0.6, 0.37]], C.S);
g.rect(0.42, 0.26, 0.16, 0.04, C.SDD);
for (const s of [-1, 1]) R(0.5 + s * 0.04, 0.28, 0.016, C.E);
}


const BAT = {
B: '#4a3a6a', BL: '#6a5a90', BD: '#2a2040', // 体・つばさ
G: '#d0a040', GL: '#f0d070', // ふりこ
E: '#ffe040', F: '#f4f0ff', // 目・キバ
};

function pendulumBat(g0, f) {
const g = fit(g0, 52);
const C = BAT;
const k = g.w / g.h;
const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);
const sw = f ? 0.06 : -0.06;
const dn = f ? 0.08 : 0;

g.line([[0.5, 0.56], [0.5 + sw * 2, 0.84]], C.G, 1.2);
R(0.5 + sw * 2, 0.88, 0.06, C.G);
R(0.5 + sw * 2, 0.88, 0.035, C.GL);

for (const s of [-1, 1]) {
g.poly([[0.5 + s * 0.08, 0.36], [0.5 + s * 0.48, 0.18 + dn], [0.5 + s * 0.44, 0.38 + dn], [0.5 + s * 0.36, 0.34 + dn], [0.5 + s * 0.3, 0.5 + dn * 0.5], [0.5 + s * 0.22, 0.44], [0.5 + s * 0.12, 0.54]], C.BD);
g.poly([[0.5 + s * 0.1, 0.38], [0.5 + s * 0.44, 0.22 + dn], [0.5 + s * 0.41, 0.34 + dn], [0.5 + s * 0.3, 0.44 + dn * 0.5], [0.5 + s * 0.12, 0.5]], C.B);
}

g.ell(0.5, 0.42, 0.11, 0.16, C.B);
R(0.5, 0.28, 0.1, C.BL);
for (const s of [-1, 1]) {
g.poly([[0.5 + s * 0.04, 0.22], [0.5 + s * 0.1, 0.06], [0.5 + s * 0.12, 0.22]], C.BL);
R(0.5 + s * 0.04, 0.28, 0.022, C.E);
}
g.poly([[0.46, 0.34], [0.48, 0.39], [0.5, 0.34]], C.F);
g.poly([[0.5, 0.34], [0.52, 0.39], [0.54, 0.34]], C.F);
}


const KNIGHT = {
A: '#a8b0c0', AL: '#d8e0ec', AD: '#6a7080', ADD: '#3e4250', // 銀の よろい
G: '#d0a040', GL: '#f0d070', // 金の 歯車
E: '#80f0ff', K: '#2a2e3a', R: '#4a6ab8', // 目・針・マント
};

function chronoKnight(g0, f) {
const g = fit(g0, 58);
const C = KNIGHT;
const k = g.w / g.h;
const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);

g.poly([[0.38, 0.32], [0.7, 0.32], [0.8, 0.86], [0.32, 0.86]], C.R);

for (const s of [-1, 1]) g.rect(0.5 + s * 0.09 - 0.06, 0.74, 0.12, 0.22, s < 0 ? C.ADD : C.AD);

g.poly([[0.32, 0.36], [0.68, 0.36], [0.64, 0.76], [0.36, 0.76]], C.ADD);
g.poly([[0.34, 0.37], [0.66, 0.37], [0.62, 0.74], [0.38, 0.74]], C.A);

R(0.5, 0.54, 0.11, C.AD);
R(0.5, 0.54, 0.09, C.AL);
for (let i = 0; i < 12; i++) {
const a = (i * Math.PI) / 6;
R(0.5 + Math.cos(a) * 0.075, 0.54 + Math.sin(a) * 0.075 * k, 0.008, C.K);
}
g.line([[0.5, 0.54], [0.5, f ? 0.48 : 0.47]], C.K, 1);
g.line([[0.5, 0.54], [f ? 0.45 : 0.55, 0.56]], C.K, 1);

for (const s of [-1, 1]) gear(g, 0.5 + s * 0.2, 0.36, 0.07, 8, f ? 0.4 : 0, C.G, C.GL, C.AD);

g.line([[0.32, 0.42], [0.22, 0.56]], C.AD, 3.6);
if (f) {
g.line([[0.22, 0.56], [0.12, 0.06]], C.K, 2.4);
g.poly([[0.12, 0.06], [0.08, 0.16], [0.16, 0.15]], C.G);
} else {
g.line([[0.22, 0.56], [0.02, 0.76]], C.K, 2.4);
g.poly([[0.02, 0.76], [0.1, 0.74], [0.06, 0.68]], C.G);
}
R(0.22, 0.56, 0.03, C.GL);

g.poly([[0.4, 0.34], [0.42, 0.14], [0.5, 0.08], [0.58, 0.14], [0.6, 0.34]], C.ADD);
g.poly([[0.42, 0.33], [0.44, 0.15], [0.5, 0.1], [0.56, 0.15], [0.58, 0.33]], C.A);
g.rect(0.43, 0.22, 0.14, 0.04, C.ADD);
for (const s of [-1, 1]) R(0.5 + s * 0.035, 0.24, 0.014, C.E);
g.line([[0.5, 0.08], [0.5, 0.02]], C.G, 1.4);
}


const GHOST = {
W: '#c8d8f0', WL: '#eef4ff', WD: '#8aa0c8', // すきとおった 体
C: '#d0a040', CL: '#f8f0d0', K: '#2a2440', E: '#3a3a8a', // 時計・針・目
};

function rewindGhost(g0, f) {
const g = fit(g0, 44);
const C = GHOST;
const k = g.w / g.h;
const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);

const sw = f ? 0.06 : -0.06;
g.poly([[0.28, 0.5], [0.72, 0.5], [0.66 + sw, 0.82], [0.54 + sw * 1.5, 0.96], [0.46, 0.78], [0.36, 0.84 - sw], [0.3, 0.7]], C.WD);
g.poly([[0.3, 0.5], [0.7, 0.5], [0.64 + sw, 0.78], [0.54 + sw * 1.5, 0.9], [0.46, 0.74], [0.36, 0.78 - sw], [0.32, 0.66]], C.W);

g.ell(0.5, 0.32, 0.24, 0.24, C.WD);
g.ell(0.5, 0.3, 0.23, 0.23, C.W);
g.ell(0.42, 0.22, 0.08, 0.05, C.WL);
for (const s of [-1, 1]) g.ell(0.5 + s * 0.09, 0.3, 0.04, 0.06, C.E);
g.ell(0.5, 0.42, 0.05, 0.03, C.E);

R(0.5, 0.6, 0.15, C.C);
R(0.5, 0.6, 0.12, C.CL);
const a = f ? -2.2 : -1.2;
g.line([[0.5, 0.6], [0.5 + Math.cos(a) * 0.1, 0.6 + Math.sin(a) * 0.1 * k]], C.K, 1.2);
g.line([[0.5, 0.6], [0.5 + Math.cos(a * 2.6) * 0.07, 0.6 + Math.sin(a * 2.6) * 0.07 * k]], C.K, 1);

for (const s of [-1, 1]) g.line([[0.5 + s * 0.2, 0.46], [0.5 + s * 0.16, 0.58]], C.WD, 2.4);

g.line([[0.84, 0.2], [0.9, 0.3], [0.84, 0.4]], C.C, 1);
g.poly([[0.84, 0.4], [0.8, 0.36], [0.86, 0.35]], C.C);
}


const SPIDER = {
B: '#5a4a3a', BL: '#8a7258', BD: '#33281e', // 体・足
D: '#f0e8d0', DD: '#c8b894', K: '#2a1a10', // 文字ばん・針
E: '#ff5050', S: '#d8e8f0', // 目・糸
};

function clockSpider(g0, f) {
const g = fit(g0, 60);
const C = SPIDER;
const k = g.w / g.h;
const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);

g.line([[0.6, 0.0], [0.6, 0.28]], C.S, 0.8);

for (const s of [-1, 1]) {
for (let i = 0; i < 4; i++) {
const lift = f && i === 0 ? -0.14 : 0;
const x0 = 0.6 + s * 0.1, y0 = 0.52 + i * 0.04;
g.line([[x0, y0], [x0 + s * (0.14 + i * 0.02), y0 - 0.14 + lift], [x0 + s * (0.2 + i * 0.02), y0 + 0.3 + lift * 0.5]], i % 2 ? C.BD : C.B, 1.8);
}
}

R(0.62, 0.52, 0.2, C.BD);
R(0.62, 0.52, 0.17, C.D);
for (let i = 0; i < 12; i++) {
const a = (i * Math.PI) / 6;
R(0.62 + Math.cos(a) * 0.14, 0.52 + Math.sin(a) * 0.14 * k, i % 3 ? 0.008 : 0.014, C.DD);
}
g.line([[0.62, 0.52], [0.62, 0.42]], C.K, 1.2);
const a = f ? 0.4 : -0.6;
g.line([[0.62, 0.52], [0.62 + Math.cos(a) * 0.13, 0.52 + Math.sin(a) * 0.13 * k]], C.E, 0.8);

R(0.34, 0.6, 0.1, C.B);
for (const [x, y] of [[0.29, 0.57], [0.35, 0.55], [0.31, 0.63], [0.37, 0.61]]) R(x, y, 0.018, C.E);
g.ell(0.27, 0.68, 0.02, 0.04, C.BL);
g.ell(0.33, 0.69, 0.02, 0.04, C.BL);
}


const SC = {
G: '#a8d8e8', GL: '#e0f6ff', GD: '#6a9ab0', // ガラス
S: '#e8c070', SL: '#fff0b8', SD: '#b08a3a', // 砂
F: '#8a5a2a', FL: '#c08a4a', FD: '#4e3018', // 木の わく
M: '#d0a040', ML: '#f8e080', // 金の かざり
E: '#ff4a3a', EL: '#ffd0a0', K: '#2a1a10', // 目・口
};


function sandClock(g0, f) {
const g = fit(g0, 100);
const C = SC;
const k = g.w / g.h;
const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);

g.ell(0.5, 0.95, 0.4, 0.045, C.SD);
g.ell(0.5, 0.93, 0.3, 0.035, C.S);

const sw = f ? 0.12 : -0.08;
g.line([[0.5, 0.8], [0.5 + sw, 0.94]], C.M, 2);
R(0.5 + sw, 0.95, 0.04, C.M);
R(0.5 + sw, 0.95, 0.022, C.ML);

for (const s of [-1, 1]) {
const hy = f ? 0.12 : 0.62;
const ex = 0.5 + s * 0.4, mx = 0.5 + s * 0.35;
g.line([[0.5 + s * 0.24, 0.48], [mx, f ? 0.34 : 0.54], [ex, hy]], C.SD, 9);
g.line([[0.5 + s * 0.24, 0.48], [mx, f ? 0.34 : 0.54], [ex, hy]], C.S, 6);

for (let i = -1; i <= 1; i++) g.line([[ex, hy], [ex + s * 0.04 + i * 0.03, hy + (f ? -0.06 : 0.07)]], C.SD, 3);
for (let i = 0; i < 3; i++) R(ex + s * 0.01 * i, hy + 0.08 + i * 0.05 * (f ? 1 : 0.6), 0.008, C.SL);
}

g.rect(0.18, 0.06, 0.64, 0.06, C.FD);
g.rect(0.19, 0.065, 0.62, 0.045, C.F);
g.rect(0.18, 0.78, 0.64, 0.06, C.FD);
g.rect(0.19, 0.785, 0.62, 0.045, C.F);
for (const x of [0.21, 0.77]) {
g.rect(x, 0.1, 0.03, 0.7, C.FD);
g.rect(x + 0.005, 0.1, 0.018, 0.7, C.FL);
}
for (const x of [0.2, 0.8]) for (const y of [0.09, 0.81]) R(x, y, 0.025, C.M);

g.poly([[0.28, 0.12], [0.72, 0.12], [0.7, 0.3], [0.54, 0.44], [0.46, 0.44], [0.3, 0.3]], C.GD);
g.poly([[0.3, 0.13], [0.7, 0.13], [0.68, 0.29], [0.53, 0.43], [0.47, 0.43], [0.32, 0.29]], C.G);
g.poly([[0.46, 0.44], [0.54, 0.44], [0.7, 0.58], [0.72, 0.78], [0.28, 0.78], [0.3, 0.58]], C.GD);
g.poly([[0.47, 0.45], [0.53, 0.45], [0.68, 0.59], [0.7, 0.77], [0.3, 0.77], [0.32, 0.59]], C.G);

const top = f ? 0.24 : 0.2;
g.poly([[0.33, top], [0.67, top], [0.53, 0.42], [0.47, 0.42]], C.S);
g.poly([[0.36, top + 0.01], [0.5, top + 0.01], [0.49, 0.36]], C.SL);

g.line([[0.5, 0.42], [0.5, f ? 0.66 : 0.62]], C.S, f ? 2.4 : 1.2);

const pile = f ? 0.6 : 0.64;
g.poly([[0.31, 0.77], [0.69, 0.77], [0.62, pile + 0.06], [0.5, pile], [0.38, pile + 0.06]], C.SD);
g.poly([[0.34, 0.76], [0.66, 0.76], [0.6, pile + 0.07], [0.5, pile + 0.02], [0.4, pile + 0.07]], C.S);

for (const s of [-1, 1]) {
g.poly([[0.5 + s * 0.04, 0.2], [0.5 + s * 0.14, 0.18], [0.5 + s * 0.12, 0.24], [0.5 + s * 0.05, 0.24]], C.K);
R(0.5 + s * 0.09, 0.215, f ? 0.022 : 0.016, f ? C.EL : C.E);
}
g.ell(0.5, 0.31, 0.06, f ? 0.03 : 0.015, C.K);

g.ell(0.36, 0.2, 0.02, 0.05, C.GL);
g.ell(0.36, 0.66, 0.02, 0.05, C.GL);

g.rect(0.44, 0.43, 0.12, 0.025, C.M);
spark(g, f ? 0.88 : 0.12, f ? 0.06 : 0.36, 0.03, C.ML, C.GL);
}


const GD = {
I: '#6a7a8a', IL: '#9aaabb', ID: '#3e4a56', IDD: '#232b33', // 鉄の 体
B: '#c08a3a', BL: '#e8b860', BD: '#7a5420', // 真ちゅうの 歯車
E: '#ff6a2a', EL: '#ffe0a0', // 目
K: '#2a1a10', W: '#f0e8d0', R: '#c83a2a', // 針・文字ばん・赤い ランプ
};


function geardon(g0, f) {
const g = fit(g0, 124);
const C = GD;
const k = g.w / g.h;
const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);

const ka = f ? 0.6 : 0;
g.line([[0.5, 0.2], [0.5, 0.06]], C.ID, 5);
for (const s of [-1, 1]) {
const ex = 0.5 + s * Math.cos(ka) * 0.12, ey = 0.075 + s * Math.sin(ka) * 0.03;
g.ell(ex, ey, 0.06 * Math.max(0.4, Math.cos(ka)), 0.045, C.BD);
g.ell(ex, ey, 0.04 * Math.max(0.4, Math.cos(ka)), 0.03, C.B);
}

for (const s of [-1, 1]) {
g.rect(0.5 + s * 0.13 - 0.08, 0.74, 0.16, 0.2, C.IDD);
g.rect(0.5 + s * 0.13 - 0.07, 0.74, 0.14, 0.18, C.ID);
g.rect(0.5 + s * 0.13 - 0.1, 0.92, 0.2, 0.05, C.IDD);
gear(g, 0.5 + s * 0.13, 0.8, 0.05, 8, f ? 0.3 : 0, C.BD, C.B, C.IDD);
}

g.poly([[0.24, 0.28], [0.76, 0.28], [0.72, 0.76], [0.28, 0.76]], C.IDD);
g.poly([[0.26, 0.29], [0.74, 0.29], [0.7, 0.74], [0.3, 0.74]], C.I);
g.poly([[0.28, 0.3], [0.5, 0.3], [0.48, 0.5], [0.3, 0.5]], C.IL);
for (const [x, y] of [[0.3, 0.32], [0.7, 0.32], [0.32, 0.72], [0.68, 0.72]]) R(x, y, 0.012, C.IDD);

gear(g, 0.5, 0.52, 0.17, 12, f ? 0.26 : 0, C.BD, C.B, C.BD);
R(0.5, 0.52, 0.1, C.W);
for (let i = 0; i < 12; i++) {
const a = (i * Math.PI) / 6;
R(0.5 + Math.cos(a) * 0.085, 0.52 + Math.sin(a) * 0.085 * k, 0.006, C.K);
}
const hand = f ? -0.4 : -1.57;
g.line([[0.5, 0.52], [0.5 + Math.cos(hand) * 0.08, 0.52 + Math.sin(hand) * 0.08 * k]], C.K, 2);
g.line([[0.5, 0.52], [0.5 + Math.cos(hand + 2.2) * 0.05, 0.52 + Math.sin(hand + 2.2) * 0.05 * k]], C.R, 1.6);
R(0.5, 0.52, 0.015, C.BL);

for (const s of [-1, 1]) gear(g, 0.5 + s * 0.28, 0.3, 0.09, 10, (f ? 0.4 : 0) * s, C.BD, C.BL, C.ID);

g.line([[0.22, 0.36], [0.12, 0.54], [0.1, 0.7]], C.IDD, 10);
g.line([[0.22, 0.36], [0.12, 0.54], [0.1, 0.7]], C.ID, 7);
g.ell(0.1, 0.74, 0.07, 0.06, C.IDD);
g.ell(0.1, 0.73, 0.06, 0.05, C.IL);
const [hx, hy] = f ? [0.88, 0.1] : [0.9, 0.7];
g.line([[0.78, 0.36], [0.88, f ? 0.26 : 0.54], [hx, hy + (f ? 0.05 : 0)]], C.IDD, 10);
g.line([[0.78, 0.36], [0.88, f ? 0.26 : 0.54], [hx, hy + (f ? 0.05 : 0)]], C.ID, 7);
g.ell(hx, hy, 0.07, 0.06, C.IDD);
g.ell(hx, hy - 0.005, 0.06, 0.05, C.IL);

for (let i = 0; i < 3; i++) g.line([[0.14 - i * 0.008, 0.48 + i * 0.05], [0.2 - i * 0.008, 0.5 + i * 0.05]], C.B, 1.6);

g.rect(0.39, 0.12, 0.22, 0.16, C.IDD);
g.rect(0.4, 0.13, 0.2, 0.14, C.I);
g.rect(0.42, 0.18, 0.16, 0.05, C.IDD);
for (const s of [-1, 1]) R(0.5 + s * 0.045, 0.205, f ? 0.022 : 0.016, f ? C.EL : C.E);
R(0.5, 0.12, 0.02, C.R);
for (let i = 0; i < 3; i++) g.rect(0.44 + i * 0.045, 0.245, 0.025, 0.015, C.ID);

if (f) for (const [x, y, r] of [[0.32, 0.18, 0.03], [0.27, 0.12, 0.022], [0.7, 0.16, 0.026]]) R(x, y, r, C.W);
}

export function addPastArt(ART) {

ART.moss_deer = { size: [64, 60], pal: Object.values(DEER), draw: mossDeer };
ART.amber_moth = { size: [56, 46], pal: Object.values(MOTH), draw: amberMoth };
ART.elder_sprout = { size: [48, 56], pal: Object.values(SPROUT), draw: elderSprout };
ART.toki_hare = { size: [40, 46], pal: Object.values(HARE), draw: tokiHare };

ART.sand_sprite = { size: [36, 44], pal: Object.values(SPRITE), draw: sandSprite };
ART.glass_scorpion = { size: [60, 44], pal: Object.values(SCORP), draw: glassScorpion };
ART.sand_golem = { size: [60, 70], pal: Object.values(GOLEM), draw: sandGolem };

ART.gear_beetle = { size: [56, 44], pal: Object.values(BEETLE), draw: gearBeetle };
ART.ruin_sentinel = { size: [56, 72], pal: Object.values(SENT), draw: ruinSentinel };
ART.pendulum_bat = { size: [52, 42], pal: Object.values(BAT), draw: pendulumBat };
ART.chrono_knight = { size: [58, 72], pal: Object.values(KNIGHT), draw: chronoKnight };
ART.rewind_ghost = { size: [44, 54], pal: Object.values(GHOST), draw: rewindGhost, fade: [[0, 1], [0.6, 0.95], [1, 0.55]] };
ART.clock_spider = { size: [60, 46], pal: Object.values(SPIDER), draw: clockSpider };

ART.sand_clock = { size: [100, 112], npc: 0.6, pal: Object.values(SC), draw: sandClock };
ART.geardon = { size: [124, 112], npc: 0.6, pal: Object.values(GD), draw: geardon };
}
