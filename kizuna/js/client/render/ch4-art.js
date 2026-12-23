





import { fit, flipX, spark, bez, taper } from './ch3-draw.js?v=9cac4326539a';
import { addCh4BossArt } from './ch4-boss-art.js?v=9cac4326539a';
import { addPyramidArt } from './ch4-pyramid-art.js?v=9cac4326539a';
import { addSouthArt } from './ch4-south-art.js?v=9cac4326539a';
import { addSeaArt } from './ch4-sea-art.js?v=9cac4326539a';
import { addTempleArt } from './ch4-temple-art.js?v=9cac4326539a';
import { addLabArt } from './lab-art.js?v=9cac4326539a';


function ellArc(cx, cy, rx, ry, a0, a1, n = 10) {
const out = [];
for (let i = 0; i <= n; i++) {
const a = a0 + ((a1 - a0) * i) / n;
out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
}
return out;
}


function blade(g, cx, cy, ang, dist, len, wid, c) {
const k = g.w / g.h;
const x = cx + Math.cos(ang) * dist, y = cy + Math.sin(ang) * dist * k;
g.ell(x, y, len, wid * k, c, ang);
}


const SAND = {
B: '#f0bc54', D: '#b47a32', DD: '#865626', M: '#da9c44', L: '#fadc96', LL: '#fff6d6',
W: '#ffffff', P: '#3a2412', K: '#f4a070', MO: '#6a1a2a', T: '#ff8aa0',
};

function sandSlime(g0, f) {
const g = fit(g0, 32);
const { B, D, DD, M, L, LL, W, P, K, MO, T } = SAND;
const sq = f ? 0.035 : 0;
const cy = 0.645 + sq / 2, rx = 0.42 + sq, ry = 0.29 - sq;

const mound = [[0.03, 0.975], [0.07, 0.94], [0.11, 0.915], [0.16, 0.9], [0.22, 0.88], [0.5, 0.87], [0.78, 0.88], [0.85, 0.9], [0.9, 0.915], [0.94, 0.94], [0.97, 0.975]];
g.poly(mound.map(([x, y]) => [x, y + 0.012]), D);
g.poly(mound, M);

g.ell(0.5, cy + 0.02, rx + 0.01, ry + 0.005, D);
g.ell(0.5, cy, rx, ry, B);

const tx = 0.53 + (f ? 0.02 : 0), ty = 0.13 + sq * 1.6;
g.poly([[0.35, 0.46 + sq], [0.42, 0.3 + sq], [tx, ty], [0.57, 0.3 + sq], [0.65, 0.46 + sq]], B);
const curl = bez([[tx - 0.01, ty + 0.03], [tx + 0.04, ty - 0.07], [tx + 0.14, ty - 0.06], [tx + 0.13, ty + 0.03]], 10);
taper(g, curl, 0.07, 0.02, B);
g.poly([[0.46, 0.34 + sq], [tx, ty + 0.03], [0.5, 0.38 + sq]], L);
g.line(curl.slice(1, 6).map(([x, y]) => [x - 0.005, y - 0.012]), L, 0.8);

const by = cy + 0.12;
const a0 = Math.asin(Math.min(0.99, (by - cy) / (ry - 0.01)));
const arc = ellArc(0.5, cy, rx - 0.01, ry - 0.01, a0, Math.PI - a0, 12);
const xl = arc[arc.length - 1][0], xr = arc[0][0];
const wave = [];
for (let i = 0; i <= 10; i++) wave.push([xl + ((xr - xl) * i) / 10, by + Math.sin(i * 1.3 + (f ? 0.8 : 0)) * 0.02]);
g.poly([...wave, ...arc], M);
g.line(wave.slice(1, -1).map(([x, y]) => [x, y - 0.025]), L, 0.9);

for (const [x0, x1] of [[0.2, 0.17], [0.8, 0.83]]) g.line([[x0, 0.76 + sq], [x1, 0.88]], L, 0.8);

for (const [x, y] of [[0.22, 0.52], [0.31, 0.44], [0.7, 0.44], [0.8, 0.55], [0.6, 0.36], [0.16, 0.63], [0.86, 0.66], [0.27, 0.68], [0.73, 0.68]]) g.dot(x, y + sq, D);
for (const [x, y] of [[0.24, 0.85], [0.4, 0.88], [0.58, 0.9], [0.72, 0.84], [0.5, 0.84]]) g.dot(x, y + sq / 2, DD);
for (const [x, y] of [[0.07, 0.93], [0.12, 0.95], [0.9, 0.92], [0.94, 0.95]]) g.dot(x, y, DD);
for (const [x, y] of [[0.35, 0.5], [0.66, 0.52], [0.78, 0.62], [0.2, 0.7], [0.46, 0.4]]) g.dot(x, y + sq, LL);

g.ell(0.25, 0.5 + sq, 0.06, 0.04, LL);
g.ell(0.19, 0.58 + sq, 0.022, 0.032, LL);

g.eye(0.37, 0.6 + sq, 0.07, 0.25, W, P);
g.eye(0.63, 0.6 + sq, 0.07, 0.25, W, P);
g.ell(0.25, 0.7 + sq, 0.05, 0.03, K);
g.ell(0.75, 0.7 + sq, 0.05, 0.03, K);
g.poly([[0.43, 0.72 + sq], [0.57, 0.72 + sq], [0.5, 0.79 + sq]], MO);
g.ell(0.5, 0.77 + sq, 0.03, 0.02, T);

for (const [x, y] of f ? [[0.8, 0.1], [0.88, 0.2]] : [[0.76, 0.18], [0.86, 0.1]]) g.dot(x, y, M);
}


const SCORP = {
C: '#86562e', CD: '#56361c', CDD: '#2e1c0e', CL: '#b47a42', CLL: '#e2ae6a',
GO: '#e4b44c', GOD: '#a8782a', R: '#c83a32', RD: '#86241e', RL: '#ee6a5a',
P: '#a050d8', PL: '#e2b4ff', PD: '#5e2a8e', E: '#ff5a2a', EL: '#ffe07a',
};

