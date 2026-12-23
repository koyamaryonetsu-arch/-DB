







import { fit, spark, bez } from './ch3-draw.js?v=920969a41edb';

import { addC9aArt } from './c9a-art.js?v=920969a41edb';

const EYE = ['#ffffff', '#1a1026'];
const pal = (P) => [...new Set([...Object.values(P), ...EYE])];


function clockFace(g, x, y, r, face, rim, hand, t = 0) {
const k = g.w / g.h;
g.ell(x, y, r, r * k, rim);
g.ell(x, y, r * 0.84, r * 0.84 * k, face);
for (let i = 0; i < 12; i++) {
const a = (i / 12) * Math.PI * 2;
const r0 = i % 3 ? 0.7 : 0.58;
g.line([[x + Math.cos(a) * r * r0, y + Math.sin(a) * r * r0 * k], [x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78 * k]], rim, 0.7);
}
const a1 = -Math.PI / 2 + t, a2 = -Math.PI / 2 + t * 4 + 1.2;
g.line([[x, y], [x + Math.cos(a1) * r * 0.45, y + Math.sin(a1) * r * 0.45 * k]], hand, 1.2);
g.line([[x, y], [x + Math.cos(a2) * r * 0.65, y + Math.sin(a2) * r * 0.65 * k]], hand, 0.8);
g.ell(x, y, r * 0.08, r * 0.08 * k, hand);
}


const TM = {
B: '#6a5a8a', BD: '#3e3458', BL: '#9a8ac0', // 体（もふもふ）
W: '#c8b8e8', WD: '#8a78b0', // はね
F: '#fff4d8', R: '#c89a4a', H: '#3a2a4a', // 文字ばん
P: '#ffe8a0', // りんぷん
E: '#ffe060', // 目
};
function tokiMoth(g0, f) {
const g = fit(g0, 48);
const C = TM;
const k = g.w / g.h;
const up = f ? 1 : 0;
const lift = up ? -0.06 : 0;

for (const s of [-1, 1]) {
const x = 0.5 + s * 0.24;
g.ell(x, 0.68, 0.14, 0.13, C.WD);
g.ell(x, 0.67, 0.12, 0.11, C.W);
}

for (const s of [-1, 1]) {
const x = 0.5 + s * 0.27;
g.ell(x, 0.36 + lift, 0.24, 0.24 * k, C.WD);
g.ell(x, 0.36 + lift, 0.22, 0.22 * k, C.W);
clockFace(g, x, 0.36 + lift, 0.15, C.F, C.R, C.H, s * 0.8 + up);
}

g.ell(0.5, 0.56, 0.08, 0.26, C.BD);
g.ell(0.5, 0.55, 0.065, 0.24, C.B);
for (let i = 0; i < 4; i++) g.line([[0.44, 0.5 + i * 0.07], [0.56, 0.5 + i * 0.07]], C.BD, 0.8);
g.ell(0.5, 0.42, 0.04, 0.03, C.BL);

g.ell(0.5, 0.26, 0.08, 0.07, C.BD);
g.ell(0.5, 0.255, 0.07, 0.06, C.B);
for (const s of [-1, 1]) {
g.ell(0.5 + s * 0.035, 0.25, 0.022, 0.03, '#ffe060');
g.ell(0.5 + s * 0.035, 0.255, 0.01, 0.016, '#1a1026');
g.line(bez([[0.5 + s * 0.03, 0.2], [0.5 + s * 0.1, 0.06], [0.5 + s * 0.2, 0.08]], 6), C.BD, 1);
g.ell(0.5 + s * 0.2, 0.08, 0.02, 0.02 * k, C.BL);
}

if (up) for (const [x, y] of [[0.14, 0.8], [0.3, 0.9], [0.7, 0.88], [0.86, 0.78], [0.5, 0.95]]) spark(g, x, y, 0.035, C.P, '#ffffff');
}


