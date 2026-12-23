






import { fit } from './ch3-draw.js?v=bcf5f347c9f8';

const BW = 256, BH = 144;
export const ARENA_BG = {
arena: { sky: ['#3a7ad8', '#6aa8ea', '#a8d2f4', '#f0e2b8'], far: '#b88a52', near: '#c89a5a', ground: ['#e2c07c', '#d6b06c'], deco: 'arena' },
};
export const ARENA_DECOS = new Set(['arena']);
const rnd = (i, s = 1) => {
const v = Math.sin(i * 127.1 * s + 311.7) * 43758.5453;
return v - Math.floor(v);
};


export function drawArenaBg(x, d, hor) {
const top = 14;

for (let row = 0; row < 4; row++) {
const y = top + row * 9;
x.fillStyle = row % 2 ? '#a87a46' : '#b8884e';
x.fillRect(0, y, BW, 9);
x.fillStyle = 'rgba(60,36,16,0.35)';
x.fillRect(0, y + 8, BW, 1);

for (let k = 0; k < 34; k++) {
const px = Math.round((k + rnd(k + row * 40, 1.7) * 0.8) * (BW / 34));
const c = ['#3a2a1a', '#f2e6d0', '#c84a3a', '#2a6ab0', '#e8c24a', '#5a3a22', '#ffffff', '#3a8a4a'][Math.floor(rnd(k * 3 + row, 2.3) * 8)];
x.fillStyle = '#d8a878';
x.fillRect(px, y + 3, 3, 4);
x.fillStyle = c;
x.fillRect(px, y + 2, 3, 2);

if (rnd(k + row * 7, 5.1) < 0.18) {
x.fillStyle = '#d8a878';
x.fillRect(px + 3, y, 1, 3);
}
}
}

const wy = top + 36;
x.fillStyle = '#c4945a';
x.fillRect(0, wy, BW, hor - wy);
x.fillStyle = '#9a6e3e';
x.fillRect(0, wy, BW, 2);
for (let k = 0; k < 9; k++) {
const ax = 6 + k * 29;
x.fillStyle = '#4a2e16';
x.fillRect(ax + 4, wy + 8, 14, hor - wy - 8);
x.beginPath();
x.arc(ax + 11, wy + 8, 7, Math.PI, 0);
x.fill();
x.fillStyle = 'rgba(255,230,180,0.25)';
x.fillRect(ax + 2, wy + 4, 1, hor - wy - 4);
x.fillRect(ax + 20, wy + 4, 1, hor - wy - 4);
}

x.fillStyle = 'rgba(80,50,20,0.25)';
for (let y = wy + 6; y < hor; y += 6) x.fillRect(0, y, BW, 1);

for (let k = 0; k < 6; k++) {
const fx = 18 + k * 44;
x.fillStyle = '#6a4a2a';
x.fillRect(fx, 2, 1, top + 2);
x.fillStyle = k % 2 ? '#d83a2a' : '#e8b030';
x.beginPath();
x.moveTo(fx + 1, 3);
x.lineTo(fx + 12, 6);
x.lineTo(fx + 1, 10);
x.fill();
}

x.fillStyle = '#e8c24a';
x.fillRect(BW / 2 - 18, top - 4, 36, 4);
x.fillStyle = '#c83a2a';
x.fillRect(BW / 2 - 16, top, 32, 6);
}


export function drawArenaFloorBg(x, d, hor) {
x.strokeStyle = 'rgba(255,250,235,0.55)';
x.lineWidth = 1;
x.beginPath();
x.ellipse(BW / 2, hor + (BH - hor) * 0.55, BW * 0.42, (BH - hor) * 0.36, 0, 0, Math.PI * 2);
x.stroke();
for (let i = 0; i < 70; i++) {
const px = Math.round(rnd(i, 3.1) * BW), py = hor + 3 + Math.round(rnd(i, 4.7) * (BH - hor - 4));
x.fillStyle = i % 4 ? 'rgba(150,110,60,0.45)' : 'rgba(255,240,210,0.6)';
x.fillRect(px, py, i % 5 ? 1 : 2, 1);
}

x.fillStyle = 'rgba(60,36,16,0.25)';
x.fillRect(0, hor, BW, 3);
}


