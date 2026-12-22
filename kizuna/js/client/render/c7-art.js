




import { fit } from './ch3-draw.js?v=9507974a6014';

import { addC7sArt } from './c7s-art.js?v=9507974a6014';

const EYE = ['#ffffff', '#1a1026'];

const pal = (P) => [...new Set([...Object.values(P), ...EYE])];


const NK = {
S: '#4ab84a', SL: '#a8e888', SD: '#2a7a2a', // こうら
R: '#f8f0d8', RD: '#d8c8a0', // こうらの ふち・おなか
B: '#f8d040', BD: '#c8962a', // 体（きいろ）
K: '#f08a2a', // くつ
};

function nokonoko(g0, f) {
const g = fit(g0, 40);
const C = NK;
const k = g.w / g.h;
const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);
const st = f ? 0.04 : 0;

g.ell(0.36 - st, 0.92, 0.12, 0.05, C.K);
g.ell(0.62 + st, 0.92 - st, 0.12, 0.05, C.K);

g.rect(0.33 - st, 0.76, 0.08, 0.14, C.B);
g.rect(0.58 + st, 0.76 - st, 0.08, 0.14, C.B);

g.ell(0.58, 0.58, 0.3, 0.26, C.R);
g.ell(0.6, 0.55, 0.27, 0.23, C.SD);
g.ell(0.6, 0.53, 0.24, 0.2, C.S);
for (const [x, y] of [[0.52, 0.48], [0.68, 0.46], [0.6, 0.62], [0.74, 0.58]]) g.ell(x, y, 0.06, 0.05, C.SL);
g.ell(0.48, 0.72, 0.14, 0.08, C.RD);

g.ell(0.38, 0.62, 0.12, 0.16, C.R);

g.line([[0.34, 0.55], [0.22, 0.62 - st]], C.B, 3);

g.rect(0.26, 0.32, 0.1, 0.18, C.B);
R(0.3, 0.26, 0.16, C.B);
g.ell(0.18, 0.3, 0.09, 0.07, C.B);
g.eye(0.3, 0.2, 0.06, -0.6, ...EYE);
g.line([[0.12, 0.33], [0.22, 0.34]], C.BD, 1);
}


const PK = {
H: '#e83a3a', HL: '#ff8a8a', HD: '#a82020', W: '#f8f8f0', // 頭（赤に 白い 水玉）
M: '#f8e8c0', T: '#ffffff', // 口の 中・キバ
G: '#3aa83a', GL: '#8ad860', GD: '#1a6a2a', // くき・葉
P: '#3a8ad8', PD: '#1a4a8a', // 川べの 青い 草むら
};

function pakkun(g0, f) {
const g = fit(g0, 44);
const C = PK;
const op = f ? 0.07 : 0.02;

g.ell(0.5, 0.95, 0.34, 0.06, C.PD);
g.ell(0.5, 0.93, 0.3, 0.05, C.GD);

g.rect(0.46, 0.5, 0.08, 0.44, C.G);
g.rect(0.48, 0.5, 0.02, 0.44, C.GL);

g.poly([[0.5, 0.78], [0.2, 0.66], [0.12, 0.74], [0.3, 0.82]], C.G);
g.poly([[0.5, 0.74], [0.8, 0.62], [0.88, 0.7], [0.7, 0.8]], C.G);
g.line([[0.48, 0.78], [0.2, 0.7]], C.GL, 1);
g.line([[0.52, 0.74], [0.82, 0.66]], C.GL, 1);

g.ell(0.5, 0.3 - op, 0.32, 0.2, C.HD);
g.ell(0.5, 0.28 - op, 0.3, 0.18, C.H);
g.ell(0.5, 0.48 + op, 0.26, 0.1, C.HD);
g.ell(0.5, 0.46 + op, 0.24, 0.08, C.H);

g.ell(0.5, 0.38, 0.24, 0.05 + op, C.M);

for (let i = 0; i < 5; i++) {
const x = 0.32 + i * 0.09;
g.poly([[x, 0.34 - op], [x + 0.05, 0.34 - op], [x + 0.025, 0.4 - op * 0.5]], C.T);
g.poly([[x + 0.03, 0.43 + op], [x + 0.08, 0.43 + op], [x + 0.055, 0.37 + op * 0.5]], C.T);
}

for (const [x, y, r] of [[0.32, 0.22, 0.05], [0.5, 0.15, 0.06], [0.68, 0.22, 0.05], [0.4, 0.3, 0.03], [0.62, 0.31, 0.03]]) g.ell(x, y - op, r, r * 0.9, C.W);
g.ell(0.38, 0.16 - op, 0.06, 0.03, C.HL);
}


