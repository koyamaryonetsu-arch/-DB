


import { spark } from './ch3-draw.js?v=9cac4326539a';
import { POL_PRINTS } from '../../shared/data/jq-puzzles.js?v=9cac4326539a';

const K = '#1a1026', W = '#ffffff';
const P = { p: '#f4ecd4', pd: '#cfc0a0', ink: '#5a4a3a', y: '#f2c14e', yl: '#fff0a8', yd: '#c88a2a', r: '#e04a3a', rd: '#9a2a2a', rl: '#ff9a8a', b: '#3a7ad8', bd: '#24508e', bl: '#8ac0ff', g: '#4ac86a', gd: '#2a8a4a', n: '#a8743a', nd: '#6a4420', nl: '#d4a060', s: '#9aa0b0', sd: '#5a6078', sl: '#d8dce8', v: '#7a4ac8', vl: '#b48aff', vd: '#3a1f6a', o: '#f28a2a', k: '#ff8ab8' };


const kite = (c, cl, cd) => (g, f) => {
const t = f ? 0.05 : -0.05;
g.line([[0.5, 0.62], [0.5 + t, 0.74], [0.5 - t, 0.86], [0.5 + t, 0.98]], P.ink, 1);
for (const [i, y] of [0.72, 0.82, 0.92].entries()) g.poly([[0.38 + (i % 2 ? t : -t), y - 0.03], [0.5, y], [0.38 + (i % 2 ? t : -t), y + 0.04]], cl), g.poly([[0.62 + (i % 2 ? t : -t), y - 0.03], [0.5, y], [0.62 + (i % 2 ? t : -t), y + 0.04]], cl);
g.poly([[0.5, 0.02], [0.92, 0.26], [0.5, 0.64], [0.08, 0.26]], c);
g.poly([[0.5, 0.02], [0.92, 0.26], [0.5, 0.26]], cl);
g.poly([[0.5, 0.64], [0.08, 0.26], [0.5, 0.26]], cd);
g.line([[0.5, 0.02], [0.5, 0.64]], P.ink, 0.8); g.line([[0.08, 0.26], [0.92, 0.26]], P.ink, 0.8);
};

function bigKite(g, f) {
const t = f ? 0.04 : -0.04;
for (const x of [0.3, 0.5, 0.7]) g.line([[x, 0.6], [x + t, 0.74], [x - t, 0.86], [x + t, 0.99]], x === 0.5 ? P.r : P.y, 2);
g.poly([[0.12, 0.06], [0.88, 0.06], [0.94, 0.6], [0.06, 0.6]], P.r);
g.poly([[0.16, 0.1], [0.84, 0.1], [0.89, 0.56], [0.11, 0.56]], P.p);
g.ell(0.5, 0.33, 0.24, 0.2, P.y); g.ell(0.5, 0.32, 0.2, 0.17, P.yl);
g.eye(0.41, 0.3, 0.05, 0); g.eye(0.59, 0.3, 0.05, 0);
g.poly([[0.38, 0.4], [0.62, 0.4], [0.5, 0.47]], P.r);
g.ell(0.32, 0.38, 0.04, 0.03, P.k); g.ell(0.68, 0.38, 0.04, 0.03, P.k);
}

const page = (i) => (g, f) => {
const u = f ? -0.04 : 0;
g.poly([[0.14, 0.12 + u], [0.84, 0.06 + u], [0.9, 0.86 + u], [0.2, 0.92 + u]], P.pd);
g.poly([[0.17, 0.15 + u], [0.81, 0.1 + u], [0.86, 0.83 + u], [0.23, 0.88 + u]], P.p);
if (i === 0) spark(g, 0.52, 0.48 + u, 0.28, P.y, W);
if (i === 1) { g.ell(0.52, 0.48 + u, 0.24, 0.22, P.y); g.ell(0.62, 0.44 + u, 0.2, 0.19, P.p); }
if (i === 2) { for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g.line([[0.52, 0.48 + u], [0.52 + Math.cos(a) * 0.3, 0.48 + u + Math.sin(a) * 0.28]], P.o, 1.4); } g.ell(0.52, 0.48 + u, 0.17, 0.16, P.r); }
};

function zzz(g, f) {
const z = (x, y, s) => { const p = [[x, y], [x + s, y], [x, y + s * 1.05], [x + s, y + s * 1.05]]; g.line(p, K, 4.4); g.line(p, P.bl, 2); };
const u = f ? 0.04 : 0;
z(0.12, 0.5 - u, 0.3); z(0.58, 0.14 + u, 0.24);
}

function dizzy(g, f) {
const o = f ? 0.5 : 0;
for (let i = 0; i < 4; i++) { const a = (i + o) * Math.PI / 2 + 0.4; spark(g, 0.5 + Math.cos(a) * 0.38, 0.5 + Math.sin(a) * 0.3, Math.sin(a) > 0 ? 0.26 : 0.18, P.y, W); }
}

const mirror = (k) => (g, f) => {
g.ell(0.5, 0.86, 0.36, 0.11, P.nd); g.ell(0.5, 0.82, 0.32, 0.1, P.n);
g.rect(0.44, 0.5, 0.12, 0.32, P.yd);
const a = [[0.5 - 0.42 * k, 0.76], [0.5 - 0.3 * k, 0.84], [0.5 + 0.42 * k, 0.16], [0.5 + 0.3 * k, 0.08]];
g.poly(a, P.yd);
g.poly([[0.5 - 0.37 * k, 0.75], [0.5 - 0.31 * k, 0.79], [0.5 + 0.37 * k, 0.17], [0.5 + 0.31 * k, 0.13]], f ? P.sl : P.bl);
g.line([[0.5 - 0.2 * k, 0.6], [0.5 + 0.12 * k, 0.32]], W, 1.2);
};

const beamH = (g, f) => { g.rect(0, 0.36, 1, 0.3, f ? P.yl : P.y); g.rect(0, 0.44, 1, 0.14, W); };
const beamV = (g, f) => { g.rect(0.34, 0, 0.32, 1, f ? P.yl : P.y); g.rect(0.43, 0, 0.14, 1, W); };

function beamLamp(g, f) {
g.ell(0.5, 0.88, 0.34, 0.1, P.sd); g.rect(0.42, 0.56, 0.16, 0.3, P.s);
g.ell(0.5, 0.38, 0.34, 0.28, P.yd); g.ell(0.5, 0.37, 0.28, 0.23, P.y);
spark(g, 0.5, 0.36, f ? 0.26 : 0.2, P.yl, W);
}

