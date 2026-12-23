







import { fit, spark, bez } from './ch3-draw.js?v=fa5bfdad8296';
import { sparkled } from './c9a-art.js?v=fa5bfdad8296';

const EYE = ['#ffffff', '#1a1026'];
const pal = (P) => [...new Set([...Object.values(P), ...EYE])];


function flipY(g) {
const w = Object.create(g);
const fy = (pts) => pts.map(([x, y]) => [x, 1 - y]);
w.ell = (x, y, rx, ry, c) => g.ell(x, 1 - y, rx, ry, c);
w.rect = (x, y, rw, rh, c) => g.rect(x, 1 - y - rh, rw, rh, c);
w.poly = (pts, c) => g.poly(fy(pts), c);
w.line = (pts, c, lw) => g.line(fy(pts), c, lw);
return w;
}


const NZ = {
B: '#4a5a6e', BD: '#2e3a4a', BL: '#6e8298', // 体
P: '#3a4656', // はんてん
W: '#c8d4e0', // おなか
M: '#d87a8a', MD: '#8a3a4a', // 口
H: '#a8b8c8', // ひげ
E: '#ffe8a0', K: '#1a1026', // 目
R: '#2a4a6a', RL: '#6a9ac8', // 水
};
function namazu(g0, f) {
const g = fit(g0, 64);
const C = NZ;
const k = g.w / g.h;
const up = f ? 0.012 : 0;

g.ell(0.5, 0.88, 0.46, 0.08, C.R);
g.ell(0.5, 0.87, 0.4, 0.05, C.RL);

g.poly([[0.82, 0.6], [0.98, 0.42 - up * 2], [0.98, 0.78 + up * 2]], C.BD);

g.ell(0.52, 0.64 - up, 0.36, 0.2, C.BD);
g.ell(0.52, 0.62 - up, 0.34, 0.18, C.B);
g.ell(0.48, 0.72 - up, 0.24, 0.07, C.W);
for (const [x, y] of [[0.62, 0.52], [0.72, 0.6], [0.55, 0.47], [0.68, 0.7]]) g.ell(x, y - up, 0.025, 0.02, C.P);
g.ell(0.44, 0.5 - up, 0.12, 0.04, C.BL);

g.poly([[0.5, 0.46 - up], [0.62, 0.38 - up], [0.68, 0.48 - up]], C.BD);

g.ell(0.28, 0.62 - up, 0.22, 0.17, C.BD);
g.ell(0.28, 0.6 - up, 0.21, 0.16, C.B);
g.poly([[0.08, 0.64 - up], [0.4, 0.62 - up], [0.36, 0.72 - up], [0.12, 0.72 - up]], C.MD);
g.poly([[0.1, 0.65 - up], [0.38, 0.63 - up], [0.34, 0.7 - up], [0.13, 0.7 - up]], C.M);

for (const ex of [0.2, 0.36]) {
g.ell(ex, 0.52 - up, 0.03, 0.03 * k, C.E);
g.ell(ex + 0.004, 0.523 - up, 0.015, 0.017 * k, C.K);
}

const sw = f ? 0.03 : -0.03;
g.line(bez([[0.1, 0.63 - up], [0.0, 0.5 + sw], [0.03, 0.36 + sw]], 8), C.H, 1.6);
g.line(bez([[0.12, 0.66 - up], [0.0, 0.76 - sw], [0.06, 0.9 - sw]], 8), C.H, 1.6);
g.line(bez([[0.36, 0.63 - up], [0.42, 0.5 - sw], [0.38, 0.4 - sw]], 8), C.H, 1.2);
}


