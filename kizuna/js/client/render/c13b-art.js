













import { fit, bez } from './ch3-draw.js?v=d0c8a3112ff6';

const EYE = ['#ffffff', '#1a1026'];
const pal = (P) => [...new Set([...Object.values(P), ...EYE])];


const FR = {
S: '#8aa878', SD: '#5a7a50', SL: '#b0cc9a', // はだ（うすい みどり）
H: '#2a2a3a', HL: '#4a4a5a', // かみ
J: '#2a3a6a', JD: '#1a2448', JL: '#4a5a8a', // 上着
P: '#5a4a3a', PD: '#3a2e22', // ズボン
B: '#3a2a20', BL: '#5a4232', // くつ
M: '#9aa0a8', MD: '#5a6068', ML: '#d8dce0', // ボルト（金ぞく）
Y: '#ffe860', YL: '#fff8c0', YD: '#e0a020', // かみなり
T: '#3a2a3a', // ぬいめ
W: '#ffffff', K: '#1a1026', R: '#c85a5a',
};
function bolt(g, C, pts, w = 5) {
g.line(pts, C.YD, w + 2);
g.line(pts, C.Y, w);
g.line(pts, C.YL, Math.max(1, w - 3));
}
function frankenBody(g, C, k, f, mode) {
const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);
const up = f % 2 ? 0.008 : 0;
const lit = mode === 'charge';
const stun = mode === 'stun';
const shake = stun ? (f % 2 ? 0.006 : -0.006) : 0;
g.ell(0.5, 0.95, 0.3, 0.03, C.K);

for (const sx of [0.38, 0.62]) {
g.rect(sx - 0.07, 0.86, 0.14, 0.07, C.B);
g.rect(sx - 0.07, 0.86, 0.14, 0.015, C.BL);
}

for (const sx of [0.4, 0.6]) g.rect(sx - 0.055 + shake, 0.68, 0.11, 0.19, C.P);
g.rect(0.44 + shake, 0.68, 0.12, 0.04, C.PD);

g.poly([[0.24 + shake, 0.42 - up], [0.76 + shake, 0.42 - up], [0.72 + shake, 0.72], [0.28 + shake, 0.72]], C.JD);
g.poly([[0.26 + shake, 0.43 - up], [0.74 + shake, 0.43 - up], [0.7 + shake, 0.7], [0.3 + shake, 0.7]], C.J);
g.poly([[0.46 + shake, 0.43 - up], [0.54 + shake, 0.43 - up], [0.52 + shake, 0.7], [0.48 + shake, 0.7]], C.JD);

g.rect(0.31 + shake, 0.56, 0.08, 0.07, C.JL);
for (let i = 0; i < 3; i++) g.line([[0.31 + shake + i * 0.03, 0.56], [0.32 + shake + i * 0.03, 0.555]], C.T, 2);

const arms = lit
? [[[0.27, 0.46], [0.16, 0.36], [0.2, 0.22]], [[0.73, 0.46], [0.84, 0.36], [0.8, 0.22]]]
: stun
? [[[0.27, 0.46], [0.2, 0.62], [0.22, 0.76]], [[0.73, 0.46], [0.8, 0.62], [0.78, 0.76]]]
: [[[0.27, 0.46], [0.18, 0.58], [0.2, 0.7 - (f % 2 ? 0.012 : 0)]], [[0.73, 0.46], [0.82, 0.58], [0.8, 0.7]]];
for (const pts of arms) {
const p = pts.map(([x, y]) => [x + shake, y - up]);
g.line(p, C.JD, 22);
g.line(p, C.J, 16);
const [hx, hy] = p[2];
R(hx, hy, 0.05, C.SD);
R(hx, hy, 0.042, C.S);

for (const s of [-1, 0, 1]) g.line([[hx + s * 0.018, hy - 0.01], [hx + s * 0.018, hy + 0.02]], C.SD, 2);
}

g.rect(0.44 + shake, 0.36 - up, 0.12, 0.08, C.SD);

const hy = 0.22 - up;
g.rect(0.33 + shake, hy - 0.1, 0.34, 0.25, C.SD);
g.rect(0.34 + shake, hy - 0.095, 0.32, 0.24, C.S);
g.rect(0.36 + shake, hy + 0.08, 0.28, 0.04, C.SL);