const orb = (lit) => (g, f) => {
g.ell(0.5, 0.86, 0.34, 0.11, P.sd); g.ell(0.5, 0.83, 0.28, 0.08, P.s);
const z = lit && f ? 0.04 : 0;
g.ell(0.5 + z, 0.46, 0.34, 0.34, P.vd); g.ell(0.48 + z, 0.44, 0.27, 0.27, lit ? P.v : '#24143e');
g.ell(0.38 + z, 0.32, 0.08, 0.07, lit ? W : P.vl);
if (lit) { g.ell(0.4 + z, 0.48, 0.06, 0.08, P.r); g.ell(0.6 + z, 0.48, 0.06, 0.08, P.r); }
};

const seal = (lit) => (g, f) => {
g.poly([[0.1, 0.62], [0.9, 0.62], [0.98, 0.94], [0.02, 0.94]], P.sd); g.rect(0.08, 0.56, 0.84, 0.1, P.s); g.rect(0.08, 0.56, 0.84, 0.03, P.sl);
if (lit) { g.ell(0.5, 0.4, 0.46, 0.34, f ? '#fff6c8' : P.yl); }
g.poly([[0.5, 0.5], [0.14, 0.42], [0.16, 0.24], [0.5, 0.33]], P.v); g.poly([[0.5, 0.5], [0.86, 0.42], [0.84, 0.24], [0.5, 0.33]], P.vd);
g.poly([[0.5, 0.46], [0.18, 0.38], [0.2, 0.22], [0.5, 0.3]], P.p); g.poly([[0.5, 0.46], [0.82, 0.38], [0.8, 0.22], [0.5, 0.3]], P.pd);
if (lit) spark(g, 0.5, 0.2, f ? 0.16 : 0.12, P.y, W);
else g.line([[0.2, 0.64], [0.36, 0.76], [0.3, 0.9]], K, 1);
};

const candle = (eyes) => (g, f) => {
g.ell(0.5, 0.9, 0.38, 0.09, P.yd); g.ell(0.5, 0.87, 0.32, 0.07, P.y);
g.rect(0.34, 0.44, 0.32, 0.44, P.p); g.rect(0.56, 0.44, 0.1, 0.44, P.pd); g.ell(0.5, 0.44, 0.16, 0.05, P.p); g.ell(0.38, 0.54, 0.05, 0.08, W);
const s = f ? 0.03 : -0.03;
g.poly([[0.36, 0.34], [0.42 + s, 0.16], [0.5 + s, 0.02], [0.6 + s, 0.18], [0.64, 0.34], [0.5, 0.42]], P.o);
g.poly([[0.43, 0.34], [0.5 + s, 0.16], [0.57, 0.34], [0.5, 0.39]], P.yl);
if (eyes && f) { g.ell(0.43, 0.6, 0.045, 0.05, K); g.ell(0.57, 0.6, 0.045, 0.05, K); g.poly([[0.42, 0.7], [0.58, 0.7], [0.5, 0.77]], P.rd); }
};

function boulder(g) {
g.ell(0.5, 0.56, 0.47, 0.42, '#5a564e'); g.ell(0.48, 0.52, 0.44, 0.39, '#8a8478'); g.ell(0.4, 0.38, 0.24, 0.17, '#aaa498');
g.line([[0.58, 0.3], [0.66, 0.5], [0.56, 0.62]], '#3a3632', 1); g.line([[0.3, 0.68], [0.42, 0.78]], '#3a3632', 1);
}
function sunkStone(g, f) {
g.ell(0.5, 0.56, 0.5, 0.42, f ? P.bl : '#5a9ae0'); g.ell(0.5, 0.54, 0.45, 0.36, '#5a564e'); g.ell(0.5, 0.48, 0.42, 0.32, '#8a8478'); g.ell(0.44, 0.4, 0.26, 0.15, '#aaa498');
}

function moleHole(g) {
g.ell(0.5, 0.62, 0.48, 0.32, P.nd); g.ell(0.5, 0.56, 0.44, 0.27, P.n); g.ell(0.5, 0.56, 0.31, 0.17, K);
for (const [x, y] of [[0.12, 0.52], [0.84, 0.7], [0.3, 0.84]]) g.ell(x, y, 0.06, 0.05, P.nl);
}

const thread = (dirs) => (g) => {
const to = { l: [0, 0.5], r: [1, 0.5], u: [0.5, 0], d: [0.5, 1] };
for (const [c, w] of [[P.o, 2.4], [P.yl, 1.4]]) for (const k of dirs) g.line([[0.5, 0.5], to[k]], c, w);
};

const threadCross = (g) => { thread('lr')(g); g.rect(0.34, 0.24, 0.32, 0.52, '#e8c88a'); thread('ud')(g); };

function mound(g) {
g.poly([[0.02, 0.9], [0.24, 0.42], [0.5, 0.2], [0.76, 0.44], [0.98, 0.9]], '#a8844a'); g.poly([[0.06, 0.86], [0.26, 0.42], [0.48, 0.22], [0.6, 0.5], [0.56, 0.86]], '#e8c88a');
g.line([[0.5, 0.24], [0.46, 0.1], [0.58, 0.02]], P.y, 1.6);
}

const ball = (c, cl) => (g) => { g.ell(0.5, 0.5, 0.46, 0.46, c); g.ell(0.36, 0.34, 0.16, 0.14, cl); };
const jackBox = (open) => (g, f) => {
if (open) {
const s = f ? 0.05 : 0;
g.line([[0.5, 0.62], [0.36, 0.54], [0.64, 0.46], [0.36, 0.38], [0.5, 0.3]], P.s, 1.6);
g.ell(0.5, 0.2 + s, 0.2, 0.17, P.p); g.ell(0.5, 0.22 + s, 0.05, 0.05, P.r); g.eye(0.42, 0.17 + s, 0.05, 0); g.eye(0.58, 0.17 + s, 0.05, 0);
g.poly([[0.32, 0.1 + s], [0.5, -0.02 + s], [0.68, 0.1 + s]], P.b);
g.poly([[0.12, 0.62], [0.02, 0.5], [0.16, 0.46], [0.3, 0.62]], P.v);
} else g.rect(0.12, 0.54, 0.76, 0.1, P.vl);
g.rect(0.14, 0.62, 0.72, 0.34, P.v); g.rect(0.14, 0.62, 0.72, 0.05, P.vl); spark(g, 0.5, 0.8, 0.14, P.y, W);
};
const musicNote = (c) => (g, f) => { const u = f ? -0.05 : 0; g.ell(0.32, 0.8 + u, 0.2, 0.14, c); g.rect(0.44, 0.14 + u, 0.1, 0.66, c); g.poly([[0.44, 0.14 + u], [0.86, 0.3 + u], [0.86, 0.46 + u], [0.5, 0.34 + u]], c); };

