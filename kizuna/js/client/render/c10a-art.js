











import { fit, spark, bez } from './ch3-draw.js?v=920969a41edb';
import { sparkled } from './c9a-art.js?v=920969a41edb';

const EYE = ['#ffffff', '#1a1026'];
const pal = (P) => [...new Set([...Object.values(P), ...EYE])];


const TT = {
S: '#2e2a2a', SD: '#1a1616', SL: '#4a4442', // こうら
L: '#ff7a2a', LL: '#ffd060', // ようがん
B: '#8a6a4a', BD: '#5a4430', BL: '#b08a62', // 体
K: '#1a1026', W: '#ffffff',
};
function turtle(g0, f) {
const g = fit(g0, 56);
const C = TT;
const k = g.w / g.h;
const up = f ? 0.015 : 0;

for (const x of [0.26, 0.44, 0.62, 0.78]) { g.ell(x, 0.84, 0.07, 0.06, C.BD); g.ell(x, 0.83, 0.06, 0.05, C.B); }

g.ell(0.14, 0.6 - up, 0.11, 0.1, C.BD);
g.ell(0.14, 0.59 - up, 0.1, 0.09, C.B);
g.ell(0.1, 0.55 - up, 0.025, 0.03 * k, C.W);
g.ell(0.095, 0.56 - up, 0.014, 0.02 * k, C.K);
g.line([[0.06, 0.64 - up], [0.12, 0.66 - up]], C.BD, 1.2);

g.ell(0.52, 0.62 - up, 0.36, 0.26, C.SD);
g.ell(0.52, 0.58 - up, 0.34, 0.24, C.S);
for (const [x, y, r] of [[0.4, 0.5, 0.09], [0.58, 0.46, 0.1], [0.72, 0.56, 0.08], [0.48, 0.66, 0.08], [0.64, 0.68, 0.07]]) g.ell(x, y - up, r, r * 0.8, C.SL);

const glow = f ? C.LL : C.L;
g.line([[0.32, 0.56 - up], [0.4, 0.6 - up], [0.5, 0.56 - up], [0.6, 0.58 - up], [0.7, 0.5 - up]], glow, 2);
g.line([[0.5, 0.56 - up], [0.54, 0.7 - up]], glow, 1.6);
g.line([[0.6, 0.58 - up], [0.68, 0.72 - up]], C.L, 1.4);

g.ell(0.58, 0.3 - up * 2, 0.04, 0.03, '#8a8080');
g.ell(0.62, 0.24 - up * 3, 0.03, 0.025, '#a8a0a0');
}


const PT = {
P: '#b8643a', PD: '#7a3e22', PL: '#d88a5a', // つぼ
G: '#e8c060', GD: '#b08a30', // もようの 金
F: '#ff9a2a', FL: '#ffe070', FD: '#e0502a', // 火
K: '#1a1026', W: '#ffffff',
};
function pot(g0, f) {
const g = fit(g0, 48);
const C = PT;
const k = g.w / g.h;
const up = f ? 0.02 : 0;

const fl = f ? 0.04 : 0;
g.poly([[0.32, 0.36], [0.4, 0.12 - fl], [0.48, 0.24], [0.56, 0.06 + fl], [0.64, 0.22], [0.7, 0.1 - fl], [0.7, 0.36]], C.FD);
g.poly([[0.36, 0.36], [0.44, 0.18 - fl], [0.52, 0.28], [0.6, 0.14 + fl], [0.66, 0.36]], C.F);
g.ell(0.51, 0.32, 0.12, 0.06, C.FL);

g.ell(0.5, 0.66, 0.3, 0.26, C.PD);
g.ell(0.5, 0.64, 0.29, 0.25, C.P);
g.ell(0.4, 0.56, 0.07, 0.1, C.PL);
g.rect(0.34, 0.34, 0.32, 0.06, C.PD);
g.rect(0.36, 0.33, 0.28, 0.04, C.P);

g.line([[0.24, 0.66], [0.76, 0.66]], C.GD, 1.6);
g.line(bez([[0.38, 0.74], [0.44, 0.7], [0.5, 0.78], [0.56, 0.7], [0.62, 0.74]], 8), C.G, 1.4);

for (const ex of [0.42, 0.58]) { g.ell(ex, 0.54 - up, 0.04, 0.04 * k, C.PD); g.ell(ex, 0.54 - up, 0.025, 0.025 * k, C.FL); }
g.poly([[0.44, 0.6 - up], [0.56, 0.6 - up], [0.5, 0.64 - up]], C.FD);

for (const x of [0.32, 0.5, 0.68]) g.rect(x - 0.03, 0.88, 0.06, 0.06, C.PD);
}