if (stun) {
for (let i = 0; i < 7; i++) g.poly([[0.34 + i * 0.047 + shake, hy - 0.09], [0.36 + i * 0.047 + shake, hy - 0.17], [0.38 + i * 0.047 + shake, hy - 0.09]], C.H);
}
g.rect(0.33 + shake, hy - 0.12, 0.34, 0.05, C.H);
g.rect(0.33 + shake, hy - 0.12, 0.34, 0.012, C.HL);
for (let i = 0; i < 5; i++) g.poly([[0.35 + i * 0.065 + shake, hy - 0.07], [0.38 + i * 0.065 + shake, hy - 0.05], [0.41 + i * 0.065 + shake, hy - 0.07]], C.H);

g.line([[0.4 + shake, hy - 0.04], [0.56 + shake, hy - 0.035]], C.T, 2);
for (let i = 0; i < 5; i++) g.line([[0.415 + i * 0.033 + shake, hy - 0.052], [0.42 + i * 0.033 + shake, hy - 0.025]], C.T, 1.5);

for (const s of [-1, 1]) {
const bx = 0.5 + s * 0.19 + shake;
g.rect(bx - 0.03, hy + 0.0, 0.06, 0.05, C.MD);
g.rect(bx - 0.025, hy + 0.005, 0.05, 0.04, lit || stun ? C.Y : C.M);
g.rect(bx - 0.025, hy + 0.005, 0.05, 0.01, lit || stun ? C.YL : C.ML);
}

if (stun) {

for (const x of [0.43, 0.57]) {
R(x + shake, hy + 0.02, 0.028, C.W);
g.line(bez([[x - 0.015 + shake, hy + 0.02], [x + shake, hy + 0.005], [x + 0.015 + shake, hy + 0.02], [x + shake, hy + 0.035], [x - 0.005 + shake, hy + 0.02]], 10), C.K, 2);
}
} else if (lit) {
for (const x of [0.43, 0.57]) {
R(x, hy + 0.02, 0.03, C.W);
R(x, hy + 0.022, 0.014, C.K);
}
} else {

for (const x of [0.43, 0.57]) {
R(x, hy + 0.025, 0.026, C.W);
R(x, hy + 0.03, 0.012, C.K);
g.rect(x - 0.03, hy + 0.0, 0.06, 0.022, C.SD);
}
}

if (stun) g.ell(0.5 + shake, hy + 0.1, 0.035, 0.02, C.K);
else if (lit) {
g.rect(0.44, hy + 0.09, 0.12, 0.03, C.K);
for (let i = 0; i < 4; i++) g.rect(0.45 + i * 0.027, hy + 0.09, 0.018, 0.012, C.W);
} else g.line([[0.45, hy + 0.1], [0.55, hy + 0.1]], C.K, 3);

if (lit) {
const j = f % 2 ? 0.02 : 0;
bolt(g, C, [[0.5 + j, 0.0], [0.45 + j, 0.04], [0.53, 0.06], [0.5, hy - 0.12]], 6);
bolt(g, C, [[0.69, hy + 0.02], [0.76, hy - 0.04], [0.74, hy - 0.08], [0.82, hy - 0.12]], 3);
bolt(g, C, [[0.31, hy + 0.02], [0.24, hy - 0.04], [0.26, hy - 0.08], [0.18, hy - 0.12]], 3);
}
if (stun) {
const a = f % 2 ? 0.5 : 0;
for (let i = 0; i < 6; i++) {
const t = a + (i * Math.PI) / 3;
const cx = 0.5 + Math.cos(t) * 0.3, cy = 0.45 + Math.sin(t) * 0.3;
bolt(g, C, [[cx - 0.02, cy - 0.02], [cx + 0.005, cy], [cx - 0.005, cy + 0.005], [cx + 0.02, cy + 0.025]], 2);
}
}
}

function frankenSit(g, C, k, f) {
const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);
const nod = f % 2 ? 0.008 : 0;
g.ell(0.5, 0.95, 0.38, 0.035, C.K);