const box = (c, cd, cl, mark) => (g, f) => {
g.rect(0.06, 0.26, 0.88, 0.68, cd); g.rect(0.08, 0.28, 0.84, 0.62, c); g.poly([[0.06, 0.28], [0.18, 0.12], [0.82, 0.12], [0.94, 0.28]], cl);
g.rect(0.44, 0.12, 0.12, 0.78, P.pd);
mark?.(g, f);
};
const BOX_MARK = {
ice: (g, f) => { g.ell(0.5, 0.58, 0.22, 0.2, P.bl); g.poly([[0.5, 0.42], [0.62, 0.6], [0.5, 0.74], [0.38, 0.6]], W); if (f) { g.ell(0.2, 0.96, 0.05, 0.05, P.bl); g.ell(0.78, 0.95, 0.04, 0.05, P.bl); } },
drum: (g) => { g.ell(0.5, 0.58, 0.26, 0.24, P.p); g.rect(0.36, 0.54, 0.28, 0.18, P.r); g.ell(0.5, 0.54, 0.14, 0.07, P.y); g.line([[0.36, 0.38], [0.48, 0.52]], P.nd, 1.2); g.line([[0.64, 0.38], [0.52, 0.52]], P.nd, 1.2); },
fire: (g) => { g.ell(0.5, 0.58, 0.24, 0.22, P.p); g.poly([[0.38, 0.7], [0.4, 0.52], [0.5, 0.4], [0.6, 0.54], [0.62, 0.7]], P.r); g.line([[0.32, 0.42], [0.68, 0.76]], K, 1.6); },
soft: (g) => { g.ell(0.5, 0.58, 0.24, 0.22, P.p); g.ell(0.44, 0.56, 0.1, 0.1, P.k); g.ell(0.56, 0.56, 0.1, 0.1, P.k); g.poly([[0.36, 0.6], [0.64, 0.6], [0.5, 0.76]], P.k); },
};

function drum(g, f) {
g.ell(0.5, 0.78, 0.42, 0.16, P.rd); g.rect(0.08, 0.38, 0.84, 0.4, P.r); g.ell(0.5, 0.36, 0.42, 0.16, P.nd); g.ell(0.5, 0.34, 0.38, 0.14, P.p);
for (const x of [0.14, 0.38, 0.62, 0.86]) g.ell(x, 0.5, 0.04, 0.04, P.y);
g.line([[0.2, f ? 0.02 : 0.12], [0.44, f ? 0.28 : 0.32]], P.nl, 1.8); g.line([[0.82, f ? 0.12 : 0.02], [0.58, f ? 0.32 : 0.28]], P.nl, 1.8);
}
function fireTube(g) { for (const [x, c] of [[0.12, P.r], [0.4, P.b], [0.68, P.g]]) { g.rect(x, 0.2, 0.2, 0.68, c); g.ell(x + 0.1, 0.2, 0.1, 0.05, K); } g.rect(0.04, 0.68, 0.92, 0.12, P.nd); }
const firework = (c, cl) => (g, f) => {
const r = f ? 0.48 : 0.4;
for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + (f ? 0.13 : 0); const x = 0.5 + Math.cos(a) * r, y = 0.5 + Math.sin(a) * r; g.line([[0.5 + Math.cos(a) * 0.14, 0.5 + Math.sin(a) * 0.14], [x, y]], i % 2 ? c : cl, 1.6); g.ell(x, y, 0.045, 0.045, cl); }
g.ell(0.5, 0.5, 0.08, 0.08, W);
};

const pinwheel = (sp) => (g, f) => {
g.rect(0.46, 0.4, 0.08, 0.58, P.nd); g.ell(0.5, 0.97, 0.2, 0.03, P.gd);
const cx = 0.5, cy = 0.32, R = 0.3, asp = g.w / g.h;
if (sp === 2) { g.ell(cx, cy, R + 0.05, (R + 0.05) * asp, f ? P.sl : W); g.ell(cx, cy, R * 0.8, R * 0.8 * asp, f ? P.bl : P.sl); }
const a0 = sp === 0 ? 0.3 : f ? 0.8 : 0;
[P.r, P.y, P.b, P.g].forEach((c, i) => { const a = a0 + i * Math.PI / 2; const q = (t, r) => [cx + Math.cos(t) * r, cy + Math.sin(t) * r * asp]; g.poly([[cx, cy], q(a, R), q(a + 0.8, R * 0.72)], c); });
g.ell(cx, cy, 0.05, 0.05 * asp, W);
if (sp === 2) for (const y of [0.1, 0.34, 0.54]) g.line([[f ? 0 : 0.06, y], [f ? 0.14 : 0.2, y]], W, 1);
};

const kiteStand = (g) => { g.poly([[0.1, 0.94], [0.44, 0.3], [0.56, 0.3], [0.9, 0.94], [0.78, 0.94], [0.5, 0.42], [0.22, 0.94]], P.nd); g.rect(0.24, 0.66, 0.52, 0.09, P.n); g.ell(0.5, 0.3, 0.2, 0.18, P.n); g.ell(0.5, 0.3, 0.13, 0.12, P.p); g.ell(0.5, 0.3, 0.05, 0.05, P.nd); };
function rainCloud(g, f) {
for (let i = 0; i < 7; i++) { const x = 0.12 + i * 0.125, y = 0.64 + ((i * 37 + (f ? 13 : 0)) % 20) / 70; g.line([[x, y], [x - 0.03, y + 0.1]], P.bl, 1.4); }
g.ell(0.26, 0.4, 0.24, 0.2, '#5a6078'); g.ell(0.74, 0.4, 0.24, 0.19, '#5a6078'); g.ell(0.5, 0.3, 0.3, 0.27, '#5a6078'); g.rect(0.1, 0.4, 0.8, 0.18, '#5a6078');
g.ell(0.3, 0.34, 0.18, 0.14, '#7a8098'); g.ell(0.52, 0.22, 0.22, 0.17, '#7a8098'); g.ell(0.72, 0.34, 0.16, 0.12, '#7a8098');
}
const leaf = (g, f) => { g.ell(0.5, 0.5, 0.44, 0.24, P.gd, f ? 0.6 : -0.4); g.ell(0.46, 0.46, 0.32, 0.15, P.g, f ? 0.6 : -0.4); };

