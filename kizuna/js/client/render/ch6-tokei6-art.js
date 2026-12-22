




import { fit } from './ch3-draw.js?v=9507974a6014';


const GH = {
B: '#b8d8f0', BL: '#e8f6ff', BD: '#6a8ab0', // すきとおった 体
C: '#3a3a5a', CL: '#5a5a7a', // ぼろの マント
G: '#d8a040', GL: '#f0d080', // かいちゅう時計の わく
W: '#f8f4e8', K: '#1a1020', R: '#c83a3a', // 文字ばん
I: '#8a8a96', // くさり
};


function tokeiGhost(g0, f) {
const g = fit(g0, 44);
const C = GH;
const k = g.w / g.h;
const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);

const sw = f ? 0.04 : 0;
for (let i = 0; i < 6; i++) R(0.26 + i * 0.04 + sw, 0.82 + Math.sin(i + f) * 0.02, 0.018, C.I);

g.poly([[0.3, 0.3], [0.7, 0.3], [0.78, 0.7], [0.7, 0.9], [0.62, 0.82], [0.54, 0.96], [0.46, 0.84], [0.38, 0.96], [0.3, 0.84], [0.22, 0.72]], C.BD);
g.poly([[0.32, 0.32], [0.68, 0.32], [0.74, 0.68], [0.66, 0.86], [0.58, 0.78], [0.5, 0.9], [0.42, 0.8], [0.34, 0.9], [0.27, 0.7]], C.B);
g.poly([[0.36, 0.36], [0.46, 0.36], [0.42, 0.74], [0.34, 0.7]], C.BL);

g.poly([[0.2, 0.42], [0.28, 0.12], [0.5, 0.04], [0.72, 0.12], [0.8, 0.42], [0.72, 0.5], [0.66, 0.38], [0.34, 0.38], [0.28, 0.5]], C.C);
g.poly([[0.26, 0.38], [0.32, 0.16], [0.5, 0.09], [0.4, 0.2], [0.34, 0.4]], C.CL);

const hx = f ? 0.06 : 0.14, hy = f ? 0.5 : 0.58;
g.line([[0.3, 0.45], [hx + 0.06, hy], [hx, hy + 0.04]], C.B, 3);
g.line([[0.7, 0.45], [0.84, 0.6], [0.88, 0.66]], C.B, 3);
for (const [x, y] of [[hx, hy + 0.04], [0.88, 0.66]]) {
g.line([[x, y], [x - 0.03, y + 0.05]], C.BL, 1);
g.line([[x, y], [x + 0.02, y + 0.06]], C.BL, 1);
}

R(0.5, 0.27, 0.15, C.G);
R(0.5, 0.27, 0.12, C.W);
g.rect(0.47, 0.08, 0.06, 0.05, C.GL);
R(0.5, 0.075, 0.03, C.G);
for (let i = 0; i < 12; i++) {
const a = (i / 12) * Math.PI * 2;
R(0.5 + Math.cos(a) * 0.1, 0.27 + Math.sin(a) * 0.1 * k, i % 3 ? 0.006 : 0.012, C.K);
}
const t = f ? 1 : 0;
g.line([[0.5, 0.27], [0.5 + Math.cos(-1.2 + t) * 0.08, 0.27 + Math.sin(-1.2 + t) * 0.08 * k]], C.K, 1.4);
g.line([[0.5, 0.27], [0.5 + Math.cos(2.4) * 0.05, 0.27 + Math.sin(2.4) * 0.05 * k]], C.R, 1.6);

for (const s of [-1, 1]) R(0.5 + s * 0.045, 0.24, 0.016, C.R);
}


const BS = {
G: '#e8b838', GL: '#fff0a0', GD: '#a8782a', // 金の かね
S: '#fbe0c8', W: '#ffffff', E: '#3a2a1a', P: '#ff9aa8', // 顔
F: '#bfe6ff', FL: '#eaf8ff', // はね
N: '#f0d080', // 音
};


function bellSprite(g0, f) {
const g = fit(g0, 34);
const C = BS;
const k = g.w / g.h;
const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);
const tl = f ? 0.05 : 0;