for (const sx of [0.34, 0.66]) {
g.rect(sx - 0.06, 0.8, 0.12, 0.1, C.P);
g.rect(sx + (sx < 0.5 ? -0.12 : 0.04), 0.84, 0.1, 0.08, C.B);
}

g.poly([[0.26, 0.5], [0.74, 0.5], [0.72, 0.84], [0.28, 0.84]], C.JD);
g.poly([[0.28, 0.51], [0.72, 0.51], [0.7, 0.82], [0.3, 0.82]], C.J);
g.rect(0.31, 0.64, 0.08, 0.07, C.JL);

for (const s of [-1, 1]) {
const p = [[0.5 + s * 0.22, 0.54], [0.5 + s * 0.27, 0.68], [0.5 + s * 0.16, 0.78]];
g.line(p, C.JD, 22);
g.line(p, C.J, 16);
R(0.5 + s * 0.16, 0.78, 0.048, C.SD);
R(0.5 + s * 0.16, 0.78, 0.04, C.S);
}
g.rect(0.44, 0.44, 0.12, 0.08, C.SD);
const hy = 0.32 + nod;
g.rect(0.33, hy - 0.1, 0.34, 0.25, C.SD);
g.rect(0.34, hy - 0.095, 0.32, 0.24, C.S);
g.rect(0.33, hy - 0.12, 0.34, 0.05, C.H);
for (let i = 0; i < 5; i++) g.poly([[0.35 + i * 0.065, hy - 0.07], [0.38 + i * 0.065, hy - 0.05], [0.41 + i * 0.065, hy - 0.07]], C.H);
g.line([[0.4, hy - 0.04], [0.56, hy - 0.035]], C.T, 2);
for (const s of [-1, 1]) {
const bx = 0.5 + s * 0.19;
g.rect(bx - 0.03, hy, 0.06, 0.05, C.MD);
g.rect(bx - 0.025, hy + 0.005, 0.05, 0.04, C.M);
}

g.line(bez([[0.4, hy + 0.03], [0.43, hy + 0.01], [0.46, hy + 0.03]], 6), C.K, 3);
g.line(bez([[0.54, hy + 0.03], [0.57, hy + 0.01], [0.6, hy + 0.03]], 6), C.K, 3);
g.line(bez([[0.44, hy + 0.09], [0.5, hy + 0.12], [0.56, hy + 0.09]], 8), C.K, 3);
R(0.4, hy + 0.07, 0.018, C.R);
R(0.6, hy + 0.07, 0.018, C.R);
}
function franken(g0, f) {
const g = fit(g0, 224);
const k = g.w / g.h;
if (f >= 6) return frankenSit(g, FR, k, f);
frankenBody(g, FR, k, f, f >= 4 ? 'stun' : f >= 2 ? 'charge' : 'normal');
}


const DR = {
C: '#1a1428', CD: '#0e0a18', CL: '#3a2e52', // マント（外）
R: '#b8202e', RD: '#7a1420', RL: '#e8505a', // マント（うら）・ちょうネクタイ
F: '#d8d0f0', FD: '#a8a0c8', // 顔（青白い）
H: '#141020', HL: '#3a3456', // かみ
V: '#4a2a6a', VD: '#2e1a44', // ベスト
E: '#ff3040', EL: '#ffb0b8', // 目
T: '#f8f8ff', // きば・シャツ
G: '#ffe070', GD: '#c89a30', // 金の ブローチ・星
B: '#2e2244', BL: '#5a4a7a', // こうもり
O: '#fff4c0', // 朝日の 光
W: '#ffffff', K: '#1a1026',
};

function tinyBat(g, C, cx, cy, s, up, k) {
const wy = up ? -0.6 : 0.3;
g.poly([[cx, cy], [cx - s * 0.5, cy + s * wy], [cx - s, cy - s * 0.2], [cx - s * 0.7, cy + s * 0.15], [cx - s * 0.4, cy + s * 0.05]], C.B);
g.poly([[cx, cy], [cx + s * 0.5, cy + s * wy], [cx + s, cy - s * 0.2], [cx + s * 0.7, cy + s * 0.15], [cx + s * 0.4, cy + s * 0.05]], C.B);
g.ell(cx, cy, s * 0.28, s * 0.3 * k, C.BL);
g.ell(cx - s * 0.1, cy - s * 0.05 * k, s * 0.07, s * 0.07 * k, C.E);
g.ell(cx + s * 0.1, cy - s * 0.05 * k, s * 0.07, s * 0.07 * k, C.E);
}
function draculHead(g, C, k, hx, hy, mode) {
const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);

