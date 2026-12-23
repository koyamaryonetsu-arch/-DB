




import { fit, spark, bez, taper, flame, snowflake } from './ch3-draw.js?v=bcf5f347c9f8';

const W = '#ffffff', K = '#1a1026';
const pal = (P) => [...new Set(Object.values(P).map((c) => c.toLowerCase()))];

const roundOf = (g) => {
const k = g.w / g.h;
return (x, y, r, c) => g.ell(x, y, r, r * k, c);
};

const onEll = (cx, cy, rx, ry, a) => [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];

const arcPts = (cx, cy, rx, ry, a0, a1, n = 10) => Array.from({ length: n + 1 }, (_, i) => onEll(cx, cy, rx, ry, a0 + ((a1 - a0) * i) / n));


function slime(g, cx, cy, s, sq, c, cD, cL, mouth = '#6a1a2a', tongue = '#ff8aa0') {
const X = (v) => cx + (v - 0.5) * s, Y = (v) => cy + (v - 0.6) * s;
g.ell(X(0.5), Y(0.64 + sq / 2), (0.44 + sq) * s, (0.34 - sq) * s, cD);
g.ell(X(0.5), Y(0.6 + sq / 2), (0.42 + sq) * s, (0.33 - sq) * s, c);
g.poly([[X(0.38), Y(0.35 + sq)], [X(0.5), Y(0.1 + sq * 2)], [X(0.62), Y(0.35 + sq)]], c);
g.ell(X(0.34), Y(0.47 + sq), 0.1 * s, 0.06 * s, cL);
g.ell(X(0.27), Y(0.56 + sq), 0.04 * s, 0.05 * s, cL);
g.eye(X(0.38), Y(0.6 + sq), 0.075 * s, 0.3);
g.eye(X(0.62), Y(0.6 + sq), 0.075 * s, 0.3);
g.poly([[X(0.43), Y(0.75 + sq)], [X(0.57), Y(0.75 + sq)], [X(0.5), Y(0.83 + sq)]], mouth);
g.ell(X(0.5), Y(0.8 + sq), 0.035 * s, 0.025 * s, tongue);
return { X, Y };
}


const QUEEN = { P: '#ff7ac0', PD: '#d0458e', PL: '#ffd0ea', W, K, M: '#6a1a2a', T: '#ff8aa0', CP: '#7a2ab0', CPD: '#4a1478', CPL: '#a85ae0', G: '#f2c14e', GD: '#b8862a', GEM: '#5ad8ff', S: '#e8eef8' };

function queenPururin(g0, f) {
const g = fit(g0, 40);
const C = QUEEN;
const R = roundOf(g);
const sq = f ? 0.035 : 0;

const fl = f ? 0.05 : 0;
g.poly([[0.24, 0.5 + sq], [0.76, 0.5 + sq], [0.95 + fl, 0.93], [0.8, 0.97], [0.5, 0.92], [0.2, 0.97], [0.05 - fl, 0.93]], C.CPD);
g.poly([[0.26, 0.52 + sq], [0.74, 0.52 + sq], [0.91 + fl, 0.91], [0.78, 0.94], [0.5, 0.9], [0.22, 0.94], [0.09 - fl, 0.91]], C.CP);
g.line([[0.09 - fl, 0.91], [0.22, 0.94], [0.5, 0.9], [0.78, 0.94], [0.91 + fl, 0.91]], C.G, 1.2);
g.line([[0.16 - fl / 2, 0.7], [0.11 - fl, 0.88]], C.CPL, 1);
g.line([[0.84 + fl / 2, 0.7], [0.89 + fl, 0.88]], C.CPL, 1);
const col = arcPts(0.5, 0.52 + sq, 0.36, 0.15, Math.PI * 1.02, Math.PI * 1.98, 12);
g.poly([[0.16, 0.54 + sq], ...col, [0.84, 0.54 + sq]], C.G);
g.poly([[0.19, 0.54 + sq], ...arcPts(0.5, 0.53 + sq, 0.33, 0.125, Math.PI * 1.03, Math.PI * 1.97, 12), [0.81, 0.54 + sq]], C.CPL);
for (let i = 1; i < 6; i++) {
const [x, y] = onEll(0.5, 0.53 + sq, 0.31, 0.11, Math.PI * (1 + i / 6));
g.line([[0.5, 0.5 + sq], [x, y]], C.CP, 0.8);
}

const { X, Y } = slime(g, 0.5, 0.66, 0.78, sq, C.P, C.PD, C.PL, C.M, C.T);

for (const ex of [0.38, 0.62]) {
const s = ex < 0.5 ? -1 : 1;
g.line([[X(ex + s * 0.05), Y(0.53 + sq)], [X(ex + s * 0.1), Y(0.49 + sq)]], K, 1);
g.line([[X(ex + s * 0.07), Y(0.56 + sq)], [X(ex + s * 0.12), Y(0.54 + sq)]], K, 1);
}

R(X(0.24), Y(0.7 + sq), 0.04, C.T);
R(X(0.76), Y(0.7 + sq), 0.04, C.T);

const ty = Y(0.28 + sq * 2);
g.poly([[0.35, ty + 0.06], [0.36, ty - 0.04], [0.43, ty + 0.0], [0.5, ty - 0.12], [0.57, ty + 0.0], [0.64, ty - 0.04], [0.65, ty + 0.06]], C.GD);
g.poly([[0.365, ty + 0.045], [0.372, ty - 0.02], [0.43, ty + 0.015], [0.5, ty - 0.095], [0.57, ty + 0.015], [0.628, ty - 0.02], [0.635, ty + 0.045]], C.G);
g.ell(0.5, ty - 0.01, 0.03, 0.03, C.GEM);
g.ell(0.492, ty - 0.022, 0.01, 0.01, W);
R(0.37, ty - 0.04, 0.014, C.S);
R(0.63, ty - 0.04, 0.014, C.S);

if (f) {
g.line([[0.86, 0.6], [0.94, 0.34]], C.GD, 1.6);
g.line([[0.865, 0.59], [0.935, 0.35]], C.G, 0.8);
R(0.915, 0.27, 0.035, C.PD);
R(0.965, 0.27, 0.035, C.PD);
g.poly([[0.885, 0.29], [0.995, 0.29], [0.94, 0.36]], C.PD);
R(0.92, 0.27, 0.025, C.PL);
spark(g, 0.8, 0.16, 0.05, C.G, W);
} else spark(g, 0.14, 0.2, 0.04, C.PL, W);
}


const GOLDP = { Y: '#ffd23a', YD: '#c8861a', YL: '#fff6b0', OR: '#e8a020', W, K, M: '#6a1a2a', T: '#ff8aa0', CN: '#f2b832', CND: '#a8701a', CNL: '#ffe890' };

function goldPururin(g0, f) {
const g = fit(g0, 32);
const C = GOLDP;
const R = roundOf(g);
const sq = f ? 0.04 : 0;
slime(g, 0.46, 0.66, 0.86, sq, C.Y, C.YD, C.YL, C.M, C.T);

g.line([[0.7, 0.52 + sq], [0.78, 0.62 + sq]], C.YL, 1.4);
g.ell(0.46, 0.89 + sq / 2, 0.24, 0.035, C.OR);

const [cx, cy] = f ? [0.82, 0.2] : [0.86, 0.82];
g.ell(cx, cy, 0.12, 0.12 * (g.w / g.h), C.CND);
g.ell(cx - 0.01, cy - 0.01, 0.1, 0.1 * (g.w / g.h), C.CN);
g.ell(cx - 0.01, cy - 0.01, 0.065, 0.065 * (g.w / g.h), C.CNL);
g.rect(cx - 0.025, cy - 0.06, 0.03, 0.1, C.CND);
if (f) g.line([[0.72, 0.5], [0.78, 0.34]], C.YL, 0.8);

spark(g, f ? 0.12 : 0.14, f ? 0.3 : 0.22, 0.07, C.YL, W);
spark(g, f ? 0.62 : 0.74, f ? 0.1 : 0.3, 0.05, C.YL, W);
R(f ? 0.92 : 0.06, f ? 0.48 : 0.6, 0.015, W);
}


