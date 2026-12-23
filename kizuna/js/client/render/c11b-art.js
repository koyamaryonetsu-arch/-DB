










import { fit, spark, bez } from './ch3-draw.js?v=fa5bfdad8296';

const EYE = ['#ffffff', '#1a1026'];
const pal = (P) => [...new Set([...Object.values(P), ...EYE])];


const CT = {
B: '#4a4a78', BD: '#2e2e52', BL: '#7a7ab0', // 体（夜の 色）
Y: '#ffe070', // 目・月
R: '#8a4a3a', RD: '#5a2e24', // 屋根
P: '#ff9ab0', K: '#1a1026', W: '#ffffff',
};
function cat(g0, f) {
const g = fit(g0, 44);
const C = CT;
const k = g.w / g.h;
const sw = f ? 0.03 : -0.03;

g.poly([[0.0, 0.84], [0.5, 0.7], [1.0, 0.84], [1.0, 0.98], [0.0, 0.98]], C.RD);
g.poly([[0.02, 0.86], [0.5, 0.73], [0.98, 0.86], [0.98, 0.92], [0.02, 0.92]], C.R);

g.ell(0.86, 0.14, 0.08, 0.08 * k, C.Y);
g.ell(0.83, 0.12, 0.07, 0.07 * k, C.BD);

g.line(bez([[0.68, 0.72], [0.9, 0.66], [0.86, 0.4 + sw], [0.78, 0.36 + sw]], 10), C.BD, 3);

g.ell(0.5, 0.62, 0.2, 0.15, C.BD);
g.ell(0.5, 0.6, 0.18, 0.13, C.B);
g.ell(0.46, 0.66, 0.08, 0.06, C.BL);

const hx = 0.42, hy = 0.36;
g.poly([[hx - 0.14, hy - 0.02], [hx - 0.13, hy - 0.2], [hx - 0.04, hy - 0.08]], C.BD);
g.poly([[hx + 0.14, hy - 0.02], [hx + 0.13, hy - 0.2], [hx + 0.04, hy - 0.08]], C.BD);
g.poly([[hx - 0.12, hy - 0.04], [hx - 0.11, hy - 0.16], [hx - 0.05, hy - 0.08]], C.P);
g.ell(hx, hy, 0.15, 0.13, C.BD);
g.ell(hx, hy - 0.01, 0.13, 0.11, C.B);

for (const ex of [hx - 0.06, hx + 0.06]) {
g.ell(ex, hy - 0.02, 0.035, 0.035 * k, C.Y);
g.ell(ex + 0.005, hy - 0.03, 0.014, 0.022 * k, C.K);
}
g.ell(hx, hy + 0.04, 0.015, 0.01, C.P);
g.line([[hx - 0.04, hy + 0.07], [hx, hy + 0.06], [hx + 0.04, hy + 0.07]], C.K, 1);

g.line([[hx - 0.08, hy + 0.04], [hx - 0.2, hy + 0.02]], C.BL, 1);
g.line([[hx + 0.08, hy + 0.04], [hx + 0.2, hy + 0.02]], C.BL, 1);

g.ell(0.42, 0.74, 0.04, 0.03, C.BL);
g.ell(0.56, 0.74, 0.04, 0.03, C.BL);
spark(g, 0.18, 0.18 + sw, 0.04, C.Y, C.W);
}


