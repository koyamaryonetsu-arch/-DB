









import { fit, spark, bez } from './ch3-draw.js?v=d0c8a3112ff6';

const EYE = ['#ffffff', '#1a1026'];
const pal = (P) => [...new Set([...Object.values(P), ...EYE])];


const JL = {
D: '#b090e0', DD: '#7a58b8', DL: '#e8d8ff', // かさ
T: '#c8a8f0', // あし
S: '#8a8098', SL: '#b8b0c8', // 小石
K: '#1a1026', W: '#ffffff', P: '#ff9ac8',
};
function jelly(g0, f) {
const g = fit(g0, 48);
const C = JL;
const k = g.w / g.h;
const up = f ? 0.03 : 0;

for (const [i, x] of [0.3, 0.42, 0.58, 0.7].entries()) {
const sw = (i % 2 ? 1 : -1) * (f ? 0.03 : -0.03);
g.line(bez([[x, 0.45 - up], [x + sw, 0.6 - up], [x - sw, 0.72 - up]], 6), C.T, 2);
}

g.ell(0.5, 0.78 - up, 0.13, 0.08, C.S);
g.ell(0.46, 0.76 - up, 0.06, 0.03, C.SL);

g.poly([[0.16, 0.46 - up], [0.2, 0.28 - up], [0.34, 0.14 - up], [0.5, 0.1 - up], [0.66, 0.14 - up], [0.8, 0.28 - up], [0.84, 0.46 - up]], C.DD);
g.poly([[0.19, 0.44 - up], [0.23, 0.29 - up], [0.36, 0.17 - up], [0.5, 0.13 - up], [0.64, 0.17 - up], [0.77, 0.29 - up], [0.81, 0.44 - up]], C.D);
g.ell(0.38, 0.24 - up, 0.08, 0.04, C.DL);

for (let i = 0; i < 5; i++) g.ell(0.24 + i * 0.13, 0.45 - up, 0.04, 0.025, C.DD);

for (const ex of [0.42, 0.58]) { g.ell(ex, 0.33 - up, 0.04, 0.04 * k, C.W); g.ell(ex + 0.005, 0.34 - up, 0.02, 0.022 * k, C.K); }
g.ell(0.34, 0.39 - up, 0.03, 0.015, C.P);
g.ell(0.66, 0.39 - up, 0.03, 0.015, C.P);
}


const CR = {
B: '#c89a6a', BD: '#8a6a40', BL: '#f0d0a0', // 体
H: '#ffd040', HD: '#c89a20', // ぼうし
X: '#a87840', XD: '#6a4a20', // はこ
S: '#ffe8a0', // 星の かけら
K: '#1a1026', W: '#ffffff', P: '#ff9a9a',
};
function carrier(g0, f) {
const g = fit(g0, 44);
const C = CR;
const k = g.w / g.h;
const up = f ? 0.025 : 0;

g.rect(0.22, 0.08 - up, 0.56, 0.3, C.XD);
g.rect(0.24, 0.1 - up, 0.52, 0.26, C.X);
g.line([[0.24, 0.23 - up], [0.76, 0.23 - up]], C.XD, 1.2);

for (const [x, y] of [[0.34, 0.06], [0.5, 0.03], [0.66, 0.07]]) spark(g, x, y - up + 0.05, 0.045, C.S, C.W);

const st = f ? 0.03 : -0.03;
g.ell(0.36 + st, 0.9, 0.08, 0.05, C.BD);
g.ell(0.64 - st, 0.9, 0.08, 0.05, C.BD);

g.ell(0.5, 0.64 - up, 0.28, 0.26, C.BD);
g.ell(0.5, 0.63 - up, 0.26, 0.24, C.B);
g.ell(0.5, 0.72 - up, 0.14, 0.1, C.BL);

g.line([[0.26, 0.56 - up], [0.2, 0.36 - up]], C.BD, 3);
g.line([[0.74, 0.56 - up], [0.8, 0.36 - up]], C.BD, 3);

g.ell(0.5, 0.43 - up, 0.2, 0.06, C.HD);
g.ell(0.5, 0.41 - up, 0.17, 0.06, C.H);

for (const ex of [0.42, 0.58]) { g.ell(ex, 0.55 - up, 0.04, 0.045 * k, C.W); g.ell(ex, 0.56 - up, 0.022, 0.026 * k, C.K); }
g.ell(0.34, 0.62 - up, 0.035, 0.02, C.P);
g.ell(0.66, 0.62 - up, 0.035, 0.02, C.P);
g.line(bez([[0.45, 0.64 - up], [0.5, 0.68 - up], [0.55, 0.64 - up]], 6), C.XD, 1.4);
}