const CS = {
W: '#f8f8f0', WD: '#c8c8c0', // カード
R: '#e83a4a', RD: '#a01a2a', // ハート
K: '#1a1a2a', // ふち・手足
S: '#c8ccd8', SL: '#f0f0f8', G: '#f0c040', // やり
F: '#f8d8b8', // 顔
};

function cardSoldier(g0, f) {
const g = fit(g0, 40);
const C = CS;
const k = g.w / g.h;
const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);
const sp = f ? 0.08 : 0;

g.rect(0.36, 0.82, 0.06, 0.13, C.K);
g.rect(0.56, 0.82, 0.06, 0.13, C.K);
g.rect(0.32, 0.94, 0.12, 0.03, C.K);
g.rect(0.54, 0.94, 0.12, 0.03, C.K);

g.line([[0.86 + sp, 0.92], [0.86 + sp, 0.08 - sp]], C.G, 2.2);
g.poly([[0.82 + sp, 0.1 - sp], [0.9 + sp, 0.1 - sp], [0.86 + sp, -0.02 - sp]], C.S);
g.poly([[0.84 + sp, 0.08 - sp], [0.86 + sp, 0.08 - sp], [0.86 + sp, 0.0 - sp]], C.SL);

g.rect(0.22, 0.3, 0.56, 0.54, C.K);
g.rect(0.24, 0.32, 0.52, 0.5, C.W);
g.rect(0.26, 0.34, 0.48, 0.46, C.WD);
g.rect(0.27, 0.35, 0.46, 0.44, C.W);

const heart = (x, y, s) => {
R(x - s * 0.5, y, s * 0.55, C.R);
R(x + s * 0.5, y, s * 0.55, C.R);
g.poly([[x - s, y + s * 0.15], [x + s, y + s * 0.15], [x, y + s * 1.3]], C.R);
};
heart(0.5, 0.52, 0.08);
heart(0.33, 0.39, 0.035);
heart(0.67, 0.72, 0.035);

g.line([[0.24, 0.42], [0.14, 0.58]], C.K, 2);
g.line([[0.76, 0.42], [0.86 + sp, 0.5]], C.K, 2);

R(0.5, 0.2, 0.12, C.F);
g.poly([[0.36, 0.16], [0.5, 0.04], [0.64, 0.16]], C.RD);
g.rect(0.36, 0.14, 0.28, 0.04, C.R);
g.eye(0.45, 0.22, 0.035, 0.4, ...EYE);
g.eye(0.56, 0.22, 0.035, 0.4, ...EYE);
}


const MB = {
W: '#b88a4a', WL: '#e0b878', WD: '#7a5428', // え
B: '#e8c868', BL: '#f8e8a8', BD: '#a8883a', // ほさき
K: '#8a9aa8', KL: '#c8d4e0', KD: '#4a5a68', // バケツ
A: '#7ad8e8', AL: '#e0f8ff', // 水
};