function fence(g) { for (const x of [0.06, 0.29, 0.52, 0.75]) { g.poly([[x, 0.94], [x, 0.26], [x + 0.09, 0.1], [x + 0.18, 0.26], [x + 0.18, 0.94]], P.nd); g.poly([[x + 0.02, 0.92], [x + 0.02, 0.28], [x + 0.09, 0.15], [x + 0.13, 0.28], [x + 0.13, 0.92]], P.nl); } g.rect(0.02, 0.36, 0.96, 0.1, P.n); g.rect(0.02, 0.68, 0.96, 0.1, P.n); }
const sword = (lit) => (g, f) => {
g.poly([[0.16, 0.98], [0.24, 0.88], [0.76, 0.88], [0.84, 0.98]], P.nd);
if (lit) { const k = f ? 0.05 : 0; g.poly([[0.5, 0], [0.74 + k, 0.2], [0.7 + k, 0.7], [0.3 - k, 0.7], [0.26 - k, 0.2]], '#c8ecff'); }
g.poly([[0.5, 0.03], [0.62, 0.15], [0.62, 0.68], [0.38, 0.68], [0.38, 0.15]], lit ? P.b : P.s); g.poly([[0.5, 0.07], [0.5, 0.67], [0.41, 0.67], [0.41, 0.17]], lit ? P.bl : '#c8ccd4'); g.line([[0.5, 0.1], [0.5, 0.66]], W, 1);
g.rect(0.18, 0.67, 0.64, 0.06, P.yd); g.rect(0.22, 0.675, 0.56, 0.03, P.y); g.rect(0.43, 0.73, 0.14, 0.15, P.r); g.line([[0.43, 0.8], [0.57, 0.8]], P.rd, 1);
};
function whiteFlowers(g, f) { for (const [x, y] of [[0.2, 0.62], [0.42, 0.4], [0.62, 0.62], [0.8, 0.44], [0.34, 0.8], [0.72, 0.82]]) { g.line([[x, y], [0.5, 1]], P.gd, 1.2); for (let i = 0; i < 5; i++) { const a = i * 1.257 + (f ? 0.2 : 0); g.ell(x + Math.cos(a) * 0.075, y + Math.sin(a) * 0.075, 0.055, 0.055, W); } g.ell(x, y, 0.045, 0.045, P.y); } }
const gem = (c, cl) => (g, f) => { g.poly([[0.24, 0.24], [0.76, 0.24], [0.96, 0.46], [0.5, 0.94], [0.04, 0.46]], c); g.poly([[0.32, 0.28], [0.52, 0.28], [0.4, 0.46], [0.16, 0.46]], cl); if (f) spark(g, 0.72, 0.24, 0.2, W, W); };

const lamp = (c, cl, on) => (g, f) => { if (on) g.ell(0.5, 0.46, 0.48, 0.44, f ? cl : c); g.ell(0.5, 0.46, 0.34, 0.32, on ? c : P.sd); g.ell(0.5, 0.46, 0.27, 0.25, on ? cl : '#3a3f52'); g.ell(0.4, 0.36, 0.08, 0.07, on ? W : P.s); g.rect(0.4, 0.78, 0.2, 0.16, P.nd); };

const DIGIT = { 1: [[[0.3, 0.2], [0.5, 0.05], [0.5, 0.95]]], 2: [[[0.2, 0.2], [0.5, 0.05], [0.8, 0.25], [0.2, 0.95], [0.85, 0.95]]], 3: [[[0.2, 0.08], [0.8, 0.08], [0.45, 0.42], [0.8, 0.68], [0.5, 0.95], [0.18, 0.85]]], 4: [[[0.65, 0.95], [0.65, 0.05], [0.15, 0.68], [0.9, 0.68]]] };
const lampPanel = (on) => (g, f) => {
g.rect(0, 0, 1, 1, '#3a3f52'); g.rect(0.02, 0.05, 0.96, 0.9, '#24143e');
on.forEach((v, i) => {
const X = (x) => 0.03 + (i + x) * 0.235, x0 = 0.03 + i * 0.235;
const sub = (fn) => fn({ ell: (x, y, rx, ry, c) => g.ell(X(x), 0.06 + y * 0.6, rx * 0.235, ry * 0.6, c), rect: (x, y, w, h, c) => g.rect(X(x), 0.06 + y * 0.6, w * 0.235, h * 0.6, c) }, f);
sub(lamp(P.y, P.yl, !!v));
for (const pts of DIGIT[i + 1]) g.line(pts.map(([x, y]) => [x0 + 0.085 + x * 0.065, 0.68 + y * 0.22]), W, 1.4);
});
};

const cauldron = (glow) => (g, f) => {
if (glow) g.ell(0.5, 0.3, 0.46, 0.3, f ? '#c8f8ff' : '#8ae8f0');
g.ell(0.5, 0.62, 0.44, 0.34, K); g.ell(0.5, 0.6, 0.4, 0.31, '#3a3f52'); g.ell(0.3, 0.6, 0.07, 0.14, '#6a7088');
g.ell(0.5, 0.36, 0.42, 0.14, '#5a6078'); g.ell(0.5, 0.36, 0.34, 0.1, glow ? '#4ad8e8' : K);
if (glow) { g.ell(0.38, 0.34, 0.09, 0.05, P.p); g.ell(0.6, 0.37, 0.1, 0.05, P.o); spark(g, 0.52, f ? 0.12 : 0.18, 0.1, W, W); }
g.rect(0.2, 0.9, 0.1, 0.09, K); g.rect(0.7, 0.9, 0.1, 0.09, K);
};