const CW = {
G: '#4a9a5a', GD: '#2a6a3a', GL: '#8ad08a', // 体
Y: '#e8e0a0', // おなか
T: '#ffffff', M: '#a83a3a', // 歯・口
C: '#f0d070', CD: '#a87a20', F: '#fff8e0', // とけい
N: '#3a2a1a', E: '#ffe060', // とけいの 針・目
};
function chikutakuWani(g0, f) {
const g = fit(g0, 56);
const C = CW;
const k = g.w / g.h;
const up = f ? 1 : 0;

g.poly([[0.62, 0.62], [0.98, 0.5], [0.96, 0.6], [0.66, 0.76]], C.GD);
for (let i = 0; i < 4; i++) g.poly([[0.68 + i * 0.07, 0.6 - i * 0.025], [0.7 + i * 0.07, 0.52 - i * 0.025], [0.73 + i * 0.07, 0.59 - i * 0.025]], C.GD);

for (const x of [0.32, 0.56]) {
g.rect(x - 0.04, 0.78, 0.08, 0.14, C.GD);
g.ell(x, 0.92, 0.07, 0.05, C.G);
}

g.ell(0.48, 0.64, 0.22, 0.18, C.GD);
g.ell(0.48, 0.62, 0.2, 0.16, C.G);
for (let i = 0; i < 5; i++) g.ell(0.34 + i * 0.07, 0.48, 0.03, 0.03 * k, C.GL);
g.ell(0.46, 0.72, 0.16, 0.08, C.Y);

clockFace(g, 0.47, 0.67, 0.08, C.F, C.CD, '#3a2a1a', up * 1.5);
g.rect(0.455, 0.56, 0.03, 0.02, C.CD);

const jaw = up ? 0.12 : 0.03;
g.poly([[0.32, 0.52], [0.02, 0.56 + jaw], [0.02, 0.6 + jaw], [0.32, 0.66]], C.GD);
g.poly([[0.32, 0.5], [0.02, 0.5], [0.0, 0.56], [0.32, 0.58]], C.G);
if (up) g.poly([[0.3, 0.57], [0.04, 0.565], [0.04, 0.58 + jaw], [0.3, 0.64]], C.M);
for (let i = 0; i < 6; i++) {
const x = 0.05 + i * 0.045;
g.poly([[x, 0.56], [x + 0.015, 0.6], [x + 0.03, 0.56]], C.T);
g.poly([[x, 0.57 + jaw], [x + 0.015, 0.53 + jaw], [x + 0.03, 0.57 + jaw]], C.T);
}

g.ell(0.27, 0.44, 0.05, 0.06, C.GD);
g.ell(0.27, 0.44, 0.035, 0.045, '#ffe060');
g.ell(0.27, 0.445, 0.01, 0.035, '#1a1026');
g.ell(0.05, 0.5, 0.012, 0.015, C.GD);

if (up) for (const [x, y] of [[0.62, 0.36], [0.7, 0.28]]) spark(g, x, y, 0.04, C.C, '#ffffff');
}