const LP = {
M: '#b88a3a', MD: '#7a5a22', ML: '#e8c070', // ランプの 金具
G: '#fff0a0', GL: '#ffffff', GD: '#ffc040', // 火・ガラス
T: '#f4ead0', TD: '#c8b890', // 名前の 札
S: '#6a4a2a', K: '#1a1026', W: '#ffffff',
};
function lamp(g0, f) {
const g = fit(g0, 36);
const C = LP;
const k = g.w / g.h;
const up = f ? 0.02 : 0;

g.ell(0.5, 0.42 - up, 0.42, 0.3, C.GD);
g.ell(0.5, 0.42 - up, 0.36, 0.25, C.G);

g.line([[0.44, 0.08 - up], [0.5, 0.03 - up], [0.56, 0.08 - up]], C.MD, 2);

g.poly([[0.32, 0.16 - up], [0.68, 0.16 - up], [0.6, 0.22 - up], [0.4, 0.22 - up]], C.M);
g.poly([[0.34, 0.22 - up], [0.66, 0.22 - up], [0.68, 0.56 - up], [0.32, 0.56 - up]], C.ML);
g.poly([[0.38, 0.25 - up], [0.62, 0.25 - up], [0.63, 0.53 - up], [0.37, 0.53 - up]], C.GL);

g.poly([[0.5, 0.29 - up - (f ? 0.02 : 0)], [0.56, 0.44 - up], [0.5, 0.5 - up], [0.44, 0.44 - up]], C.GD);
g.poly([[0.5, 0.34 - up], [0.53, 0.44 - up], [0.5, 0.48 - up], [0.47, 0.44 - up]], C.G);

for (const ex of [0.44, 0.56]) { g.ell(ex, 0.42 - up, 0.03, 0.03 * k, C.K); g.ell(ex + 0.01, 0.41 - up, 0.01, 0.01 * k, C.W); }
g.poly([[0.3, 0.56 - up], [0.7, 0.56 - up], [0.64, 0.62 - up], [0.36, 0.62 - up]], C.MD);

g.line([[0.5, 0.62 - up], [0.5, 0.7]], C.S, 1);
g.poly([[0.32, 0.7], [0.68, 0.7], [0.68, 0.9], [0.32, 0.9]], C.TD);
g.poly([[0.34, 0.72], [0.66, 0.72], [0.66, 0.88], [0.34, 0.88]], C.T);

g.line([[0.4, 0.77], [0.6, 0.77]], C.S, 1);
g.line([[0.4, 0.82], [0.54, 0.82]], C.S, 1);
}


const CL = {
C: '#d8dcf0', CD: '#a8acc8', CL: '#f4f6ff', // 雲
R: '#9ab8e8', // 雨つぶ
P: '#e8b8d0', K: '#3a3a5a', W: '#ffffff',
};
function cloud(g0, f) {
const g = fit(g0, 48);
const C = CL;
const k = g.w / g.h;
const up = f ? 0.025 : 0;

for (const [x, y] of [[0.3, 0.82], [0.48, 0.88], [0.66, 0.8]]) g.ell(x, y + (f ? 0.03 : 0), 0.018, 0.035, C.R);

const blob = (dx, dy, c) => {
g.ell(0.32 + dx, 0.5 + dy - up, 0.18, 0.17, c);
g.ell(0.52 + dx, 0.4 + dy - up, 0.22, 0.22, c);
g.ell(0.7 + dx, 0.52 + dy - up, 0.17, 0.16, c);
g.ell(0.5 + dx, 0.6 + dy - up, 0.3, 0.13, c);
};
blob(0, 0.03, C.CD);
blob(0, 0, C.C);
g.ell(0.46, 0.32 - up, 0.1, 0.06, C.CL);

g.line([[0.4, 0.5 - up], [0.46, 0.51 - up]], C.K, 1.6);
g.line([[0.56, 0.51 - up], [0.62, 0.5 - up]], C.K, 1.6);
g.ell(0.38, 0.57 - up, 0.04, 0.02, C.P);
g.ell(0.64, 0.57 - up, 0.04, 0.02, C.P);
g.ell(0.51, 0.58 - up, 0.03, 0.02 * k, C.K);

g.line(bez([[0.78, 0.2], [0.84, 0.12], [0.9, 0.2], [0.84, 0.26]], 8), C.CD, 1.4);
g.ell(0.84, 0.31, 0.012, 0.012 * k, C.CD);
}