const GL = {
S: '#b8a070', SD: '#7a6440', SL: '#e0cc98', // 石
N: '#f0d890', ND: '#c8a850', // 砂
G: '#bfe8ff', GD: '#7ab0d0', // ガラス
E: '#7af0ff', K: '#1a1026',
};
function golem(g0, f) {
const g = fit(g0, 56);
const C = GL;
const k = g.w / g.h;
const up = f ? 0.01 : 0;

g.rect(0.3, 0.86, 0.14, 0.12, C.SD);
g.rect(0.56, 0.86, 0.14, 0.12, C.SD);

g.poly([[0.2, 0.88], [0.8, 0.88], [0.5, 0.5]], C.SD);
g.poly([[0.24, 0.86], [0.76, 0.86], [0.5, 0.53]], C.S);

g.poly([[0.32, 0.84], [0.68, 0.84], [0.5, 0.7]], C.N);

g.poly([[0.16, 0.16 - up], [0.84, 0.16 - up], [0.5, 0.5]], C.SD);
g.poly([[0.2, 0.18 - up], [0.8, 0.18 - up], [0.5, 0.47]], C.S);
g.poly([[0.22, 0.18 - up], [0.5, 0.18 - up], [0.36, 0.3 - up]], C.SL);

g.ell(0.5, 0.5, 0.05, 0.05 * k, C.GD);
g.ell(0.5, 0.5, 0.035, 0.035 * k, C.G);
for (let i = 0; i < 4; i++) g.rect(0.495, 0.52 + ((i * 0.05 + (f ? 0.025 : 0)) % 0.18), 0.012, 0.02, C.N);

for (const ex of [0.4, 0.6]) {
g.ell(ex, 0.28 - up, 0.04, 0.03 * k, C.K);
g.ell(ex, 0.28 - up, 0.026, 0.02 * k, C.E);
}
g.line([[0.44, 0.37 - up], [0.56, 0.37 - up]], C.SD, 1.6);

g.poly([[0.16, 0.18 - up], [0.04, 0.36], [0.1, 0.56], [0.2, 0.52], [0.16, 0.36]], C.SD);
g.ell(0.1, 0.58, 0.08, 0.06, C.S);
g.poly([[0.84, 0.18 - up], [0.96, 0.36], [0.9, 0.56], [0.8, 0.52], [0.84, 0.36]], C.SD);
g.ell(0.9, 0.58, 0.08, 0.06, C.S);

g.rect(0.14, 0.1 - up, 0.72, 0.07, C.SD);
g.rect(0.16, 0.11 - up, 0.68, 0.04, C.SL);
}


const NK = {
T: '#6a5a48', TD: '#4a3e30', TL: '#8a7860', // 天じょうの 石
S: '#d8b878', SD: '#a8885a', SL: '#f0d8a0', SX: '#8a6c44', // 体の 石
B: '#3a6ab8', BD: '#24467a', // かぶりものの 青い すじ
G: '#ffd040', GD: '#c8901a', // 金
F: '#e8c890', FD: '#b8945e', // 顔
E: '#7af0ff', EL: '#e0ffff', K: '#1a1026',
Q: '#fff4a0', // ？の 光
};
function question(g, x, y, s, c) {
g.line(bez([[x - s * 0.5, y - s * 0.5], [x - s * 0.4, y - s * 1.1], [x + s * 0.5, y - s * 1.0], [x + s * 0.4, y - s * 0.4], [x, y - s * 0.1], [x, y + s * 0.3]], 10), c, 2.4);
g.ell(x, y + s * 0.65, s * 0.12, s * 0.12 * (g.w / g.h), c);
}
function nazokake(g0, f) {
const g = fit(g0, 224);
const C = NK;
const k = g.w / g.h;
const sway = f % 2 ? 0.008 : -0.008;

g.rect(0.02, 0.0, 0.96, 0.1, C.TD);
g.rect(0.03, 0.0, 0.94, 0.08, C.T);
for (let i = 0; i < 6; i++) g.rect(0.06 + i * 0.16, 0.02, 0.1, 0.012, C.TL);
g.line([[0.3, 0.08], [0.34, 0.04], [0.4, 0.07]], C.TD, 1.4);

g.line(bez([[0.78, 0.36], [0.94, 0.3], [0.9, 0.14], [0.8, 0.12]], 12), C.SD, 6);
g.line(bez([[0.78, 0.36], [0.94, 0.3], [0.9, 0.14], [0.8, 0.12]], 12), C.S, 3.6);
g.ell(0.8, 0.12, 0.03, 0.03 * k, C.SD);

for (const x of [0.28, 0.72]) {
g.rect(x - 0.07, 0.08, 0.14, 0.14, C.SD);
g.rect(x - 0.06, 0.08, 0.12, 0.13, C.S);
for (let i = -1; i <= 1; i++) g.ell(x + i * 0.035, 0.09, 0.022, 0.016, C.SL);
}

g.ell(0.5 + sway, 0.36, 0.3, 0.2, C.SD);
g.ell(0.5 + sway, 0.35, 0.28, 0.19, C.S);
g.ell(0.4 + sway, 0.28, 0.12, 0.06, C.SL);

g.line([[0.62 + sway, 0.3], [0.66 + sway, 0.36], [0.63 + sway, 0.42]], C.SX, 1.4);

for (const x of [0.32, 0.68]) {
g.rect(x - 0.05 + sway, 0.44, 0.1, 0.2, C.SD);
g.rect(x - 0.04 + sway, 0.44, 0.08, 0.19, C.S);
g.ell(x + sway, 0.66, 0.065, 0.04, C.SD);
for (let i = -1; i <= 1; i++) g.poly([[x + i * 0.025 - 0.01 + sway, 0.68], [x + i * 0.025 + 0.01 + sway, 0.68], [x + i * 0.025 + sway, 0.72]], C.GD);
}

const hx = 0.5 + sway, hy = 0.66;
g.poly([[hx - 0.2, hy - 0.16], [hx + 0.2, hy - 0.16], [hx + 0.24, hy + 0.14], [hx - 0.24, hy + 0.14]], C.GD);
for (let i = 0; i < 6; i++) {
const y = hy - 0.14 + i * 0.05;
g.rect(hx - 0.22, y, 0.44, 0.025, i % 2 ? C.B : C.G);
}

g.ell(hx, hy + 0.0, 0.13, 0.14, C.FD);
g.ell(hx, hy - 0.005, 0.12, 0.13, C.F);

g.poly([[hx - 0.04, hy - 0.11], [hx + 0.04, hy - 0.11], [hx, hy - 0.05]], C.G);

const glow = f % 2 ? C.EL : C.E;
for (const d of [-1, 1]) {
g.poly([[hx + d * 0.025, hy - 0.02], [hx + d * 0.085, hy - 0.035], [hx + d * 0.08, hy - 0.005], [hx + d * 0.03, hy + 0.0]], C.K);
g.ell(hx + d * 0.055, hy - 0.016, 0.022, 0.012, glow);
}

g.line([[hx, hy - 0.0], [hx - 0.012, hy + 0.05], [hx + 0.01, hy + 0.055]], C.FD, 1.6);
g.line(bez([[hx - 0.05, hy + 0.08], [hx, hy + 0.1], [hx + 0.05, hy + 0.08]], 8), C.SX, 2);

g.rect(hx - 0.02, hy + 0.12, 0.04, 0.08, C.GD);
g.rect(hx - 0.015, hy + 0.12, 0.03, 0.07, C.G);

const qy = f % 2 ? 0.0 : 0.02;
question(g, 0.12, 0.6 + qy, 0.05, C.Q);
question(g, 0.88, 0.56 - qy, 0.04, C.Q);
if (f % 2) spark(g, 0.86, 0.78, 0.03, C.Q, '#ffffff');
else spark(g, 0.14, 0.82, 0.03, C.Q, '#ffffff');
}