function cartFull(g) {
g.ell(0.28, 0.36, 0.17, 0.15, P.o); g.ell(0.52, 0.3, 0.19, 0.17, P.o); g.ell(0.74, 0.37, 0.16, 0.14, P.o); g.line([[0.52, 0.16], [0.52, 0.08]], P.gd, 2); g.line([[0.28, 0.24], [0.26, 0.17]], P.gd, 2);
for (const x of [0.4, 0.64]) g.line([[x, 0.4], [x + 0.03, 0.12]], P.y, 1.6);
g.poly([[0.04, 0.42], [0.96, 0.42], [0.86, 0.8], [0.14, 0.8]], P.sd); g.rect(0.04, 0.42, 0.92, 0.08, P.s); g.rect(0.2, 0.54, 0.6, 0.06, P.s);
for (const x of [0.28, 0.72]) { g.ell(x, 0.86, 0.12, 0.12, K); g.ell(x, 0.86, 0.06, 0.06, P.s); }
}

const rails = (g) => { for (let i = 0; i < 9; i++) g.rect(0.02 + i * 0.111, 0.1, 0.05, 0.86, P.nd); g.rect(0, 0.2, 1, 0.13, P.s); g.rect(0, 0.2, 1, 0.05, '#c8ccd4'); g.rect(0, 0.7, 1, 0.13, P.s); g.rect(0, 0.7, 1, 0.05, '#c8ccd4'); };
const trackMap = (here) => (g, f) => {
g.rect(0, 0, 1, 1, P.pd); g.rect(0.012, 0.024, 0.976, 0.952, P.p);

for (const y of [0.05, 0.1]) g.line([[0.24, y], [0.29, y + 0.03], [0.34, y], [0.39, y + 0.03], [0.44, y]], P.b, 1.4);
g.poly([[0.24, 0.95], [0.34, 0.6], [0.45, 0.95]], P.gd); g.poly([[0.28, 0.95], [0.34, 0.68], [0.39, 0.95]], P.g);
const J = [[0.2, 0.55], [0.46, 0.3], [0.7, 0.24]];
const ln = (pts) => { g.line(pts, P.ink, 2.6); g.line(pts, '#c8ccd4', 0.9); };
ln([[0.06, 0.55], J[0]]); ln([J[0], [0.27, 0.24], [0.4, 0.24], J[1]]); ln([J[0], [0.27, 0.8], [0.34, 0.64], [0.4, 0.8], [0.46, 0.93], [0.83, 0.93]]);
ln([J[1], [0.53, 0.18], [0.64, 0.18], J[2]]); ln([J[1], [0.53, 0.6], [0.72, 0.6], [0.77, 0.84], [0.84, 0.84]]);
ln([J[2], [0.77, 0.1], [0.95, 0.1], [0.95, 0.66]]); ln([J[2], [0.77, 0.44], [0.88, 0.44], [0.9, 0.62]]);
g.ell(0.585, 0.2, 0.065, 0.15, P.sd); g.rect(0.52, 0.2, 0.13, 0.12, P.sd); g.ell(0.585, 0.22, 0.04, 0.1, K); g.rect(0.545, 0.22, 0.08, 0.1, K);
for (const y of [0.74, 0.8]) g.line([[0.52, y], [0.57, y + 0.03], [0.62, y], [0.67, y + 0.03], [0.72, y]], P.b, 1.4);
g.rect(0.54, 0.56, 0.13, 0.06, P.n); for (const x of [0.55, 0.65]) g.rect(x, 0.56, 0.015, 0.18, P.nd);
g.poly([[0.82, 0.74], [0.9, 0.62], [0.98, 0.74]], P.r); g.rect(0.84, 0.74, 0.12, 0.2, P.nl); g.rect(0.88, 0.8, 0.04, 0.14, P.nd);
g.rect(0.02, 0.42, 0.05, 0.12, P.gd); g.rect(0.02, 0.4, 0.05, 0.04, P.y);
J.forEach(([x, y], i) => { const on = here === i + 1; g.ell(x, y, on ? 0.034 : 0.022, on ? 0.066 : 0.044, on && f ? P.y : P.r); });
const [cx, cy] = here === 0 ? [0.1, 0.5] : here === 4 ? [0.8, 0.8] : [J[here - 1][0] - 0.055, J[here - 1][1] - 0.02];
g.poly([[cx - 0.04, cy - 0.06], [cx + 0.04, cy - 0.06], [cx + 0.028, cy + 0.05], [cx - 0.028, cy + 0.05]], P.sd); g.ell(cx, cy - 0.08, 0.03, 0.05, P.o); g.ell(cx - 0.018, cy + 0.06, 0.011, 0.024, K); g.ell(cx + 0.018, cy + 0.06, 0.011, 0.024, K);
};

const baseball = (g, f) => { g.ell(0.5, 0.5, 0.46, 0.46, W); g.line([[0.3, 0.12], [0.4, 0.5], [0.3, 0.88]], P.r, 1); if (f) g.line([[0.7, 0.12], [0.6, 0.5], [0.7, 0.88]], P.r, 1); };
const bunting = (g, f) => { g.line([[0, 0.16], [0.5, 0.34], [1, 0.16]], P.ink, 1.2); [P.r, P.y, P.b, P.g, P.k].forEach((c, i) => { const x = 0.06 + i * 0.19, y = 0.2 + (i === 2 ? 0.13 : i % 4 ? 0.08 : 0); g.poly([[x, y], [x + 0.13, y], [x + 0.065 + (f ? 0.02 : 0), y + 0.42]], c); }); };

const print = (sole, l, r) => (g) => {
const one = (x, y, deep) => {
const c = deep ? '#4a3018' : '#a8844a';
if (sole === 'cat') { g.ell(x, y, 0.08, 0.07, c); for (const d of [-0.09, -0.03, 0.03, 0.09]) g.ell(x + d, y - 0.1, 0.028, 0.035, c); return; }
if (deep) { g.ell(x, y, 0.15, 0.21, P.nl); g.ell(x, y + 0.27, 0.12, 0.1, P.nl); }
g.ell(x, y, 0.11, 0.17, c); g.ell(x, y + 0.26, 0.085, 0.07, c);
if (sole === 'bare') for (const d of [-0.09, -0.045, 0, 0.045, 0.09]) g.ell(x + d, y - 0.2, 0.025, 0.035, c);
if (sole === 'zig') for (const d of [-0.1, -0.02, 0.06]) g.line([[x - 0.09, y + d], [x - 0.03, y + d + 0.05], [x + 0.03, y + d], [x + 0.09, y + d + 0.05]], P.p, 0.9);
};
if (sole === 'cat') { one(0.28, 0.3); one(0.7, 0.24); one(0.3, 0.74); one(0.72, 0.68); return; }
one(0.28, 0.5, l); one(0.7, 0.28, r);
};