const ROSE = { R: '#e02a4a', RD: '#a01030', RDD: '#6a0a20', RL: '#ff7a90', GN: '#3e9a3a', GD: '#1e6a2a', GL: '#7ad860', SK: '#ffe0d0', SKD: '#e8b0a0', G: '#f2c14e', GDK: '#a8782a', W, K, E: '#c01a4a', TH: '#d8f0a0' };

function roseQueen(g0, f) {
const g = fit(g0, 40);
const C = ROSE;
const R = roundOf(g);
const b = f ? 0.02 : 0;

const vine = (pts, w) => {
const p = bez(pts, 14);
g.line(p, C.GD, w + 1);
g.line(p, C.GN, w);
for (let i = 2; i < p.length - 1; i += 3) {
const [x, y] = p[i];
g.poly([[x - 0.015, y], [x + 0.015, y], [x + (i % 2 ? 0.03 : -0.03), y - 0.035]], C.TH);
}
};
vine([[0.36, 0.6], [0.0, 0.66], [0.06, 0.92], [0.3, 0.97]], 1.6);
if (!f) vine([[0.64, 0.6], [0.98, 0.62], [0.96, 0.9], [0.72, 0.97]], 1.6);

g.poly([[0.4, 0.54 + b], [0.6, 0.54 + b], [0.84, 0.94], [0.16, 0.94]], C.RDD);
const petals = [
[0.22, 0.86, 0.14, 0.1], [0.5, 0.87, 0.16, 0.1], [0.78, 0.86, 0.14, 0.1],
[0.33, 0.74, 0.15, 0.1], [0.67, 0.74, 0.15, 0.1],
[0.5, 0.64 + b / 2, 0.15, 0.09],
];
for (const [x, y, rx, ry] of petals) {
g.ell(x, y, rx, ry, C.RDD);
g.ell(x, y - 0.006, rx - 0.012, ry - 0.012, C.RD);
g.ell(x, y - 0.02, rx - 0.03, ry - 0.035, C.R);

g.line(arcPts(x, y - 0.01, rx - 0.02, ry - 0.02, Math.PI * 1.12, Math.PI * 1.88, 8), C.RL, 1.2);
g.line(arcPts(x, y + 0.02, rx * 0.5, ry * 0.4, Math.PI * 0.15, Math.PI * 0.85, 6), C.RDD, 0.8);
}

g.poly([[0.42, 0.44 + b], [0.58, 0.44 + b], [0.6, 0.6 + b], [0.4, 0.6 + b]], C.GD);
g.poly([[0.435, 0.45 + b], [0.565, 0.45 + b], [0.58, 0.59 + b], [0.42, 0.59 + b]], C.GN);
g.poly([[0.5, 0.46 + b], [0.46, 0.58 + b], [0.54, 0.58 + b]], C.GL);

g.line([[0.42, 0.48 + b], [0.32, 0.56 + b], [0.3, 0.64 + b]], C.GD, 2.2);
g.line([[0.42, 0.48 + b], [0.32, 0.56 + b], [0.3, 0.64 + b]], C.SK, 1.2);
if (f) {
g.line([[0.58, 0.48 + b], [0.68, 0.4], [0.76, 0.34]], C.GD, 2.2);
g.line([[0.58, 0.48 + b], [0.68, 0.4], [0.76, 0.34]], C.SK, 1.2);
vine([[0.76, 0.34], [0.96, 0.2], [0.98, 0.5], [0.86, 0.62]], 1.4);
g.line([[0.88, 0.14], [0.97, 0.06]], W, 0.6);
} else {
g.line([[0.58, 0.48 + b], [0.68, 0.56 + b], [0.7, 0.64 + b]], C.GD, 2.2);
g.line([[0.58, 0.48 + b], [0.68, 0.56 + b], [0.7, 0.64 + b]], C.SK, 1.2);
}

const hy = 0.27 + b;
for (const [x, y, rx, ry] of [[0.32, hy + 0.02, 0.12, 0.12], [0.68, hy + 0.02, 0.12, 0.12], [0.5, hy - 0.1, 0.18, 0.1], [0.36, hy - 0.08, 0.1, 0.08], [0.64, hy - 0.08, 0.1, 0.08], [0.3, hy + 0.14, 0.08, 0.09], [0.7, hy + 0.14, 0.08, 0.09]]) {
g.ell(x, y, rx + 0.01, ry + 0.01, C.RDD);
g.ell(x, y, rx, ry, C.R);
}

for (const [x, y] of [[0.32, hy + 0.02], [0.68, hy + 0.02]]) {
g.line(arcPts(x, y, 0.07, 0.06, -2.6, 1.6, 8), C.RD, 0.9);
g.line(arcPts(x + 0.01, y, 0.035, 0.03, -2.2, 2.4, 6), C.RD, 0.8);
}
g.line(arcPts(0.5, hy - 0.11, 0.12, 0.05, Math.PI, 2 * Math.PI, 8), C.RL, 0.9);

g.ell(0.5, hy + 0.06, 0.13, 0.12, C.SKD);
g.ell(0.5, hy + 0.055, 0.12, 0.11, C.SK);

for (const s of [-1, 1]) {
const ex = 0.5 + s * 0.055;
g.ell(ex, hy + 0.06, 0.03, 0.035, K);
g.ell(ex, hy + 0.067, 0.02, 0.022, C.E);
R(ex - 0.008, hy + 0.05, 0.008, W);
g.line([[ex - s * 0.03, hy + 0.035], [ex + s * 0.035, hy + 0.02]], K, 0.9);
}
g.line([[0.48, hy + 0.13], [0.5, hy + 0.14], [0.52, hy + 0.13]], C.RD, 1);
R(0.4, hy + 0.11, 0.02, C.RL);
R(0.6, hy + 0.11, 0.02, C.RL);

const cy = hy - 0.18;
g.poly([[0.42, cy + 0.06], [0.42, cy - 0.01], [0.46, cy + 0.025], [0.5, cy - 0.04], [0.54, cy + 0.025], [0.58, cy - 0.01], [0.58, cy + 0.06]], C.GDK);
g.poly([[0.43, cy + 0.05], [0.43, cy + 0.01], [0.46, cy + 0.035], [0.5, cy - 0.02], [0.54, cy + 0.035], [0.57, cy + 0.01], [0.57, cy + 0.05]], C.G);
R(0.5, cy + 0.03, 0.015, C.R);

spark(g, f ? 0.16 : 0.86, f ? 0.12 : 0.12, 0.045, C.RL, W);
}


const YGG = { TR: '#9a6a3a', TRD: '#5e3e1e', TRL: '#c8945a', L: '#3eb84a', LD: '#1e7a32', LDD: '#0e4a22', LG: '#9aff7a', LGL: '#e0ffc8', CR: '#f2d84e', CRD: '#a8902a', FC: '#f0d8b0', FCD: '#d0a878', W, K, PK: '#ff9ab0', E: '#2a6a3a' };