function marchBroom(g0, f) {
const g = fit(g0, 40);
const C = MB;
const st = f ? 0.04 : 0;

g.poly([[0.38, 0.62], [0.62, 0.62], [0.74 + st, 0.96], [0.26 - st, 0.96]], C.BD);
g.poly([[0.4, 0.62], [0.6, 0.62], [0.7 + st, 0.94], [0.3 - st, 0.94]], C.B);
for (let i = 0; i < 6; i++) g.line([[0.42 + i * 0.03, 0.66], [0.32 + i * 0.07 + (i < 3 ? -st : st), 0.93]], C.BL, 0.8);
g.rect(0.38, 0.6, 0.24, 0.05, C.WD);

g.rect(0.46, 0.06, 0.08, 0.56, C.WD);
g.rect(0.47, 0.06, 0.05, 0.56, C.W);
g.rect(0.48, 0.06, 0.02, 0.56, C.WL);

g.line([[0.48, 0.32], [0.26, 0.42], [0.18, 0.5 - st]], C.WD, 2);
g.line([[0.52, 0.32], [0.74, 0.42], [0.82, 0.5 + st]], C.WD, 2);

for (const [x, y] of [[0.16, 0.52 - st], [0.84, 0.52 + st]]) {
g.line([[x - 0.07, y + 0.01], [x, y - 0.04], [x + 0.07, y + 0.01]], C.KD, 1);
g.poly([[x - 0.08, y + 0.02], [x + 0.08, y + 0.02], [x + 0.06, y + 0.16], [x - 0.06, y + 0.16]], C.K);
g.rect(x - 0.08, y + 0.02, 0.16, 0.025, C.KL);
g.ell(x, y + 0.03, 0.07, 0.015, C.A);
}

if (f) for (const [x, y] of [[0.1, 0.44], [0.2, 0.42], [0.9, 0.5], [0.8, 0.48]]) g.ell(x, y, 0.02, 0.015, C.AL);

g.ell(0.48, 0.16, 0.015, 0.02, '#1a1026');
g.ell(0.53, 0.16, 0.015, 0.02, '#1a1026');
}


const GS = {
W: '#f4f4fa', WD: '#c8c8dc', WL: '#ffffff', // 体
K: '#1a1026', // 目の まわり
A: '#bfe6ff', // あわ
};

function gesso(g0, f) {
const g = fit(g0, 36);
const C = GS;
const up = f ? -0.05 : 0;
const op = f ? 0.06 : 0;

for (let i = 0; i < 4; i++) {
const x = 0.36 + i * 0.09;
const dx = (i - 1.5) * op;
g.line([[x, 0.6 + up], [x + dx * 0.6, 0.78 + up], [x + dx, 0.94 + up]], C.WD, 3);
g.line([[x, 0.6 + up], [x + dx * 0.6, 0.78 + up], [x + dx, 0.92 + up]], C.W, 1.6);
}

g.ell(0.5, 0.56 + up, 0.2, 0.1, C.WD);
g.rect(0.3, 0.3 + up, 0.4, 0.27, C.W);

g.poly([[0.24, 0.36 + up], [0.5, 0.02 + up], [0.76, 0.36 + up]], C.WD);
g.poly([[0.27, 0.34 + up], [0.5, 0.05 + up], [0.73, 0.34 + up]], C.W);
g.poly([[0.38, 0.22 + up], [0.5, 0.08 + up], [0.46, 0.24 + up]], C.WL);

for (const s of [-1, 1]) {
g.ell(0.5 + s * 0.08, 0.44 + up, 0.065, 0.06, C.K);
g.ell(0.5 + s * 0.08, 0.44 + up, 0.035, 0.035, C.WL);
g.ell(0.5 + s * 0.085, 0.45 + up, 0.018, 0.018, C.K);
}

for (const [x, y] of [[0.16, 0.3], [0.2, 0.16], [0.84, 0.22]]) g.ell(x, y + up * 2, 0.025, 0.02, C.A);
}


const EL = {
B: '#8aa848', BL: '#c8e080', BD: '#4a6a2a', BK: '#2a3a1a', // 体
Y: '#ffe060', YD: '#c89a20', // 目
M: '#e86a7a', T: '#ffffff', // 口の 中・キバ
W: '#5ab8d8', WL: '#bff4ff', WD: '#1a5a78', // 水
S: '#6a7a8a', SL: '#a8b4c0', // 水門の 石
};


function gateEel(g0, f) {
const g = fit(g0, 100);
const C = EL;
const k = g.w / g.h;
const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);

g.rect(0.02, 0.32, 0.22, 0.64, C.S);
g.rect(0.04, 0.34, 0.18, 0.6, C.SL);
for (let i = 0; i < 4; i++) g.rect(0.02, 0.44 + i * 0.13, 0.22, 0.012, C.S);

g.ell(0.55, 0.9, 0.46, 0.09, C.WD);
g.ell(0.55, 0.88, 0.43, 0.07, C.W);
for (let i = 0; i < 6; i++) g.ell(0.18 + i * 0.13, 0.86 + (i % 2) * 0.02, 0.05, 0.012, C.WL);