const SK = {
A: '#a8a090', AD: '#6a6458', AL: '#e0dccc', // よろい
G: '#c8e8f0', GD: '#7aa8b8', // ガラス
S: '#e8c070', SD: '#b08a40', // すな
V: '#1a1420', E: '#ff9a4a', // かぶとの 中・目
B: '#c89a50', BD: '#8a6a30', // すなの 剣
P: '#7a3a8a', // マント
};
function sandKnight(g0, f) {
const g = fit(g0, 44);
const C = SK;
const up = f ? 1 : 0;

g.poly([[0.34, 0.26], [0.66, 0.26], [0.8, 0.9], [0.2, 0.9]], C.P);

for (const x of [0.4, 0.6]) {
g.rect(x - 0.05, 0.78, 0.1, 0.16, C.AD);
g.rect(x - 0.045, 0.78, 0.08, 0.14, C.A);
}

g.rect(0.3, 0.3, 0.4, 0.04, C.AD);
g.rect(0.3, 0.74, 0.4, 0.05, C.AD);
g.poly([[0.33, 0.34], [0.67, 0.34], [0.52, 0.54], [0.48, 0.54]], C.GD);
g.poly([[0.35, 0.35], [0.65, 0.35], [0.51, 0.53], [0.49, 0.53]], C.G);
g.poly([[0.48, 0.54], [0.52, 0.54], [0.67, 0.74], [0.33, 0.74]], C.GD);
g.poly([[0.49, 0.55], [0.51, 0.55], [0.65, 0.73], [0.35, 0.73]], C.G);

g.poly([[0.41, 0.44], [0.59, 0.44], [0.51, 0.53], [0.49, 0.53]], C.S);
g.poly([[0.42, 0.73], [0.5, 0.62], [0.58, 0.73]], C.S);
g.line([[0.5, 0.53], [0.5, 0.66]], C.SD, 0.8);
for (const x of [0.32, 0.68]) g.rect(x - 0.015, 0.34, 0.03, 0.4, C.AD);

for (const s of [-1, 1]) {
g.ell(0.5 + s * 0.22, 0.31, 0.09, 0.06, C.AD);
g.ell(0.5 + s * 0.22, 0.3, 0.08, 0.05, C.A);
}

g.ell(0.5, 0.17, 0.12, 0.13, C.AD);
g.ell(0.5, 0.165, 0.11, 0.12, C.A);
g.rect(0.41, 0.15, 0.18, 0.05, C.V);
for (const x of [0.46, 0.54]) g.ell(x, 0.175, 0.016, 0.014, C.E);
g.poly([[0.5, 0.04], [0.47, 0.0], [0.53, 0.0]], C.S);
g.line([[0.5, 0.05], [0.5, 0.12]], C.AL, 1);

const hx = 0.76, hy = up ? 0.3 : 0.5;
g.line([[0.7, 0.36], [hx, hy]], C.AD, 2.6);
const tip = up ? [0.96, 0.02] : [0.98, 0.4];
g.line([[hx, hy], tip], C.BD, 3);
g.line([[hx, hy], tip], C.B, 1.8);
g.rect(hx - 0.04, hy - 0.01, 0.08, 0.025, C.AD);
if (up) for (const [x, y] of [[0.9, 0.2], [0.86, 0.32], [0.94, 0.34]]) g.ell(x, y, 0.012, 0.012, C.S);

g.ell(0.22, 0.52, 0.09, 0.13, C.AD);
g.ell(0.22, 0.52, 0.075, 0.115, C.A);
g.ell(0.22, 0.52, 0.03, 0.04, C.S);
}


const FZ = {
W: '#f4f0f8', WD: '#c8c0d8', // 白い 体
P: '#9a4ac8', PD: '#5a2a7a', PL: '#d8a8f0', // むらさきの もよう・頭の ドーム
K: '#3a2a4a', // ひふの かげ
R: '#e83a5a', // 目
H: '#e8e0d0', HD: '#a8a090', // つの
V: '#6a6a8a', VD: '#3a3a5a', VL: '#a8a8c8', // うく 乗り物
Y: '#fff6a0', // 指先の 光
L: '#8ad8ff', // 乗り物の 光
};

function fzFace(g, x, y, s, C, smug = true) {
const k = g.w / g.h;

for (const d of [-1, 1]) {
g.poly([[x + d * s * 0.12, y - s * 0.02], [x + d * s * 0.42, y - s * 0.14], [x + d * s * 0.38, y + s * 0.06], [x + d * s * 0.14, y + s * 0.08]], '#ffffff');
g.ell(x + d * s * 0.27, y - s * 0.02, s * 0.07, s * 0.08, C.R);
g.ell(x + d * s * 0.27, y - s * 0.02, s * 0.03, s * 0.05, '#1a1026');
g.line([[x + d * s * 0.1, y - s * 0.12], [x + d * s * 0.44, y - s * 0.26]], C.K, 1.6);
}

g.line(smug ? [[x - s * 0.16, y + s * 0.3], [x, y + s * 0.34], [x + s * 0.18, y + s * 0.26]] : [[x - s * 0.14, y + s * 0.32], [x + s * 0.14, y + s * 0.32]], C.K, 1.6);
g.ell(x, y + s * 0.42, s * 0.18, s * 0.04 * k, C.WD);
}