function yggdraChild(g0, f) {
const g = fit(g0, 56);
const C = YGG;
const R = roundOf(g);
const b = f ? -0.02 : 0;

for (const [x, y, rx, ry] of [[0.5, 0.26, 0.38, 0.22], [0.22, 0.4, 0.18, 0.15], [0.78, 0.4, 0.18, 0.15]]) {
g.ell(x, y + b, rx, ry, C.LDD);
g.ell(x, y - 0.01 + b, rx - 0.02, ry - 0.02, C.LD);
}

for (const s of [-1, 1]) {
taper(g, [[0.5 + s * 0.06, 0.78], [0.5 + s * 0.14, 0.88], [0.5 + s * 0.24, 0.95]], 0.07, 0.02, C.TRD);
taper(g, [[0.5 + s * 0.04, 0.8], [0.5 + s * 0.08, 0.9], [0.5 + s * 0.12, 0.97]], 0.06, 0.02, C.TR);
}

g.poly([[0.38, 0.56 + b], [0.62, 0.56 + b], [0.66, 0.86], [0.34, 0.86]], C.TRD);
g.poly([[0.4, 0.57 + b], [0.6, 0.57 + b], [0.63, 0.85], [0.37, 0.85]], C.TR);
g.line([[0.46, 0.62 + b], [0.45, 0.74], [0.47, 0.84]], C.TRD, 1);
g.line([[0.55, 0.64 + b], [0.56, 0.78]], C.TRL, 1);

for (let i = 0; i < 5; i++) {
const x = 0.38 + i * 0.06;
g.ell(x, 0.6 + b, 0.045, 0.035, C.LD, (i - 2) * 0.3);
g.ell(x, 0.595 + b, 0.035, 0.026, C.L, (i - 2) * 0.3);
}

for (const s of [-1, 1]) {
const tip = f ? [0.5 + s * 0.38, 0.36] : [0.5 + s * 0.34, 0.74];
const mid = f ? [0.5 + s * 0.26, 0.52] : [0.5 + s * 0.24, 0.66];
taper(g, [[0.5 + s * 0.1, 0.62 + b], mid, tip], 0.05, 0.022, C.TRD);
taper(g, [[0.5 + s * 0.1, 0.62 + b], mid, tip], 0.03, 0.012, C.TR);

g.ell(tip[0] + s * 0.02, tip[1] - 0.03, 0.05, 0.035, C.L, s * 0.6);
g.ell(tip[0] + s * 0.02, tip[1] - 0.03, 0.03, 0.02, f ? C.LG : C.LGL, s * 0.6);
}

g.ell(0.5, 0.44 + b, 0.17, 0.15, C.FCD);
g.ell(0.5, 0.435 + b, 0.16, 0.14, C.FC);

for (const [x, y, r] of [[0.33, 0.34, 0.08], [0.67, 0.34, 0.08], [0.4, 0.28, 0.08], [0.6, 0.28, 0.08], [0.5, 0.26, 0.09], [0.3, 0.44, 0.06], [0.7, 0.44, 0.06]]) {
g.ell(x, y + b, r + 0.01, r * 0.9 + 0.01, C.LD);
g.ell(x, y - 0.005 + b, r, r * 0.9, C.L);
g.ell(x - r * 0.3, y - r * 0.35 + b, r * 0.4, r * 0.3, C.LG);
}

g.eye(0.44, 0.45 + b, 0.035, 0.2, W, C.E);
g.eye(0.56, 0.45 + b, 0.035, 0.2, W, C.E);
R(0.38, 0.5 + b, 0.025, C.PK);
R(0.62, 0.5 + b, 0.025, C.PK);
if (f) g.ell(0.5, 0.525 + b, 0.03, 0.025, C.TRD);
else g.line([[0.47, 0.52 + b], [0.5, 0.535 + b], [0.53, 0.52 + b]], C.TRD, 1);

const cy = 0.18 + b;
for (let i = 0; i < 5; i++) {
const a = -Math.PI / 2 + (i - 2) * 0.42;
const [x, y] = onEll(0.5, cy + 0.08, 0.14, 0.09, a);
g.ell(x, y, 0.025, 0.045, C.CRD, a + Math.PI / 2);
g.ell(x, y, 0.017, 0.035, C.CR, a + Math.PI / 2);
}
g.line(arcPts(0.5, cy + 0.08, 0.13, 0.07, Math.PI * 1.15, Math.PI * 1.85, 8), C.CRD, 1.2);

const fly = f ? [[0.1, 0.18], [0.9, 0.16], [0.16, 0.62], [0.86, 0.6], [0.5, 0.06]] : [[0.12, 0.28], [0.88, 0.24], [0.1, 0.7], [0.9, 0.72]];
fly.forEach(([x, y], i) => {
g.ell(x, y, 0.03, 0.018, C.LG, i * 0.8);
g.ell(x, y, 0.015, 0.01, C.LGL, i * 0.8);
});
if (f) { spark(g, 0.24, 0.1, 0.04, C.LGL, W); spark(g, 0.78, 0.08, 0.04, C.LGL, W); }
}


const LANT = { GH: '#e8e4ff', GHD: '#a8a0d8', GHL: '#ffffff', IR: '#3a3a4e', IRD: '#22222e', IRL: '#6a6a80', GL: '#1e5a5a', FI: '#3affc8', FIL: '#c8fff0', FID: '#1aa888', K, M: '#4a2a5a', T: '#ff8aa0', BL: '#7adcff' };

function lanternGhost(g0, f) {
const g = fit(g0, 36);
const C = LANT;
const R = roundOf(g);
const b = f ? -0.02 : 0.01;

taper(g, bez([[0.44, 0.6 + b], [0.42, 0.82], [0.26, 0.92], [0.12, 0.84]], 12), 0.36, 0.03, C.GHD);
taper(g, bez([[0.44, 0.58 + b], [0.42, 0.8], [0.27, 0.9], [0.14, 0.83]], 12), 0.32, 0.02, C.GH);
g.ell(0.42, 0.42 + b, 0.27, 0.24, C.GHD);
g.ell(0.42, 0.41 + b, 0.255, 0.225, C.GH);
g.ell(0.32, 0.3 + b, 0.08, 0.05, C.GHL);

g.ell(0.16, 0.5 + b, 0.06, 0.04, C.GHD, -0.5);
g.ell(0.165, 0.495 + b, 0.045, 0.03, C.GH, -0.5);

g.ell(0.33, 0.42 + b, 0.055, 0.075, K);
g.ell(0.51, 0.42 + b, 0.055, 0.075, K);
R(0.315, 0.395 + b, 0.02, C.BL);
R(0.495, 0.395 + b, 0.02, C.BL);
g.ell(0.42, 0.53 + b, 0.06, f ? 0.045 : 0.03, C.M);
if (!f) g.ell(0.44, 0.555 + b, 0.025, 0.025, C.T);

const k = 1.3;
const hx = f ? 0.72 : 0.66, hy = (f ? 0.28 : 0.5) + b;
const lx = f ? 0.8 : 0.77, ly = f ? 0.34 : 0.66;
const X = (d) => lx + d * k, Y = (d) => ly + d * k;
g.line([[hx, hy], [X(0), Y(-0.14)]], C.IRD, 1);

g.line(arcPts(X(0), Y(-0.14), 0.04 * k, 0.035 * k, Math.PI, 2 * Math.PI, 6), C.IRL, 1);
g.poly([[X(-0.1), Y(-0.08)], [X(0), Y(-0.15)], [X(0.1), Y(-0.08)]], C.IRD);
g.poly([[X(-0.08), Y(-0.085)], [X(0), Y(-0.135)], [X(0.08), Y(-0.085)]], C.IR);
g.rect(X(-0.09), Y(-0.09), 0.18 * k, 0.03 * k, C.IRL);
g.rect(X(-0.08), Y(-0.06), 0.16 * k, 0.18 * k, C.IRD);
g.rect(X(-0.065), Y(-0.055), 0.13 * k, 0.17 * k, C.GL);

flame(g, X(0), Y(0.1), 0.1 * k, (f ? 0.15 : 0.12) * k, f ? 0.02 : -0.01, [C.FID, C.FI, C.FIL]);
g.rect(X(-0.01), Y(-0.055), 0.02 * k, 0.17 * k, C.IR);
g.rect(X(-0.09), Y(0.11), 0.18 * k, 0.035 * k, C.IRL);
g.rect(X(-0.06), Y(0.145), 0.12 * k, 0.02 * k, C.IRD);

g.ell(hx - 0.02, hy, 0.06, 0.04, C.GHD, 0.4);
g.ell(hx - 0.015, hy - 0.005, 0.045, 0.03, C.GH, 0.4);

const wisps = f ? [[0.94, 0.12], [0.62, 0.08], [0.94, 0.56]] : [[0.9, 0.36], [0.08, 0.2], [0.94, 0.88]];
for (const [x, y] of wisps) flame(g, x, y + 0.04, 0.06, 0.09, 0.01, [C.FI, C.FIL]);
}