const sw = f ? 0.05 : 0;
const pts = [];
for (let i = 0; i <= 14; i++) {
const u = i / 14;
pts.push([0.62 + Math.sin(u * 3.2 + 0.4) * (0.14 + sw) * (1 - u * 0.3), 0.88 - u * 0.62, 0.11 - u * 0.02]);
}
for (const [x, y, r] of pts) R(x, y, r + 0.01, C.BK);
for (const [x, y, r] of pts) R(x, y, r, C.B);
for (const [x, y, r] of pts) g.ell(x - r * 0.35, y, r * 0.35, r * 0.6 * k, C.BL);

for (let i = 2; i < 13; i += 2) {
const [x, y, r] = pts[i];
g.poly([[x + r * 0.8, y - 0.02], [x + r * 1.5, y - 0.04], [x + r * 0.9, y + 0.03]], C.BD);
}

const [hx, hy] = pts[14];
const op = f ? 0.08 : 0.03;
g.ell(hx - 0.06, hy - 0.02, 0.17, 0.09, C.BK);
g.ell(hx - 0.06, hy - 0.03, 0.16, 0.08, C.B);
g.ell(hx - 0.12, hy + 0.04 + op / 2, 0.12, 0.04 + op / 2, C.BD);

g.ell(hx - 0.13, hy + 0.035, 0.1, 0.012 + op * 0.6, C.M);
for (let i = 0; i < 5; i++) {
const x = hx - 0.21 + i * 0.035;
g.poly([[x, hy + 0.02], [x + 0.018, hy + 0.02], [x + 0.009, hy + 0.045]], C.T);
}

R(hx - 0.04, hy - 0.06, 0.035, C.YD);
R(hx - 0.04, hy - 0.06, 0.028, C.Y);
g.ell(hx - 0.045, hy - 0.06, 0.006, 0.02, C.BK);

g.poly([[0.84, 0.86], [0.92, 0.7 - sw], [0.96, 0.74 - sw], [0.9, 0.88]], C.BD);
}


const OC = {
S: '#b07ad8', SL: '#d8b0f8', SD: '#6a3a98', // はだ（うす むらさき）
D: '#2a1a3a', DL: '#4a3060', // くらい 足・ドレス
H: '#f4f4f8', HD: '#c8c8d8', // 白い かみ
L: '#e8486a', // くちびる
G: '#f0c040', GL: '#fff0a0', // 金の 貝の ペンダント
E: '#5ad8c8', // アイシャドウ
T: '#f0d080', TD: '#a88030', // 三つまたの ほこ
W: '#2a8aa8', // 水
};


function octaria(g0, f) {
const g = fit(g0, 112);
const C = OC;
const k = g.w / g.h;
const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);

g.ell(0.5, 0.95, 0.42, 0.04, C.W);

const sp = f ? 0.06 : 0;
for (let i = 0; i < 8; i++) {
const s = (i - 3.5) / 3.5;
const x0 = 0.5 + s * 0.08, y0 = 0.6;
const x1 = 0.5 + s * (0.3 + sp), y1 = 0.8 + Math.abs(s) * 0.02;
const x2 = 0.5 + s * (0.44 + sp) + Math.sin(i * 1.7) * 0.03, y2 = 0.92 - Math.abs(s) * 0.12;
g.line([[x0, y0], [x1, y1], [x2, y2]], i % 2 ? C.DL : C.D, 7);
g.line([[x1, y1 + 0.01], [x2, y2 + 0.01]], C.SD, 1.5);
R(x2, y2, 0.018, i % 2 ? C.DL : C.D);
}

g.ell(0.5, 0.6, 0.18, 0.08, C.D);

g.poly([[0.38, 0.36], [0.62, 0.36], [0.66, 0.6], [0.34, 0.6]], C.D);
g.poly([[0.4, 0.38], [0.48, 0.38], [0.44, 0.58], [0.37, 0.58]], C.DL);

g.ell(0.5, 0.34, 0.15, 0.06, C.S);

g.line([[0.37, 0.36], [0.28, 0.46], [0.24, 0.52]], C.S, 5);
const lx = f ? 0.88 : 0.76, ly = f ? 0.38 : 0.5;
g.line([[0.63, 0.36], [0.7, 0.44], [lx, ly]], C.S, 5);
R(lx, ly, 0.022, C.SL);

