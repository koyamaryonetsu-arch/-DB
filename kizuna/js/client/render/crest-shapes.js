















function q(p0, c, p1, n = 6) {
const out = [];
for (let i = 1; i <= n; i++) {
const t = i / n, u = 1 - t;
out.push([u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1]]);
}
return out;
}

export const mirror = (pts) => pts.map(([a, b]) => [-a, b]);

const both = (half) => [...half, ...mirror(half.slice(1, -1)).reverse()];


const D_GEM = [[0, -0.62], [0.2, -0.04], [0, 0.98], [-0.2, -0.04]];
const D_GEM_IN = [[0, -0.38], [0.1, -0.03], [0, 0.66], [-0.1, -0.03]];

const D_HORN = [[0.07, -0.28], ...q([0.07, -0.28], [0.9, -0.36], [0.64, -1.02], 8), ...q([0.64, -1.02], [0.6, -0.52], [0.11, -0.5], 6)];

const D_HORN_IN = [[0.16, -0.36], ...q([0.16, -0.36], [0.74, -0.4], [0.62, -0.88], 5), ...q([0.62, -0.88], [0.56, -0.52], [0.18, -0.44], 4)];

const D_WING = [[0.17, -0.13], [0.6, -0.2], [1.0, -0.04], [0.66, 0.08], [0.84, 0.28], [0.19, 0.24]];

const D_BARB = [[0.1, 0.38], ...q([0.1, 0.38], [0.38, 0.44], [0.42, 0.8], 5), ...q([0.42, 0.8], [0.26, 0.58], [0.06, 0.58], 4)];
export const DRAGON_PARTS = {
gem: D_GEM, gemIn: D_GEM_IN,
horns: [D_HORN, mirror(D_HORN)], hornsIn: [D_HORN_IN, mirror(D_HORN_IN)],
wings: [D_WING, mirror(D_WING)], barbs: [D_BARB, mirror(D_BARB)],
};



const R_WING = [[0.13, -0.2], ...q([0.13, -0.2], [0.24, -0.5], [0.42, -0.99], 4), [0.5, -0.66], [0.7, -0.95], [0.72, -0.58], [0.94, -0.8], [0.88, -0.42], [1.04, -0.5], [0.86, -0.18], [0.5, -0.06], [0.2, 0.04]];

const R_VEIN = [[[0.24, -0.16], [0.42, -0.86]], [[0.32, -0.12], [0.66, -0.82]], [[0.42, -0.09], [0.88, -0.68]], [[0.52, -0.08], [0.96, -0.42]]];

const R_LOW = [[0.16, 0.12], [0.6, 0.2], [0.46, 0.3], [0.58, 0.42], [0.17, 0.36]];

const R_BODY = both([[0, -0.54], [0.15, -0.42], ...q([0.15, -0.42], [0.25, -0.1], [0.16, 0.34], 5), [0, 0.5]]);

const R_TAIL_C = [[0, 0.34], [0.11, 0.66], [0, 1.0], [-0.11, 0.66]];
const R_TAIL_S = [[0.05, 0.38], [0.3, 0.56], [0.42, 0.92], [0.17, 0.72], [0.02, 0.52]];

const R_PLUME = [[-0.1, -0.74], [-0.09, -0.9], [-0.03, -0.8], [0, -0.96], [0.03, -0.8], [0.09, -0.9], [0.1, -0.74]];
const R_BEAK = [[-0.055, -0.6], [0.055, -0.6], [0, -0.47]];
export const ROTO_HEAD = { x: 0, y: -0.66, r: 0.13 };
export const ROTO_GEM = { x: 0, y: -0.12, r: 0.1 };
export const ROTO_PARTS = {
wings: [R_WING, mirror(R_WING)], veins: [...R_VEIN, ...R_VEIN.map(mirror)], low: [R_LOW, mirror(R_LOW)],
body: R_BODY, tail: [R_TAIL_C, R_TAIL_S, mirror(R_TAIL_S)], plume: R_PLUME, beak: R_BEAK,
};

export const ROTO_SIL = both([
[0, -0.97], [0.08, -0.8], [0.15, -0.68], [0.13, -0.52], [0.17, -0.36], [0.28, -0.62], [0.42, -0.99], [0.5, -0.66], [0.7, -0.95], [0.72, -0.58],
[0.94, -0.8], [0.88, -0.42], [1.04, -0.5], [0.86, -0.18], [0.5, -0.06], [0.22, 0.06], [0.58, 0.2], [0.44, 0.3], [0.56, 0.42], [0.2, 0.36],
[0.42, 0.92], [0.13, 0.7], [0, 1.0],
]);