const SKEL = { B: '#ece4cc', BD: '#a89a7a', BDD: '#5a4c3a', BL: '#fffaf0', CP: '#9a1a2e', CPD: '#5a0a1c', CPL: '#c8384a', IN: '#3a1a4a', G: '#f2c14e', GD: '#a8782a', J: '#5ad8ff', E: '#ff3a3a', EL: '#ffb0a0', ST: '#d8dde8', STD: '#7a8098', STL: '#ffffff', K, HD: '#4a2a1a' };

function skeletonKing(g0, f) {
const g = fit(g0, 62);
const C = SKEL;
const R = roundOf(g);
const b = f ? 0.02 : 0;

g.poly([[0.32, 0.3 + b], [0.68, 0.3 + b], [0.92, 0.94], [0.76, 0.9], [0.62, 0.96], [0.5, 0.9], [0.38, 0.96], [0.24, 0.9], [0.08, 0.94]], C.CPD);
g.poly([[0.34, 0.31 + b], [0.66, 0.31 + b], [0.88, 0.92], [0.76, 0.88], [0.62, 0.93], [0.5, 0.88], [0.38, 0.93], [0.24, 0.88], [0.12, 0.92]], C.CP);
g.poly([[0.38, 0.34 + b], [0.62, 0.34 + b], [0.7, 0.86], [0.3, 0.86]], C.IN);
g.line([[0.2, 0.6], [0.14, 0.86]], C.CPL, 1.4);
g.line([[0.8, 0.6], [0.86, 0.86]], C.CPL, 1.4);

for (const s of [-1, 1]) {
const x = 0.5 + s * 0.07;
g.line([[x, 0.66 + b], [x + s * 0.02, 0.8], [x + s * 0.01, 0.92]], C.BDD, 3.2);
g.line([[x, 0.66 + b], [x + s * 0.02, 0.8], [x + s * 0.01, 0.92]], C.B, 2);
R(x + s * 0.02, 0.8, 0.022, C.BL);
g.ell(x + s * 0.03, 0.95, 0.06, 0.025, C.BD);
}

g.ell(0.5, 0.64 + b, 0.11, 0.05, C.BDD);
g.ell(0.5, 0.635 + b, 0.1, 0.04, C.B);

g.line([[0.5, 0.34 + b], [0.5, 0.62 + b]], C.BDD, 2.6);
g.line([[0.5, 0.34 + b], [0.5, 0.62 + b]], C.B, 1.4);
for (let i = 0; i < 4; i++) {
const y = 0.39 + i * 0.05 + b;
const w = 0.13 - i * 0.015;
for (const s of [-1, 1]) {
g.line([[0.5, y], [0.5 + s * w * 0.6, y - 0.012], [0.5 + s * w, y + 0.02]], C.BDD, 2);
g.line([[0.5, y], [0.5 + s * w * 0.6, y - 0.012], [0.5 + s * w, y + 0.02]], C.B, 1.1);
}
}

for (const s of [-1, 1]) {
g.ell(0.5 + s * 0.15, 0.35 + b, 0.07, 0.045, C.GD);
g.ell(0.5 + s * 0.15, 0.345 + b, 0.06, 0.035, C.G);
}

g.line([[0.35, 0.36 + b], [0.28, 0.48 + b], [0.3, 0.58 + b]], C.BDD, 2.6);
g.line([[0.35, 0.36 + b], [0.28, 0.48 + b], [0.3, 0.58 + b]], C.B, 1.4);
R(0.3, 0.6 + b, 0.025, C.B);

let hand, tip;
if (f) {
hand = [0.66, 0.5];
tip = [0.06, 0.86];
g.line([[0.65, 0.36 + b], [0.76, 0.44], [0.66, 0.5]], C.BDD, 2.6);
g.line([[0.65, 0.36 + b], [0.76, 0.44], [0.66, 0.5]], C.B, 1.4);
} else {
hand = [0.8, 0.56];
tip = [0.82, 0.06];
g.line([[0.65, 0.36 + b], [0.74, 0.46], [0.8, 0.56]], C.BDD, 2.6);
g.line([[0.65, 0.36 + b], [0.74, 0.46], [0.8, 0.56]], C.B, 1.4);
}
const dx = tip[0] - hand[0], dy = tip[1] - hand[1];
const L = Math.hypot(dx * 62, dy * 64) || 1;
const ux = (dx * 62) / L, uy = (dy * 64) / L;
const P = (t, n) => [hand[0] + dx * t + (-uy * n) / 62, hand[1] + dy * t + (ux * n) / 64];

g.poly([P(0.06, -2.4), P(0.92, -1.8), P(1, 0), P(0.92, 1.8), P(0.06, 2.4)], C.STD);
g.poly([P(0.06, -1.6), P(0.9, -1.1), P(0.98, 0), P(0.9, 0.4), P(0.06, 0.4)], C.ST);
g.line([P(0.1, -0.6), P(0.85, -0.5)], C.STL, 0.7);

g.line([P(0.06, -5), P(0.06, 5)], C.GD, 2.6);
g.line([P(0.06, -4.4), P(0.06, 4.4)], C.G, 1.4);
g.line([P(0.06, 0), P(-0.06, 0)], C.HD, 2.4);
R(...P(-0.08, 0), 0.02, C.G);
R(hand[0], hand[1], 0.028, C.B);

const hy = 0.2 + b;
g.ell(0.5, hy, 0.13, 0.12, C.BDD);
g.ell(0.5, hy - 0.005, 0.12, 0.11, C.B);
g.ell(0.44, hy - 0.05, 0.04, 0.025, C.BL);

const jo = f ? 0.025 : 0;
g.poly([[0.42, hy + 0.08 + jo], [0.58, hy + 0.08 + jo], [0.56, hy + 0.14 + jo], [0.44, hy + 0.14 + jo]], C.BD);
g.poly([[0.425, hy + 0.08 + jo], [0.575, hy + 0.08 + jo], [0.555, hy + 0.13 + jo], [0.445, hy + 0.13 + jo]], C.B);
for (let i = 0; i < 4; i++) g.rect(0.445 + i * 0.03, hy + 0.08 + jo, 0.006, 0.03, C.BDD);
if (f) g.rect(0.44, hy + 0.075, 0.12, 0.03, C.IN);

for (const s of [-1, 1]) {
g.ell(0.5 + s * 0.05, hy + 0.01, 0.038, 0.04, K);
R(0.5 + s * 0.05, hy + 0.015, f ? 0.02 : 0.015, C.E);
R(0.5 + s * 0.05, hy + 0.015, 0.007, C.EL);
}
g.poly([[0.49, hy + 0.06], [0.51, hy + 0.06], [0.5, hy + 0.04]], K);

const cy = hy - 0.12;
g.poly([[0.38, cy + 0.06], [0.38, cy - 0.04], [0.43, cy + 0.01], [0.47, cy - 0.07], [0.5, cy - 0.01], [0.53, cy - 0.07], [0.57, cy + 0.01], [0.62, cy - 0.04], [0.62, cy + 0.06]], C.GD);
g.poly([[0.39, cy + 0.05], [0.39, cy - 0.02], [0.43, cy + 0.02], [0.47, cy - 0.05], [0.5, cy], [0.53, cy - 0.05], [0.57, cy + 0.02], [0.61, cy - 0.02], [0.61, cy + 0.05]], C.G);
g.ell(0.5, cy + 0.03, 0.022, 0.02, C.J);
R(0.42, cy + 0.035, 0.012, C.E);
R(0.58, cy + 0.035, 0.012, C.E);
}