function fzHand(g, x, y, s, C, glow) {
const k = g.w / g.h;
g.ell(x, y, s * 0.06, s * 0.06 * k, C.W);
g.line([[x, y], [x, y - s * 0.12]], C.WD, 3.2);
g.line([[x, y], [x, y - s * 0.12]], C.W, 2);
if (glow) spark(g, x, y - s * 0.14, s * 0.06, C.Y, '#ffffff');
}

function gate1(g0, f) {
const g = fit(g0, 208);
const C = FZ;
const k = g.w / g.h;
const up = f ? 1 : 0;

g.ell(0.5, 0.78, 0.36, 0.1, C.VD);
g.ell(0.5, 0.76, 0.34, 0.09, C.V);
g.ell(0.5, 0.72, 0.28, 0.05, C.VL);
g.poly([[0.2, 0.74], [0.22, 0.5], [0.3, 0.46], [0.3, 0.74]], C.V);
g.poly([[0.8, 0.74], [0.78, 0.5], [0.7, 0.46], [0.7, 0.74]], C.V);
for (let i = 0; i < 3; i++) g.ell(0.32 + i * 0.18, 0.86, 0.04, 0.02, '#8ad8ff');

g.ell(0.5, 0.6, 0.12, 0.13, C.K);
g.ell(0.5, 0.59, 0.11, 0.12, C.W);
g.ell(0.5, 0.56, 0.06, 0.05, C.P);
for (const s of [-1, 1]) g.ell(0.5 + s * 0.11, 0.5, 0.05, 0.04, C.P);

g.ell(0.44, 0.7, 0.07, 0.03, C.W);
g.ell(0.56, 0.7, 0.07, 0.03, C.W);

g.line([[0.4, 0.52], [0.36, 0.62], [0.42, 0.66]], C.WD, 8);
g.line([[0.4, 0.52], [0.36, 0.62], [0.42, 0.66]], C.W, 6);
g.line([[0.6, 0.52], [0.68, 0.48], [0.7, up ? 0.36 : 0.42]], C.WD, 8);
g.line([[0.6, 0.52], [0.68, 0.48], [0.7, up ? 0.36 : 0.42]], C.W, 6);
fzHand(g, 0.7, up ? 0.36 : 0.42, 1, C, up);

for (const s of [-1, 1]) {
g.poly([[0.5 + s * 0.08, 0.32], [0.5 + s * 0.2, 0.24], [0.5 + s * 0.22, 0.16], [0.5 + s * 0.15, 0.25], [0.5 + s * 0.07, 0.28]], C.HD);
g.poly([[0.5 + s * 0.085, 0.31], [0.5 + s * 0.19, 0.245], [0.5 + s * 0.21, 0.18], [0.5 + s * 0.15, 0.255]], C.H);
}
g.ell(0.5, 0.36, 0.1, 0.1, C.K);
g.ell(0.5, 0.355, 0.095, 0.095, C.W);
g.ell(0.5, 0.3, 0.07, 0.045, C.P);
g.ell(0.48, 0.29, 0.025, 0.015, C.PL);
fzFace(g, 0.5, 0.38, 0.14, C);

g.line(bez([[0.62, 0.68], [0.86, 0.66], [0.9, 0.5], [0.84, 0.4]], 10), C.WD, 6);
g.line(bez([[0.62, 0.68], [0.86, 0.66], [0.9, 0.5], [0.84, 0.4]], 10), C.W, 4);
void k;
}