const KP = {
C: '#2e3a78', CD: '#1c2450', CL: '#4a5aa8', // コート
F: '#f0ecf8', FD: '#c8c0d8', // 仮面の 顔
H: '#1a1838', // ぼうし
M: '#c89a3a', MD: '#8a6420', ML: '#f0d080', // ランプの 金具
G: '#fff0a0', GL: '#ffffff', GD: '#ffb840', // 明るい 光
S: '#3a3070', SL: '#7a70c0', // 暗い かげの 光
K: '#1a1026', W: '#ffffff', B: '#4a3a2a',
};
function keeper(g0, f) {
const g = fit(g0, 200);
const C = KP;
const k = g.w / g.h;
const dark = f >= 2;
const fr = f % 2;
const sw = fr ? 0.01 : -0.01;

if (dark) {
g.ell(0.5, 0.56, 0.48, 0.4, C.S);
g.ell(0.5, 0.56, 0.4, 0.33, '#26204e');
} else {
g.ell(0.5, 0.56, 0.48, 0.4, C.GD);
g.ell(0.5, 0.56, 0.42, 0.35, C.G);
for (const [x, y] of [[0.12, 0.3], [0.88, 0.36], [0.16, 0.78], [0.86, 0.74]]) spark(g, x, y + sw, 0.03, C.GL, C.W);
}

g.poly([[0.3, 0.42], [0.7, 0.42], [0.8, 0.96], [0.2, 0.96]], C.CD);
g.poly([[0.33, 0.42], [0.67, 0.42], [0.76, 0.94], [0.24, 0.94]], C.C);
g.poly([[0.48, 0.44], [0.52, 0.44], [0.54, 0.94], [0.46, 0.94]], C.CL);

g.ell(0.4, 0.96, 0.06, 0.025, C.K);
g.ell(0.6, 0.96, 0.06, 0.025, C.K);

g.poly([[0.3, 0.46], [0.22, 0.62], [0.32, 0.66], [0.38, 0.52]], C.CD);
g.poly([[0.7, 0.46], [0.78, 0.62], [0.68, 0.66], [0.62, 0.52]], C.CD);

const ly = 0.62 + sw;
g.line([[0.5, ly - 0.16], [0.5, ly - 0.2]], C.MD, 3);
g.poly([[0.36, ly - 0.14], [0.64, ly - 0.14], [0.6, ly - 0.1], [0.4, ly - 0.1]], C.M);
g.poly([[0.38, ly - 0.1], [0.62, ly - 0.1], [0.64, ly + 0.12], [0.36, ly + 0.12]], C.MD);
g.poly([[0.4, ly - 0.08], [0.6, ly - 0.08], [0.61, ly + 0.1], [0.39, ly + 0.1]], dark ? '#4a4280' : C.GL);
if (dark) {
g.poly([[0.5, ly + 0.0], [0.52, ly + 0.05], [0.5, ly + 0.08], [0.48, ly + 0.05]], C.SL);
} else {
g.poly([[0.5, ly - 0.06 - (fr ? 0.01 : 0)], [0.56, ly + 0.03], [0.5, ly + 0.08], [0.44, ly + 0.03]], C.GD);
g.poly([[0.5, ly - 0.02], [0.53, ly + 0.03], [0.5, ly + 0.06], [0.47, ly + 0.03]], C.G);
}
g.poly([[0.35, ly + 0.12], [0.65, ly + 0.12], [0.6, ly + 0.16], [0.4, ly + 0.16]], C.M);

g.ell(0.34, ly + 0.02, 0.035, 0.03, C.FD);
g.ell(0.66, ly + 0.02, 0.035, 0.03, C.FD);

g.poly([[0.36, 0.4], [0.5, 0.46], [0.64, 0.4], [0.6, 0.36], [0.4, 0.36]], C.CL);
const hx = 0.5, hy = 0.27;
g.ell(hx, hy, 0.1, 0.11, C.FD);
g.ell(hx, hy - 0.004, 0.092, 0.102, C.F);
for (const ex of [hx - 0.04, hx + 0.04]) {
g.ell(ex, hy - 0.01, 0.02, 0.012 * k, dark ? '#d8d0ff' : C.K);
}
g.line([[hx - 0.02, hy + 0.05], [hx + 0.02, hy + 0.05]], C.K, 2);

g.poly([[hx - 0.13, hy - 0.08], [hx + 0.13, hy - 0.08], [hx + 0.1, hy - 0.11], [hx - 0.1, hy - 0.11]], C.H);
g.poly([[hx - 0.08, hy - 0.11], [hx + 0.08, hy - 0.11], [hx + 0.07, hy - 0.24], [hx - 0.07, hy - 0.24]], C.H);
g.poly([[hx - 0.08, hy - 0.14], [hx + 0.08, hy - 0.14], [hx + 0.08, hy - 0.12], [hx - 0.08, hy - 0.12]], dark ? C.SL : C.M);
}