const KOYO = {
SP: '#ffa0c8', SPD: '#d0608e', SU: '#4ac85a', SUD: '#1e8a3a', AU: '#ff8a2a', AUD: '#c0501a', WI: '#f4faff', WID: '#a8c0d8',
SK: '#fff0e8', SKD: '#e8c0b8', HR: '#d8d0ff', HRD: '#9a8ad8', SUN: '#ffe04a', W, K, E: '#6a4ac8', T: '#ff8aa0', GL: '#fff6c8',
};

function koyomiSpirit(g0, f) {
const g = fit(g0, 58);
const C = KOYO;
const R = roundOf(g);
const b = f ? -0.02 : 0;
const rot = f ? Math.PI / 2 : 0;
const ring = { cx: 0.5, cy: 0.56, rx: 0.46, ry: 0.17 };
const seasons = [[C.SP, C.SPD], [C.SU, C.SUD], [C.AU, C.AUD], [C.WI, C.WID]];

const ringArc = (front) => {
for (let k = 0; k < 4; k++) {
const a0 = rot + (k * Math.PI) / 2, a1 = a0 + Math.PI / 2;

const pts = arcPts(ring.cx, ring.cy, ring.rx, ring.ry, a0, a1, 12).filter(([, y]) => (front ? y >= ring.cy - 0.001 : y <= ring.cy + 0.001));
if (pts.length < 2) continue;
g.line(pts, seasons[k][1], 3.4);
g.line(pts, seasons[k][0], 2);
}
};
ringArc(false);

const symbols = (front) => { for (let k = 0; k < 4; k++) {
const [x, y] = onEll(ring.cx, ring.cy, ring.rx, ring.ry, rot + (k * Math.PI) / 2 + Math.PI / 4);
if ((y >= ring.cy) !== front) continue;
const s = 0.05;
if (k === 0) {

for (let i = 0; i < 5; i++) {
const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
g.ell(x + Math.cos(a) * s * 0.55, y + Math.sin(a) * s * 0.55, s * 0.42, s * 0.42, C.SP);
}
R(x, y, s * 0.25, C.SUN);
} else if (k === 1) {

for (let i = 0; i < 8; i++) {
const a = (i / 8) * Math.PI * 2;
g.line([[x + Math.cos(a) * s * 0.5, y + Math.sin(a) * s * 0.5], [x + Math.cos(a) * s * 0.95, y + Math.sin(a) * s * 0.95]], C.SUN, 1.2);
}
R(x, y, s * 0.45, C.SUN);
g.ell(x + s * 0.5, y + s * 0.5, s * 0.35, s * 0.2, C.SU, 0.6);
} else if (k === 2) {

g.poly([[x, y - s], [x + s * 0.25, y - s * 0.3], [x + s, y - s * 0.4], [x + s * 0.45, y + s * 0.1], [x + s * 0.7, y + s * 0.7], [x, y + s * 0.35], [x - s * 0.7, y + s * 0.7], [x - s * 0.45, y + s * 0.1], [x - s, y - s * 0.4], [x - s * 0.25, y - s * 0.3]], C.AUD);
g.poly([[x, y - s * 0.7], [x + s * 0.2, y - s * 0.2], [x + s * 0.7, y - s * 0.3], [x + s * 0.3, y + s * 0.1], [x + s * 0.5, y + s * 0.5], [x, y + s * 0.25], [x - s * 0.5, y + s * 0.5], [x - s * 0.3, y + s * 0.1], [x - s * 0.7, y - s * 0.3], [x - s * 0.2, y - s * 0.2]], C.AU);
} else snowflake(g, x, y, s * 0.9, C.WI, C.WID, 0.2);
} };
symbols(false);

g.ell(0.5, 0.36 + b, 0.15, 0.15, C.HRD);
g.poly([[0.36, 0.36 + b], [0.64, 0.36 + b], [0.7, 0.62 + b], [0.3, 0.62 + b]], C.HRD);
g.poly([[0.37, 0.37 + b], [0.63, 0.37 + b], [0.68, 0.6 + b], [0.32, 0.6 + b]], C.HR);

const top = 0.5 + b, bot = 0.86;
const xs = [0.3, 0.4, 0.5, 0.6, 0.7];
for (let k = 0; k < 4; k++) {
const [c, cd] = seasons[k];
const t0 = 0.44 + k * 0.03, t1 = t0 + 0.03;
g.poly([[t0, top], [t1, top], [xs[k + 1], bot], [xs[k], bot]], cd);
g.poly([[t0 + 0.004, top + 0.01], [t1 - 0.004, top + 0.01], [xs[k + 1] - 0.008, bot - 0.015], [xs[k] + 0.008, bot - 0.015]], c);
}

R(0.35, 0.8, 0.018, C.SPD);
R(0.45, 0.8, 0.018, C.SUD);
R(0.55, 0.8, 0.018, C.AUD);
R(0.65, 0.8, 0.018, C.WID);

for (const s of [-1, 1]) {
const hand = f ? [0.5 + s * 0.26, 0.4] : [0.5 + s * 0.13, 0.64];
g.line([[0.5 + s * 0.05, 0.53 + b], [0.5 + s * (f ? 0.16 : 0.12), f ? 0.48 : 0.6], hand], C.SKD, 2.2);
g.line([[0.5 + s * 0.05, 0.53 + b], [0.5 + s * (f ? 0.16 : 0.12), f ? 0.48 : 0.6], hand], C.SK, 1.2);
}

g.ell(0.5, 0.38 + b, 0.1, 0.1, C.SKD);
g.ell(0.5, 0.375 + b, 0.095, 0.095, C.SK);

g.poly([[0.39, 0.36 + b], [0.42, 0.27 + b], [0.5, 0.25 + b], [0.58, 0.27 + b], [0.61, 0.36 + b], [0.56, 0.31 + b], [0.5, 0.33 + b], [0.44, 0.31 + b]], C.HR);
g.line([[0.43, 0.29 + b], [0.42, 0.34 + b]], C.SP, 1);
g.line([[0.47, 0.27 + b], [0.47, 0.32 + b]], C.SU, 1);
g.line([[0.53, 0.27 + b], [0.53, 0.32 + b]], C.AU, 1);
g.line([[0.57, 0.29 + b], [0.58, 0.34 + b]], C.WI, 1);
g.eye(0.46, 0.39 + b, 0.025, 0.1, W, C.E);
g.eye(0.54, 0.39 + b, 0.025, 0.1, W, C.E);
R(0.43, 0.42 + b, 0.016, C.T);
R(0.57, 0.42 + b, 0.016, C.T);
g.line([[0.485, 0.435 + b], [0.5, 0.445 + b], [0.515, 0.435 + b]], C.SPD, 0.8);

ringArc(true);
symbols(true);
if (f) { spark(g, 0.14, 0.14, 0.05, C.GL, W); spark(g, 0.86, 0.18, 0.04, C.GL, W); }
}