g.ell(hx, hy, 0.085, 0.11, C.FD);
g.ell(hx, hy - 0.004, 0.08, 0.105, C.F);

g.poly([[hx - 0.09, hy - 0.02], [hx - 0.085, hy - 0.1], [hx - 0.04, hy - 0.13], [hx + 0.04, hy - 0.13], [hx + 0.085, hy - 0.1], [hx + 0.09, hy - 0.02], [hx + 0.07, hy - 0.06], [hx, hy - 0.05], [hx - 0.07, hy - 0.06]], C.H);
g.line([[hx - 0.05, hy - 0.115], [hx + 0.04, hy - 0.12]], C.HL, 2);

for (const s of [-1, 1]) g.poly([[hx + s * 0.078, hy - 0.01], [hx + s * 0.11, hy - 0.05], [hx + s * 0.08, hy + 0.03]], C.FD);

if (mode === 'daze') {
for (const s of [-1, 1]) g.line(bez([[hx + s * 0.035 - 0.012, hy], [hx + s * 0.035, hy - 0.012], [hx + s * 0.035 + 0.012, hy], [hx + s * 0.035, hy + 0.012], [hx + s * 0.035 - 0.004, hy]], 10), C.K, 2);
} else {

for (const s of [-1, 1]) {
g.poly([[hx + s * 0.015, hy - 0.025], [hx + s * 0.065, hy - 0.04], [hx + s * 0.065, hy - 0.03], [hx + s * 0.015, hy - 0.017]], C.H);
R(hx + s * 0.037, hy, 0.016, C.W);
R(hx + s * 0.037, hy + 0.002, 0.01, mode === 'cloak' ? C.EL : C.E);
}
}

g.line([[hx, hy + 0.015], [hx + 0.006, hy + 0.04]], C.FD, 2);
if (mode === 'cloak') {
g.ell(hx, hy + 0.068, 0.035, 0.018, C.RD);
for (const s of [-1, 1]) g.poly([[hx + s * 0.022, hy + 0.058], [hx + s * 0.014, hy + 0.058], [hx + s * 0.018, hy + 0.078]], C.T);
} else if (mode === 'daze') {
g.line(bez([[hx - 0.025, hy + 0.07], [hx, hy + 0.06], [hx + 0.025, hy + 0.072]], 6), C.K, 2);
} else {
g.line(bez([[hx - 0.03, hy + 0.062], [hx, hy + 0.072], [hx + 0.03, hy + 0.062]], 6), C.K, 2);
for (const s of [-1, 1]) g.poly([[hx + s * 0.02, hy + 0.066], [hx + s * 0.012, hy + 0.067], [hx + s * 0.017, hy + 0.082]], C.T);
}
}
function draculBody(g, C, k, f, mode) {
const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);
const up = f % 2 ? 0.008 : 0;
const tilt = mode === 'daze' ? (f % 2 ? 0.015 : -0.015) : 0;
g.ell(0.5, 0.95, 0.3, 0.03, C.K);
if (mode === 'cloak') {

const wv = f % 2 ? 0.02 : 0;
for (const s of [-1, 1]) {
const P = (x, y) => [0.5 + s * x, y];
g.poly([P(0.06, 0.3), P(0.46, 0.16 - wv), P(0.44, 0.34), P(0.48, 0.52), P(0.38, 0.6), P(0.4, 0.78), P(0.26, 0.82), P(0.18, 0.92), P(0.06, 0.9)], C.CD);
g.poly([P(0.07, 0.32), P(0.42, 0.2 - wv), P(0.4, 0.35), P(0.43, 0.5), P(0.34, 0.58), P(0.36, 0.75), P(0.24, 0.78), P(0.16, 0.88), P(0.07, 0.86)], C.R);

for (const [x, y] of [[0.42, 0.22], [0.4, 0.5], [0.34, 0.76]]) g.line([P(0.1, 0.36), P(x, y - wv * (y < 0.3 ? 1 : 0))], C.RD, 3);

g.line([P(0.1, 0.38), P(0.26, 0.28), P(0.42, 0.2 - wv)], C.CD, 10);
R(0.5 + s * 0.42, 0.2 - wv, 0.022, C.F);
}
} else {

g.poly([[0.28, 0.36], [0.72, 0.36], [0.78, 0.9], [0.22, 0.9]], C.CD);
g.poly([[0.3, 0.37], [0.7, 0.37], [0.75, 0.89], [0.25, 0.89]], C.C);
g.poly([[0.42, 0.37], [0.58, 0.37], [0.6, 0.89], [0.4, 0.89]], C.R);
}