const BT = {
B: '#4a6a3a', BD: '#2e4424', BL: '#7a9a5a', // からだ（こけの 緑）
H: '#8a6a44', HD: '#5a442c', // 根の つの
L: '#3a2a1e', K: '#1a1026', W: '#ffffff', Y: '#e8f088',
};
function beetle(g0, f) {
const g = fit(g0, 56);
const C = BT;
const k = g.w / g.h;
const up = f ? 0.015 : 0;

for (const [x, d] of [[0.34, -1], [0.5, -1], [0.66, -1], [0.38, 1], [0.54, 1], [0.7, 1]]) g.line([[x, 0.72], [x + d * 0.06, 0.84], [x + d * 0.1, 0.88]], C.L, 2);

g.ell(0.56, 0.62 - up, 0.3, 0.2, C.BD);
g.ell(0.56, 0.6 - up, 0.29, 0.19, C.B);
g.line([[0.56, 0.42 - up], [0.56, 0.78 - up]], C.BD, 1.6);
g.ell(0.46, 0.52 - up, 0.08, 0.05, C.BL);

for (const [x, y] of [[0.66, 0.56], [0.44, 0.66], [0.7, 0.68]]) g.ell(x, y - up, 0.025, 0.02, C.Y);

g.ell(0.24, 0.62 - up, 0.12, 0.11, C.BD);
g.ell(0.24, 0.61 - up, 0.11, 0.1, C.B);
g.ell(0.18, 0.58 - up, 0.03, 0.035 * k, C.W);
g.ell(0.175, 0.59 - up, 0.017, 0.022 * k, C.K);

g.line([[0.2, 0.52 - up], [0.12, 0.34 - up], [0.06, 0.2 - up]], C.HD, 4);
g.line([[0.12, 0.34 - up], [0.2, 0.22 - up]], C.HD, 3);
g.line([[0.06, 0.2 - up], [0.02, 0.12 - up]], C.H, 2);
g.line([[0.2, 0.22 - up], [0.24, 0.14 - up]], C.H, 2);
g.line([[0.08, 0.27 - up], [0.02, 0.26 - up]], C.H, 1.6);
}


const BG = {
G: '#5aa84a', GD: '#3a7a32', GL: '#9ad87a', // 葉
T: '#8a6a44', // 糸と 根
F: '#ffe0b0', K: '#1a1026', W: '#ffffff', P: '#ff9ab0',
};
function bag(g0, f) {
const g = fit(g0, 44);
const C = BG;
const k = g.w / g.h;
const sw = f ? 0.03 : -0.03;

g.rect(0, 0, 1, 0.05, C.T);
g.line([[0.5, 0.04], [0.5 + sw, 0.2]], C.T, 1.2);

const cx = 0.5 + sw;
g.ell(cx, 0.58, 0.24, 0.36, C.GD);
for (const [dx, y, r] of [[-0.08, 0.36, 0.14], [0.08, 0.42, 0.14], [-0.1, 0.56, 0.15], [0.1, 0.62, 0.15], [0, 0.78, 0.13]]) {
g.ell(cx + dx, y, r, r * 0.9, C.G);
g.line([[cx + dx - r * 0.6, y], [cx + dx + r * 0.6, y]], C.GD, 1);
}
g.ell(cx - 0.08, 0.34, 0.05, 0.03, C.GL);

g.ell(cx, 0.26, 0.1, 0.08, C.F);
for (const ex of [-0.04, 0.04]) g.ell(cx + ex, 0.26, 0.018, 0.024 * k, C.K);
g.ell(cx - 0.065, 0.3, 0.02, 0.012, C.P);
g.ell(cx + 0.065, 0.3, 0.02, 0.012, C.P);
}