function gate2(g0, f) {
const g = fit(g0, 224);
const C = FZ;
const up = f ? 1 : 0;

g.line(bez([[0.6, 0.8], [0.92, 0.88], [0.98, 0.6], [0.88, 0.5]], 12), C.WD, 12);
g.line(bez([[0.6, 0.8], [0.92, 0.88], [0.98, 0.6], [0.88, 0.5]], 12), C.W, 8);

for (const x of [0.4, 0.6]) {
g.poly([[x - 0.07, 0.68], [x + 0.07, 0.68], [x + 0.06, 0.96], [x - 0.06, 0.96]], C.WD);
g.poly([[x - 0.06, 0.68], [x + 0.06, 0.68], [x + 0.05, 0.95], [x - 0.05, 0.95]], C.W);
g.ell(x, 0.8, 0.05, 0.04, C.P);
}

g.poly([[0.28, 0.36], [0.72, 0.36], [0.66, 0.72], [0.34, 0.72]], C.K);
g.poly([[0.29, 0.37], [0.71, 0.37], [0.65, 0.71], [0.35, 0.71]], C.W);
g.ell(0.5, 0.5, 0.11, 0.09, C.P);
g.ell(0.5, 0.49, 0.08, 0.06, C.PL);
for (const s of [-1, 1]) {
g.ell(0.5 + s * 0.22, 0.38, 0.09, 0.07, C.PD);
g.ell(0.5 + s * 0.22, 0.37, 0.08, 0.06, C.P);
}

g.line([[0.28, 0.4], [0.18, 0.56], [0.22, 0.68]], C.WD, 14);
g.line([[0.28, 0.4], [0.18, 0.56], [0.22, 0.68]], C.W, 10);
const hy = up ? 0.26 : 0.34;
g.line([[0.72, 0.4], [0.84, 0.36], [0.86, hy]], C.WD, 14);
g.line([[0.72, 0.4], [0.84, 0.36], [0.86, hy]], C.W, 10);
fzHand(g, 0.86, hy, 1.4, C, up);

for (const s of [-1, 1]) {
g.poly([[0.5 + s * 0.08, 0.2], [0.5 + s * 0.26, 0.12], [0.5 + s * 0.3, 0.0], [0.5 + s * 0.2, 0.13], [0.5 + s * 0.07, 0.15]], C.HD);
g.poly([[0.5 + s * 0.085, 0.195], [0.5 + s * 0.25, 0.125], [0.5 + s * 0.28, 0.02], [0.5 + s * 0.2, 0.135]], C.H);
}
g.ell(0.5, 0.24, 0.1, 0.1, C.K);
g.ell(0.5, 0.235, 0.095, 0.095, C.W);
g.ell(0.5, 0.18, 0.07, 0.04, C.P);
fzFace(g, 0.5, 0.26, 0.14, C);
}