function scorpionSoldier(g0, f) {
const g = fit(g0, 48);
const { C, CD, CDD, CL, CLL, GO, GOD, R, RD, RL, P, PL, PD, E, EL } = SCORP;
const b = f ? 0.012 : 0;

const sw = f ? 0.02 : 0;
const tail = bez([[0.6, 0.66], [1.0, 0.6], [0.95, 0.03 + sw], [0.43, 0.08 + sw]], 40);
const SEG = [[8, 0.062, 0.05], [13, 0.064, 0.052], [18, 0.066, 0.054], [23, 0.068, 0.056], [28, 0.07, 0.058], [33, 0.07, 0.058], [37, 0.062, 0.052]];
for (const [i, len, wid] of SEG) {
const [x0, y0] = tail[i - 2], [x1, y1] = tail[Math.min(40, i + 2)];
const a = Math.atan2(y1 - y0, x1 - x0);
const [x, y] = tail[i];
g.ell(x, y, len + 0.012, wid + 0.012, CDD, a);
g.ell(x, y, len, wid, C, a);
g.ell(x - 0.012, y - 0.014, len * 0.55, wid * 0.4, CL, a);
g.ell(x - 0.02, y - 0.02, len * 0.2, wid * 0.18, CLL, a);
}

const [ex, ey] = tail[tail.length - 1];
const stinger = () => {
g.ell(ex - 0.02, ey + 0.012, 0.085, 0.068, PD);
g.ell(ex - 0.022, ey + 0.007, 0.074, 0.057, P);
g.ell(ex - 0.04, ey - 0.009, 0.03, 0.02, PL);
const sting = bez([[ex - 0.08, ey + 0.04], [ex - 0.15, ey + 0.06], [ex - 0.17, ey + 0.15 + sw]], 8);
taper(g, sting, 0.055, 0.01, CDD);
taper(g, sting.slice(0, -1), 0.03, 0.008, PL);
if (f) g.ell(ex - 0.17, ey + 0.205 + sw, 0.014, 0.02, PL);
};

const LEGS = [[0.38, 0.68, 0.25, 0.66, 0.17, 0.88], [0.4, 0.73, 0.28, 0.76, 0.23, 0.96], [0.43, 0.78, 0.37, 0.85, 0.35, 0.98]];
for (const s of [-1, 1]) {
const X = (x) => (s < 0 ? x : 1 - x);
LEGS.forEach(([x0, y0, x1, y1, x2, y2], i) => {
const up = (i + (s < 0 ? 0 : 1) + f) % 2 ? -0.02 : 0;
const pts = [[X(x0), y0 + b], [X(x1), y1 + up], [X(x2), y2 + up]];
g.line(pts, CDD, 3.6);
g.line(pts, CD, 2.2);
g.line([[X(x0), y0 - 0.01 + b], [X(x1), y1 - 0.012 + up]], C, 0.9);
g.ell(X(x1), y1 + up, 0.026, 0.026, C);
g.ell(X(x1) - 0.006, y1 + up - 0.006, 0.01, 0.01, CL);
});
}

g.poly([[0.355, 0.37 + b], [0.645, 0.37 + b], [0.69, 0.5 + b], [0.665, 0.66 + b], [0.615, 0.8 + b], [0.385, 0.8 + b], [0.335, 0.66 + b], [0.31, 0.5 + b]], CDD);
g.poly([[0.365, 0.38 + b], [0.635, 0.38 + b], [0.675, 0.5 + b], [0.65, 0.66 + b], [0.605, 0.79 + b], [0.395, 0.79 + b], [0.35, 0.66 + b], [0.325, 0.5 + b]], C);
for (const [y, hw] of [[0.45, 0.165], [0.53, 0.17], [0.61, 0.16], [0.69, 0.14]]) {
g.line([[0.5 - hw, y + b], [0.5, y + 0.015 + b], [0.5 + hw, y + b]], CDD, 1);
g.line([[0.5 - hw + 0.02, y + 0.022 + b], [0.5, y + 0.035 + b], [0.5 + hw - 0.02, y + 0.022 + b]], CL, 0.7);

g.ell(0.5 - hw + 0.03, y + 0.035 + b, 0.014, 0.012, GO);
g.ell(0.5 + hw - 0.03, y + 0.035 + b, 0.014, 0.012, GOD);
}
g.poly([[0.37, 0.39 + b], [0.45, 0.39 + b], [0.42, 0.46 + b], [0.35, 0.47 + b]], CLL);

const flap = f ? 0.015 : -0.01;
g.poly([[0.42, 0.79 + b], [0.58, 0.79 + b], [0.6 + flap, 0.95], [0.5, 0.92], [0.4 + flap, 0.95]], RD);
g.poly([[0.43, 0.79 + b], [0.57, 0.79 + b], [0.585 + flap, 0.93], [0.5, 0.9], [0.415 + flap, 0.93]], R);
g.line([[0.46, 0.81 + b], [0.45 + flap, 0.9]], RL, 0.8);
g.rect(0.38, 0.765 + b, 0.24, 0.04, CDD);
g.rect(0.385, 0.77 + b, 0.23, 0.028, GOD);
g.rect(0.47, 0.76 + b, 0.06, 0.05, GO);

g.poly([[0.355, 0.41 + b], [0.335, 0.28 + b], [0.39, 0.2 + b], [0.5, 0.17 + b], [0.61, 0.2 + b], [0.665, 0.28 + b], [0.645, 0.41 + b]], CDD);
g.poly([[0.365, 0.4 + b], [0.345, 0.28 + b], [0.395, 0.21 + b], [0.5, 0.185 + b], [0.605, 0.21 + b], [0.655, 0.28 + b], [0.635, 0.4 + b]], C);
g.poly([[0.37, 0.28 + b], [0.41, 0.22 + b], [0.48, 0.2 + b], [0.45, 0.27 + b]], CL);
g.poly([[0.39, 0.25 + b], [0.42, 0.22 + b], [0.45, 0.215 + b], [0.43, 0.245 + b]], CLL);
g.poly([[0.49, 0.19 + b], [0.51, 0.19 + b], [0.51, 0.27 + b], [0.49, 0.27 + b]], CD);

g.poly([[0.345, 0.33 + b], [0.4, 0.35 + b], [0.42, 0.42 + b], [0.36, 0.41 + b]], CD);
g.poly([[0.655, 0.33 + b], [0.6, 0.35 + b], [0.58, 0.42 + b], [0.64, 0.41 + b]], CD);

g.poly([[0.36, 0.29 + b], [0.5, 0.325 + b], [0.64, 0.29 + b], [0.64, 0.33 + b], [0.5, 0.36 + b], [0.36, 0.33 + b]], CDD);
for (const x of [0.44, 0.56]) {
g.ell(x, 0.327 + b, 0.032, 0.021, E);
g.ell(x + (x < 0.5 ? -0.006 : 0.006), 0.323 + b, 0.012, 0.01, EL);
}

g.poly([[0.44, 0.38 + b], [0.48, 0.38 + b], [0.475, 0.43 + b], [0.455, 0.42 + b]], CL);
g.poly([[0.52, 0.38 + b], [0.56, 0.38 + b], [0.545, 0.42 + b], [0.525, 0.43 + b]], CL);
stinger();

const open = f ? 0.05 : 0.32;
arm(g, [0.37, 0.43 + b], [0.17, 0.5 + b], [0.14, 0.31 + b], -Math.PI / 2 - 0.2, open, -1, 1);
arm(g, [0.63, 0.43 + b], [0.8, 0.52 + b], [0.75, 0.63 + b], 1.0, open * 0.8, 1, 0.9);
}