for (const s of [-1, 1]) {
const o = f ? 0.06 : 0;
g.poly([[0.5 + s * 0.12, 0.42], [0.5 + s * (0.44 + o), 0.18], [0.5 + s * (0.42 + o), 0.42], [0.5 + s * 0.2, 0.52]], C.F);
g.poly([[0.5 + s * 0.15, 0.44], [0.5 + s * (0.36 + o), 0.26], [0.5 + s * 0.24, 0.44]], C.FL);
}

g.poly([[0.32 + tl, 0.28], [0.68 + tl, 0.28], [0.8 + tl * 2, 0.78], [0.2 + tl * 2, 0.78]], C.GD);
g.poly([[0.34 + tl, 0.3], [0.66 + tl, 0.3], [0.76 + tl * 2, 0.74], [0.24 + tl * 2, 0.74]], C.G);
R(0.5 + tl, 0.28, 0.17, C.G);
g.poly([[0.36 + tl, 0.3], [0.44 + tl, 0.3], [0.36 + tl * 2, 0.72], [0.28 + tl * 2, 0.72]], C.GL);
g.rect(0.16 + tl * 2, 0.76, 0.68, 0.06, C.GD);

g.rect(0.47 + tl, 0.06, 0.06, 0.08, C.GD);
R(0.5 + tl, 0.06, 0.04, C.GL);

R(0.5 + tl * 2, 0.6, 0.15, C.S);
for (const s of [-1, 1]) {
R(0.5 + tl * 2 + s * 0.06, 0.58, 0.028, C.E);
R(0.5 + tl * 2 + s * 0.055, 0.57, 0.01, C.W);
R(0.5 + tl * 2 + s * 0.11, 0.64, 0.025, C.P);
}
g.poly([[0.46 + tl * 2, 0.66], [0.54 + tl * 2, 0.66], [0.5 + tl * 2, 0.7]], C.E);

R(0.5 + tl * 3, 0.88, 0.05, C.GD);
R(0.49 + tl * 3, 0.87, 0.02, C.GL);

if (f) {
for (const s of [-1, 1]) {
g.line([[0.5 + s * 0.3, 0.12], [0.5 + s * 0.38, 0.06]], C.N, 1.4);
g.line([[0.5 + s * 0.36, 0.22], [0.5 + s * 0.46, 0.2]], C.N, 1.4);
}
}
}


const CGM = {
B: '#b8863a', BL: '#e8c070', BD: '#6a4a20', // 真ちゅうの 体
I: '#5a5e6a', IL: '#9aa0b0', ID: '#2e3038', // 鉄
W: '#f4ead0', K: '#1a1010', R: '#c83a3a', // 文字ばん
E: '#7ad0ff', EL: '#e8fbff', // 目
};


function clockGolem(g0, f) {
const g = fit(g0, 64);
const C = CGM;
const k = g.w / g.h;
const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);
const gear = (x, y, r, rot, c, cl) => {
for (let i = 0; i < 10; i++) {
const a = rot + (i / 10) * Math.PI * 2;
g.ell(x + Math.cos(a) * r, y + Math.sin(a) * r * k, r * 0.22, r * 0.22 * k, c);
}
R(x, y, r * 0.9, c);
R(x, y, r * 0.45, cl);
R(x, y, r * 0.18, C.ID);
};

for (const x of [0.36, 0.64]) {
g.rect(x - 0.08, 0.78, 0.16, 0.14, C.I);
g.rect(x - 0.11, 0.9, 0.22, 0.06, C.ID);
g.rect(x - 0.06, 0.8, 0.04, 0.1, C.IL);
}

g.rect(0.2, 0.3, 0.6, 0.5, C.BD);
g.rect(0.22, 0.32, 0.56, 0.46, C.B);
g.rect(0.24, 0.34, 0.08, 0.42, C.BL);

gear(0.2, 0.32, 0.1, f ? 0.3 : 0, C.I, C.IL);
gear(0.8, 0.32, 0.1, f ? -0.3 : 0, C.I, C.IL);