function gatekeeper(g0, f) {
const g = fit(g0, 232);
const C = FZ;
const k = g.w / g.h;
const fin = f >= 2;
const up = f % 2;

g.line(bez([[0.6, 0.82], [0.94, 0.9], [1.0, 0.62], [0.9, 0.52]], 12), C.WD, fin ? 10 : 12);
g.line(bez([[0.6, 0.82], [0.94, 0.9], [1.0, 0.62], [0.9, 0.52]], 12), C.W, fin ? 7 : 8);

for (const x of [0.42, 0.58]) {
g.poly([[x - 0.06, 0.66], [x + 0.06, 0.66], [x + 0.05, 0.97], [x - 0.05, 0.97]], C.WD);
g.poly([[x - 0.05, 0.66], [x + 0.05, 0.66], [x + 0.04, 0.96], [x - 0.04, 0.96]], C.W);
if (!fin) g.ell(x, 0.8, 0.04, 0.04, C.P);
}

g.poly([[0.32, 0.4], [0.68, 0.4], [0.62, 0.7], [0.38, 0.7]], C.K);
g.poly([[0.33, 0.41], [0.67, 0.41], [0.61, 0.69], [0.39, 0.69]], C.W);
g.ell(0.5, 0.52, 0.1, 0.08, C.P);
g.ell(0.5, 0.51, 0.07, 0.05, C.PL);
if (fin) {

for (const s of [-1, 1]) g.ell(0.5 + s * 0.17, 0.42, 0.05, 0.04, C.P);
} else {

for (const s of [-1, 1]) for (let i = 0; i < 3; i++) g.poly([[0.5 + s * (0.14 + i * 0.05), 0.42], [0.5 + s * (0.18 + i * 0.06), 0.33 - i * 0.02], [0.5 + s * (0.2 + i * 0.05), 0.43]], C.HD);
}

g.line([[0.33, 0.44], [0.2, 0.56], [0.24, 0.68]], C.WD, 12);
g.line([[0.33, 0.44], [0.2, 0.56], [0.24, 0.68]], C.W, 9);
const hy = up ? 0.26 : 0.34;
g.line([[0.67, 0.44], [0.82, 0.38], [0.84, hy]], C.WD, 12);
g.line([[0.67, 0.44], [0.82, 0.38], [0.84, hy]], C.W, 9);
fzHand(g, 0.84, hy, 1.4, C, up);
if (up && fin) {

g.ell(0.84, hy - 0.12, 0.05, 0.05 * k, '#fff6a0');
g.ell(0.84, hy - 0.12, 0.03, 0.03 * k, '#ffffff');
}

if (fin) {
g.ell(0.5, 0.26, 0.11, 0.11, C.K);
g.ell(0.5, 0.255, 0.105, 0.105, C.W);
g.ell(0.5, 0.2, 0.09, 0.06, C.PD);
g.ell(0.5, 0.195, 0.08, 0.05, C.P);
g.ell(0.47, 0.18, 0.03, 0.015, C.PL);
fzFace(g, 0.5, 0.29, 0.15, C);
} else {

g.poly([[0.42, 0.2], [0.58, 0.16], [0.86, 0.04], [0.9, 0.08], [0.6, 0.28]], C.K);
g.poly([[0.43, 0.2], [0.58, 0.17], [0.85, 0.055], [0.88, 0.085], [0.6, 0.27]], C.W);
for (let i = 0; i < 3; i++) g.ell(0.62 + i * 0.08, 0.15 - i * 0.035, 0.025, 0.018, C.P);
g.ell(0.48, 0.26, 0.1, 0.1, C.K);
g.ell(0.48, 0.255, 0.095, 0.095, C.W);
for (const s of [-1, 1]) g.poly([[0.48 + s * 0.06, 0.2], [0.48 + s * 0.12, 0.12], [0.48 + s * 0.09, 0.22]], C.HD);
fzFace(g, 0.48, 0.28, 0.15, C);
}
}


const SL = {
D: '#1a1030', DD: '#0a0618', DL: '#3a2a60', // 闇
S: '#fff4c0', SL: '#ffffff', SD: '#e8c870', // 星の 光
V: '#8a4ae0', VL: '#c8a0ff', // むらさきの 光
T: '#9ae0ff', // なみだ
G: '#6ad0a0', R: '#ff6a5a', O: '#ffb040', B: '#a0a0ff', // くらい心の 色（よくばり・いかり・ひとりじめ・見くだす）
K: '#2a1a40', // 顔の 線
E: '#ff3a5a', EL: '#ffd0d8', I: '#2a1a50', // 赤い 目・中の 闇
};

function star(g, x, y, r, c, n = 5, inner = 0.45, rot = -Math.PI / 2) {
const k = g.w / g.h;
const pts = [];
for (let i = 0; i < n * 2; i++) {
const a = rot + (i * Math.PI) / n;
const rr = i % 2 ? r * inner : r;
pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * k]);
}
g.poly(pts, c);
}