function arm(g, sh, el, wr, ang, open, s, sc) {
const { C, CD, CDD, CL, CLL } = SCORP;
g.line([sh, el, wr], CDD, 5.2);
g.line([sh, el, wr], C, 3.6);
g.line([[sh[0], sh[1] - 0.014], [el[0], el[1] - 0.014]], CL, 1);
g.ell(el[0], el[1], 0.036, 0.034, CDD);
g.ell(el[0], el[1], 0.028, 0.026, CD);
g.ell(el[0] - 0.006, el[1] - 0.008, 0.012, 0.011, CLL);
const k = g.w / g.h;
const P = (d, a) => [wr[0] + Math.cos(a) * d * sc, wr[1] + Math.sin(a) * d * k * sc];

const [cx, cy] = P(0.04, ang);
g.ell(cx, cy, 0.105 * sc, 0.082 * k * sc, CDD, ang);
g.ell(cx, cy, 0.092 * sc, 0.07 * k * sc, C, ang);
const [hx, hy] = P(0.035, ang - s * 0.5);
g.ell(hx, hy, 0.05 * sc, 0.026 * k * sc, CL, ang);
const [h2x, h2y] = P(0.05, ang - s * 0.55);
g.ell(h2x, h2y, 0.018 * sc, 0.012 * k * sc, CLL, ang);

const sa = ang - s * 0.42, sb = ang + s * 0.42;
const fx = bez([P(0.1, sa), P(0.19, ang - s * 0.38), P(0.25, ang - s * 0.02)], 8);
const fm = bez([P(0.1, sb), P(0.18, ang + s * (0.42 + open)), P(0.23, ang + s * (0.16 + open))], 8);
taper(g, fx, 0.075 * sc, 0.014, CDD);
taper(g, fx, 0.054 * sc, 0.008, C);
g.line(fx.slice(1, 6).map(([x, y]) => [x - 0.008, y - 0.008]), CL, 0.8);
taper(g, fm, 0.068 * sc, 0.014, CDD);
taper(g, fm, 0.048 * sc, 0.008, CD);
for (const i of [2, 4]) g.dot(fm[i][0], fm[i][1], CL);
}


const VULT = {
F: '#5e4230', FD: '#3c2a1c', FDD: '#22160c', FL: '#8a6644', FLL: '#b48c62',
RU: '#f2e8d2', RUD: '#c8b494', SK: '#e8907e', SKD: '#b45a56', SKL: '#ffc8b4',
BK: '#f0e2b4', BKD: '#a89068', BKT: '#4a3c30', LG: '#c8a890', LGD: '#8a6a5a', CW: '#2a2024',
E: '#ffd66b', EP: '#1a1026', W: '#ffffff',
};