const FIGHTER = {
S: '#d89a68', SD: '#a86a42', SL: '#f0c090', // はだ
T: '#f2c14e', TD: '#c8901e', // ターバン
V: '#8a2a2a', VD: '#5a1818', // ベスト
P: '#e8dcc0', PD: '#b8a888', // ズボン
B: '#3a2a1a', // ひげ・かみ・目
K: '#5a3a1e', // くつ・ベルト
W: '#ffffff', R: '#ff5a3a',
};
function fighter(g0, f, C = FIGHTER) {
const g = fit(g0, 54);
const k = g.w / g.h;
const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);

for (const s of [-1, 1]) {
g.poly([[0.5 + s * 0.03, 0.62], [0.5 + s * 0.2, 0.62], [0.5 + s * 0.24, 0.9], [0.5 + s * 0.08, 0.9]], C.PD);
g.poly([[0.5 + s * 0.04, 0.62], [0.5 + s * 0.18, 0.62], [0.5 + s * 0.22, 0.88], [0.5 + s * 0.09, 0.88]], C.P);
g.ell(0.5 + s * 0.17, 0.93, 0.1, 0.04, C.K);
}

g.ell(0.5, 0.47, 0.25, 0.2, C.SD);
g.ell(0.5, 0.46, 0.235, 0.185, C.S);
g.ell(0.42, 0.42, 0.08, 0.07, C.SL);
g.ell(0.58, 0.42, 0.08, 0.07, C.SL);
g.line([[0.5, 0.36], [0.5, 0.56]], C.SD, 1);

g.poly([[0.26, 0.34], [0.38, 0.32], [0.36, 0.62], [0.28, 0.6]], C.VD);
g.poly([[0.74, 0.34], [0.62, 0.32], [0.64, 0.62], [0.72, 0.6]], C.VD);
g.poly([[0.27, 0.35], [0.37, 0.33], [0.355, 0.6], [0.29, 0.59]], C.V);
g.poly([[0.73, 0.35], [0.63, 0.33], [0.645, 0.6], [0.71, 0.59]], C.V);

g.rect(0.3, 0.6, 0.4, 0.05, C.K);
g.rect(0.47, 0.6, 0.06, 0.05, C.T);

for (const s of [-1, 1]) {
if (f) {
g.poly([[0.5 + s * 0.22, 0.36], [0.5 + s * 0.38, 0.38], [0.5 + s * 0.42, 0.24], [0.5 + s * 0.34, 0.2], [0.5 + s * 0.3, 0.32], [0.5 + s * 0.22, 0.32]], C.SD);
g.ell(0.5 + s * 0.35, 0.33, 0.07, 0.06, C.S);
g.ell(0.5 + s * 0.38, 0.22, 0.05, 0.05, C.S);
g.ell(0.5 + s * 0.34, 0.31, 0.03, 0.025, C.SL);
} else {
g.poly([[0.5 + s * 0.22, 0.34], [0.5 + s * 0.36, 0.38], [0.5 + s * 0.38, 0.6], [0.5 + s * 0.29, 0.6], [0.5 + s * 0.26, 0.44]], C.SD);
g.ell(0.5 + s * 0.31, 0.43, 0.07, 0.08, C.S);
g.ell(0.5 + s * 0.33, 0.62, 0.055, 0.045, C.S);
}
g.rect(0.5 + s * 0.3 - 0.03, f ? 0.27 : 0.55, 0.06, 0.025, C.T);
}

g.ell(0.5, 0.2, 0.12, 0.11, C.SD);
g.ell(0.5, 0.195, 0.11, 0.1, C.S);

g.poly([[0.41, 0.24], [0.5, 0.22], [0.59, 0.24], [0.57, 0.31], [0.5, 0.33], [0.43, 0.31]], C.B);
g.poly([[0.42, 0.235], [0.5, 0.225], [0.58, 0.235], [0.56, 0.255], [0.5, 0.245], [0.44, 0.255]], C.SD);