const OB = {
R: '#f8f8ff', RD: '#c8c8e8', RL: '#ffffff', // 白い 衣
V: '#d8d4ff', // うすい 衣
CL: '#e8eaf8', CD: '#a8acd0', // 雲の 車
F: '#f6e8e0', FD: '#d8c0b8', // 顔
HR: '#2a2a48', // かみ
G: '#ffe9a0', GD: '#d8b050', // 三日月の かんむり
K: '#1a1026', W: '#ffffff', P: '#e8a0b0',
};
function oboro(g0, f) {
const g = fit(g0, 224);
const C = OB;
const k = g.w / g.h;
const away = f >= 2;
const fr = f % 2;

const s = away ? (fr ? 0.5 : 0.62) : 1;
const ox = 0.5, oy = away ? (fr ? 0.3 : 0.38) : 0.5;
const P = (x, y) => [ox + (x - 0.5) * s, oy + (y - 0.5) * s];
const poly = (pts, c) => g.poly(pts.map(([x, y]) => P(x, y)), c);
const ell = (x, y, rx, ry, c) => { const [px, py] = P(x, y); g.ell(px, py, rx * s, ry * s, c); };
const line = (pts, c, lw) => g.line(pts.map(([x, y]) => P(x, y)), c, lw * s);

const sw = fr ? 0.012 : -0.012;

ell(0.5, 0.86, 0.36, 0.08, C.CD);
for (const [x, y, r] of [[0.24, 0.84, 0.1], [0.38, 0.8, 0.12], [0.56, 0.79, 0.13], [0.74, 0.83, 0.1]]) ell(x, y, r, r * 0.7, C.CL);

poly([[0.36, 0.34], [0.12, 0.5 + sw], [0.2, 0.74], [0.4, 0.6]], C.V);
poly([[0.64, 0.34], [0.88, 0.5 - sw], [0.8, 0.74], [0.6, 0.6]], C.V);

poly([[0.4, 0.34], [0.6, 0.34], [0.68, 0.8], [0.32, 0.8]], C.RD);
poly([[0.42, 0.34], [0.58, 0.34], [0.65, 0.78], [0.35, 0.78]], C.R);
line([[0.5, 0.36], [0.5, 0.78]], C.RD, 2);

poly([[0.42, 0.38], [0.3, 0.56], [0.4, 0.62], [0.5, 0.52]], C.RD);
poly([[0.58, 0.38], [0.7, 0.56], [0.6, 0.62], [0.5, 0.52]], C.RD);
poly([[0.43, 0.4], [0.33, 0.55], [0.41, 0.6], [0.5, 0.52]], C.RL);
poly([[0.57, 0.4], [0.67, 0.55], [0.59, 0.6], [0.5, 0.52]], C.RL);

const hx = 0.5, hy = 0.25;
ell(hx, hy + 0.02, 0.085, 0.11, C.HR);
ell(hx, hy, 0.065, 0.075, C.FD);
ell(hx, hy - 0.004, 0.06, 0.07, C.F);

line([[hx - 0.035, hy - 0.005], [hx - 0.012, hy - 0.002]], C.K, 1.6);
line([[hx + 0.012, hy - 0.002], [hx + 0.035, hy - 0.005]], C.K, 1.6);
line([[hx - 0.012, hy + 0.04], [hx + 0.012, hy + 0.04]], C.P, 1.4);

poly([[hx - 0.07, hy - 0.02], [hx - 0.09, hy + 0.14], [hx - 0.05, hy + 0.12]], C.HR);
poly([[hx + 0.07, hy - 0.02], [hx + 0.09, hy + 0.14], [hx + 0.05, hy + 0.12]], C.HR);

ell(hx, hy - 0.09, 0.04, 0.04, C.GD);
ell(hx, hy - 0.092, 0.035, 0.035, C.G);
ell(hx + 0.014, hy - 0.1, 0.03, 0.03, C.HR);
if (!away) for (const [x, y] of [[0.16, 0.2], [0.3, 0.12], [0.9, 0.56]]) spark(g, x, y + sw, 0.02, C.G, C.W);
}