const LP = {
M: '#5a5a6a', MD: '#3a3a48', ML: '#8a8a9a', // 金ぞく
G: '#ffe8b0', GD: '#f0b860', // ガラス（光）
F: '#ff8030', FL: '#ffd040', // ほのお
E: '#ffffff', I: '#3a2a6a',
K: '#1a1026', W: '#ffffff',
};
function lamp(g0, f) {
const g = fit(g0, 44);
const C = LP;
const k = g.w / g.h;
const up = f ? 0.025 : 0;

g.ell(0.5, 0.08 - up, 0.08, 0.05, C.MD);
g.ell(0.5, 0.08 - up, 0.05, 0.03, C.K);

g.poly([[0.3, 0.2 - up], [0.5, 0.1 - up], [0.7, 0.2 - up]], C.M);
g.rect(0.26, 0.2 - up, 0.48, 0.06, C.MD);

g.rect(0.3, 0.26 - up, 0.4, 0.48, C.GD);
g.rect(0.32, 0.28 - up, 0.36, 0.44, C.G);
const fl = f ? 0.02 : 0;
g.poly([[0.5, 0.36 - up - fl], [0.58, 0.56 - up], [0.5, 0.66 - up], [0.42, 0.56 - up]], C.F);
g.poly([[0.5, 0.44 - up - fl], [0.54, 0.58 - up], [0.5, 0.63 - up], [0.46, 0.58 - up]], C.FL);

g.ell(0.5, 0.48 - up, 0.12, 0.09 * k, C.E);
g.ell(0.5 + (f ? 0.03 : -0.03), 0.48 - up, 0.06, 0.06 * k, C.I);
g.ell(0.48 + (f ? 0.03 : -0.03), 0.46 - up, 0.02, 0.02 * k, C.W);

for (const x of [0.3, 0.7]) g.rect(x - 0.02, 0.26 - up, 0.04, 0.48, C.M);

g.rect(0.26, 0.74 - up, 0.48, 0.06, C.MD);
g.poly([[0.34, 0.8 - up], [0.66, 0.8 - up], [0.5, 0.9 - up]], C.M);
g.ell(0.44, 0.22 - up, 0.04, 0.015, C.ML);
}