function sandVulture(g0, f) {
const g = fit(g0, 54);
const { F, FD, FDD, FL, FLL, RU, RUD, SK, SKD, SKL, BK, BKD, BKT, LG, LGD, CW, E, EP, W } = VULT;
const wy = f ? 0.17 : 0;

for (const s of [1, -1]) {
const Q = (pts) => (s > 0 ? pts : flipX(pts));

const fingers = [[0.0, 0.2], [0.01, 0.3], [0.04, 0.4], [0.09, 0.49], [0.15, 0.55]];
fingers.forEach(([tx, ty], i) => {
const t = [tx, ty + wy * (1 - i * 0.12)];
const root = [0.2 + i * 0.03, 0.28 + i * 0.05 + wy * (0.7 - i * 0.08)];
const pts = bez([root, [(root[0] + t[0]) / 2 + 0.01, (root[1] + t[1]) / 2 - 0.025], t], 6);
taper(g, Q(pts), 0.075, 0.03, FDD);
taper(g, Q(pts), 0.055, 0.016, i % 2 ? FD : F);
g.line(Q(pts.slice(1, 5).map(([x, y]) => [x, y - 0.012])), FL, 0.7);
});

const wing = [[0.44, 0.4], [0.32, 0.3 + wy * 0.35], [0.2, 0.24 + wy * 0.7], [0.14, 0.3 + wy * 0.75], [0.18, 0.44 + wy * 0.6],
[0.22, 0.5 + wy * 0.5], [0.24, 0.58 + wy * 0.4], [0.28, 0.55 + wy * 0.35], [0.3, 0.62 + wy * 0.3], [0.34, 0.58 + wy * 0.2], [0.37, 0.65 + wy * 0.1], [0.42, 0.6]];
g.poly(Q(wing.map(([x, y]) => [x + (x < 0.4 ? -0.01 : 0), y + 0.01])), FDD);
g.poly(Q(wing), F);

g.poly(Q([[0.43, 0.41], [0.32, 0.32 + wy * 0.35], [0.21, 0.27 + wy * 0.7], [0.2, 0.33 + wy * 0.7], [0.3, 0.38 + wy * 0.4], [0.4, 0.46]]), FL);
g.line(Q([[0.42, 0.41], [0.32, 0.31 + wy * 0.35], [0.21, 0.26 + wy * 0.7]]), FLL, 0.9);

for (let k = 0; k < 5; k++) {
const t = k / 4;
const x = 0.39 - t * 0.17, y = 0.45 - t * 0.12 + wy * (0.3 + t * 0.35);
g.ell(Q([[x, y]])[0][0], y, 0.03, 0.028, FD);
g.ell(Q([[x + 0.004, y - 0.006]])[0][0], y - 0.006, 0.024, 0.02, F);
}

for (const [x, y] of [[0.26, 0.5], [0.31, 0.54], [0.36, 0.57]]) g.line(Q([[x + 0.03, y - 0.05 + wy * 0.3], [x, y + wy * 0.3]]), FD, 0.7);
}

g.poly([[0.42, 0.74], [0.58, 0.74], [0.62, 0.88], [0.56, 0.84], [0.5, 0.9], [0.44, 0.84], [0.38, 0.88]], FD);
for (const x of [0.44, 0.56]) {
g.line([[x, 0.74], [x + (x < 0.5 ? -0.01 : 0.01), 0.88]], LGD, 2);
g.line([[x, 0.74], [x + (x < 0.5 ? -0.01 : 0.01), 0.87]], LG, 1.2);
for (const k of [-1, 0, 1]) g.line([[x + (x < 0.5 ? -0.01 : 0.01), 0.88], [x + k * 0.025, 0.95]], CW, 0.9);
}

g.ell(0.5, 0.58, 0.15, 0.2, FDD);
g.ell(0.5, 0.57, 0.14, 0.19, F);
for (const [x, y] of [[0.45, 0.56], [0.55, 0.56], [0.5, 0.63], [0.44, 0.7], [0.56, 0.7], [0.5, 0.49]]) g.line([[x - 0.03, y], [x, y + 0.025], [x + 0.03, y]], FL, 0.8);

for (const [x, y, r] of [[0.35, 0.44, 0.045], [0.65, 0.44, 0.045], [0.38, 0.41, 0.055], [0.62, 0.41, 0.055], [0.43, 0.38, 0.06], [0.57, 0.38, 0.06], [0.5, 0.37, 0.065], [0.5, 0.445, 0.06], [0.42, 0.455, 0.045], [0.58, 0.455, 0.045]]) {
g.ell(x, y + 0.008, r, r * 0.9, RUD);
g.ell(x - 0.004, y, r * 0.86, r * 0.76, RU);
}

g.poly([[0.47, 0.37], [0.41, 0.3], [0.38, 0.22], [0.44, 0.2], [0.47, 0.28], [0.53, 0.35]], SKD);
g.poly([[0.48, 0.36], [0.42, 0.29], [0.4, 0.23], [0.44, 0.22], [0.47, 0.28], [0.52, 0.34]], SK);
for (const y of [0.26, 0.3]) g.line([[0.41, y], [0.46, y + 0.01]], SKD, 0.7);
g.ell(0.41, 0.17, 0.085, 0.085, SKD);
g.ell(0.405, 0.163, 0.077, 0.077, SK);
g.ell(0.39, 0.13, 0.035, 0.022, SKL);

g.poly([[0.35, 0.15], [0.27, 0.16], [0.215, 0.2], [0.21, 0.26], [0.245, 0.22], [0.3, 0.215], [0.36, 0.21]], BKD);
g.poly([[0.35, 0.155], [0.275, 0.165], [0.225, 0.2], [0.22, 0.235], [0.25, 0.21], [0.3, 0.205], [0.355, 0.2]], BK);
g.poly([[0.225, 0.2], [0.21, 0.26], [0.245, 0.22]], BKT);
g.line([[0.36, 0.21], [0.28, 0.225]], BKD, 0.8);
g.ell(0.32, 0.168, 0.012, 0.008, BKT);

g.ell(0.405, 0.15, 0.028, 0.026, EP);
g.ell(0.405, 0.15, 0.02, 0.019, E);
g.ell(0.402, 0.152, 0.009, 0.012, EP);
g.ell(0.396, 0.143, 0.005, 0.005, W);
g.line([[0.36, 0.12], [0.45, 0.125]], SKD, 1);
}


const BEETLE = {
G: '#f2bc3c', GD: '#c8841c', GR: '#9a5810', GDD: '#5e3608', GL: '#ffe070', GLL: '#fff8d0', W: '#ffffff',
LEG: '#7a4a10', LEGL: '#c08a2a', TQ: '#30c4bc', TQL: '#b4fff6', TQD: '#127078', EP: '#1a1026', SP: '#fff6b0', K: '#ff9a7a',
};