for (const s of [-1, 1]) {
g.line([[0.5 + s * 0.03, 0.17], [0.5 + s * 0.08, 0.16]], C.B, 1.4);
R(0.5 + s * 0.055, 0.19, 0.012, C.B);
}

g.ell(0.5, 0.11, 0.14, 0.07, C.TD);
g.ell(0.5, 0.1, 0.13, 0.06, C.T);
g.line([[0.39, 0.12], [0.61, 0.08]], C.TD, 1);
R(0.5, 0.05, 0.035, C.R);
g.poly([[0.61, 0.12], [0.7, 0.16 + (f ? 0.03 : 0)], [0.68, 0.2 + (f ? 0.03 : 0)], [0.6, 0.15]], C.T);
}


const PIRATE = {
S: '#d8a070', SD: '#a8703e', // はだ
D: '#d83a2a', DD: '#9a2018', // バンダナ・こしの 布
W: '#f2e8d0', WD: '#c0b090', // シャツ
P: '#3a3a5a', PD: '#24243a', // ズボン
K: '#4a2e18', B: '#1a1010', // ブーツ・かみ・目
M: '#d8dce8', ML: '#ffffff', MD: '#8a90a8', // 三日月刀
G: '#e8c24a', // 金の わっか
};
function pirate(g0, f, C = PIRATE) {
const g = fit(g0, 44);
const k = g.w / g.h;
const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);

for (const s of [-1, 1]) {
g.poly([[0.5 + s * 0.03, 0.6], [0.5 + s * 0.15, 0.6], [0.5 + s * 0.17, 0.86], [0.5 + s * 0.05, 0.86]], C.PD);
g.poly([[0.5 + s * 0.04, 0.6], [0.5 + s * 0.14, 0.6], [0.5 + s * 0.155, 0.84], [0.5 + s * 0.06, 0.84]], C.P);
g.poly([[0.5 + s * 0.04, 0.84], [0.5 + s * 0.18, 0.84], [0.5 + s * 0.2, 0.95], [0.5 + s * 0.03, 0.95]], C.K);
}

g.poly([[0.32, 0.32], [0.68, 0.32], [0.66, 0.62], [0.34, 0.62]], C.WD);
g.poly([[0.33, 0.33], [0.67, 0.33], [0.65, 0.6], [0.35, 0.6]], C.W);
g.poly([[0.44, 0.33], [0.56, 0.33], [0.5, 0.44]], C.S);

g.rect(0.33, 0.56, 0.34, 0.06, C.DD);
g.poly([[0.6, 0.6], [0.7, 0.72], [0.62, 0.74], [0.56, 0.62]], C.D);

g.poly([[0.33, 0.34], [0.24, 0.4], [0.23, 0.58], [0.3, 0.58], [0.32, 0.44]], C.SD);
R(0.265, 0.6, 0.035, C.S);
const up = f ? 1 : 0;
g.poly([[0.67, 0.34], [0.76, 0.38 - up * 0.06], [0.8, 0.5 - up * 0.14], [0.74, 0.52 - up * 0.14], [0.68, 0.44]], C.SD);
R(0.78, 0.52 - up * 0.15, 0.035, C.S);

const hx = 0.79, hy = 0.5 - up * 0.15;
g.poly([[hx, hy], [hx + 0.08, hy - 0.16], [hx + 0.06, hy - 0.32], [hx + 0.12, hy - 0.2], [hx + 0.03, hy + 0.01]], C.MD);
g.poly([[hx + 0.005, hy - 0.01], [hx + 0.07, hy - 0.16], [hx + 0.06, hy - 0.28], [hx + 0.1, hy - 0.2], [hx + 0.025, hy]], C.M);
g.line([[hx + 0.07, hy - 0.14], [hx + 0.065, hy - 0.26]], C.ML, 0.8);
g.rect(hx - 0.03, hy - 0.005, 0.07, 0.02, C.G);

g.ell(0.5, 0.21, 0.11, 0.1, C.SD);
g.ell(0.5, 0.205, 0.1, 0.09, C.S);

g.line([[0.45, 0.26], [0.5, 0.275], [0.56, 0.255]], C.B, 1);