const PRINT_ARGS = { zl: ['zig', 1, 0], zr: ['zig', 0, 1], zz: ['zig', 0, 0], zd: ['zig', 1, 1], fl: ['flat', 1, 0], ba: ['bare', 0, 0], ca: ['cat', 0, 0] };
const printRow = (ids) => (g) => {
g.rect(0, 0, 1, 1, '#e8c88a');
ids.forEach((id, i) => {
const X = (x) => (i + 0.04 + x * 0.92) / 3, Y = (y) => 0.03 + y * 0.9;
print(...PRINT_ARGS[id])({ ell: (x, y, rx, ry, c) => g.ell(X(x), Y(y), rx * 0.92 / 3, ry * 0.9, c), line: (pts, c, w) => g.line(pts.map(([x, y]) => [X(x), Y(y)]), c, w * 1.3) });
});
for (const x of [1 / 3, 2 / 3]) g.line([[x, 0.02], [x, 0.98]], P.nd, 1);
};
const laundry = (clean) => (g, f) => { const s = f ? 0.03 : 0; g.rect(0.03, 0.06, 0.05, 0.92, P.nd); g.rect(0.92, 0.06, 0.05, 0.92, P.nd); g.line([[0.05, 0.14], [0.95, 0.14]], P.ink, 1); for (const [x, c] of [[0.13, P.sl], [0.39, P.bl], [0.65, P.k]]) { g.poly([[x, 0.14], [x + 0.22, 0.14], [x + 0.22 + s, 0.7], [x + s, 0.7]], clean ? c : P.sd); if (!clean) { g.ell(x + 0.1, 0.36, 0.09, 0.1, K); g.ell(x + 0.15, 0.56, 0.06, 0.07, K); } } if (clean && f) spark(g, 0.5, 0.3, 0.1, W, W); };
function puppet(g, f) {
const s = f ? 0.03 : -0.03;
g.line([[0.3, 0], [0.24, 0.56 + s]], P.y, 0.8); g.line([[0.7, 0], [0.76, 0.56 - s]], P.y, 0.8); g.line([[0.5, 0], [0.5, 0.1]], P.y, 0.8);
g.ell(0.5, 0.26, 0.2, 0.17, P.p); g.poly([[0.28, 0.18], [0.5, 0.02], [0.72, 0.18]], P.r); g.ell(0.42, 0.27, 0.03, 0.04, K); g.ell(0.58, 0.27, 0.03, 0.04, K); g.ell(0.36, 0.33, 0.035, 0.03, P.k); g.ell(0.64, 0.33, 0.035, 0.03, P.k); g.line([[0.45, 0.34], [0.55, 0.34]], P.rd, 1);
g.poly([[0.34, 0.42], [0.66, 0.42], [0.72, 0.74], [0.28, 0.74]], P.b); g.line([[0.36, 0.46], [0.22, 0.58 + s]], P.p, 2.2); g.line([[0.64, 0.46], [0.78, 0.58 - s]], P.p, 2.2); g.rect(0.36, 0.74, 0.1, 0.2, P.nd); g.rect(0.54, 0.74, 0.1, 0.2, P.nd); g.rect(0.48, 0.44, 0.04, 0.26, P.y);
}

const smoke = (g, f) => { const k = f ? 0.05 : 0; for (const [x, y, r] of [[0.3, 0.6, 0.24], [0.66, 0.56, 0.26], [0.48, 0.34, 0.24]]) g.ell(x, y - k, r, r, '#c8ccd4'); for (const [x, y, r] of [[0.28, 0.54, 0.14], [0.62, 0.48, 0.16], [0.46, 0.28, 0.14]]) g.ell(x, y - k, r, r, W); };
const splash = (g, f) => { const k = f ? 0.08 : 0; g.ell(0.5, 0.86, 0.46, 0.12, P.b); g.ell(0.5, 0.84, 0.36, 0.08, P.bl); for (const [x, y] of [[0.2, 0.44], [0.4, 0.22], [0.6, 0.18], [0.8, 0.42]]) { g.poly([[x - 0.06, 0.82], [x, y - k], [x + 0.06, 0.82]], P.bl); g.ell(x, y - k - 0.06, 0.05, 0.06, W); } };