const TM = {
E: '#fff4dc', ED: '#e8d4b0', EL: '#ffffff', ES: '#c8a878', // たまごの 体（クリーム・ぽつぽつ）
O: '#3a2a20', // 目の 下の 線
GG: '#7ad8e8', GR: '#c89a3a', GRD: '#8a6420', GW: '#dffaff', // ゴーグル
SP: '#c8ccd8', SPD: '#8a8ea0', // ばねの ひげ（銀）
CT: '#9ae0c0', CTD: '#5ab090', // ミントの 白衣
M: '#ffb090', // 口
Y: '#f0b830', YD: '#b87a18', YL: '#ffd870', // メカ（黄）
BR: '#5a3e2a', BRD: '#3a2818', // キャタピラ（こげ茶）
D: '#c8ccd8', DD: '#8a8ea0', DL: '#eef0f6', // ドリル
R: '#ff6a4a', // ランプ
SM: '#c8c0c0', SML: '#e8e4e4', // けむり
K: '#1a1026', W: '#ffffff', SW: '#9ad8ff',
};
function drillMecha(g, C, f, stop) {
const k = g.w / g.h;

g.ell(0.42, 0.86, 0.36, 0.08, C.BRD);
g.rect(0.08, 0.8, 0.68, 0.12, C.BRD);
g.ell(0.1, 0.86, 0.06, 0.06 * k, C.BR);
g.ell(0.74, 0.86, 0.06, 0.06 * k, C.BR);
for (let i = 0; i < 8; i++) g.rect(0.12 + i * 0.08 + (stop ? 0 : f ? 0.04 : 0), 0.8, 0.03, 0.12, C.BR);

g.poly([[0.1, 0.8], [0.74, 0.8], [0.78, 0.56], [0.14, 0.52]], C.YD);
g.poly([[0.12, 0.78], [0.72, 0.78], [0.75, 0.58], [0.16, 0.55]], C.Y);
g.poly([[0.16, 0.58], [0.72, 0.6], [0.72, 0.64], [0.16, 0.62]], C.YL);

for (const x of [0.2, 0.32, 0.44, 0.56, 0.68]) g.ell(x, 0.74, 0.012, 0.012 * k, C.YD);
g.ell(0.22, 0.66, 0.025, 0.025 * k, stop ? '#6a6a6a' : C.R);

g.ell(0.4, 0.68, 0.04, 0.04 * k, C.W);
g.line([[0.4, 0.68], [0.4 + (stop ? 0.03 : 0.01), 0.68 - (stop ? 0.01 : 0.03)]], C.K, 1.6);

g.poly([[0.74, 0.58], [0.74, 0.78], [0.98, 0.68]], C.DD);
g.poly([[0.75, 0.6], [0.75, 0.74], [0.96, 0.67]], C.D);
for (let i = 0; i < 4; i++) {
const x0 = 0.76 + i * 0.05 + (stop ? 0 : f ? 0.025 : 0);
const h = 0.09 * (1 - (x0 - 0.74) / 0.25);
g.line([[x0, 0.68 - h], [x0 + 0.03, 0.68 + h * 0.6]], C.DL, 1.6);
}

if (!stop) for (let i = 0; i < 3; i++) g.line([[0.99, 0.6 + i * 0.05], [1.0, 0.62 + i * 0.05]], C.DL, 1);

g.ell(0.44, 0.54, 0.2, 0.05, C.YD);
}
function tamagonBody(g, C, f, stop) {
const k = g.w / g.h;
const up = stop ? 0 : f ? 0.008 : 0;

g.ell(0.44, 0.5 - up, 0.17, 0.08, C.CTD);
g.ell(0.44, 0.49 - up, 0.16, 0.07, C.CT);

g.ell(0.44, 0.33 - up, 0.15, 0.2, C.ED);
g.ell(0.44, 0.32 - up, 0.145, 0.195, C.E);
g.ell(0.38, 0.22 - up, 0.04, 0.06, C.EL);
for (const [x, y] of [[0.5, 0.2], [0.53, 0.3], [0.36, 0.4], [0.5, 0.42], [0.42, 0.16]]) g.ell(x, y - up, 0.012, 0.01, C.ES);

for (const ex of [0.39, 0.49]) {
g.ell(ex, 0.28 - up, 0.05, 0.05 * k, C.GRD);
g.ell(ex, 0.28 - up, 0.043, 0.043 * k, C.GR);
g.ell(ex, 0.28 - up, 0.034, 0.034 * k, C.GG);
g.ell(ex - 0.012, 0.268 - up, 0.012, 0.012 * k, C.GW);
g.ell(ex + 0.004, 0.284 - up, 0.012, 0.014 * k, C.K);
}
g.line([[0.29, 0.28 - up], [0.34, 0.28 - up]], C.GRD, 2);
g.line([[0.54, 0.28 - up], [0.59, 0.28 - up]], C.GRD, 2);
g.rect(0.43, 0.275 - up, 0.02, 0.01, C.GRD);

for (const s of [-1, 1]) {
const pts = [];
for (let i = 0; i <= 24; i++) {
const t = i / 24;
const a = t * Math.PI * 6;
pts.push([0.44 + s * (0.02 + t * 0.12), 0.36 - up + Math.sin(a) * 0.012 + (stop ? t * 0.03 : 0)]);
}
g.line(pts, C.SPD, 2.2);
g.line(pts, C.SP, 1.2);
}

g.ell(0.44, 0.4 - up, stop ? 0.02 : 0.025, stop ? 0.012 : 0.015, C.M);

g.line([[0.32, 0.5 - up], [0.28, 0.46 - up]], C.CTD, 3);
g.line([[0.56, 0.5 - up], [0.6, 0.46 - up]], C.CTD, 3);
g.ell(0.28, 0.45 - up, 0.02, 0.02 * k, C.E);
g.ell(0.6, 0.45 - up, 0.02, 0.02 * k, C.E);
g.line([[0.6, 0.46 - up], [0.62, 0.52]], C.BRD, 1.6);
}
function tamagon(g0, f) {
const g = fit(g0, 224);
const C = TM;
const stop = f >= 2;
drillMecha(g, C, f % 2, stop);
tamagonBody(g, C, f % 2, stop);
if (stop) {

for (const [x, y, r] of [[0.7, 0.42, 0.06], [0.78, 0.32, 0.07], [0.68, 0.22, 0.05], [0.16, 0.44, 0.05]]) {
g.ell(x, y - (f % 2 ? 0.02 : 0), r, r * 0.8, C.SM);
g.ell(x - r * 0.3, y - r * 0.3 - (f % 2 ? 0.02 : 0), r * 0.5, r * 0.4, C.SML);
}
g.ell(0.6, 0.2, 0.014, 0.024, C.SW);
g.ell(0.27, 0.24, 0.012, 0.02, C.SW);
} else {

spark(g, 0.97, 0.62 + (f ? 0.04 : 0), 0.03, '#ffd040', '#ffffff');
}
}