const KILL = { B: '#4a7ad8', BD: '#2a4a98', BDD: '#1a2a5a', BL: '#9ac0ff', ST: '#c8ccd8', STD: '#7a8098', STL: '#ffffff', E: '#ff3a3a', EL: '#ffc0b0', J: '#2a2a3a', G: '#f2c14e', WD: '#8a5a2a', WDL: '#c8945a', STR: '#e8e0c8' };

function killerKarakuri(g0, f) {
const g = fit(g0, 52);
const C = KILL;
const R = roundOf(g);
const b = f ? -0.02 : 0;

const leg = (x0, y0, kx, ky, fx2, fy, back) => {
g.line([[x0, y0], [kx, ky], [fx2, fy]], back ? C.BDD : C.BD, 3.4);
g.line([[x0, y0], [kx, ky], [fx2, fy]], back ? C.BD : C.B, 2);
R(kx, ky, 0.03, C.J);
R(kx, ky, 0.018, back ? C.STD : C.ST);
g.poly([[fx2 - 0.05, fy + 0.02], [fx2 + 0.05, fy + 0.02], [fx2, fy - 0.03]], back ? C.STD : C.ST);
};
leg(0.44, 0.62 + b, 0.3, 0.7, 0.26, 0.9, true);
leg(0.56, 0.62 + b, 0.7, 0.7, 0.74, 0.9, true);
leg(0.42, 0.66 + b, 0.18, 0.74, 0.12, 0.94, false);
leg(0.58, 0.66 + b, 0.82, 0.74, 0.88, 0.94, false);

g.ell(0.5, 0.58 + b, 0.18, 0.12, C.BDD);
g.ell(0.5, 0.56 + b, 0.17, 0.11, C.BD);
g.poly([[0.36, 0.38 + b], [0.64, 0.38 + b], [0.68, 0.58 + b], [0.32, 0.58 + b]], C.BDD);
g.poly([[0.37, 0.39 + b], [0.63, 0.39 + b], [0.665, 0.57 + b], [0.335, 0.57 + b]], C.B);
g.poly([[0.39, 0.41 + b], [0.47, 0.41 + b], [0.45, 0.55 + b], [0.36, 0.55 + b]], C.BL);
g.line([[0.5, 0.4 + b], [0.5, 0.57 + b]], C.BD, 1);
for (const [x, y] of [[0.4, 0.44], [0.6, 0.44], [0.4, 0.53], [0.6, 0.53]]) R(x, y + b, 0.01, C.G);

const hy = 0.26 + b;
g.ell(0.5, hy, 0.15, 0.12, C.BDD);
g.ell(0.5, hy - 0.005, 0.14, 0.11, C.B);
g.ell(0.45, hy - 0.06, 0.05, 0.03, C.BL);
g.poly([[0.47, hy - 0.11], [0.5, hy - 0.2], [0.53, hy - 0.11]], C.STD);
g.rect(0.37, hy + 0.0, 0.26, 0.06, C.J);
R(0.5, hy + 0.03, f ? 0.038 : 0.03, C.E);
R(0.5, hy + 0.03, 0.013, C.EL);
g.line([[0.37, hy + 0.08], [0.63, hy + 0.08]], C.BD, 1);

R(0.34, 0.42 + b, 0.04, C.J);
R(0.66, 0.42 + b, 0.04, C.J);

const bx = 0.16, by = 0.42 + b;
g.line([[0.34, 0.42 + b], [0.24, 0.46 + b], [bx + 0.03, by]], C.BD, 2.6);
g.line([[0.34, 0.42 + b], [0.24, 0.46 + b], [bx + 0.03, by]], C.B, 1.4);
const pull = f ? 0.08 : 0.02;
g.line(arcPts(bx + 0.02, by, 0.08, 0.2, Math.PI * 0.6, Math.PI * 1.4, 10), C.WD, 2.2);
g.line(arcPts(bx + 0.02, by, 0.08, 0.2, Math.PI * 0.62, Math.PI * 1.38, 10), C.WDL, 1);
const [tx, ty] = onEll(bx + 0.02, by, 0.08, 0.2, Math.PI * 0.6);
const [ux, uy] = onEll(bx + 0.02, by, 0.08, 0.2, Math.PI * 1.4);
g.line([[ux, uy], [bx + pull, by], [tx, ty]], C.STR, 0.6);

g.line([[bx + pull, by], [bx + pull - 0.14, by]], C.WDL, 1);
g.poly([[bx + pull - 0.14, by - 0.025], [bx + pull - 0.17, by], [bx + pull - 0.14, by + 0.025]], C.ST);

const hx = 0.8, hyy = (f ? 0.32 : 0.48) + b;
g.line([[0.66, 0.42 + b], [0.74, f ? 0.36 : 0.46], [hx, hyy]], C.BD, 2.6);
g.line([[0.66, 0.42 + b], [0.74, f ? 0.36 : 0.46], [hx, hyy]], C.B, 1.4);
R(hx, hyy, 0.03, C.J);
const tipX = f ? 0.96 : 0.96, tipY = f ? 0.02 : 0.86;
const dx = tipX - hx, dy = tipY - hyy;
const L = Math.hypot(dx * 52, dy * 50) || 1;
const nx = (-dy * 50) / L / 52, ny = (dx * 52) / L / 50;
g.poly([[hx + nx * 2.4, hyy + ny * 2.4], [tipX + nx * 0.6, tipY + ny * 0.6], [tipX, tipY], [hx - nx * 2.4, hyy - ny * 2.4]], C.STD);
g.poly([[hx + nx * 1.6, hyy + ny * 1.6], [tipX + nx * 0.3, tipY + ny * 0.3], [tipX, tipY], [hx, hyy]], C.ST);
g.line([[hx + nx * 0.8 + dx * 0.15, hyy + ny * 0.8 + dy * 0.15], [hx + dx * 0.85, hyy + dy * 0.85]], C.STL, 0.6);
if (f) R(0.5, hy + 0.03, 0.06, C.E);
if (f) R(0.5, hy + 0.03, 0.03, C.EL);
}


const HITO = { RD: '#b8302a', RDD: '#6a1414', RDL: '#e86a4a', G: '#f2c14e', GD: '#a8782a', GL: '#fff0a0', IN: '#2a0a14', TH: '#fffaf0', THD: '#d8d0c0', T: '#e8506a', TD: '#a82a48', E: '#ffe040', K, CN: '#ffd23a' };