function starFace(g, x, y, s, open, sad, tear) {
const C = SL;
for (const d of [-1, 1]) {
if (open) {
g.ell(x + d * s * 0.3, y, s * 0.11, s * 0.14, '#ffffff');
g.ell(x + d * s * 0.3, y + s * 0.02, s * 0.06, s * 0.09, C.K);
} else g.line([[x + d * s * 0.42, y + (sad ? -0.02 : 0.02) * s], [x + d * s * 0.18, y + (sad ? 0.04 : -0.02) * s]], C.K, 2);
if (tear) {
g.ell(x + d * s * 0.3, y + s * 0.3, s * 0.05, s * 0.09, C.T);
g.ell(x + d * s * 0.32, y + s * 0.5, s * 0.04, s * 0.07, C.T);
}
}
g.line(sad ? [[x - s * 0.14, y + s * 0.32], [x, y + s * 0.26], [x + s * 0.14, y + s * 0.32]] : [[x - s * 0.14, y + s * 0.26], [x, y + s * 0.32], [x + s * 0.14, y + s * 0.26]], C.K, 1.8);
}
function solitus(g0, f) {
const g = fit(g0, 248);
const C = SL;
const k = g.w / g.h;
const stage = f >= 4 ? 3 : f >= 2 ? 2 : 1;
const up = f % 2;
if (stage === 1) {

for (const [x, y, r] of [[0.16, 0.3, 0.12], [0.86, 0.26, 0.11], [0.12, 0.74, 0.1], [0.88, 0.76, 0.12]]) g.ell(x, y, r, r * k, C.DL);
star(g, 0.5, 0.52, 0.47, C.DD, 5, 0.5, -Math.PI / 2 + (up ? 0.06 : 0));
star(g, 0.5, 0.52, 0.43, C.D, 5, 0.5, -Math.PI / 2 + (up ? 0.06 : 0));
star(g, 0.5, 0.52, 0.3, C.DL, 5, 0.5, -Math.PI / 2 + (up ? 0.06 : 0));

star(g, 0.5, 0.5, 0.07, C.SD, 5, 0.45);
g.ell(0.5, 0.5, 0.025, 0.025 * k, C.SL);

for (const d of [-1, 1]) {
g.poly([[0.5 + d * 0.06, 0.4], [0.5 + d * 0.2, 0.34], [0.5 + d * 0.18, 0.42]], '#ff3a5a');
g.poly([[0.5 + d * 0.08, 0.4], [0.5 + d * 0.17, 0.365], [0.5 + d * 0.16, 0.41]], '#ffd0d8');
}

const orbs = [[0.14, 0.18, C.G], [0.86, 0.16, C.R], [0.1, 0.86, C.O], [0.9, 0.86, C.B]];
orbs.forEach(([x, y, c], i) => {
const dy = up ? (i % 2 ? 0.02 : -0.02) : 0;
g.ell(x, y + dy, 0.07, 0.07 * k, C.DD);
g.ell(x, y + dy, 0.055, 0.055 * k, c);
g.ell(x - 0.015, y + dy - 0.015, 0.018, 0.018 * k, '#ffffff');
});
return;
}
if (stage === 2) {

g.ell(0.5, 0.54, 0.44, 0.44, C.DD);
g.ell(0.5, 0.54, 0.4, 0.4, C.D);

for (const pts of [[[0.22, 0.2], [0.3, 0.32], [0.26, 0.42]], [[0.8, 0.26], [0.72, 0.36], [0.78, 0.48]], [[0.4, 0.92], [0.46, 0.82], [0.42, 0.74]]]) g.line(pts, up ? C.S : C.SD, 2.2);

g.ell(0.5, 0.56, 0.24, 0.24 * k, '#2a1a50');
star(g, 0.5, 0.55, 0.22, C.SD, 5, 0.55, -Math.PI / 2 - 0.15);
star(g, 0.5, 0.55, 0.19, C.S, 5, 0.55, -Math.PI / 2 - 0.15);

g.ell(0.42, 0.66, 0.06, 0.04, C.SD);
g.ell(0.58, 0.66, 0.06, 0.04, C.SD);
starFace(g, 0.5, 0.52, 0.16, false, true, true);

if (up) for (const [x, y] of [[0.36, 0.78], [0.62, 0.82], [0.5, 0.9]]) g.ell(x, y, 0.015, 0.025, C.T);

for (const [x, y] of [[0.08, 0.1], [0.92, 0.12], [0.06, 0.6], [0.94, 0.56]]) spark(g, x, y, 0.025, C.VL, '#ffffff');
return;
}

for (let i = 0; i < 12; i++) {
const a = (i / 12) * Math.PI * 2 + (up ? 0.13 : 0);
g.line([[0.5 + Math.cos(a) * 0.2, 0.5 + Math.sin(a) * 0.2 * k], [0.5 + Math.cos(a) * 0.48, 0.5 + Math.sin(a) * 0.48 * k]], i % 2 ? C.VL : C.SD, 2);
}

for (const [x, y, r] of [[0.12, 0.2, 0.06], [0.88, 0.24, 0.05], [0.14, 0.8, 0.05], [0.86, 0.82, 0.06]]) {
g.poly([[x - r, y], [x, y - r], [x + r, y + r * 0.4], [x - r * 0.3, y + r]], C.D);
}
star(g, 0.5, 0.5, 0.36, C.SD, 5, 0.5);
star(g, 0.5, 0.5, 0.32, C.S, 5, 0.5);
star(g, 0.5, 0.5, 0.18, C.SL, 5, 0.5);

g.line([[0.36, 0.56], [0.2, 0.52 - (up ? 0.06 : 0)]], C.SD, 6);
g.line([[0.64, 0.56], [0.8, 0.52 - (up ? 0.06 : 0)]], C.SD, 6);
for (const x of [0.2, 0.8]) g.ell(x, 0.52 - (up ? 0.06 : 0), 0.03, 0.03 * k, C.SL);
starFace(g, 0.5, 0.47, 0.16, true, false, !up);
}