function fenceBroken(g) {
g.ell(0.5, 0.92, 0.48, 0.07, '#c8ccd4');
for (const [x, h] of [[0.06, 0.5], [0.75, 0.62]]) { g.poly([[x, 0.94], [x, h + 0.08], [x + 0.06, h], [x + 0.1, h + 0.1], [x + 0.14, h - 0.02], [x + 0.18, h + 0.1], [x + 0.18, 0.94]], P.nd); g.poly([[x + 0.02, 0.92], [x + 0.02, h + 0.12], [x + 0.13, h + 0.12], [x + 0.13, 0.92]], P.nl); }
g.line([[0.16, 0.56], [0.46, 0.86]], P.nd, 4); g.line([[0.17, 0.54], [0.45, 0.82]], P.n, 2.4);
g.line([[0.36, 0.9], [0.72, 0.66]], P.nd, 4); g.line([[0.37, 0.88], [0.7, 0.66]], P.nl, 2.2);
g.poly([[0.42, 0.98], [0.5, 0.7], [0.58, 0.72], [0.56, 0.98]], P.nd); g.poly([[0.45, 0.96], [0.51, 0.76], [0.54, 0.96]], P.n);
}
function nest(g) {
g.ell(0.5, 0.62, 0.49, 0.36, P.nd); g.ell(0.5, 0.58, 0.45, 0.32, P.nl); g.ell(0.5, 0.6, 0.32, 0.2, P.n); g.ell(0.5, 0.63, 0.26, 0.14, W); g.ell(0.44, 0.66, 0.16, 0.08, '#c8ccd4');
for (let k = 0; k < 14; k++) { const a = k * Math.PI / 7; g.line([[0.5 + Math.cos(a) * 0.34, 0.58 + Math.sin(a) * 0.23], [0.5 + Math.cos(a + 0.28) * 0.48, 0.58 + Math.sin(a + 0.28) * 0.34]], k % 2 ? P.nd : P.yl, 1.2); }
}
function trunk(g) {
g.rect(0.04, 0.34, 0.92, 0.6, P.nd); g.rect(0.08, 0.4, 0.84, 0.5, P.n); g.poly([[0.04, 0.36], [0.12, 0.1], [0.88, 0.1], [0.96, 0.36]], P.nd); g.poly([[0.1, 0.33], [0.16, 0.15], [0.84, 0.15], [0.9, 0.33]], P.nl);
for (const x of [0.2, 0.72]) g.rect(x, 0.12, 0.08, 0.8, P.sd); g.rect(0.44, 0.34, 0.12, 0.2, P.yd); g.rect(0.47, 0.38, 0.06, 0.08, K); g.line([[0.1, 0.66], [0.9, 0.66]], P.nd, 1);
}
function woodDoor(g) {
g.rect(0.02, 0.02, 0.96, 0.97, P.sd); g.rect(0.1, 0.07, 0.8, 0.92, P.nd); g.rect(0.14, 0.1, 0.72, 0.88, P.n);
for (const x of [0.32, 0.5, 0.68]) g.line([[x, 0.1], [x, 0.98]], P.nd, 1); for (const y of [0.22, 0.72]) g.rect(0.14, y, 0.72, 0.07, P.s); g.ell(0.76, 0.54, 0.06, 0.045, P.y);
}
function bench(g) {
g.rect(0.04, 0.2, 0.92, 0.14, P.nl); g.rect(0.04, 0.4, 0.92, 0.1, P.n); g.rect(0.02, 0.56, 0.96, 0.16, P.nl); g.rect(0.02, 0.7, 0.96, 0.06, P.nd);
for (const x of [0.1, 0.82]) { g.rect(x, 0.12, 0.08, 0.84, P.nd); }
g.poly([[0.42, 0.5], [0.64, 0.46], [0.7, 0.62], [0.47, 0.66]], P.r); g.poly([[0.45, 0.52], [0.62, 0.49], [0.66, 0.6], [0.49, 0.63]], P.yl);
}
function homeBase(g) {
g.ell(0.5, 0.66, 0.49, 0.32, P.nl); g.poly([[0.24, 0.44], [0.76, 0.44], [0.76, 0.66], [0.5, 0.88], [0.24, 0.66]], '#8a8478'); g.poly([[0.27, 0.46], [0.73, 0.46], [0.73, 0.63], [0.5, 0.82], [0.27, 0.63]], W);
g.line([[0.86, 0.8], [0.64, 0.12]], P.nd, 3.6); g.line([[0.85, 0.76], [0.65, 0.16]], P.nl, 2); g.line([[0.88, 0.84], [0.82, 0.64]], P.r, 2.2);
}
function lampOff(g, f) {
g.ell(0.5, 0.94, 0.3, 0.05, P.sd); g.rect(0.42, 0.48, 0.16, 0.44, P.s); g.rect(0.46, 0.48, 0.05, 0.44, '#c8ccd4'); g.poly([[0.12, 0.34], [0.88, 0.34], [0.72, 0.54], [0.28, 0.54]], P.sd); g.ell(0.5, 0.34, 0.38, 0.07, P.s); g.ell(0.5, 0.34, 0.3, 0.045, K);
g.line([[0.5, 0.28], [0.5 + (f ? 0.05 : -0.05), 0.18], [0.5, 0.08]], '#aaa498', 1.4);
}
function watchDeck(g) {
for (const x of [0.1, 0.78]) g.rect(x, 0.4, 0.1, 0.58, P.nd); g.line([[0.16, 0.92], [0.84, 0.56]], P.nd, 1.6); g.line([[0.84, 0.92], [0.16, 0.56]], P.nd, 1.6);
g.rect(0.4, 0.46, 0.05, 0.52, P.nl); g.rect(0.57, 0.46, 0.05, 0.52, P.nl); for (const y of [0.56, 0.68, 0.8, 0.92]) g.rect(0.4, y, 0.22, 0.035, P.nl);
g.rect(0.02, 0.38, 0.96, 0.09, P.nl); g.rect(0.02, 0.45, 0.96, 0.03, P.nd); for (const x of [0.05, 0.88]) g.rect(x, 0.22, 0.06, 0.18, P.n); g.rect(0.05, 0.22, 0.28, 0.04, P.n);
g.line([[0.6, 0.38], [0.56, 0.24]], P.sd, 2); g.line([[0.6, 0.38], [0.68, 0.24]], P.sd, 2); g.line([[0.46, 0.26], [0.84, 0.08]], P.bd, 4.4); g.line([[0.48, 0.25], [0.82, 0.09]], P.bl, 2); g.ell(0.85, 0.075, 0.05, 0.05, P.yl);
}
function dollPile(g) {
const doll = (x, y, c, h) => { g.poly([[x - 0.09, y], [x + 0.09, y], [x + 0.12, y + 0.24], [x - 0.12, y + 0.24]], c); g.ell(x, y - 0.07, 0.09, 0.12, P.p); g.poly([[x - 0.1, y - 0.12], [x, y - 0.26], [x + 0.1, y - 0.12]], h); g.ell(x - 0.035, y - 0.06, 0.015, 0.025, K); g.ell(x + 0.035, y - 0.06, 0.015, 0.025, K); };
g.ell(0.5, 0.9, 0.48, 0.09, P.sd);
doll(0.36, 0.4, P.g, P.y); doll(0.62, 0.36, P.k, P.b); doll(0.5, 0.26, P.r, P.y); doll(0.2, 0.66, P.b, P.r); doll(0.42, 0.64, P.y, P.gd); doll(0.62, 0.66, P.r, P.bd); doll(0.82, 0.68, P.g, P.r);
}
function crates(g) {
for (const [x, y] of [[0.03, 0.5], [0.5, 0.5], [0.27, 0.06]]) { g.rect(x, y, 0.46, 0.46, P.nd); g.rect(x + 0.04, y + 0.04, 0.38, 0.38, P.n); g.rect(x + 0.04, y + 0.04, 0.38, 0.07, P.nl); g.line([[x + 0.06, y + 0.38], [x + 0.4, y + 0.14]], P.nd, 1.6); }
}
const papers = (g) => { for (const [x, y, a] of [[0.2, 0.3, 0.06], [0.56, 0.2, -0.05], [0.78, 0.56, 0.05], [0.36, 0.7, -0.06]]) { g.poly([[x - 0.14, y - 0.13 + a], [x + 0.12, y - 0.15 - a], [x + 0.15, y + 0.13 - a], [x - 0.12, y + 0.16 + a]], P.pd); g.poly([[x - 0.12, y - 0.1 + a], [x + 0.1, y - 0.12 - a], [x + 0.12, y + 0.1 - a], [x - 0.1, y + 0.13 + a]], P.p); for (const d of [-0.04, 0.03]) g.line([[x - 0.07, y + d + a], [x + 0.07, y + d - a]], P.ink, 0.8); } };