R(0.46, 0.2, 0.013, C.B);
g.ell(0.545, 0.2, 0.03, 0.025, C.B);
g.line([[0.5, 0.15], [0.6, 0.22]], C.B, 0.8);

g.poly([[0.39, 0.17], [0.42, 0.09], [0.58, 0.09], [0.61, 0.17]], C.DD);
g.poly([[0.4, 0.165], [0.43, 0.1], [0.57, 0.1], [0.6, 0.165]], C.D);
for (const [x, y] of [[0.46, 0.13], [0.53, 0.12], [0.57, 0.15]]) R(x, y, 0.01, C.W);
g.poly([[0.39, 0.16], [0.31, 0.2 + (f ? 0.02 : 0)], [0.32, 0.24 + (f ? 0.02 : 0)], [0.4, 0.18]], C.D);

R(0.4, 0.25, 0.015, C.G);
}


const KING = {
S: '#c88a5a', SD: '#9a6038', // はだ
A: '#e8c24a', AD: '#b08a20', AL: '#fff0a0', // 金の よろい
C: '#c8302a', CD: '#8a1c18', // マント
M: '#c8ccd8', ML: '#ffffff', MD: '#7a8094', // 大剣
B: '#2a1a10', K: '#4a3020', // 目・ひげ・ブーツ
R: '#3a8ad8', // 宝石
};
function king(g0, f, C = KING) {
const g = fit(g0, 64);
const k = g.w / g.h;
const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);

const fl = f ? 0.03 : 0;
g.poly([[0.3, 0.28], [0.7, 0.28], [0.8 + fl, 0.9], [0.5, 0.94], [0.2 - fl, 0.9]], C.CD);
g.poly([[0.31, 0.29], [0.69, 0.29], [0.77 + fl, 0.88], [0.5, 0.92], [0.23 - fl, 0.88]], C.C);

for (const s of [-1, 1]) {
g.poly([[0.5 + s * 0.03, 0.62], [0.5 + s * 0.15, 0.62], [0.5 + s * 0.17, 0.9], [0.5 + s * 0.05, 0.9]], C.K);
g.poly([[0.5 + s * 0.05, 0.7], [0.5 + s * 0.15, 0.7], [0.5 + s * 0.16, 0.86], [0.5 + s * 0.06, 0.86]], C.AD);
g.poly([[0.5 + s * 0.06, 0.71], [0.5 + s * 0.14, 0.71], [0.5 + s * 0.15, 0.84], [0.5 + s * 0.07, 0.84]], C.A);
g.ell(0.5 + s * 0.12, 0.93, 0.08, 0.035, C.K);
}

g.poly([[0.33, 0.3], [0.67, 0.3], [0.64, 0.64], [0.36, 0.64]], C.AD);
g.poly([[0.34, 0.31], [0.66, 0.31], [0.63, 0.62], [0.37, 0.62]], C.A);
g.poly([[0.36, 0.33], [0.46, 0.33], [0.44, 0.58], [0.38, 0.58]], C.AL);
R(0.5, 0.42, 0.04, C.R);
g.rect(0.36, 0.58, 0.28, 0.05, C.CD);

for (const s of [-1, 1]) {
g.ell(0.5 + s * 0.19, 0.32, 0.09, 0.06, C.AD);
g.ell(0.5 + s * 0.19, 0.315, 0.08, 0.05, C.A);
}

g.poly([[0.31, 0.34], [0.22, 0.42], [0.25, 0.58], [0.31, 0.56], [0.32, 0.44]], C.SD);
R(0.28, 0.58, 0.035, C.S);
const hx = f ? 0.8 : 0.76, hy = f ? 0.3 : 0.56;
g.poly([[0.69, 0.34], [0.78, 0.4], hx > 0.78 ? [0.82, 0.32] : [0.8, 0.54], [hx - 0.03, hy], [0.7, 0.44]], C.SD);
R(hx, hy, 0.04, C.S);