function poly(x, pts) {
x.beginPath();
x.moveTo(pts[0][0], pts[0][1]);
for (let i = 1; i < pts.length; i++) x.lineTo(pts[i][0], pts[i][1]);
x.closePath();
}
function fill(x, pts, color, a, edge, lw) {
x.globalAlpha = Math.max(0, Math.min(1, a));
x.fillStyle = color;
poly(x, pts);
x.fill();
if (edge && lw > 0) {
x.lineJoin = 'round';
x.lineWidth = lw;
x.strokeStyle = edge;
x.stroke();
}
}
function dot(x, cx, cy, r, color, a) {
x.globalAlpha = Math.max(0, Math.min(1, a));
x.fillStyle = color;
x.beginPath();
x.arc(cx, cy, r, 0, Math.PI * 2);
x.fill();
}



export function drawDragonCrest(x, o = {}) {
const a = o.a ?? 1, col = o.fill || '#5ad0ff', core = o.core || '#ffffff', edge = o.simple ? null : o.edge || '#0a2a5a', lw = o.lw ?? 0.09;
const P = DRAGON_PARTS;
const prev = x.globalCompositeOperation;
for (const pts of [...P.horns, ...P.wings, ...(o.simple ? [] : P.barbs), P.gem]) fill(x, pts, col, a, edge, lw);

if (o.glow !== false) x.globalCompositeOperation = 'lighter';
if (!o.simple) for (const pts of P.hornsIn) fill(x, pts, core, a * 0.5);
x.globalCompositeOperation = prev;
fill(x, P.gemIn, o.gem || core, a);
if (o.gem) fill(x, [[0, -0.3], [0.04, -0.06], [0, 0.2], [-0.04, -0.06]], core, a * 0.9);
}


export function drawRotoCrest(x, o = {}) {
const a = o.a ?? 1, col = o.fill || '#ffd23a', core = o.core || '#fff6c8', edge = o.simple ? null : o.edge || '#6a3a00', lw = o.lw ?? 0.06;
const P = ROTO_PARTS, fl = o.flap || 0;

for (const [i, pts] of P.tail.entries()) fill(x, pts, i ? col : core, a, edge, lw);
if (!o.simple) for (const pts of P.low) fill(x, pts, col, a, edge, lw);

P.wings.forEach((pts, i) => {
const sx = i ? -1 : 1;
x.save();
if (fl) { x.translate(0.13 * sx, -0.2); x.rotate(-fl * sx); x.translate(-0.13 * sx, 0.2); }
fill(x, pts, col, a, edge, lw);
if (!o.simple) {
x.globalAlpha = a * 0.75;
x.strokeStyle = o.vein || edge;
x.lineWidth = lw * 0.8;
x.lineCap = 'round';
x.beginPath();
for (const [p0, p1] of P.veins.slice(i * 4, i * 4 + 4)) { x.moveTo(p0[0], p0[1]); x.lineTo(p1[0], p1[1]); }
x.stroke();

fill(x, [[0.42 * sx, -0.99], [0.47 * sx, -0.74], [0.36 * sx, -0.7]], core, a * 0.7);
}
x.restore();
});

fill(x, P.body, col, a, edge, lw);
if (!o.simple) fill(x, [[0, -0.46], [0.07, -0.36], [0.08, 0.1], [0, 0.36], [-0.04, 0.1], [-0.04, -0.36]], core, a * 0.55);
fill(x, P.plume, col, a, edge, lw);
dot(x, ROTO_HEAD.x, ROTO_HEAD.y, ROTO_HEAD.r, col, a);
if (edge) { x.lineWidth = lw; x.strokeStyle = edge; x.stroke(); }
if (!o.simple) {
fill(x, P.beak, o.beak || '#ff9a2a', a, edge, lw * 0.7);
}

dot(x, ROTO_GEM.x, ROTO_GEM.y, ROTO_GEM.r * (o.simple ? 1.3 : 1), o.gem || '#e8303a', a);
if (!o.simple) dot(x, ROTO_GEM.x - 0.03, ROTO_GEM.y - 0.03, ROTO_GEM.r * 0.38, '#ffffff', a * 0.85);
}


export const crestSimple = (unitPx) => unitPx < 7;




export const DRAGON_STAMP = {
big: ['K.......K', '.K.....K.', '.KK.W.KK.', '..KKRKK..', 'KKKKRKKKK', '...KRK...', '..K.K.K..', '....K....'],
small: ['K.K', 'KRK', '.K.'],
hand: ['c...c', '.c.c.', 'ccrcc', '.crc.', '..c..'],
handSmall: ['c.c', 'crc'],
};