const MS = {
U: '#6a3aa8', UD: '#432470', UL: '#9a6ad8', // むらさきの 軍服
G: '#e8c050', GD: '#b08a28', // 金の ボタン・かざり
S: '#f0d0b0', SD: '#c8a088', // はだ
H: '#3a2a5a', HD: '#24183a', // かみ・ぼうしの つば
O: '#88e0ff', OD: '#4a6a8a', OF: '#c8d0dc', // 丸い ゴーグル
P: '#7a5ac8', PL: '#b8a0f0', PG: '#5a9a5a', // ぼうしの 花（ムスカリの ふさ）
T: '#6a6a78', TD: '#44444e', TL: '#8a8a98', // 雷の 石ばん
Y: '#ffe860', // 雷の もよう
B: '#2a2034', BD: '#18121e', // くつ・ズボン
K: '#1a1026', W: '#ffffff', M: '#8a3a3a',
};
function colonel(g0, f) {
const g = fit(g0, 224);
const C = MS;
const k = g.w / g.h;
const sad = f >= 2;
const fr = f % 2;
const up = sad ? -0.1 : fr ? 0.008 : 0;
if (sad) {

g.rect(0.3, 0.84, 0.36, 0.07, C.B);
g.ell(0.28, 0.9, 0.06, 0.03, C.BD);
g.ell(0.7, 0.9, 0.06, 0.03, C.BD);
} else {

for (const x of [0.42, 0.56]) { g.rect(x - 0.035, 0.7, 0.07, 0.2, C.B); g.ell(x, 0.92, 0.06, 0.025, C.BD); }
}

g.poly([[0.32, 0.38 - up], [0.66, 0.38 - up], [0.72, 0.78 - up * 0.4], [0.28, 0.78 - up * 0.4]], C.UD);
g.poly([[0.34, 0.39 - up], [0.64, 0.39 - up], [0.69, 0.76 - up * 0.4], [0.31, 0.76 - up * 0.4]], C.U);
g.poly([[0.36, 0.42 - up], [0.42, 0.42 - up], [0.35, 0.72 - up * 0.4]], C.UL);

g.line([[0.49, 0.4 - up], [0.49, 0.76 - up * 0.4]], C.UD, 1.6);
for (const y of [0.46, 0.53, 0.6, 0.67]) { g.ell(0.46, y - up * 0.7, 0.011, 0.011 * k, C.G); g.ell(0.53, y - up * 0.7, 0.011, 0.011 * k, C.G); }
g.rect(0.33, 0.62 - up * 0.6, 0.35, 0.025, C.HD);
g.rect(0.47, 0.615 - up * 0.6, 0.05, 0.035, C.G);

for (const x of [0.33, 0.65]) {
g.ell(x, 0.4 - up, 0.06, 0.025, C.G);
for (let i = 0; i < 4; i++) g.line([[x - 0.04 + i * 0.027, 0.42 - up], [x - 0.04 + i * 0.027, 0.45 - up]], C.GD, 1.2);
}

g.poly([[0.42, 0.37 - up], [0.49, 0.42 - up], [0.56, 0.37 - up], [0.56, 0.34 - up], [0.42, 0.34 - up]], C.UL);

if (sad) {
g.line([[0.35, 0.45 - up], [0.34, 0.62 - up]], C.UD, 8);
g.line([[0.63, 0.45 - up], [0.64, 0.62 - up]], C.UD, 8);
g.ell(0.34, 0.64 - up, 0.025, 0.025 * k, C.S);
g.ell(0.64, 0.64 - up, 0.025, 0.025 * k, C.S);
} else {
g.line([[0.35, 0.44 - up], [0.24, 0.56 - up]], C.UD, 8);
g.ell(0.24, 0.58 - up, 0.026, 0.026 * k, C.S);
g.line([[0.64, 0.44 - up], [0.76, 0.32 - up]], C.UD, 8);
g.ell(0.77, 0.3 - up, 0.026, 0.026 * k, C.S);
}

const tx = sad ? 0.5 : 0.8, ty = sad ? 0.74 : 0.2 - up;
g.rect(tx - 0.07, ty - 0.09, 0.14, 0.18, C.TD);
g.rect(tx - 0.06, ty - 0.08, 0.12, 0.16, sad ? C.TD : C.T);
g.rect(tx - 0.06, ty - 0.08, 0.02, 0.16, C.TL);
g.poly([[tx + 0.01, ty - 0.06], [tx - 0.03, ty + 0.01], [tx, ty + 0.01], [tx - 0.02, ty + 0.06], [tx + 0.04, ty - 0.01], [tx + 0.01, ty - 0.01]], sad ? C.TL : C.Y);
if (!sad) {
for (const [x, y] of [[tx - 0.1, ty - 0.08], [tx + 0.1, ty - 0.04], [tx + 0.08, ty + 0.1]]) spark(g, x, y + (fr ? 0.01 : 0), 0.022, C.Y, C.W);
}

g.rect(0.45, 0.31 - up, 0.08, 0.05, C.SD);
g.ell(0.49, 0.25 - up, 0.1, 0.09, C.SD);
g.ell(0.49, 0.245 - up, 0.095, 0.085, C.S);

g.ell(0.4, 0.24 - up, 0.03, 0.05, C.H);
g.ell(0.58, 0.24 - up, 0.03, 0.05, C.H);

g.rect(0.39, 0.225 - up, 0.2, 0.02, C.OD);
for (const ex of [0.45, 0.53]) {
g.ell(ex, 0.235 - up, 0.038, 0.038 * k, C.OF);
g.ell(ex, 0.235 - up, 0.03, 0.03 * k, sad ? C.OD : C.O);
g.ell(ex - 0.01, 0.228 - up, 0.009, 0.009 * k, C.W);
}

if (sad) g.line(bez([[0.46, 0.3 - up], [0.49, 0.285 - up], [0.52, 0.3 - up]], 6), C.M, 1.4);
else g.line([[0.46, 0.288 - up], [0.52, 0.29 - up]], C.M, 1.4);

const tilt = sad ? 0.03 : 0;
g.poly([[0.38, 0.18 - up + tilt], [0.6, 0.18 - up - tilt], [0.62, 0.1 - up - tilt], [0.36, 0.1 - up + tilt]], C.UD);
g.poly([[0.39, 0.17 - up + tilt], [0.59, 0.17 - up - tilt], [0.6, 0.11 - up - tilt], [0.38, 0.11 - up + tilt]], C.U);
g.poly([[0.34, 0.19 - up + tilt], [0.6, 0.19 - up - tilt], [0.62, 0.21 - up - tilt], [0.33, 0.21 - up + tilt]], C.HD);

const fx = 0.49, fy = 0.14 - up;
g.line([[fx, fy + 0.03], [fx, fy + 0.045]], C.PG, 1.4);
for (const [dx, dy] of [[0, -0.03], [-0.012, -0.018], [0.012, -0.018], [-0.014, -0.004], [0.014, -0.004], [-0.012, 0.01], [0.012, 0.01], [0, 0.022]]) g.ell(fx + dx, fy + dy, 0.009, 0.009 * k, C.P);
g.ell(fx, fy - 0.03, 0.005, 0.005 * k, C.PL);
if (sad) {

for (const [x, y] of [[0.6, 0.2], [0.38, 0.26]]) g.ell(x, y - up + (fr ? 0.01 : 0), 0.008, 0.014, C.O);
}
}