R(0.5, 0.52, 0.19, C.BD);
R(0.5, 0.52, 0.16, C.W);
for (let i = 0; i < 12; i++) {
const a = (i / 12) * Math.PI * 2;
g.rect(0.5 + Math.cos(a) * 0.13 - 0.008, 0.52 + Math.sin(a) * 0.13 * k - 0.006, 0.016, 0.012, i % 3 ? C.BD : C.K);
}
g.line([[0.5, 0.52], [0.5, 0.43]], C.K, 2);
g.line([[0.5, 0.52], [f ? 0.6 : 0.42, f ? 0.55 : 0.47]], C.R, 1.6);
R(0.5, 0.52, 0.015, C.R);

g.rect(0.36, 0.1, 0.28, 0.2, C.BD);
g.rect(0.38, 0.12, 0.24, 0.16, C.B);
g.rect(0.44, 0.05, 0.12, 0.06, C.I);
for (const s of [-1, 1]) {
g.rect(0.5 + s * 0.06 - 0.035, 0.17, 0.07, 0.04, f ? C.EL : C.E);
}
g.rect(0.43, 0.24, 0.14, 0.02, C.ID);

g.line([[0.22, 0.42], [0.1, 0.6], [0.12, 0.72]], C.I, 5);
R(0.12, 0.76, 0.07, C.IL);
R(0.12, 0.76, 0.045, C.I);
const [fx, fy] = f ? [0.88, 0.78] : [0.9, 0.14];
g.line([[0.78, 0.42], [0.92, f ? 0.6 : 0.3], [fx, fy]], C.I, 5);
R(fx, fy, 0.09, C.IL);
R(fx, fy, 0.06, C.I);
if (f) for (const dx of [-0.08, 0, 0.08]) g.line([[fx + dx, 0.9], [fx + dx * 1.6, 0.96]], C.BL, 1.2);
}


const FERN = {
L: '#6ab83a', LL: '#b8e880', LD: '#2e6a1e', // わか葉
S: '#8a6a3a', SD: '#5a4020', // くき・はち
W: '#ffffff', E: '#1a1a10', M: '#a82a2a', // 顔
H: '#d8c098', // わた毛
};


function zenmaiFern(g0, f) {
const g = fit(g0, 44);
const C = FERN;
const k = g.w / g.h;
const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);

const spiral = (cx, cy, r, dir, col, lw) => {
const pts = [];
for (let i = 0; i <= 28; i++) {
const t = i / 28;
const a = dir * t * Math.PI * 3.4;
const rr = r * (1 - t * 0.85);
pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * k]);
}
g.line(pts, col, lw);
};

g.poly([[0.18, 0.96], [0.36, 0.78], [0.5, 0.96]], C.LD);
g.poly([[0.5, 0.96], [0.66, 0.78], [0.84, 0.96]], C.LD);
g.poly([[0.28, 0.96], [0.42, 0.84], [0.54, 0.96]], C.L);

const up = f ? 0.1 : 0;
g.line([[0.42, 0.7], [0.3, 0.52 - up], [0.2, 0.36 - up]], C.L, 3);
spiral(0.2, 0.3 - up, 0.1, -1, C.L, 2.6);
g.line([[0.58, 0.7], [0.7, 0.52 - up], [0.8, 0.36 - up]], C.L, 3);
spiral(0.8, 0.3 - up, 0.1, 1, C.L, 2.6);

g.line([[0.5, 0.8], [0.5, 0.36 - up * 0.6]], C.LD, 4);
spiral(0.5, 0.22 - up * 0.6, 0.15, 1, C.LD, 3.6);
spiral(0.5, 0.22 - up * 0.6, 0.15, 1, C.LL, 1.2);

for (const [x, y] of [[0.44, 0.44], [0.56, 0.5], [0.46, 0.6]]) R(x, y - up * 0.3, 0.02, C.H);

R(0.5, 0.66, 0.15, C.L);
R(0.47, 0.63, 0.08, C.LL);
for (const s of [-1, 1]) {
R(0.5 + s * 0.06, 0.64, 0.028, C.W);
R(0.5 + s * 0.06, 0.645, 0.016, C.E);
}
g.poly([[0.45, 0.71], [0.55, 0.71], [0.5, f ? 0.77 : 0.74]], C.M);
}