g.poly([[0.42 + tilt, 0.38 - up], [0.58 + tilt, 0.38 - up], [0.57, 0.72], [0.43, 0.72]], C.VD);
g.poly([[0.43 + tilt, 0.39 - up], [0.57 + tilt, 0.39 - up], [0.56, 0.7], [0.44, 0.7]], C.V);
g.poly([[0.47 + tilt, 0.39 - up], [0.53 + tilt, 0.39 - up], [0.5, 0.5]], C.T);

R(0.5 + tilt, 0.52, 0.016, C.GD);
R(0.5 + tilt, 0.52, 0.011, C.G);
for (const y of [0.58, 0.64]) R(0.5, y, 0.007, C.G);

for (const sx of [0.45, 0.55]) {
g.rect(sx - 0.025, 0.72, 0.05, 0.18, C.CD);
g.ell(sx + (sx < 0.5 ? -0.01 : 0.01), 0.91, 0.04, 0.018, C.K);
}

const hx = 0.5 + tilt, hy = 0.27 - up;
for (const s of [-1, 1]) {
g.poly([[hx + s * 0.05, 0.36 - up], [hx + s * 0.16, 0.2 - up], [hx + s * 0.12, 0.38 - up]], C.CD);
g.poly([[hx + s * 0.06, 0.36 - up], [hx + s * 0.145, 0.23 - up], [hx + s * 0.115, 0.37 - up]], C.R);
}

g.poly([[hx, 0.385 - up], [hx - 0.04, 0.37 - up], [hx - 0.04, 0.4 - up]], C.R);
g.poly([[hx, 0.385 - up], [hx + 0.04, 0.37 - up], [hx + 0.04, 0.4 - up]], C.R);
R(hx, 0.385 - up, 0.01, C.RD);
draculHead(g, C, k, hx, hy, mode);

if (mode === 'daze') {
const a = f % 2 ? 0.6 : 0;
for (let i = 0; i < 3; i++) {
const t = a + (i * Math.PI * 2) / 3;
const sx = hx + Math.cos(t) * 0.1, sy = hy - 0.16 + Math.sin(t) * 0.025;
g.poly([[sx, sy - 0.02], [sx + 0.007, sy - 0.006], [sx + 0.02, sy], [sx + 0.007, sy + 0.006], [sx, sy + 0.02], [sx - 0.007, sy + 0.006], [sx - 0.02, sy], [sx - 0.007, sy - 0.006]], C.G);
}
}
}

function draculSwarm(g, C, k, f) {
const a = f % 2 ? 0.35 : 0;
g.ell(0.5, 0.95, 0.2, 0.02, C.K);
for (let i = 0; i < 11; i++) {
const t = a + i * 2.4;
const r = 0.08 + (i % 4) * 0.07;
const cx = 0.5 + Math.cos(t) * r * 1.1, cy = 0.5 + Math.sin(t) * r * 0.9;
tinyBat(g, C, cx, cy, 0.05 + (i % 3) * 0.012, (i + f) % 2, k);
}
}
function dracul(g0, f) {
const g = fit(g0, 224);
const k = g.w / g.h;
if (f === 4 || f === 5) return draculSwarm(g, DR, k, f);
draculBody(g, DR, k, f, f >= 6 ? 'daze' : f >= 2 ? 'cloak' : 'normal');
}