function goldBeetle(g0, f) {
const g = fit(g0, 32);
const { G, GD, GR, GDD, GL, GLL, W, LEG, LEGL, TQ, TQL, TQD, EP, SP, K } = BEETLE;
const b = f ? 0.02 : 0;

const LEGS = [[0.34, 0.74, 0.22, 0.8, 0.17, 0.94], [0.2, 0.56, 0.1, 0.6, 0.05, 0.72], [0.22, 0.4, 0.12, 0.34, 0.09, 0.22]];
for (const s of [-1, 1]) {
const X = (x) => (s < 0 ? x : 1 - x);
LEGS.forEach(([x0, y0, x1, y1, x2, y2], i) => {
const mv = (i + (s < 0 ? 0 : 1) + f) % 2 ? 0.035 : 0;
const pts = [[X(x0), y0 + b], [X(x1), y1 + b + mv * 0.4], [X(x2), y2 + mv]];
g.line(pts, GDD, 2.4);
g.line(pts, LEG, 1.3);
g.line(pts.slice(0, 2).map(([x, y]) => [x, y - 0.012]), LEGL, 0.7);
g.ell(X(x1), y1 + b + mv * 0.4, 0.025, 0.025, LEGL);
});
}

const cy = 0.43 + b;
g.ell(0.5, cy + 0.01, 0.36, 0.3, GDD);
g.ell(0.5, cy, 0.345, 0.285, GD);
g.ell(0.5, cy - 0.02, 0.33, 0.255, G);
g.ell(0.45, cy - 0.1, 0.22, 0.12, GL);
g.poly([...ellArc(0.5, cy, 0.335, 0.27, 0.12, Math.PI - 0.12, 12), ...ellArc(0.5, cy + 0.06, 0.32, 0.1, Math.PI - 0.1, 0.1, 12)], GR);
g.line(ellArc(0.5, cy + 0.005, 0.315, 0.265, 0.5, Math.PI - 0.5, 8), GL, 0.8);

g.line([[0.5, cy - 0.27], [0.5, cy + 0.24]], GDD, 1.1);
g.line([[0.525, cy - 0.25], [0.525, cy + 0.06]], GLL, 0.7);

g.line(ellArc(0.39, cy - 0.04, 0.16, 0.18, Math.PI * 1.08, Math.PI * 1.42, 6), W, 1.4);
g.line(ellArc(0.66, cy - 0.04, 0.12, 0.17, Math.PI * 1.22, Math.PI * 1.48, 5), GLL, 1);
g.ell(0.29, cy - 0.06, 0.028, 0.034, W);

g.ell(0.5, 0.665 + b, 0.235, 0.1, GDD);
g.ell(0.5, 0.655 + b, 0.222, 0.086, G);
g.ell(0.46, 0.63 + b, 0.13, 0.03, GLL);
g.ell(0.5, 0.672 + b, 0.15, 0.03, GD);
g.ell(0.5, 0.66 + b, 0.055, 0.05, TQD);
g.ell(0.5, 0.655 + b, 0.042, 0.038, TQ);
g.ell(0.488, 0.643 + b, 0.016, 0.015, TQL);

for (const s of [-1, 1]) {
const X = (x) => 0.5 + s * x;
g.line([[X(0.1), 0.76 + b], [X(0.22), 0.7 + b], [X(0.29), 0.69 + b]], GDD, 1);
for (const k of [-1, 0, 1]) g.ell(X(0.3) + k * 0.008 * s, 0.685 + b + k * 0.026, 0.026, 0.014, LEGL);
}

for (const x of [0.38, 0.45, 0.55, 0.62]) g.poly([[x - 0.03, 0.86 + b], [x, 0.93 + b], [x + 0.03, 0.86 + b]], GD);
g.ell(0.5, 0.81 + b, 0.215, 0.13, GDD);
g.ell(0.5, 0.8 + b, 0.2, 0.115, GD);
g.ell(0.49, 0.78 + b, 0.15, 0.065, G);
g.ell(0.45, 0.755 + b, 0.07, 0.02, GL);
g.eye(0.385, 0.785 + b, 0.062, 0.3, W, EP);
g.eye(0.615, 0.785 + b, 0.062, -0.3, W, EP);
g.line([[0.465, 0.855 + b], [0.5, 0.875 + b], [0.535, 0.855 + b]], GDD, 0.9);
g.ell(0.33, 0.855 + b, 0.03, 0.018, K);
g.ell(0.67, 0.855 + b, 0.03, 0.018, K);

const st = f ? [[0.12, 0.14, 0.1], [0.88, 0.5, 0.075]] : [[0.86, 0.1, 0.1], [0.1, 0.56, 0.07]];
for (const [x, y, s] of st) spark(g, x, y, s, SP);
spark(g, f ? 0.62 : 0.34, cy - (f ? 0.16 : 0.12), 0.06, W, GLL);
}


const FLOWER = {
PK: '#f27ab8', PKD: '#b84a8a', PKDD: '#7a2a62', PKL: '#ffb8dc', PKLL: '#ffe8f6', CY: '#a8f0ff', CYL: '#e8fcff',
ST: '#46a060', STD: '#2a6a3e', STL: '#7ad08a', RT: '#8a7444', RTD: '#5a4628', RTL: '#b8a070',
Y: '#ffd66b', YD: '#e09a3a', YL: '#fff4b0', EP: '#4a1a40', W: '#ffffff', K: '#ff9ac0', MO: '#a8285a',
};