const ZEN = {
K: '#1e1028', KL: '#3a2450', KD: '#0c0614', // 影の マント
P: '#6a3ab8', PL: '#b088ff', // むらさきの 光
G: '#d8a040', GL: '#f0d080', GD: '#8a6a3a', // 金（針・歯車）
S: '#c8b8d8', // 顔（影の 中の 白い 仮面）
W: '#f4ead0', R: '#e83a3a', // 文字ばん・赤い 針
I: '#5a5e6a', // 鉄の ぜんまい
};



function zenmai(g0, f) {
const g = fit(g0, 110);
const C = ZEN;
const k = g.w / g.h;
const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);

R(0.5, 0.34, 0.33, C.GD);
R(0.5, 0.34, 0.31, C.KL);
R(0.5, 0.34, 0.27, C.K);
for (let i = 0; i < 12; i++) {
const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
const big = i % 3 === 0;
const r0 = big ? 0.23 : 0.25;
g.line([[0.5 + Math.cos(a) * r0, 0.34 + Math.sin(a) * r0 * k], [0.5 + Math.cos(a) * 0.29, 0.34 + Math.sin(a) * 0.29 * k]], big ? C.GL : C.G, big ? 2.2 : 1.2);
}

const ha = -Math.PI / 2 + (f ? 0.5 : 0.25);
g.line([[0.5, 0.34], [0.5 + Math.cos(ha) * 0.24, 0.34 + Math.sin(ha) * 0.24 * k]], C.G, 1.8);
g.line([[0.5, 0.34], [0.5 + Math.cos(-Math.PI / 2 - 1.1) * 0.16, 0.34 + Math.sin(-Math.PI / 2 - 1.1) * 0.16 * k]], C.R, 2.2);

g.poly([[0.32, 0.36], [0.68, 0.36], [0.84, 0.92], [0.7, 0.86], [0.6, 0.95], [0.5, 0.88], [0.4, 0.95], [0.3, 0.86], [0.16, 0.92]], C.KD);
g.poly([[0.34, 0.38], [0.66, 0.38], [0.8, 0.88], [0.68, 0.83], [0.58, 0.91], [0.5, 0.85], [0.42, 0.91], [0.32, 0.83], [0.2, 0.88]], C.K);
g.poly([[0.36, 0.4], [0.44, 0.4], [0.34, 0.84], [0.24, 0.86]], C.KL);

for (let i = 0; i < 10; i++) {
const a = (i / 10) * Math.PI * 2 + (f ? 0.3 : 0);
R(0.5 + Math.cos(a) * 0.065, 0.52 + Math.sin(a) * 0.065 * k, 0.016, C.G);
}
R(0.5, 0.52, 0.06, C.G);
R(0.5, 0.52, 0.035, f ? C.PL : C.P);

for (const [x, s] of [[0.24, -1], [0.76, 1]]) {
const pts = [];
for (let i = 0; i <= 8; i++) pts.push([x + s * (i % 2 ? 0.035 : -0.035) + s * i * 0.008, 0.82 + i * 0.018]);
g.line(pts, C.I, 1.6);
}

g.poly([[0.3, 0.38], [0.5, 0.44], [0.7, 0.38], [0.66, 0.34], [0.5, 0.39], [0.34, 0.34]], C.G);

R(0.5, 0.27, 0.085, C.S);
g.poly([[0.42, 0.27], [0.58, 0.27], [0.55, 0.36], [0.45, 0.36]], C.S);
R(0.465, 0.26, 0.022, C.KD);
R(0.465, 0.26, 0.01, C.R);
R(0.538, 0.26, 0.032, C.G);
R(0.538, 0.26, 0.024, C.W);
R(0.538, 0.26, 0.012, f ? C.PL : C.R);
g.line([[0.565, 0.27], [0.585, 0.33]], C.G, 1);
g.line([[0.46, 0.32], [0.54, 0.32]], C.KL, 1.2);