function hitokuiBox(g0, f) {
const g = fit(g0, 40);
const C = HITO;
const R = roundOf(g);
const lid = f ? 0.14 : 0.04;
const b = f ? 0 : 0.01;

g.rect(0.1, 0.52 + b, 0.8, 0.42, C.RDD);
g.rect(0.12, 0.54 + b, 0.76, 0.38, C.RD);
g.rect(0.14, 0.55 + b, 0.72, 0.04, C.RDL);
for (const x of [0.1, 0.46, 0.84]) g.rect(x, 0.52 + b, 0.06, 0.42, C.GD);
for (const x of [0.11, 0.47, 0.85]) g.rect(x, 0.53 + b, 0.04, 0.4, C.G);
g.rect(0.1, 0.9, 0.8, 0.04, C.GD);
for (const [x, y] of [[0.13, 0.6], [0.87, 0.6], [0.13, 0.86], [0.87, 0.86]]) R(x, y + b, 0.01, C.GL);

g.poly([[0.12, 0.53 + b], [0.88, 0.53 + b], [0.86, 0.36 - lid], [0.14, 0.36 - lid]], C.IN);

for (let i = 0; i < 7; i++) {
const x = 0.14 + i * 0.105;
g.poly([[x, 0.53 + b], [x + 0.09, 0.53 + b], [x + 0.045, 0.43 + b]], C.THD);
g.poly([[x + 0.01, 0.53 + b], [x + 0.07, 0.53 + b], [x + 0.04, 0.45 + b]], C.TH);
}

for (const x of [0.32, 0.68]) {
g.ell(x, 0.43 - lid * 0.55, 0.06, 0.035, C.E);
g.rect(x - 0.008, 0.41 - lid * 0.55, 0.016, 0.04, K);
}

g.poly([[0.08, 0.37 - lid], [0.92, 0.37 - lid], [0.88, 0.1 - lid], [0.12, 0.1 - lid]], C.RDD);
g.poly([[0.1, 0.35 - lid], [0.9, 0.35 - lid], [0.86, 0.12 - lid], [0.14, 0.12 - lid]], C.RD);
g.line([[0.16, 0.16 - lid], [0.84, 0.16 - lid]], C.RDL, 1.2);
for (const x of [0.09, 0.46, 0.84]) g.poly([[x, 0.37 - lid], [x + 0.07, 0.37 - lid], [x + 0.06, 0.1 - lid], [x + 0.02, 0.1 - lid]], C.GD);
for (const x of [0.105, 0.47, 0.85]) g.poly([[x, 0.36 - lid], [x + 0.045, 0.36 - lid], [x + 0.04, 0.11 - lid], [x + 0.015, 0.11 - lid]], C.G);

g.rect(0.44, 0.28 - lid, 0.12, 0.1, C.GD);
g.rect(0.455, 0.29 - lid, 0.09, 0.08, C.G);
g.ell(0.5, 0.32 - lid, 0.015, 0.015, K);
g.rect(0.495, 0.32 - lid, 0.01, 0.04, K);

for (let i = 0; i < 6; i++) {
const x = 0.17 + i * 0.11;
g.poly([[x, 0.37 - lid], [x + 0.09, 0.37 - lid], [x + 0.045, 0.47 - lid * 0.6]], C.THD);
g.poly([[x + 0.01, 0.37 - lid], [x + 0.07, 0.37 - lid], [x + 0.04, 0.45 - lid * 0.6]], C.TH);
}

const tongue = f ? [[0.5, 0.5], [0.72, 0.62], [0.9, 0.5], [0.98, 0.66]] : [[0.5, 0.5], [0.5, 0.66], [0.62, 0.74], [0.6, 0.86]];
const tp = bez(tongue, 12);
taper(g, tp, 0.12, 0.07, C.TD);
taper(g, tp, 0.09, 0.05, C.T);
g.line(tp.slice(1, -2).map(([x, y]) => [x, y]), C.TD, 0.7);

if (f) {
for (const [x, y] of [[0.06, 0.44], [0.2, 0.06], [0.82, 0.08]]) {
R(x, y, 0.035, C.GD);
R(x - 0.005, y - 0.005, 0.025, C.CN);
}
}
}


const PDEV = { B: '#e0405a', BD: '#a01e3a', BL: '#ff8a9a', WG: '#2a1a3a', WL: '#5a3a7a', H: '#fff0c8', HD: '#d8b878', F: '#f2c14e', FD: '#a8782a', W, K, E: '#3a1a4a', T: '#ff8aa0' };

function petitDevil(g0, f) {
const g = fit(g0, 28);
const C = PDEV;
const R = roundOf(g);
const b = f ? 0.03 : 0;

const wy = f ? -0.08 : 0.02;
for (const s of [-1, 1]) {
const x = (v) => 0.46 + s * v;
g.poly([[x(0.14), 0.44 + b], [x(0.4), 0.22 + wy], [x(0.38), 0.36 + wy], [x(0.44), 0.42 + wy], [x(0.32), 0.48 + wy / 2], [x(0.2), 0.54 + b]], C.WG);
g.poly([[x(0.17), 0.45 + b], [x(0.36), 0.28 + wy], [x(0.34), 0.38 + wy], [x(0.3), 0.46 + wy / 2], [x(0.2), 0.51 + b]], C.WL);
}

taper(g, bez([[0.56, 0.78 + b], [0.8, 0.9], [0.92, 0.8], [0.86, 0.66]], 10), 0.05, 0.025, C.BD);
g.poly([[0.8, 0.66], [0.9, 0.56], [0.94, 0.7]], C.BD);

g.ell(0.38, 0.92, 0.07, 0.04, C.BD);
g.ell(0.54, 0.92, 0.07, 0.04, C.BD);

g.ell(0.46, 0.62 + b, 0.27, 0.27, C.BD);
g.ell(0.46, 0.6 + b, 0.255, 0.255, C.B);
g.ell(0.36, 0.48 + b, 0.07, 0.04, C.BL);

g.poly([[0.3, 0.42 + b], [0.24, 0.24 + b], [0.38, 0.37 + b]], C.HD);
g.poly([[0.31, 0.4 + b], [0.26, 0.27 + b], [0.36, 0.37 + b]], C.H);
g.poly([[0.62, 0.42 + b], [0.68, 0.24 + b], [0.54, 0.37 + b]], C.HD);
g.poly([[0.61, 0.4 + b], [0.66, 0.27 + b], [0.56, 0.37 + b]], C.H);

g.eye(0.38, 0.56 + b, 0.07, 0.3, W, C.E);
g.eye(0.56, 0.56 + b, 0.07, 0.3, W, C.E);
R(0.3, 0.66 + b, 0.03, C.T);
R(0.64, 0.66 + b, 0.03, C.T);
g.line([[0.4, 0.68 + b], [0.47, 0.72 + b], [0.54, 0.68 + b]], K, 1);
g.poly([[0.42, 0.69 + b], [0.44, 0.73 + b], [0.46, 0.7 + b]], W);

const fx = f ? 0.04 : 0.12, ftop = f ? 0.14 : 0.2, fbot = f ? 0.74 : 0.92;
g.line([[fx + (f ? 0.12 : 0), fbot], [fx, ftop + 0.08]], C.FD, 1.8);
g.line([[fx + (f ? 0.12 : 0), fbot], [fx, ftop + 0.08]], C.F, 0.9);
g.line([[fx - 0.07, ftop], [fx - 0.07, ftop + 0.08], [fx + 0.07, ftop + 0.08], [fx + 0.07, ftop]], C.F, 1.2);
g.line([[fx, ftop - 0.02], [fx, ftop + 0.08]], C.F, 1.2);

R(f ? 0.14 : 0.2, f ? 0.6 : 0.66, 0.05, C.BD);
R(f ? 0.14 : 0.2, f ? 0.595 : 0.655, 0.036, C.B);
if (f) spark(g, 0.04, 0.06, 0.05, C.H, W);
}


const RYU = {
RB: '#6a3ab0', RBD: '#3e1a78', RBL: '#9a6ae0', G: '#f2c14e', GD: '#a8782a', SK: '#c8e0a8', SKD: '#8aa870', HN: '#f4ecd8', HND: '#b8a888',
DR: '#3e2660', DRL: '#6a4a9a', E: '#ffd23a', EP: '#c01a1a', OR: '#ff3a3a', ORL: '#ffb0a0', ST: '#7a4a2a', STL: '#b07a4a', TL: '#4a9a5a', TLD: '#2a6a3a', W, K,
};