function mirageFlower(g0, f) {
const g = fit(g0, 42);
const { PK, PKD, PKDD, PKL, PKLL, CY, CYL, ST, STD, STL, RT, RTD, RTL, Y, YD, YL, EP, W, K, MO } = FLOWER;
const b = f ? 0.015 : 0;

for (const s of [-1, 1]) {
const X = (x) => 0.5 + s * x;
const root = bez([[X(0.02), 0.78], [X(0.1), 0.86], [X(0.2), 0.9], [X(0.24), 0.97]], 10);
taper(g, root, 0.07, 0.03, RTD);
taper(g, root, 0.05, 0.018, RT);
const r2 = bez([[X(0.06), 0.84], [X(0.12), 0.94], [X(0.08), 0.98]], 6);
taper(g, r2, 0.03, 0.012, RTD);
g.line([[X(0.2), 0.95], [X(0.29), 0.97]], RTD, 1.2);
}
g.ell(0.5, 0.82, 0.08, 0.05, RTD);
g.ell(0.5, 0.81, 0.065, 0.04, RTL);

const sway = f ? 0.02 : -0.01;
taper(g, [[0.5, 0.82], [0.5 + sway * 0.5, 0.64], [0.5 + sway, 0.46]], 0.09, 0.07, STD);
taper(g, [[0.5, 0.82], [0.5 + sway * 0.5, 0.64], [0.5 + sway, 0.46]], 0.065, 0.05, ST);
g.line([[0.485, 0.78], [0.485 + sway * 0.5, 0.6]], STL, 0.8);
const wave = f ? -0.06 : 0.02;
blade(g, 0.47, 0.64, Math.PI + 0.5 + wave, 0.14, 0.15, 0.06, STD);
blade(g, 0.47, 0.64, Math.PI + 0.5 + wave, 0.14, 0.135, 0.045, ST);
blade(g, 0.53, 0.66, -0.3 - wave, 0.14, 0.15, 0.06, STD);
blade(g, 0.53, 0.66, -0.3 - wave, 0.14, 0.135, 0.045, ST);

const cx = 0.5 + sway, cy = 0.31 + b;
const rot = f ? 0.2 : 0;
for (let i = 0; i < 8; i++) {
const a = rot + (i / 8) * Math.PI * 2;
blade(g, cx, cy, a, 0.2, 0.16, 0.085, PKDD);
blade(g, cx, cy, a, 0.2, 0.145, 0.072, PKD);
blade(g, cx, cy, a, 0.215, 0.12, 0.056, PK);
blade(g, cx, cy, a, 0.3, 0.05, 0.03, (i + f) % 2 ? CYL : PKLL);
}
for (let i = 0; i < 8; i++) {
const a = rot + ((i + 0.5) / 8) * Math.PI * 2;
blade(g, cx, cy, a, 0.14, 0.1, 0.055, PKD);
blade(g, cx, cy, a, 0.145, 0.085, 0.042, PKL);
blade(g, cx, cy, a, 0.19, 0.03, 0.02, (i + f) % 2 ? PKLL : CY);
}

g.ell(cx, cy, 0.15, 0.13, YD);
g.ell(cx, cy - 0.005, 0.138, 0.118, Y);
g.ell(cx - 0.04, cy - 0.05, 0.06, 0.03, YL);

for (const s of [-1, 1]) {
const ex = cx + s * 0.055;
g.ell(ex, cy + 0.005, 0.03, 0.034, EP);
g.ell(ex - 0.008, cy - 0.004, 0.011, 0.012, W);
g.line([[ex - 0.04, cy - 0.025], [ex, cy - 0.035], [ex + 0.04, cy - 0.025]], PKDD, 1);
g.ell(cx + s * 0.1, cy + 0.05, 0.03, 0.018, K);
}
g.line([[cx - 0.04, cy + 0.06], [cx, cy + 0.08], [cx + 0.04, cy + 0.06]], MO, 1);

const sp = f ? [[0.12, 0.1, 0.06, YL], [0.9, 0.24, 0.05, CYL], [0.16, 0.56, 0.04, PKLL], [0.86, 0.5, 0.035, YL]]
: [[0.88, 0.08, 0.06, YL], [0.08, 0.28, 0.05, CYL], [0.84, 0.58, 0.04, PKLL], [0.14, 0.48, 0.035, YL]];
for (const [x, y, s, c] of sp) spark(g, x, y, s, c);
for (const [x, y] of f ? [[0.24, 0.04], [0.76, 0.62]] : [[0.72, 0.03], [0.26, 0.64]]) g.dot(x, y, Y);
}


const GHOST = {
V: '#bcd8fa', VD: '#7c9ad8', VDD: '#4a5ca0', VL: '#e6f4ff', W: '#ffffff', IN: '#141a3e', INL: '#2a3468',
EY: '#d8feff', EG: '#5ae0ff', M: '#ffe48a', MD: '#d8a840', ML: '#fffbe0', H: '#dce8ff', HD: '#9aaee0',
};