g.poly([[0.36, 0.2], [0.64, 0.2], [0.62, 0.17], [0.38, 0.17]], C.KD);
g.rect(0.42, 0.04, 0.16, 0.14, C.K);
g.rect(0.42, 0.13, 0.16, 0.025, C.P);
for (let i = 0; i < 8; i++) {
const a = (i / 8) * Math.PI * 2 + (f ? 0.4 : 0);
R(0.58 + Math.cos(a) * 0.035, 0.1 + Math.sin(a) * 0.035 * k, 0.01, C.G);
}
R(0.58, 0.1, 0.028, C.G);
R(0.58, 0.1, 0.012, C.KD);

g.line([[0.34, 0.44], [0.22, 0.56], [0.16, 0.62]], C.KL, 3.4);
R(0.15, 0.63, 0.03, C.S);
R(0.13, 0.62, f ? 0.05 : 0.035, C.PL);

const [hx, hy, tx, ty] = f ? [0.78, 0.56, 0.98, 0.9] : [0.76, 0.48, 0.9, 0.04];
g.line([[0.66, 0.44], [0.74, 0.5], [hx, hy]], C.KL, 3.4);
R(hx, hy, 0.028, C.S);
const bx = hx - (tx - hx) * 0.22, by = hy - (ty - hy) * 0.22;
g.line([[bx, by], [tx, ty]], C.GD, 3.4);
g.line([[bx, by], [tx, ty]], C.G, 2);

const dx = tx - hx, dy = ty - hy, L = Math.hypot(dx, dy) || 1;
const ux = dx / L, uy = dy / L;
g.poly([[tx + ux * 0.05, ty + uy * 0.05], [tx - uy * 0.03, ty + ux * 0.03], [tx + uy * 0.03, ty - ux * 0.03]], C.GL);
R(bx, by, 0.025, C.G);
R(bx, by, 0.012, C.R);
if (f) for (let i = 0; i < 3; i++) g.line([[tx - 0.06 - i * 0.04, ty - 0.02], [tx - 0.1 - i * 0.04, ty - 0.08]], C.PL, 1.2);
}


const COGS = { B: '#c8963a', BL: '#f0d080', BD: '#6a4a20', C: '#fff6c0', K: '#2a1a0a' };

function zenGear(g0, f) {
const g = fit(g0, 30);
const C = COGS;
const k = g.w / g.h;
const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);
for (let i = 0; i < 10; i++) {
const a = (i / 10) * Math.PI * 2 + (f ? Math.PI / 10 : 0);
const p = (r, d) => [0.5 + Math.cos(a + d) * r, 0.5 + Math.sin(a + d) * r * k];
g.poly([p(0.33, -0.17), p(0.47, -0.11), p(0.47, 0.11), p(0.33, 0.17)], i % 2 ? C.BD : C.B);
}
R(0.5, 0.5, 0.37, C.BD);
R(0.5, 0.5, 0.34, C.B);
R(0.5, 0.5, 0.26, C.BL);
R(0.5, 0.5, 0.22, C.B);
for (let i = 0; i < 6; i++) {
const a = (i / 6) * Math.PI * 2 + (f ? 0.5 : 0);
g.line([[0.5, 0.5], [0.5 + Math.cos(a) * 0.22, 0.5 + Math.sin(a) * 0.22 * k]], C.BD, 1.4);
}
R(0.5, 0.5, 0.11, C.K);
R(0.5, 0.5, f ? 0.08 : 0.065, C.C);
}

export function addTokei6Art(ART) {

ART.tokei_ghost = { size: [44, 52], pal: Object.values(GH), draw: tokeiGhost, fade: [[0.6, 1], [0.85, 0.75], [1, 0.5]] };
ART.bell_sprite = { size: [34, 40], pal: Object.values(BS), draw: bellSprite };
ART.clock_golem = { size: [64, 72], pal: Object.values(CGM), draw: clockGolem };
ART.zenmai_fern = { size: [44, 54], pal: Object.values(FERN), draw: zenmaiFern };

ART.zenmai = { size: [110, 122], npc: 0.6, pal: Object.values(ZEN), draw: zenmai };

ART.zen_gear = { size: [30, 30], pal: Object.values(COGS), draw: zenGear };
}