function ryuouGrandson(g0, f) {
const g = fit(g0, 48);
const C = RYU;
const R = roundOf(g);
const b = f ? -0.015 : 0;

const wy = f ? -0.1 : 0;
for (const s of [-1, 1]) {
const x = (v) => 0.5 + s * v;
g.poly([[x(0.08), 0.4], [x(0.3), 0.14 + wy], [x(0.48), 0.1 + wy], [x(0.42), 0.28 + wy / 2], [x(0.48), 0.36 + wy / 2], [x(0.38), 0.44], [x(0.42), 0.56], [x(0.28), 0.56], [x(0.14), 0.6]], C.DR);
for (const [ex, ey] of [[0.42, 0.28 + wy / 2], [0.38, 0.44], [0.28, 0.56]]) g.line([[x(0.1), 0.42], [x(ex), ey]], C.DRL, 1);
g.line([[x(0.1), 0.42], [x(0.3), 0.14 + wy], [x(0.48), 0.1 + wy]], C.DRL, 1.2);
}

taper(g, bez([[0.58, 0.86], [0.8, 0.94], [0.9, 0.84], [0.96, 0.74]], 10), 0.06, 0.02, C.TLD);
taper(g, bez([[0.58, 0.855], [0.8, 0.93], [0.89, 0.835], [0.95, 0.745]], 10), 0.04, 0.012, C.TL);

g.poly([[0.38, 0.42 + b], [0.62, 0.42 + b], [0.76, 0.95], [0.24, 0.95]], C.RBD);
g.poly([[0.39, 0.43 + b], [0.61, 0.43 + b], [0.74, 0.93], [0.26, 0.93]], C.RB);
g.poly([[0.42, 0.45 + b], [0.47, 0.45 + b], [0.38, 0.92], [0.3, 0.92]], C.RBL);

g.line([[0.5, 0.46 + b], [0.5, 0.93]], C.GD, 2);
g.line([[0.5, 0.46 + b], [0.5, 0.93]], C.G, 1);
g.line([[0.26, 0.92], [0.74, 0.92]], C.G, 1.4);
g.rect(0.38, 0.6 + b, 0.24, 0.04, C.GD);
g.rect(0.39, 0.605 + b, 0.22, 0.025, C.G);
R(0.5, 0.62 + b, 0.025, C.OR);

g.poly([[0.32, 0.46 + b], [0.5, 0.4 + b], [0.68, 0.46 + b], [0.64, 0.54 + b], [0.5, 0.5 + b], [0.36, 0.54 + b]], C.GD);
g.poly([[0.335, 0.46 + b], [0.5, 0.415 + b], [0.665, 0.46 + b], [0.63, 0.525 + b], [0.5, 0.49 + b], [0.37, 0.525 + b]], C.G);
R(0.5, 0.46 + b, 0.03, C.OR);
R(0.495, 0.455 + b, 0.012, C.ORL);

g.poly([[0.36, 0.5 + b], [0.26, 0.66], [0.32, 0.7], [0.4, 0.58 + b]], C.RBD);
g.poly([[0.37, 0.51 + b], [0.28, 0.65], [0.32, 0.68], [0.39, 0.58 + b]], C.RB);
R(0.29, 0.7, 0.03, C.SK);

const sx = f ? 0.8 : 0.78, top = f ? 0.06 : 0.2, bot = f ? 0.74 : 0.94;
g.line([[sx, bot], [sx, top + 0.08]], C.ST, 2.2);
g.line([[sx - 0.004, bot], [sx - 0.004, top + 0.08]], C.STL, 0.9);
g.poly([[sx - 0.05, top + 0.12], [sx - 0.07, top + 0.02], [sx, top - 0.02], [sx + 0.07, top + 0.02], [sx + 0.05, top + 0.12], [sx, top + 0.08]], C.GD);
R(sx, top + 0.04, 0.04, C.OR);
R(sx - 0.01, top + 0.03, 0.015, C.ORL);
if (f) { R(sx, top + 0.04, 0.07, C.OR); R(sx, top + 0.04, 0.04, C.ORL); }

const hy = f ? 0.36 : 0.56;
g.poly([[0.62, 0.48 + b], [sx - 0.02, hy - 0.02], [sx + 0.04, hy + 0.04], [0.62, 0.58 + b]], C.RBD);
g.poly([[0.625, 0.49 + b], [sx - 0.02, hy - 0.005], [sx + 0.025, hy + 0.035], [0.625, 0.565 + b]], C.RB);
R(sx, hy + 0.01, 0.03, C.SK);

const cy = 0.3 + b;
for (const s of [-1, 1]) {
taper(g, bez([[0.5 + s * 0.1, cy - 0.06], [0.5 + s * 0.2, cy - 0.12], [0.5 + s * 0.22, cy - 0.2], [0.5 + s * 0.16, cy - 0.26]], 8), 0.06, 0.01, C.HND);
taper(g, bez([[0.5 + s * 0.1, cy - 0.065], [0.5 + s * 0.19, cy - 0.12], [0.5 + s * 0.21, cy - 0.19], [0.5 + s * 0.16, cy - 0.25]], 8), 0.04, 0.008, C.HN);
}
g.ell(0.5, cy, 0.15, 0.14, C.RBD);
g.ell(0.5, cy - 0.005, 0.14, 0.13, C.RB);
g.poly([[0.36, cy + 0.02], [0.5, cy + 0.16], [0.64, cy + 0.02], [0.64, cy + 0.12], [0.36, cy + 0.12]], C.RB);

g.ell(0.5, cy + 0.04, 0.095, 0.09, C.SKD);
g.ell(0.5, cy + 0.035, 0.088, 0.083, C.SK);

g.line(arcPts(0.5, cy + 0.03, 0.1, 0.1, Math.PI * 1.05, Math.PI * 1.95, 10), C.G, 1.4);
R(0.5, cy - 0.075, 0.02, C.OR);
for (const s of [-1, 1]) {
const ex = 0.5 + s * 0.038;
g.ell(ex, cy + 0.04, 0.025, 0.025, C.E);
g.ell(ex, cy + 0.04, 0.007, 0.02, K);
g.line([[ex - s * 0.03, cy + 0.01], [ex + s * 0.025, cy + 0.02]], C.RBD, 1);
}

g.line([[0.47, cy + 0.09], [0.5, cy + 0.1], [0.53, cy + 0.085]], K, 0.8);
if (f) {
spark(g, 0.12, 0.08, 0.04, C.ORL, W);
spark(g, 0.92, 0.32, 0.035, C.E, W);
}
}


export const DQM_ART_IDS = ['queen_pururin', 'gold_pururin', 'rose_queen', 'yggdra_child', 'lantern_ghost', 'skeleton_king', 'koyomi_spirit', 'killer_karakuri', 'hitokui_box', 'petit_devil', 'ryuou_grandson'];

export const DQM_BIG = ['yggdra_child', 'skeleton_king', 'koyomi_spirit', 'ryuou_grandson'];

export function addDqmArt(ART) {

ART.queen_pururin = { size: [40, 40], pal: pal(QUEEN), draw: queenPururin };
ART.gold_pururin = { size: [32, 30], pal: pal(GOLDP), draw: goldPururin };

ART.rose_queen = { size: [40, 48], field: 23, pal: pal(ROSE), draw: roseQueen };
ART.yggdra_child = { size: [58, 60], field: 27, pal: pal(YGG), draw: yggdraChild };

ART.lantern_ghost = { size: [36, 42], pal: pal(LANT), draw: lanternGhost };
ART.skeleton_king = { size: [62, 64], field: 28, pal: pal(SKEL), draw: skeletonKing };

ART.koyomi_spirit = { size: [60, 58], field: 27, pal: pal(KOYO), draw: koyomiSpirit };

ART.killer_karakuri = { size: [52, 50], field: 24, pal: pal(KILL), draw: killerKarakuri };
ART.hitokui_box = { size: [40, 38], pal: pal(HITO), draw: hitokuiBox };

ART.petit_devil = { size: [28, 28], pal: pal(PDEV), draw: petitDevil };

ART.ryuou_grandson = { size: [52, 58], field: 26, pal: pal(RYU), draw: ryuouGrandson };
}