function moonGhost(g0, f) {
const g = fit(g0, 40);
const { V, VD, VDD, VL, W, IN, INL, EY, EG, M, MD, ML, H, HD } = GHOST;
const b = f ? -0.02 : 0; // ふわっと うく
const sw = f ? 0.035 : -0.035; // すその ゆれ

const inset = (pts, k = 0.04) => pts.map(([x, y]) => [x + (0.5 - x) * k, y + (0.45 - y) * k]);

const back = [[0.5, 0.05 + b], [0.66, 0.12 + b], [0.73, 0.3 + b], [0.77, 0.5 + b], [0.83 + sw * 0.5, 0.72 + b], [0.74, 0.66 + b], [0.7 + sw * 0.4, 0.78 + b],
[0.63, 0.66 + b], [0.5, 0.62 + b], [0.37, 0.66 + b], [0.3 + sw * 0.4, 0.78 + b], [0.26, 0.66 + b], [0.17 + sw * 0.5, 0.72 + b], [0.23, 0.5 + b], [0.27, 0.3 + b], [0.34, 0.12 + b]];
g.poly(back, VDD);
g.poly(inset(back), VD);

const hem = [[0.8, 0.72 + b], [0.76 + sw * 0.8, 0.9], [0.69 + sw * 0.4, 0.79 + b], [0.63 + sw, 0.985], [0.565 + sw * 0.4, 0.81 + b], [0.5 + sw, 0.93],
[0.435 + sw * 0.4, 0.81 + b], [0.37 + sw, 0.98], [0.31 + sw * 0.4, 0.79 + b], [0.24 + sw * 0.8, 0.9], [0.2, 0.72 + b]];
const robe = [[0.34, 0.36 + b], [0.66, 0.36 + b], [0.76, 0.58 + b], ...hem, [0.24, 0.58 + b]];
g.poly(robe, VDD);
g.poly(inset(robe, 0.05), VD);
g.poly([[0.38, 0.38 + b], [0.62, 0.38 + b], [0.68, 0.6 + b], [0.62, 0.8 + b], [0.5 + sw * 0.5, 0.86 + b], [0.38, 0.8 + b], [0.32, 0.6 + b]], V);
g.poly([[0.36, 0.4 + b], [0.42, 0.4 + b], [0.36, 0.62 + b], [0.31 + sw * 0.4, 0.8 + b], [0.28, 0.62 + b]], VL);
for (const [x0, x1] of [[0.44, 0.435], [0.56, 0.565]]) g.line([[x0, 0.62 + b], [x1 + sw * 0.4, 0.8 + b]], VD, 0.8);

const hood = [[0.5, 0.04 + b], [0.63, 0.1 + b], [0.7, 0.22 + b], [0.73, 0.36 + b], [0.64, 0.43 + b], [0.36, 0.43 + b], [0.27, 0.36 + b], [0.3, 0.22 + b], [0.37, 0.1 + b]];
g.poly(hood, VDD);
g.poly(inset(hood, 0.06), V);
g.poly([[0.49, 0.07 + b], [0.38, 0.12 + b], [0.32, 0.23 + b], [0.3, 0.35 + b], [0.35, 0.24 + b], [0.41, 0.14 + b]], VL);
g.ell(0.5, 0.285 + b, 0.142, 0.122, VL);
g.ell(0.505, 0.29 + b, 0.135, 0.115, VDD);
g.ell(0.5, 0.295 + b, 0.118, 0.1, IN);
g.ell(0.5, 0.35 + b, 0.085, 0.03, INL);
for (const s of [-1, 1]) {
const x = 0.5 + s * 0.05;
g.ell(x, 0.29 + b, 0.034, 0.03, EG, s * 0.3);
g.ell(x + s * 0.004, 0.29 + b, 0.02, 0.018, EY, s * 0.3);
}

g.ell(0.5, 0.135 + b, 0.06, 0.048, MD);
g.ell(0.5, 0.132 + b, 0.051, 0.04, M);
g.ell(0.528, 0.118 + b, 0.044, 0.036, V);
g.ell(0.475, 0.125 + b, 0.012, 0.01, ML);

for (const s of [-1, 1]) {
const X = (x) => 0.5 + s * x;
const sl = [[X(0.12), 0.37 + b], [X(0.22), 0.4 + b], [X(0.32), 0.48 + b], [X(0.41), 0.6 + b], [X(0.45) - s * sw * 0.3, 0.7 + b], [X(0.39), 0.67 + b], [X(0.37) - s * sw * 0.2, 0.75 + b],
[X(0.31), 0.67 + b], [X(0.25), 0.7 + b], [X(0.2), 0.62 + b], [X(0.14), 0.52 + b], [X(0.07), 0.45 + b]];
g.poly(sl, VDD);
g.poly(inset(sl, 0.03), V);
g.line([[X(0.16), 0.41 + b], [X(0.27), 0.55 + b]], s < 0 ? VL : VD, 0.8);
g.poly([[X(0.31), 0.52 + b], [X(0.4), 0.63 + b], [X(0.37), 0.66 + b], [X(0.3), 0.6 + b]], s < 0 ? V : VD);
g.ell(X(0.17), 0.585 + b, 0.06, 0.035, VDD);
}

const oy = 0.535 + b;
g.ell(0.5, oy, 0.13, 0.105, VL);
g.ell(0.5, oy, 0.105, 0.085, M);
g.ell(0.53, oy + 0.02, 0.06, 0.045, MD);
g.ell(0.48, oy - 0.015, 0.06, 0.045, ML);
g.ell(0.545, oy - 0.03, 0.016, 0.013, MD);
g.ell(0.45, oy + 0.035, 0.013, 0.011, MD);
g.ell(0.46, oy - 0.035, 0.017, 0.015, W);

for (const s of [-1, 1]) {
const X = (x) => 0.5 + s * x;
g.line([[X(0.19), 0.6 + b], [X(0.13), 0.575 + b]], HD, 1.6);
g.line([[X(0.19), 0.6 + b], [X(0.13), 0.575 + b]], H, 0.9);
g.ell(X(0.115), oy + 0.025, 0.03, 0.035, HD);
g.ell(X(0.113), oy + 0.02, 0.023, 0.028, H);
for (const k of [-1, 0, 1]) g.line([[X(0.11), oy + 0.01 + k * 0.022], [X(0.07), oy - 0.01 + k * 0.026]], H, 0.7);
}

const sp = f ? [[0.1, 0.14, 0.05], [0.92, 0.28, 0.04], [0.9, 0.86, 0.035]] : [[0.9, 0.1, 0.05], [0.08, 0.32, 0.04], [0.1, 0.86, 0.035]];
for (const [x, y, s] of sp) spark(g, x, y, s, VL, W);
}


const FROG = {
S: '#c9a266', SD: '#9c7442', SDD: '#6c4a26', SL: '#e0c088', SLL: '#f6e0b0', CR: '#563a1e',
BE: '#ead6a6', BED: '#c4a874', W: '#fff6dc', WH: '#ffffff', P: '#1a1026', LID: '#a87c46', LIDD: '#7e5a30',
TG: '#e8788c', TGD: '#a8465c', TGL: '#ffb4c0', MO: '#5a1a26', DU: '#dcc89e',
};