const TN = {
R: '#f8f8ff', RD: '#c8c8e8', V: '#d8d4ff', VL: '#efeaff',
F: '#f6e8e0', HR: '#3a3a60', G: '#ffe9a0', K: '#1a1026', P: '#e8a0b0', W: '#ffffff',
};
function tennin(g0, f) {
const g = fit(g0, 96);
const C = TN;
const k = g.w / g.h;
const up = f ? 0.02 : 0;

g.line(bez([[0.36, 0.12 - up], [0.5, 0.06 - up], [0.64, 0.12 - up]], 8), C.G, 2);

g.poly([[0.4, 0.36 - up], [0.06, 0.5 + (f ? 0.04 : 0)], [0.14, 0.62], [0.42, 0.56 - up]], C.V);
g.poly([[0.6, 0.36 - up], [0.94, 0.5 - (f ? 0.04 : 0)], [0.86, 0.62], [0.58, 0.56 - up]], C.V);
g.poly([[0.38, 0.6 - up], [0.2, 0.92], [0.34, 0.86], [0.46, 0.7 - up]], C.VL);
g.poly([[0.62, 0.6 - up], [0.8, 0.92], [0.66, 0.86], [0.54, 0.7 - up]], C.VL);

g.poly([[0.42, 0.34 - up], [0.58, 0.34 - up], [0.66, 0.84 - up], [0.34, 0.84 - up]], C.RD);
g.poly([[0.44, 0.34 - up], [0.56, 0.34 - up], [0.63, 0.82 - up], [0.37, 0.82 - up]], C.R);

g.poly([[0.44, 0.38 - up], [0.28, 0.5 - up], [0.36, 0.56 - up], [0.48, 0.46 - up]], C.RD);
g.poly([[0.56, 0.38 - up], [0.72, 0.5 - up], [0.64, 0.56 - up], [0.52, 0.46 - up]], C.RD);

const hx = 0.5, hy = 0.24 - up;
g.ell(hx, hy + 0.01, 0.1, 0.1, C.HR);
g.ell(hx, hy, 0.08, 0.075, C.F);
for (const ex of [hx - 0.035, hx + 0.035]) g.ell(ex, hy, 0.014, 0.012 * k, C.K);
g.ell(hx - 0.055, hy + 0.03, 0.02, 0.01, C.P);
g.ell(hx + 0.055, hy + 0.03, 0.02, 0.01, C.P);
g.ell(hx, hy - 0.08, 0.05, 0.025, C.HR); // かみの おだんご
spark(g, 0.82, 0.2 + up, 0.04, C.G, C.W);
}

export function addC11bArt(ART) {

if (ART.amber_moth) ART.c11b_moth = { ...ART.amber_moth, tint: { hueTo: 230, sat: 0.35, light: 1.2 } };
if (ART.kage_boushi) ART.c11b_kage = { ...ART.kage_boushi, tint: { hueTo: 245, sat: 0.6, light: 0.85 } };
if (ART.clockwork_guard) ART.c11b_guard = { ...ART.clockwork_guard, tint: { hueTo: 215, sat: 0.3, light: 1.15 } };
if (ART.stardust_slime) ART.c11b_dim = { ...ART.stardust_slime, tint: { hueTo: 240, sat: 0.12, light: 0.9 } };

ART.c11b_cat = { size: [44, 40], pal: pal(CT), draw: cat };
ART.c11b_lamp = { size: [36, 44], pal: pal(LP), draw: lamp };
ART.c11b_cloud = { size: [48, 40], pal: pal(CL), draw: cloud };

ART.c11b_keeper = { size: [200, 224], npc: 0.6, pal: pal(KP).concat(['#26204e', '#4a4280']), draw: keeper };
ART.c11b_oboro = { size: [224, 224], npc: 0.6, pal: pal(OB), draw: oboro };
ART.c11b_tennin = { size: [96, 112], npc: 0.6, pal: pal(TN), draw: tennin };
}