function draculHide(g0, f) {
const g = fit(g0, 224);
const C = DR;
const k = g.w / g.h;
const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);
const sh = f % 2 ? 0.006 : -0.006;
g.ell(0.5, 0.95, 0.3, 0.03, C.K);

for (let i = 0; i < 3; i++) g.poly([[0.96, 0.02 + i * 0.08], [0.98, 0.04 + i * 0.08], [0.72, 0.3 + i * 0.1], [0.7, 0.28 + i * 0.1]], C.O);

for (const sx of [0.45, 0.55]) {
g.rect(sx - 0.025, 0.74, 0.05, 0.16, C.CD);
g.ell(sx, 0.91, 0.04, 0.018, C.K);
}

g.poly([[0.3 + sh, 0.4], [0.7 + sh, 0.4], [0.76, 0.9], [0.24, 0.9]], C.CD);
g.poly([[0.32 + sh, 0.41], [0.68 + sh, 0.41], [0.73, 0.89], [0.27, 0.89]], C.C);

g.poly([[0.42 + sh, 0.2], [0.46 + sh, 0.14], [0.54 + sh, 0.14], [0.58 + sh, 0.2]], C.H);

g.poly([[0.22 + sh, 0.18], [0.78 + sh, 0.16], [0.74 + sh, 0.42], [0.5 + sh, 0.46], [0.26 + sh, 0.42]], C.CD);
g.poly([[0.25 + sh, 0.2], [0.75 + sh, 0.18], [0.71 + sh, 0.4], [0.5 + sh, 0.44], [0.29 + sh, 0.4]], C.C);
g.line([[0.3 + sh, 0.3], [0.5 + sh, 0.36], [0.7 + sh, 0.29]], C.CL, 3);
for (const s of [-1, 1]) {
g.line([[0.5 + s * 0.17, 0.5], [0.5 + s * 0.26 + sh, 0.38], [0.5 + s * 0.24 + sh, 0.22]], C.CD, 12);
R(0.5 + s * 0.24 + sh, 0.21, 0.022, C.F);
}

g.line(bez([[0.44 + sh, 0.215], [0.46 + sh, 0.205], [0.48 + sh, 0.215]], 5), C.K, 2);
g.line(bez([[0.52 + sh, 0.215], [0.54 + sh, 0.205], [0.56 + sh, 0.215]], 5), C.K, 2);

for (const [x, y] of [[0.3, 0.12], [0.7, 0.1]]) {
g.poly([[x, y - 0.03], [x - 0.012, y + 0.004], [x + 0.012, y + 0.004]], C.W);
R(x, y + 0.006, 0.013, C.W);
}
}

export function addC13bArt(ART) {

const re = (base, tint, kk = 1) => (ART[base] ? { ...ART[base], ...(kk !== 1 ? { size: ART[base].size.map((v) => Math.round(v * kk)) } : {}), tint } : null);
const set = (id, v) => { if (v) ART[id] = v; };
set('c13b_bat', re('dark_bat', { hueTo: 280, sat: 0.55, light: 0.85 }, 1.5));
set('c13b_owl', re('night_owl', { hueTo: 225, sat: 0.5, light: 0.8 }, 1.4));
set('c13b_candle', re('candle_ghost', { hueTo: 200, sat: 0.55, light: 1.05 }, 1.3));
set('c13b_cat', re('c9d_kage', { hueTo: 260, sat: 0.2, light: 0.6 }, 1.1));
set('c13b_armor', re('castle_armor', { hueTo: 22, sat: 0.5, light: 0.75 }, 1.15));
set('c13b_gargoyle', re('gargoyle', { hueTo: 230, sat: 0.12, light: 1.05 }, 1.2));

set('c13b_swarm', re('koumorin', { hueTo: 285, sat: 0.6, light: 0.8 }, 1.6));

ART.c13b_franken = { size: [224, 224], npc: 0.6, pal: pal(FR), draw: franken };
ART.c13b_dracul = { size: [224, 224], npc: 0.6, pal: pal(DR), draw: dracul };
ART.c13b_dracul_hide = { size: [224, 208], npc: 0.6, pal: pal(DR), draw: draculHide };
}