function dryFrog(g0, f) {
const g = fit(g0, 44);
const { S, SD, SDD, SL, SLL, CR, BE, BED, W, P, LID, LIDD, TG, TGD, TGL, MO, DU } = FROG;
const b = f ? 0.015 : 0;

for (const [x, y, r] of f ? [[0.05, 0.93, 0.035], [0.95, 0.94, 0.03], [0.9, 0.86, 0.02]] : [[0.07, 0.95, 0.03], [0.93, 0.93, 0.035], [0.1, 0.87, 0.02]]) g.ell(x, y, r, r * 0.8, DU);

for (const s of [-1, 1]) {
const X = (x) => 0.5 + s * x;
g.ell(X(0.31), 0.74 + b, 0.17, 0.16, SDD);
g.ell(X(0.3), 0.73 + b, 0.155, 0.145, SD);
g.ell(X(0.29), 0.71 + b, 0.13, 0.12, S);
g.ell(X(0.27), 0.66 + b, 0.06, 0.045, SL);
g.ell(X(0.36), 0.935, 0.12, 0.045, SDD);
g.ell(X(0.36), 0.925, 0.11, 0.035, SD);
for (const k of [0, 1, 2]) g.ell(X(0.28 + k * 0.08), 0.935 - (k === 1 ? 0.01 : 0), 0.03, 0.025, k === 1 ? SL : S);

g.line([[X(0.22), 0.7 + b], [X(0.27), 0.74 + b], [X(0.25), 0.79 + b]], CR, 0.8);
}

g.ell(0.5, 0.65 + b, 0.33, 0.25, SDD);
g.ell(0.5, 0.64 + b, 0.32, 0.24, S);

g.ell(0.5, 0.74 + b, 0.2, 0.15, BED);
g.ell(0.5, 0.73 + b, 0.18, 0.13, BE);
g.line([[0.38, 0.72 + b], [0.45, 0.75 + b], [0.47, 0.82 + b]], BED, 0.9);
g.line([[0.45, 0.75 + b], [0.55, 0.73 + b], [0.62, 0.78 + b]], BED, 0.9);
g.line([[0.55, 0.73 + b], [0.56, 0.66 + b]], BED, 0.9);

for (const s of [-1, 1]) {
const X = (x) => 0.5 + s * x;
taper(g, [[X(0.21), 0.62 + b], [X(0.24), 0.74 + b], [X(0.22), 0.87]], 0.075, 0.05, SDD);
taper(g, [[X(0.21), 0.62 + b], [X(0.24), 0.74 + b], [X(0.22), 0.87]], 0.05, 0.034, S);
for (const k of [-1, 0, 1]) g.ell(X(0.22 + k * 0.045), 0.9, 0.026, 0.022, k ? SL : SLL);
}

g.ell(0.5, 0.43 + b, 0.38, 0.2, SDD);
g.ell(0.5, 0.42 + b, 0.37, 0.19, S);
g.ell(0.42, 0.36 + b, 0.18, 0.07, SL);

for (const s of [-1, 1]) {
const x = 0.5 + s * 0.2;
g.ell(x, 0.25 + b, 0.135, 0.16, SDD);
g.ell(x, 0.245 + b, 0.125, 0.15, S);
g.eye(x, 0.25 + b, 0.1, s < 0 ? 0.6 : -0.2, W, P);
const lid = f ? 0.035 : 0;
g.poly([[x - 0.11, 0.2 + b], [x - 0.08, 0.13 + b], [x, 0.11 + b], [x + 0.08, 0.13 + b], [x + 0.11, 0.2 + b], [x + 0.06, 0.205 + lid + b], [x, 0.21 + lid + b], [x - 0.06, 0.205 + lid + b]], LID);
g.line([[x - 0.1, 0.205 + lid * 0.8 + b], [x, 0.215 + lid + b], [x + 0.1, 0.205 + lid * 0.8 + b]], LIDD, 1);
g.ell(x - 0.04, 0.14 + b, 0.035, 0.015, SL);
}

g.dot(0.46, 0.37 + b, SDD); g.dot(0.54, 0.37 + b, SDD);

g.line([[0.16, 0.44 + b], [0.3, 0.5 + b], [0.5, 0.515 + b], [0.7, 0.5 + b], [0.84, 0.44 + b]], CR, 1.5);
g.ell(0.5, 0.505 + b, 0.075, 0.03, MO);

const tg = f ? bez([[0.53, 0.5 + b], [0.68, 0.53], [0.8, 0.43], [0.93, 0.38]], 12) : bez([[0.5, 0.5], [0.47, 0.6], [0.55, 0.71], [0.64, 0.64]], 12);
taper(g, tg, 0.085, 0.06, TGD);
taper(g, tg, 0.06, 0.042, TG);
g.line(tg.slice(1, 8).map(([x, y]) => [x - 0.006, y - 0.012]), TGL, 0.8);
const [tx, ty] = tg[tg.length - 1];
g.ell(tx, ty, 0.045, 0.05, TGD);
g.ell(tx - 0.004, ty - 0.004, 0.033, 0.037, TG);
g.ell(tx - 0.012, ty - 0.014, 0.012, 0.012, TGL);

const cracks = [
[[0.22, 0.38], [0.27, 0.42], [0.25, 0.47]], [[0.68, 0.34], [0.73, 0.38], [0.79, 0.37]], [[0.36, 0.33], [0.4, 0.37], [0.46, 0.36]],
[[0.24, 0.57], [0.3, 0.6], [0.29, 0.66]], [[0.7, 0.56], [0.75, 0.6], [0.8, 0.59]], [[0.6, 0.31], [0.63, 0.35]],
];
for (const c of cracks) {
const pts = c.map(([x, y]) => [x, y + b]);
g.line(pts.map(([x, y]) => [x + 0.008, y + 0.012]), SLL, 0.7);
g.line(pts, CR, 0.9);
}
for (const [x, y] of [[0.3, 0.44], [0.66, 0.42], [0.57, 0.58], [0.38, 0.58]]) g.poly([[x, y + b], [x + 0.03, y - 0.012 + b], [x + 0.035, y + 0.014 + b]], SLL);
}


export function addCh4Art(ART) {

ART.sand_slime = { size: [32, 30], pal: Object.values(SAND), draw: sandSlime };
ART.scorpion_soldier = { size: [48, 50], pal: Object.values(SCORP), draw: scorpionSoldier };
ART.sand_vulture = { size: [54, 44], pal: Object.values(VULT), draw: sandVulture };
ART.gold_beetle = { size: [32, 28], pal: Object.values(BEETLE), draw: goldBeetle };
ART.mirage_flower = { size: [42, 50], pal: Object.values(FLOWER), draw: mirageFlower, fade: [[0.58, 1], [0.8, 0.8], [1, 0.6]] };

ART.moon_ghost = { size: [40, 50], pal: Object.values(GHOST), draw: moonGhost, fade: [[0.55, 1], [1, 0.58]] };

ART.dry_frog = { size: [44, 38], pal: Object.values(FROG), draw: dryFrog };

addPyramidArt(ART);

addSouthArt(ART);

addSeaArt(ART);

addTempleArt(ART);
addCh4BossArt(ART);

addLabArt(ART);
}