g.line([[0.24, 0.92], [0.24, 0.1]], C.TD, 3);
g.line([[0.235, 0.92], [0.235, 0.1]], C.T, 1.4);
g.line([[0.16, 0.18], [0.16, 0.08], [0.24, 0.12], [0.32, 0.08], [0.32, 0.18]], C.T, 2.2);
g.line([[0.24, 0.12], [0.24, 0.02]], C.T, 2.2);
R(0.24, 0.52, 0.026, C.S);

R(0.5, 0.22, 0.09, C.S);

g.poly([[0.4, 0.22], [0.38, 0.1], [0.44, 0.02], [0.56, 0.0], [0.62, 0.06], [0.62, 0.2], [0.58, 0.14], [0.42, 0.14]], C.HD);
g.poly([[0.42, 0.18], [0.41, 0.09], [0.47, 0.03], [0.55, 0.02], [0.59, 0.08], [0.58, 0.14], [0.46, 0.12]], C.H);

for (const s of [-1, 1]) {
g.ell(0.5 + s * 0.035, 0.205, 0.024, 0.012, C.E);
g.ell(0.5 + s * 0.035, 0.21, 0.012, 0.008, '#1a1026');
}
g.ell(0.5, 0.26, 0.035, f ? 0.014 : 0.009, C.L);
g.ell(0.53, 0.245, 0.006, 0.004, '#1a1026');

g.line([[0.42, 0.3], [0.5, 0.37], [0.58, 0.3]], C.G, 1);
g.poly([[0.46, 0.36], [0.54, 0.36], [0.56, 0.42], [0.5, 0.45], [0.44, 0.42]], C.G);
for (let i = 0; i < 3; i++) g.line([[0.5, 0.445], [0.46 + i * 0.04, 0.365]], C.TD, 0.8);
if (f) for (const [x, y] of [[0.42, 0.4], [0.58, 0.4], [0.5, 0.48]]) R(x, y, 0.012, C.GL);
}


const SH = { G: '#f0c040', GL: '#fff0a0', GD: '#a87a20', P: '#ffd8e8', K: '#6a4a18' };

function voiceShell(g0, f) {
const g = fit(g0, 30);
const C = SH;
const op = f ? 0.06 : 0;

g.poly([[0.12, 0.6], [0.88, 0.6], [0.78, 0.86], [0.5, 0.94], [0.22, 0.86]], C.GD);
g.poly([[0.16, 0.6], [0.84, 0.6], [0.74, 0.82], [0.5, 0.9], [0.26, 0.82]], C.G);

g.ell(0.5, 0.6 - op / 2, 0.32, 0.04 + op, C.P);

const top = 0.08 - op;
g.poly([[0.1, 0.6 - op], [0.2, 0.26 - op], [0.5, top], [0.8, 0.26 - op], [0.9, 0.6 - op]], C.GD);
g.poly([[0.14, 0.58 - op], [0.23, 0.28 - op], [0.5, top + 0.04], [0.77, 0.28 - op], [0.86, 0.58 - op]], C.G);
for (let i = 0; i < 7; i++) {
const a = Math.PI * (0.12 + (i / 6) * 0.76);
g.line([[0.5, 0.6 - op], [0.5 - Math.cos(a) * 0.36, 0.6 - op - Math.sin(a) * 0.46]], C.K, 0.8);
}
g.poly([[0.36, 0.26 - op], [0.5, top + 0.06], [0.44, 0.3 - op]], C.GL);
g.rect(0.4, 0.58 - op, 0.2, 0.06, C.GD);
}

export function addC7Art(ART) {

ART.nokonoko = { size: [40, 44], pal: pal(NK), draw: nokonoko };
ART.pakkun = { size: [44, 56], pal: pal(PK), draw: pakkun };
ART.card_soldier = { size: [42, 56], pal: pal(CS), draw: cardSoldier };
ART.march_broom = { size: [42, 58], pal: pal(MB), draw: marchBroom };
ART.gesso = { size: [36, 46], pal: pal(GS), draw: gesso };

ART.c7_gate = { size: [100, 92], npc: 0.6, pal: pal(EL), draw: gateEel };
ART.c7_temple = { size: [112, 124], npc: 0.6, pal: pal(OC), draw: octaria };

ART.c7_shell = { size: [30, 26], pal: Object.values(SH), draw: voiceShell };

addC7sArt(ART);
}