const tipX = f ? 0.98 : 0.93, tipY = f ? -0.02 : 0.08;
g.poly([[hx - 0.02, hy - 0.02], [tipX - 0.04, tipY + 0.04], [tipX, tipY], [hx + 0.03, hy - 0.04]], C.MD);
g.poly([[hx - 0.01, hy - 0.03], [tipX - 0.035, tipY + 0.04], [tipX - 0.005, tipY + 0.01], [hx + 0.02, hy - 0.045]], C.M);
g.line([[hx, hy - 0.05], [tipX - 0.02, tipY + 0.03]], C.ML, 0.8);
g.line([[hx - 0.06, hy + 0.01], [hx + 0.06, hy - 0.07]], C.AD, 2.2);

g.ell(0.5, 0.2, 0.1, 0.095, C.SD);
g.ell(0.5, 0.2, 0.09, 0.085, C.S);
g.poly([[0.43, 0.24], [0.57, 0.24], [0.55, 0.29], [0.5, 0.31], [0.45, 0.29]], C.B);
for (const s of [-1, 1]) {
g.line([[0.5 + s * 0.02, 0.17], [0.5 + s * 0.07, 0.165]], C.B, 1.4);
R(0.5 + s * 0.045, 0.19, 0.011, C.B);
}

g.poly([[0.38, 0.17], [0.4, 0.07], [0.6, 0.07], [0.62, 0.17], [0.58, 0.14], [0.42, 0.14]], C.AD);
g.poly([[0.39, 0.165], [0.41, 0.08], [0.59, 0.08], [0.61, 0.165], [0.57, 0.135], [0.43, 0.135]], C.A);
g.poly([[0.47, 0.08], [0.5, -0.02], [0.53, 0.08]], C.C);
for (const s of [-1, 1]) g.poly([[0.5 + s * 0.1, 0.1], [0.5 + s * 0.2, 0.0], [0.5 + s * 0.13, 0.12]], C.AL);
}


const LEGEND = {
S: '#e0a878', SD: '#b07848', // はだ
A: '#e8ecf4', AD: '#a8b0c4', AL: '#ffffff', // 白銀の よろい
G: '#f2c14e', GD: '#c8901e', GL: '#fff0a0', // 金の かざり・かみ
C: '#3a5ad8', CD: '#22348a', // マント（青）
L: '#a8f0ff', LL: '#ffffff', LD: '#58c8e8', // 光る 剣
B: '#2a1a10', K: '#5a5a70',
};
function legend(g0, f) {
const g = fit(g0, 66);
const C = LEGEND;
const k = g.w / g.h;
const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);

const fl = f ? 0.03 : 0;
g.poly([[0.32, 0.28], [0.68, 0.28], [0.82 + fl, 0.92], [0.5, 0.95], [0.18 - fl, 0.92]], C.CD);
g.poly([[0.33, 0.29], [0.67, 0.29], [0.79 + fl, 0.9], [0.5, 0.93], [0.21 - fl, 0.9]], C.C);

for (const s of [-1, 1]) {
g.poly([[0.5 + s * 0.03, 0.62], [0.5 + s * 0.15, 0.62], [0.5 + s * 0.16, 0.9], [0.5 + s * 0.05, 0.9]], C.AD);
g.poly([[0.5 + s * 0.04, 0.63], [0.5 + s * 0.14, 0.63], [0.5 + s * 0.15, 0.88], [0.5 + s * 0.06, 0.88]], C.A);
g.rect(0.5 + s * 0.1 - 0.05, 0.72, 0.1, 0.02, C.G);
g.ell(0.5 + s * 0.11, 0.93, 0.08, 0.035, C.K);
}

g.poly([[0.33, 0.3], [0.67, 0.3], [0.64, 0.64], [0.36, 0.64]], C.AD);
g.poly([[0.34, 0.31], [0.66, 0.31], [0.63, 0.62], [0.37, 0.62]], C.A);
g.poly([[0.36, 0.33], [0.45, 0.33], [0.43, 0.58], [0.38, 0.58]], C.AL);

R(0.5, 0.43, 0.06, C.GD);
R(0.5, 0.43, 0.048, C.G);
R(0.5, 0.43, 0.02, C.GL);
g.rect(0.36, 0.58, 0.28, 0.045, C.G);
for (const s of [-1, 1]) {
g.ell(0.5 + s * 0.2, 0.32, 0.1, 0.065, C.AD);
g.ell(0.5 + s * 0.2, 0.315, 0.09, 0.055, C.A);
g.ell(0.5 + s * 0.2, 0.3, 0.05, 0.02, C.G);
}