const WD = { D: '#2a2040', DL: '#5a4a80', L: '#9a8ac0', E: '#ffe060' };
function darkWind(g0, f) {
const g = fit(g0, 96);
const C = WD;
const up = f ? 1 : 0;
for (let i = 0; i < 5; i++) {
const y = 0.18 + i * 0.16;
const w = 0.46 - i * 0.07;
const off = (i % 2 ? 0.04 : -0.04) * (up ? -1 : 1);
g.ell(0.5 + off, y, w, 0.08, i % 2 ? C.D : C.DL);
g.line(bez([[0.5 + off - w, y], [0.5 + off, y - 0.06], [0.5 + off + w, y]], 8), C.L, 1.2);
}

for (const d of [-1, 1]) {
g.poly([[0.5 + d * 0.06, 0.3], [0.5 + d * 0.2, 0.24], [0.5 + d * 0.18, 0.32]], C.E);
}
g.line([[0.4, 0.4], [0.5, 0.42], [0.6, 0.4]], C.L, 1.6);
}

export function addC8rArt(ART) {

ART.toki_moth = { size: [48, 44], pal: pal(TM), draw: tokiMoth };
ART.chikutaku_wani = { size: [56, 38], pal: pal(CW), draw: chikutakuWani };
ART.sand_knight = { size: [44, 56], pal: pal(SK), draw: sandKnight };

ART.c8_gate1 = { size: [208, 208], npc: 0.6, pal: pal(FZ), draw: gate1 };
ART.c8_gate2 = { size: [224, 232], npc: 0.6, pal: pal(FZ), draw: gate2 };
ART.c8_gatekeeper = { size: [232, 240], npc: 0.6, pal: pal(FZ), draw: gatekeeper };
ART.c8_solitus = { size: [248, 248], npc: 0.6, pal: pal(SL), draw: solitus };

ART.c8_trial_wind = { size: [96, 100], pal: pal(WD), draw: darkWind };

addC9aArt(ART);
}