const AG = {
M: '#1e1e44', MD: '#12122c', ML: '#34346a', MR: '#4a3a7a', // こい 紺の マント（うらは むらさき）
H: '#d8d8ec', HL: '#f4f4ff', HD: '#a8a8c4', // 銀の かみ
S: '#f0dcd0', SD: '#c8b0a8', // はだ
E: '#7a4ac8', // むらさきの ひとみ
T: '#9a9aa8', // ひたいの 灰色の 星
C: '#2a2a50', // 服
V: '#b080ff', VL: '#e8d8ff', // 紫の 音
K: '#1a1026', W: '#ffffff', P: '#d89aa8',
};
function algol(g0, f) {
const g = fit(g0, 192);
const C = AG;
const k = g.w / g.h;
const kneel = f >= 2;
const fr = f % 2;
const up = kneel ? -0.12 : fr ? 0.01 : 0;

const sp = kneel ? -0.04 : fr ? 0.02 : 0;
g.poly([[0.5, 0.34 - up], [0.22 - sp, 0.5 - up * 0.5], [0.16 - sp, 0.92], [0.5, 0.88], [0.84 + sp, 0.92], [0.78 + sp, 0.5 - up * 0.5]], C.MD);
g.poly([[0.5, 0.36 - up], [0.25 - sp, 0.52 - up * 0.5], [0.2 - sp, 0.9], [0.5, 0.86], [0.8 + sp, 0.9], [0.75 + sp, 0.52 - up * 0.5]], C.M);
g.poly([[0.25 - sp, 0.52 - up * 0.5], [0.2 - sp, 0.9], [0.27, 0.86]], C.MR);
g.poly([[0.75 + sp, 0.52 - up * 0.5], [0.8 + sp, 0.9], [0.73, 0.86]], C.MR);
if (kneel) {

g.poly([[0.38, 0.62], [0.6, 0.62], [0.66, 0.84], [0.5, 0.86], [0.36, 0.8]], C.C);
g.ell(0.62, 0.86, 0.06, 0.025, C.K);
g.ell(0.38, 0.84, 0.06, 0.025, C.K);
} else {

for (const x of [0.45, 0.55]) { g.rect(x - 0.025, 0.66, 0.05, 0.18, C.C); g.ell(x, 0.85, 0.04, 0.02, C.K); }
}

g.poly([[0.4, 0.38 - up], [0.6, 0.38 - up], [0.62, 0.68 - up * 0.6], [0.38, 0.68 - up * 0.6]], C.C);
g.line([[0.5, 0.4 - up], [0.5, 0.66 - up * 0.6]], C.ML, 1.2);

g.poly([[0.38, 0.36 - up], [0.5, 0.42 - up], [0.62, 0.36 - up], [0.6, 0.33 - up], [0.4, 0.33 - up]], C.ML);
spark(g, 0.5, 0.39 - up, 0.018, C.T, C.HL);

const vx = kneel ? 0.5 : 0.28, vy = kneel ? 0.52 - up * 0.6 : 0.36 - up;
if (kneel) {
g.line([[0.41, 0.42 - up], [0.46, 0.52 - up * 0.6]], C.M, 6);
g.line([[0.59, 0.42 - up], [0.54, 0.52 - up * 0.6]], C.M, 6);
} else {
g.line([[0.41, 0.42 - up], [0.3, 0.4 - up]], C.M, 6);
g.line([[0.59, 0.42 - up], [0.66, 0.56 - up]], C.M, 6);
g.ell(0.66, 0.58 - up, 0.02, 0.02 * k, C.S);
}
g.ell(vx, vy, kneel ? 0.03 : 0.05, (kneel ? 0.03 : 0.05) * k, C.V);
g.ell(vx - 0.012, vy - 0.012, kneel ? 0.01 : 0.018, (kneel ? 0.01 : 0.018) * k, C.VL);
if (!kneel) for (const [x, y] of [[vx - 0.07, vy - 0.05], [vx + 0.06, vy - 0.07], [vx - 0.04, vy + 0.07]]) spark(g, x, y + (fr ? 0.01 : 0), 0.016, C.V, C.VL);
g.ell(vx + (kneel ? 0 : 0.01), vy + 0.035, 0.02, 0.02 * k, C.S);

const hy = 0.25 - up;
g.rect(0.47, hy + 0.06, 0.06, 0.05, C.SD);
g.ell(0.5, hy, 0.085, 0.085 * k * 1.05, C.S);

g.ell(0.5, hy - 0.045, 0.1, 0.06, C.HD);
g.ell(0.5, hy - 0.05, 0.095, 0.055, C.H);
g.poly([[0.41, hy - 0.04], [0.45, hy + 0.02], [0.47, hy - 0.03], [0.5, hy + 0.01], [0.53, hy - 0.03], [0.55, hy + 0.02], [0.59, hy - 0.04]], C.H);
g.poly([[0.41, hy - 0.04], [0.4, hy + 0.07], [0.44, hy + 0.02]], C.HD);
g.poly([[0.59, hy - 0.04], [0.6, hy + 0.07], [0.56, hy + 0.02]], C.HD);
g.ell(0.46, hy - 0.07, 0.025, 0.012, C.HL);

spark(g, 0.5, hy - 0.012, 0.014, C.T, C.HL);

for (const ex of [0.47, 0.53]) {
if (kneel) g.line([[ex - 0.014, hy + 0.025], [ex + 0.014, hy + 0.025]], C.E, 1.4);
else { g.ell(ex, hy + 0.02, 0.012, 0.016 * k, C.E); g.ell(ex - 0.003, hy + 0.015, 0.004, 0.005 * k, C.W); }
}
g.line([[0.485, hy + 0.06], [0.515, hy + 0.06]], C.P, 1.2);
}