g.poly([[0.31, 0.34], [0.22, 0.42], [0.25, 0.58], [0.31, 0.56], [0.32, 0.44]], C.AD);
R(0.28, 0.58, 0.035, C.S);
g.poly([[0.69, 0.34], [0.78, 0.4], [0.79, 0.54], [0.73, 0.56], [0.7, 0.44]], C.AD);
R(0.765, 0.56, 0.04, C.S);
g.poly([[0.75, 0.54], [0.88, 0.06], [0.92, 0.07], [0.79, 0.56]], C.LD);
g.poly([[0.755, 0.53], [0.885, 0.07], [0.905, 0.075], [0.78, 0.545]], f ? C.LL : C.L);
g.line([[0.7, 0.55], [0.84, 0.59]], C.GD, 2.4);

g.ell(0.5, 0.2, 0.1, 0.095, C.SD);
g.ell(0.5, 0.2, 0.09, 0.085, C.S);
for (const s of [-1, 1]) {
g.line([[0.5 + s * 0.02, 0.175], [0.5 + s * 0.065, 0.17]], C.B, 1.2);
R(0.5 + s * 0.045, 0.195, 0.011, C.B);
}
g.line([[0.46, 0.25], [0.5, 0.26], [0.54, 0.25]], C.SD, 1);

for (const [x, y, r] of [[0.38, 0.14, 0.06], [0.62, 0.14, 0.06], [0.42, 0.08, 0.06], [0.58, 0.08, 0.06], [0.5, 0.06, 0.07], [0.36, 0.22, 0.045], [0.64, 0.22, 0.045]]) R(x, y, r, C.GD);
for (const [x, y, r] of [[0.39, 0.135, 0.05], [0.61, 0.135, 0.05], [0.43, 0.08, 0.05], [0.57, 0.08, 0.05], [0.5, 0.06, 0.06]]) R(x, y, r, C.G);
g.ell(0.47, 0.06, 0.03, 0.015, C.GL);

g.poly([[0.42, 0.12], [0.44, 0.06], [0.47, 0.1], [0.5, 0.04], [0.53, 0.1], [0.56, 0.06], [0.58, 0.12]], C.GL);
}




const PIRATE_B = { ...PIRATE, D: '#2a7ad8', DD: '#1a4a9a', W: '#e8f0f8', WD: '#a8b8c8' };
const PIRATE_C = { ...PIRATE, D: '#3aa84a', DD: '#22742e', P: '#5a4a3a', PD: '#3a2e22' };
const FIGHTER_B = { ...FIGHTER, T: '#f4f4f8', TD: '#b8bcc8', V: '#2a5ab0', VD: '#1a3a78', P: '#d8dce8', PD: '#a0a6b8', R: '#3ad8c8' };
const KING_B = { ...KING, A: '#d8dce8', AD: '#9aa0b4', AL: '#ffffff', C: '#2a9a6a', CD: '#1a6a46', R: '#e84a6a' };
const variant = (draw, C) => (g, f) => draw(g, f, C);

export function addArenaArt(ART) {
ART.arena_fighter = { size: [54, 62], pal: Object.values(FIGHTER), draw: fighter };
ART.arena_fighter_b = { size: [54, 62], pal: Object.values(FIGHTER_B), draw: variant(fighter, FIGHTER_B) };
ART.arena_pirate = { size: [44, 54], pal: Object.values(PIRATE), draw: pirate };
ART.arena_pirate_b = { size: [44, 54], pal: Object.values(PIRATE_B), draw: variant(pirate, PIRATE_B) };
ART.arena_pirate_c = { size: [44, 54], pal: Object.values(PIRATE_C), draw: variant(pirate, PIRATE_C) };
ART.arena_king = { size: [64, 74], pal: Object.values(KING), draw: king };
ART.arena_king_b = { size: [64, 74], pal: Object.values(KING_B), draw: variant(king, KING_B) };
ART.arena_legend = { size: [66, 78], pal: Object.values(LEGEND), draw: legend };
}