const PAL = [...new Set([...Object.values(P), K, W, '#24143e', '#fff6c8', '#5a564e', '#8a8478', '#aaa498', '#3a3632', '#5a9ae0', '#e8c88a', '#a8844a', '#c8ccd4', '#c8ecff', '#3a3f52', '#6a7088', '#c8f8ff', '#8ae8f0', '#4ad8e8', '#7a8098', '#4a3018', '#d8b47a'])];

export function addJqArt(ART) {
const add = (id, w, h, draw, big = 0) => { ART[`jq_${id}`] = { size: [w, h], field: Math.max(w, h), pal: PAL, draw, ...(big ? { npc: big } : {}) }; };
add('kite_r', 16, 26, kite(P.r, P.rl, P.rd)); add('kite_b', 16, 26, kite(P.b, P.bl, P.bd)); add('kite_y', 16, 26, kite(P.y, P.yl, P.yd)); add('kite_g', 16, 26, kite(P.g, '#c8f8ff', P.gd));
add('kite_big', 34, 44, bigKite);
['page_star', 'page_moon', 'page_sun'].forEach((id, i) => add(id, 14, 16, page(i)));
add('mirror_a', 18, 20, mirror(1)); add('mirror_b', 18, 20, mirror(-1)); add('beam_h', 16, 12, beamH); add('beam_v', 12, 16, beamV); add('beam_lamp', 18, 22, beamLamp);
add('orb', 18, 20, orb(false)); add('orb_lit', 18, 20, orb(true)); add('seal', 30, 26, seal(false)); add('seal_lit', 30, 26, seal(true));
add('candle', 14, 22, candle(false)); add('candle_x', 14, 22, candle(true));
add('boulder', 17, 17, boulder); add('sunk', 16, 14, sunkStone); add('hole', 18, 14, moleHole);
for (const d of ['lr', 'ud', 'lu', 'ld', 'ru', 'rd', 'l', 'r', 'u', 'd']) add(`thread_${d}`, 16, 16, thread(d));
add('thread_x', 16, 16, threadCross); add('mound', 20, 16, mound);
add('ball_r', 8, 8, ball(P.r, P.rl)); add('ball_y', 8, 8, ball(P.y, P.yl)); add('ball_b', 8, 8, ball(P.b, P.bl));
add('jack', 16, 20, jackBox(false)); add('jack_open', 18, 30, jackBox(true)); add('note_y', 10, 14, musicNote(P.y)); add('note_k', 10, 14, musicNote(P.k)); add('note_b', 10, 14, musicNote(P.bl)); add('zzz', 15, 13, zzz); add('dizzy', 28, 18, dizzy);
add('box', 17, 16, box(P.n, P.nd, P.nl)); add('box_ice', 17, 16, box(P.b, P.bd, P.bl, BOX_MARK.ice)); add('box_drum', 17, 16, box(P.n, P.nd, P.nl, BOX_MARK.drum)); add('box_fire', 17, 16, box(P.r, P.rd, P.rl, BOX_MARK.fire)); add('box_soft', 17, 16, box(P.g, P.gd, P.yl, BOX_MARK.soft));
add('drum', 20, 20, drum); add('tube', 18, 16, fireTube); add('fw_r', 40, 40, firework(P.r, P.yl)); add('fw_b', 40, 40, firework(P.b, P.bl)); add('fw_y', 40, 40, firework(P.y, P.k));
add('pin_0', 16, 28, pinwheel(0)); add('pin_1', 16, 28, pinwheel(1)); add('pin_2', 16, 28, pinwheel(2));
add('stand', 18, 20, kiteStand); add('rain', 52, 36, rainCloud); add('leaf', 9, 7, leaf);
add('fence', 28, 20, fence); add('sword', 14, 28, sword(false)); add('sword_lit', 16, 30, sword(true)); add('flowers', 20, 16, whiteFlowers); add('gem', 12, 12, gem(P.b, P.bl)); add('gold', 12, 12, gem(P.y, P.yl));
add('lamp_0', 12, 14, lamp(P.y, P.yl, false)); add('lamp_1', 12, 14, lamp(P.y, P.yl, true));
[['r', P.r, P.rl], ['b', P.b, P.bl], ['y', P.y, P.yl], ['g', P.gd, P.g]].forEach(([k, c, cl]) => { add(`light_${k}`, 16, 18, lamp(c, cl, true)); });
add('light_0', 16, 18, lamp(P.y, P.yl, false));
add('pot', 32, 28, cauldron(false)); add('pot_lit', 34, 32, cauldron(true)); add('cart', 24, 24, cartFull); add('baseball', 7, 7, baseball); add('bunting', 34, 16, bunting);
POL_PRINTS.forEach((ids, i) => add(`prints_${i}`, 102, 38, printRow(ids)));
add('wash_0', 34, 26, laundry(false)); add('wash_1', 34, 26, laundry(true)); add('puppet', 16, 24, puppet); add('smoke', 22, 20, smoke); add('splash', 26, 26, splash);
add('fence_broken', 28, 20, fenceBroken); add('nest', 40, 22, nest); add('trunk', 22, 17, trunk); add('door', 20, 24, woodDoor); add('bench', 28, 18, bench); add('base', 26, 20, homeBase);
add('lamp_off', 22, 26, lampOff); add('deck', 28, 34, watchDeck); add('dolls', 34, 26, dollPile); add('papers', 28, 18, papers); add('crates', 28, 28, crates);
for (let n = 0; n < 16; n++) { const on = [8, 4, 2, 1].map((b) => (n & b ? 1 : 0)); add(`panel_${on.join('')}`, 92, 36, lampPanel(on)); }
add('rails', 48, 12, rails); for (const i of [0, 1, 2, 3, 4]) add(`track_${i}`, 108, 54, trackMap(i));
}