export function addC10cArt(ART) {

if (ART.cloud_sheep) ART.c10c_sheep = { ...ART.cloud_sheep, tint: { hueTo: 275, sat: 0.55, light: 1.1 } };
if (ART.sky_ray) ART.c10c_ray = { ...ART.sky_ray, tint: { hueTo: 235, sat: 0.7, light: 0.75 } };
if (ART.thunder_puff) ART.c10c_puff = { ...ART.thunder_puff, tint: { hueTo: 280, sat: 0.8, light: 0.9 } };
if (ART.rock_mole) ART.c10c_mole = { ...ART.rock_mole, tint: { hueTo: 45, sat: 0.6, light: 1.15 } };
if (ART.haniwa_soldier) ART.c10c_haniwa = { ...ART.haniwa_soldier, tint: { hueTo: 285, sat: 0.45, light: 0.85 } };

ART.c10c_jelly = { size: [48, 52], pal: pal(JL), draw: jelly };
ART.c10c_carrier = { size: [44, 44], pal: pal(CR), draw: carrier };
ART.c10c_lamp = { size: [44, 52], pal: pal(LP), draw: lamp };

ART.c10c_muscari = { size: [224, 224], npc: 0.6, pal: pal(MS), draw: colonel };
ART.c10c_algol = { size: [192, 224], npc: 0.6, pal: pal(AG), draw: algol };
}