const HK = {
W: '#a8642a', WD: '#6e3e18', WL: '#d89a5a', // 木の ふた
M: '#c8a040', MD: '#8a6a20', ML: '#ffe08a', // 金の はしら
G: '#c8ecff', GD: '#7ab0d0', GL: '#ffffff', // ガラス
N: '#f0d080', ND: '#c8a048', // 砂
I: '#8a96aa', ID: '#565e70', IL: '#c8d0dc', // 鉄（うで・足・ドリル）
R: '#ff3a4a', RD: '#a81a2a', // ボタン
P: '#ff9ac8', // キラジョの リボン
Y: '#ffd040', // 星の しるし
S: '#ffd8b8', // はだ
H1: '#c03a6a', H2: '#5a4a3a', H3: '#3a7a3a', // かみ・ぼうし
K: '#1a1026', V: '#283048', // まど
};
function mecha(g, f, dizzy) {
const C = HK;
const k = g.w / g.h;
const up = f % 2 ? 0.008 : 0;

for (const x of [0.32, 0.68]) {
g.rect(x - 0.05, 0.86, 0.1, 0.08, C.ID);
g.ell(x, 0.95, 0.09, 0.03, C.I);
}

g.ell(0.5, 0.86, 0.36, 0.05, C.WD);
g.rect(0.14, 0.8, 0.72, 0.06, C.W);
g.rect(0.14, 0.8, 0.72, 0.015, C.WL);

for (const x of [0.16, 0.84]) {
g.rect(x - 0.025, 0.24, 0.05, 0.56, C.MD);
g.rect(x - 0.015, 0.24, 0.03, 0.56, C.M);
g.ell(x, 0.52, 0.035, 0.02, C.ML);
}

g.poly([[0.22, 0.26], [0.78, 0.26], [0.72, 0.42], [0.54, 0.52], [0.46, 0.52], [0.28, 0.42]], C.GD);
g.poly([[0.24, 0.27], [0.76, 0.27], [0.7, 0.41], [0.53, 0.51], [0.47, 0.51], [0.3, 0.41]], C.G);
g.poly([[0.46, 0.52], [0.54, 0.52], [0.72, 0.62], [0.78, 0.79], [0.22, 0.79], [0.28, 0.62]], C.GD);
g.poly([[0.47, 0.53], [0.53, 0.53], [0.7, 0.63], [0.76, 0.78], [0.24, 0.78], [0.3, 0.63]], C.G);

g.poly([[0.33, 0.38], [0.67, 0.38], [0.54, 0.49], [0.46, 0.49]], C.N);
g.poly([[0.3, 0.78], [0.7, 0.78], [0.6, 0.7], [0.5, 0.64], [0.4, 0.7]], C.ND);
g.poly([[0.34, 0.77], [0.66, 0.77], [0.5, 0.67]], C.N);

for (let i = 0; i < 4; i++) g.rect(0.495, 0.52 + ((i * 0.04 + (f % 2 ? 0.02 : 0)) % 0.14), 0.01, 0.02, C.N);

g.line([[0.28, 0.3], [0.32, 0.38]], C.GL, 2);
g.line([[0.28, 0.66], [0.3, 0.74]], C.GL, 2);

g.rect(0.12, 0.16 - up, 0.76, 0.1, C.WD);
g.rect(0.13, 0.16 - up, 0.74, 0.08, C.W);
g.rect(0.22, 0.04 - up, 0.56, 0.14, C.WD);
g.rect(0.24, 0.05 - up, 0.52, 0.12, C.V);

const heads = [[0.33, C.H1], [0.5, C.H2], [0.67, C.H3]];
heads.forEach(([x, hair], i) => {
const hy = 0.12 - up + (i === 1 ? -0.005 : 0);
const r = i === 2 ? 0.05 : 0.04;
g.ell(x, hy, r, r * k, C.S);
g.ell(x, hy - r * 0.6 * k, r * 0.95, r * 0.5 * k, hair);
if (dizzy) {
for (const d of [-1, 1]) g.line(bez([[x + d * 0.018, hy], [x + d * 0.028, hy - 0.01], [x + d * 0.012, hy - 0.012], [x + d * 0.016, hy + 0.004]], 6), C.K, 1);
} else {
for (const d of [-1, 1]) g.ell(x + d * 0.016, hy, 0.006, 0.008 * k, C.K);
}
if (i === 0) { g.ell(x - 0.04, hy - 0.035, 0.022, 0.016, C.P); g.ell(x - 0.012, hy - 0.04, 0.016, 0.014, C.P); }
if (i === 1) { g.line([[x - 0.02, hy - 0.002], [x + 0.02, hy - 0.002]], C.IL, 1); g.poly([[x, hy + 0.004], [x + 0.03, hy + 0.016], [x, hy + 0.02]], C.S); }
if (i === 2) g.rect(x - 0.05, hy - 0.03, 0.1, 0.012, C.R);
});

spark(g, 0.5, 0.21 - up, 0.03, C.Y, '#fff8d0');

g.rect(0.04, 0.44, 0.1, 0.05, C.ID);
g.poly([[0.02, 0.4], [0.08, 0.4], [0.05, 0.3 + (f % 2 ? -0.01 : 0)]], C.IL);
g.poly([[0.02, 0.4], [0.05, 0.3 + (f % 2 ? -0.01 : 0)], [0.04, 0.4]], C.I);
g.rect(0.86, 0.44, 0.1, 0.05, C.ID);
g.ell(0.95, 0.42, 0.045, 0.045 * k, C.R);
g.ell(0.94, 0.41, 0.02, 0.02 * k, C.RD);

g.ell(0.84, 0.82, 0.04, 0.02, C.RD);
g.ell(0.84, 0.81, 0.035, 0.016, C.R);
}
function hikkuri(g0, f) {
const g = fit(g0, 232);
if (f >= 2) {

mecha(flipY(g), f, true);
const s = f % 2 ? 0.02 : -0.02;
for (const [x, y] of [[0.3, 0.98], [0.5, 0.94], [0.7, 0.98]]) spark(g, x + s, y - 0.04, 0.025, '#fff4a0', '#ffffff');
return;
}
mecha(g, f, false);
}

export function addC9cArt(ART) {

if (ART.dry_frog) ART.c9c_gama = { ...ART.dry_frog, tint: { hueTo: 120, sat: 0.9, light: 0.95 } };
if (ART.pendulum_bat) ART.c9c_bat = { ...ART.pendulum_bat, tint: { hueTo: 300, sat: 0.65, light: 0.9 } };
if (ART.gold_beetle) ART.c9c_scarab = sparkled(ART.gold_beetle, { hueTo: 45, sat: 1.1, light: 1.1 });
if (ART.mummy_soldier) ART.c9c_mummy = { ...ART.mummy_soldier, tint: { hueTo: 265, sat: 0.45, light: 0.95 } };

ART.c9c_namazu = { size: [64, 48], pal: pal(NZ), draw: namazu };
ART.c9c_golem = { size: [56, 60], pal: pal(GL), draw: golem };

ART.c9c_nazokake = { size: [224, 232], npc: 0.6, pal: pal(NK), draw: nazokake };
ART.c9c_hikkuri = { size: [232, 240], npc: 0.6, pal: pal(HK), draw: hikkuri };
}