const MD = {
H: '#6a8a4a', HD: '#46602e', HL: '#8aaa62', HS: '#f4ecc8', // きのこの かさの ぼうし（オリーブ・クリームの 水玉）
S: '#e4e8d4', SD: '#c4c8b0', // 顔（うすい みどりの 白）
C: '#2e5a5e', CD: '#1e3e42', CL: '#4a7a7c', DR: '#9ad8e0', // しめった マント（あお緑）・しずく
MO: '#e8c040', MOD: '#a8801a', MW: '#eaf8ff', // かためがね
B: '#b8743e', BD: '#7a4a26', BL: '#e0a070', // メカの 玉（どう色）
P: '#9aa0a8', PD: '#5a6068', // プロペラ
N: '#c8e070', NL: '#f0ffb0', // ほうしの ふき出し口・ほうし
M: '#8a4a5a', K: '#1a1026', W: '#ffffff', SM: '#b8c0b0',
};
function kabiMecha(g, C, f, stop) {
const k = g.w / g.h;
const y0 = stop ? 0.08 : f ? -0.012 : 0;

g.ell(0.5, 0.94, stop ? 0.3 : 0.22, 0.03, '#00000033');

for (const s of [-1, 1]) {
const x = 0.5 + s * 0.34;
g.rect(x - 0.01, 0.62 + y0, 0.02, 0.08, C.PD);
if (stop) g.poly([[x - 0.02, 0.7 + y0], [x + 0.02, 0.7 + y0], [x + s * 0.03, 0.82 + y0]], C.P);
else if (f) g.ell(x, 0.6 + y0, 0.1, 0.018, C.P);
else { g.ell(x, 0.6 + y0, 0.04, 0.018, C.P); g.line([[x - 0.1, 0.6 + y0], [x + 0.1, 0.6 + y0]], C.PD, 1); }
}

g.ell(0.5, 0.7 + y0, 0.28, 0.22, C.BD);
g.ell(0.5, 0.69 + y0, 0.27, 0.21, C.B);
g.ell(0.4, 0.62 + y0, 0.08, 0.05, C.BL);

g.line([[0.24, 0.72 + y0], [0.76, 0.72 + y0]], C.BD, 2);
for (const x of [0.3, 0.42, 0.58, 0.7]) g.ell(x, 0.72 + y0, 0.01, 0.01 * k, C.BL);

for (const x of [0.4, 0.5, 0.6]) { g.ell(x, 0.88 + y0, 0.03, 0.02, C.BD); g.ell(x, 0.885 + y0, 0.02, 0.012, stop ? '#5a5a4a' : C.N); }

if (!stop) for (const [x, y] of [[0.36, 0.95], [0.5, 0.97], [0.64, 0.94], [0.44, 0.99]]) g.ell(x + (f ? 0.01 : -0.01), y, 0.012, 0.012 * k, C.NL);
return y0;
}
function moldBody(g, C, f, stop, y0) {
const k = g.w / g.h;
const up = stop ? -0.04 : f ? 0.008 : 0;

g.poly([[0.32, 0.56 + y0], [0.68, 0.56 + y0], [0.62, 0.38 - up], [0.38, 0.38 - up]], C.CD);
g.poly([[0.34, 0.55 + y0], [0.66, 0.55 + y0], [0.6, 0.39 - up], [0.4, 0.39 - up]], C.C);
g.line([[0.44, 0.42 - up], [0.42, 0.54 + y0]], C.CL, 1.4);

for (const [x, y] of [[0.36, 0.58], [0.64, 0.6], [0.52, 0.6]]) g.ell(x, y + y0 + (f ? 0.01 : 0), 0.01, 0.016, C.DR);

g.ell(0.5, 0.46 - up, 0.012, 0.012 * k, C.MO);

g.ell(0.5, 0.3 - up, 0.1, 0.1, C.SD);
g.ell(0.5, 0.295 - up, 0.095, 0.095, C.S);

g.ell(0.46, 0.3 - up, 0.034, 0.034 * k, C.MOD);
g.ell(0.46, 0.3 - up, 0.028, 0.028 * k, C.MW);
g.line([[0.49, 0.32 - up], [0.5, 0.42 - up]], C.MO, 1);
if (stop) {
g.line([[0.445, 0.305 - up], [0.475, 0.305 - up]], C.K, 1.4);
g.line([[0.525, 0.305 - up], [0.555, 0.305 - up]], C.K, 1.4);
g.line(bez([[0.47, 0.36 - up], [0.5, 0.345 - up], [0.53, 0.36 - up]], 6), C.M, 1.4);
} else {
g.ell(0.46, 0.3 - up, 0.012, 0.016 * k, C.K);
g.ell(0.54, 0.3 - up, 0.012, 0.016 * k, C.K);
g.line(bez([[0.47, 0.35 - up], [0.5, 0.37 - up], [0.54, 0.345 - up]], 6), C.M, 1.4);
}

const tilt = stop ? 0.03 : 0;
g.poly([[0.28, 0.22 - up + tilt], [0.72, 0.22 - up - tilt], [0.66, 0.14 - up], [0.58, 0.08 - up], [0.42, 0.08 - up], [0.34, 0.14 - up]], C.HD);
g.poly([[0.3, 0.21 - up + tilt], [0.7, 0.21 - up - tilt], [0.64, 0.14 - up], [0.57, 0.09 - up], [0.43, 0.09 - up], [0.36, 0.14 - up]], C.H);
g.ell(0.42, 0.12 - up, 0.04, 0.02, C.HL);
for (const [x, y, r] of [[0.4, 0.16, 0.022], [0.52, 0.12, 0.02], [0.62, 0.17, 0.018], [0.48, 0.19, 0.014]]) g.ell(x, y - up, r, r * k, C.HS);

if (!stop) {
g.line([[0.64, 0.5 - up], [0.74, 0.34 - up]], C.CD, 3);
g.line([[0.74, 0.34 - up], [0.78, 0.18 - up]], C.MOD, 1.6);
g.ell(0.78, 0.17 - up, 0.016, 0.016 * k, C.MO);
} else {
g.line([[0.62, 0.52 + y0], [0.72, 0.6 + y0]], C.CD, 3);
}
}
function mold(g0, f) {
const g = fit(g0, 224);
const C = MD;
const stop = f >= 2;
const y0 = kabiMecha(g, C, f % 2, stop);
moldBody(g, C, f % 2, stop, y0);
if (stop) {

for (const [x, y, r] of [[0.2, 0.62, 0.05], [0.84, 0.6, 0.05], [0.78, 0.5, 0.04]]) g.ell(x, y - (f % 2 ? 0.02 : 0), r, r * 0.8, C.SM);
} else {

for (const [x, y] of [[0.16, 0.3], [0.86, 0.26], [0.2, 0.46], [0.82, 0.44]]) spark(g, x, y + (f ? 0.02 : 0), 0.022, C.N, C.NL);
}
}

export function addC10aArt(ART) {

if (ART.lava_lizard) ART.c10r_lizard = { ...ART.lava_lizard, tint: { hueTo: 350, sat: 0.9, light: 0.85 } };
if (ART.magma_slime) ART.c10r_slime = { ...ART.magma_slime, tint: { hueTo: 48, sat: 1.0, light: 1.1 } };
if (ART.nemuri) ART.c10g_spore = sparkled(ART.nemuri, { hueTo: 160, sat: 0.8, light: 1.05 });
if (ART.karamizuta) ART.c10g_vine = { ...ART.karamizuta, tint: { hueTo: 30, sat: 0.6, light: 0.85 } };

ART.c10r_turtle = { size: [56, 48], pal: pal(TT), draw: turtle };
ART.c10r_pot = { size: [48, 48], pal: pal(PT), draw: pot };
ART.c10g_beetle = { size: [56, 48], pal: pal(BT), draw: beetle };
ART.c10g_bag = { size: [44, 52], pal: pal(BG), draw: bag };

ART.c10r_tamagon = { size: [224, 224], npc: 0.6, pal: pal(TM), draw: tamagon };
ART.c10g_mold = { size: [224, 224], npc: 0.6, pal: pal(MD), draw: mold };
}
