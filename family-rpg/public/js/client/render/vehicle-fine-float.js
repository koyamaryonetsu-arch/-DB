// うかぶ 乗り物の こまかい 絵: じゅうたん・雲・本・カード・葉・ほうき・星・月・ぼうし・円ばん・小さな 星
import { shape, curve, cloudBank, lock, Glow, eye } from './vehicle-fine-kit.js';
import {
  gloss, rubber, pitch, snow, black, white, cream, chrome, gold, steel, wood, inside, leather, cloth6, gem6, fineMat, mix, TAU, crest, wave, clamp,
  bandY, bandX, rr, plate, rod, ball, stripe, patch, seam, star, text, arc, INK,
  gpoly, puff, glowDot, speedLines, sparkles,
} from './vehicle-fine-machine.js';

const G = 50;
const goldK = fineMat({ r: ['#5a2f0c', '#99610f', '#d2952a', '#f6c84a', '#ffeb9c', '#ffffff'], th: [-0.3, 0.02, 0.42, 0.76, 0.92], ln: '#3a1c0a' });
const starM = fineMat({ r: ['#b87420', '#e0a838', '#ffd860', '#ffeb9a', '#fffbe0', '#ffffff'], th: [-0.5, -0.12, 0.34, 0.74, 0.92], ln: '#5a3a18' });
const shadow = (g, cx, w, a = 0.2) => g.ell(cx, G - 0.4, w, 1.3, '#1a1440', a, true);

// ───────────── じゅうたん ─────────────
// おりもの: 面の もよう（u … 前から 後ろ、v … おくから 手前、0〜1）を なみうつ 面に うつす
const tuft = (cv, p, a, L, m, S, k) => { const w = wave(S.t, k) * 0.35, e = [p[0] + Math.cos(a + w) * L, p[1] + Math.sin(a + w) * L]; cv.part({ ol: 'soft', cast: false }); cv.stroke([p, [mix(p[0], e[0], 0.5), mix(p[1], e[1], 0.55)], e], [0.42, 0.5, 0.34], m); };
function weave(cv, P, o, S, v0, v1) {
  const N = 26, up = [], lo = []; for (let i = 0; i <= N; i++) { up.push(P(i / N, v0)); lo.unshift(P(i / N, v1)); }
  const id = cv.part({ ol: 'line' }), Y = (o.lum || ((u) => Math.sin(u * TAU * 1.25 - S.t * TAU) * 0.22));
  // 波の 明るさ: 面を たてに わけて ぬる
  cv.poly([...up, ...lo], o.m, { n: [-0.05, -0.1] });
  const put = (pts, m) => { cv.part({ ol: 'none', clip: id, cast: false }); ids.push(cv.cur); cv.poly(pts, m, { n: [-0.05, -0.1] }); }, ids = [id];
  const band = (a, b, c, d, m) => { const A = [], B = []; for (let i = 0; i <= N; i++) { const u = mix(a, b, i / N); A.push(P(u, c)); B.unshift(P(u, d)); } put([...A, ...B], m); };
  if (o.stripes) o.stripes.forEach((m, i) => band(0, 1, i / o.stripes.length, (i + 1) / o.stripes.length, m));
  // ふちの 帯
  if (o.edge) { const e = o.ew || 0.13, q = o.eu || 0.05; band(0, 1, 0, e, o.edge); band(0, 1, 1 - e, 1, o.edge); band(0, q, 0, 1, o.edge); band(1 - q, 1, 0, 1, o.edge); if (o.edge2) { band(q * 1.3, 1 - q * 1.3, e * 1.35, e * 1.7, o.edge2); band(q * 1.3, 1 - q * 1.3, 1 - e * 1.7, 1 - e * 1.35, o.edge2); } }
  for (const [u, v, a, b, m] of o.dia || []) put([P(u - a, v), P(u, v - b), P(u + a, v), P(u, v + b)], m);
  o.more?.(cv, P, ids, put);
  // しわの 光と かげ
  for (let i = 0; i < 40; i++) { const u = (i + 0.5) / 40, d = Y(u); cv.crease([P(u, 0), P(u, 1)], 0.42 * (o.L || 1), d, { parts: ids }); }
  return id;
}
// o: L（ながさ）, x0, y0, cx, wave の 大きさ, fringe（ふさ）
const carpet = (o) => {
  const bobY = (S) => -0.5 + wave(S.t, 0) * 0.5, x0 = o.x0, L = o.len, h = 6.4, y0 = 39.6, amp = o.amp || 1.1;
  const PS = (S) => (u, v) => { const lift = o.curl ? o.curl(u) : 0; return [x0 + L * u + (v - 0.5) * 3 * (1 - (o.taper || 0)), y0 + v * h * (1 - (o.taper || 0) * clamp((u - 0.55) * 2.2)) + Math.sin(u * TAU * 1.1 - S.t * TAU) * amp * (0.35 + Math.abs(u - 0.5)) - lift]; };
  const PF = (S) => (u, v) => { const w = mix(15.4, 20, v), k = (u - 0.5) * 2; return [o.cx2 + k * w, 38.4 + v * 7.4 + Math.sin(k * 2.6 + S.t * TAU) * 0.7 * Math.abs(k) - (o.wing || 0) * Math.abs(k) ** 3]; };
  return {
    dim: [o.w + (o.dw || 34), 94], hopY: bobY, crop: () => 33, calm: false,
    paint(cv, v, l, S) {
      cv.home(0, bobY(S)); const side = v === 'side', P = side ? PS(S) : PF(S), F = { ...o.weave, ...(side ? {} : o.weaveF) };
      if (l === 'back') { o.far?.(cv, S, v, P); weave(cv, P, { ...F, L: side ? L / 34 : 1.1 }, S, 0, 1); return; }
      // 手前の 半分（人の ひざの 前）
      const half = 0.42, Q = (u, q) => P(u, half + q * (1 - half));
      if (o.half !== false) weave(cv, Q, { ...F, ...F.near, dia: (F.dia || []).map(([u, q, a, b, m]) => [u, (q - half) / (1 - half), a, b / (1 - half), m]), stripes: F.stripes?.slice(-Math.ceil(F.stripes.length * (1 - half))), edge: null, more: (c, p, ids, put) => { const e = F.ew || 0.13, qv = 1 - e / (1 - half), A = [], B = []; for (let i = 0; i <= 26; i++) { A.push(p(i / 26, qv)); B.unshift(p(i / 26, 1)); } if (F.edge) put([...A, ...B], F.edge); F.moreN?.(c, p, ids, put); }, L: side ? L / 34 : 1.1 }, S, 0, 1);
      // ふさ
      const f = o.fringe; if (f) { if (side) { for (let i = 0; i < 5; i++) { const q = i / 4; tuft(cv, P(0, q), Math.PI * 0.9, 2.4, f, S, i * 0.13); tuft(cv, P(1, q), 0.2, 2.8, f, S, i * 0.13 + 0.3); } } else for (let i = 0; i <= 12; i++) tuft(cv, P(i / 12, 1), Math.PI / 2, 2.6, f, S, i * 0.11); }
      o.near?.(cv, S, v, P);
    },
    fx(g, v, S, l) {
      const cx = v === 'side' ? o.w / 2 : o.cx2, y = bobY(S);
      if (l === 'under') { shadow(g, cx, v === 'side' ? L * 0.4 : 15); for (let i = 0; i < 3; i++) { const p = (S.t + i / 3) % 1; g.line(curve([[cx - 12 + i * 8 + p * 8, 48.4], [cx - 8 + i * 8 + p * 8, 47.6], [cx - 4 + i * 8 + p * 8, 48.4]], 4), o.air || '#ffffff', 0.7 * Math.sin(p * Math.PI), 2); } o.fxU?.(g, v, S, y); return; }
      o.fxO?.(g, v, S, y);
    },
  };
};
const redA = cloth6('#c02a38'), goldA = cloth6('#e8b84a'), navyA = cloth6('#2a3f8c'), creamA = cloth6('#f4e6c4'), greenA = cloth6('#2a8a6a');
const carpetA = carpet({
  w: 48, cx2: 20, x0: 2, len: 44, fringe: goldA,
  weave: { m: redA, edge: goldA, edge2: navyA, dia: [[0.5, 0.5, 0.16, 0.34, navyA], [0.5, 0.5, 0.11, 0.23, goldA], [0.5, 0.5, 0.06, 0.12, redA], ...[0.2, 0.8].flatMap((u) => [[u, 0.5, 0.075, 0.24, greenA], [u, 0.5, 0.04, 0.12, creamA]]), ...[0.33, 0.67].flatMap((u) => [[u, 0.3, 0.03, 0.08, creamA], [u, 0.7, 0.03, 0.08, creamA]])] },
  weaveF: { eu: 0.05, dia: [[0.5, 0.5, 0.2, 0.36, navyA], [0.5, 0.5, 0.14, 0.24, goldA], ...[0.17, 0.83].flatMap((u) => [[u, 0.5, 0.09, 0.26, greenA], [u, 0.5, 0.05, 0.14, creamA], [u, 0.76, 0.03, 0.08, creamA]])] },
  fxO(g, v, S, y) { sparkles(g, S, v === 'side' ? [[2, 36 + y, 1.6], [44, 37 + y, 1.6, 0.4], [30, 48, 1.4, 0.7]] : [[2, 40, 1.6], [37, 39, 1.6, 0.4]], ['#ffe9a0', '#ffffff']); },
});
// 金色の じゅうたん: 前が くるりと まいた そりの 形・金の うろこもよう・むらさきの クッション・宝石
const goldS = fineMat({ r: ['#7a4a10', '#b0741a', '#dca032', '#f8cc56', '#ffeaa0', '#ffffff'], th: [-0.34, 0, 0.42, 0.78, 0.94], ln: '#4a2408' }), purS = cloth6('#7a3ab8'), rubyG = gem6('#ff3a5a'), sapG = gem6('#3aa8ff');
const scalesW = (cv, P, ids) => { for (let j = 0; j < 4; j++) for (let i = 0; i < 16; i++) { const u = (i + (j % 2) * 0.5) / 16, v = (j + 0.4) / 4; cv.crease([P(u, v), P(u + 0.03, v + 0.14), P(u + 0.06, v)], 0.12, -0.4, { parts: ids }); } };
const tass = (cv, p, S, k) => { for (const d of [-0.8, 0, 0.8]) tuft(cv, [p[0] + d * 0.7, p[1] + 1], Math.PI / 2 - d * 0.2, 3.4, goldK, S, k); ball(cv, p[0], p[1] + 0.6, 1.2, 1.1, goldK); };
const goldCarpet = carpet({
  w: 50, cx2: 20, x0: 1, len: 48, fringe: purS, amp: 0.9, curl: (u) => (u < 0.16 ? ((0.16 - u) / 0.16) ** 2 * 5 : 0), air: '#fff0b0',
  weave: { m: goldS, edge: purS, ew: 0.12, more: (c, P, ids) => scalesW(c, P, ids) }, weaveF: { eu: 0.04 },
  far(cv, S, v) { if (v === 'side') plate(cv, shape([[13, 39], [24, 37], [38, 38.6], [39, 42.6], [26, 44.6], [13, 43]], 3), purS, { n: 'sphere' }); else plate(cv, shape([[8, 38], [20, 36], [32, 38], [33, 42], [7, 42]], 3), purS, { n: 'sphere' }); },
  near(cv, S, v, P) {
    if (v === 'side') { const p = P(0, 0.5); cv.part({ ol: 'line' }); cv.ell(p[0] + 0.6, p[1] - 0.4, 3.4, 3.4, goldS); const id = cv.cur; cv.crease(Array.from({ length: 18 }, (_, i) => { const a = i * 0.7, r = 3 - i * 0.15; return [p[0] + 0.6 + Math.cos(a) * r, p[1] - 0.4 + Math.sin(a) * r]; }), 0.2, -0.6, { parts: [id] }); ball(cv, p[0] + 0.6, p[1] - 0.4, 0.95, 0.95, rubyG, { ol: 'soft' }); for (const u of [0.3, 0.54, 0.78]) { const q = P(u, 0.94); ball(cv, q[0], q[1], 1.05, 0.95, u === 0.54 ? sapG : rubyG); } const e = P(1, 0.5); rod(cv, curve([e, [e[0] + 3, e[1] + 0.6], [e[0] + 4.6, e[1] + 2.4 + wave(S.t) * 0.6]], 4), 0.5, purS); tass(cv, [e[0] + 4.6, e[1] + 2.4 + wave(S.t) * 0.6], S, 0); } else { for (const u of [0.12, 0.5, 0.88]) { const q = P(u, 0.94); ball(cv, q[0], q[1], u === 0.5 ? 1.6 : 1.1, u === 0.5 ? 1.4 : 1, u === 0.5 ? rubyG : sapG); } for (const d of [0, 1]) { const q = P(d, 1); tass(cv, q, S, d * 0.3); } }
  },
  fxU(g, v, S, y) { g.ell(v === 'side' ? 25 : 20, 45 + y, v === 'side' ? 28 : 21, 5, '#ffe27a', 0.35, true); },
  fxO(g, v, S, y) { sparkles(g, S, v === 'side' ? [[4, 30 + y, 2.4], [40, 36 + y, 2, 0.3], [52, 40, 2.2, 0.55], [18, 47, 1.8, 0.75]] : [[2, 34, 2.4], [38, 36, 2, 0.4], [20, 48, 2, 0.7]], ['#ffffff', '#ffe98a']); },
});
// にじ色: 7色の 長い 帯が 後ろへ ながれ、星が のる
const RB = ['#ff5a6a', '#ff9a3a', '#ffe04a', '#5ad86a', '#3ab8ff', '#5a6aff', '#b45aff'], rbM = RB.map((c) => cloth6(c));
const rainbowCarpet = carpet({
  w: 64, dw: 46, cx2: 20, x0: 0, len: 62, amp: 1.9, taper: 0.5, air: '#ffffff',
  weave: { m: rbM[3], stripes: rbM, more: (c, P, ids) => { for (const u of [0.1, 0.26, 0.74, 0.88]) { const p = P(u, 0.5); c.part({ ol: 'none', clip: ids, cast: false }); c.poly(st5(p[0], p[1], 1.6, 0.75), snow, { n: [0, -0.2] }); } } }, weaveF: { near: {} },
  near(cv, S, v, P) { if (v === 'side') { rod(cv, [P(0, -0.04), P(0, 1.04)], 0.9, goldK); for (const q of [0, 1]) star(cv, ...P(0, q), 1.7, starM); } else { const A = []; for (let i = 0; i <= 14; i++) A.push(P(i / 14, 1)); rod(cv, A, 0.7, goldK); star(cv, ...P(0.5, 1), 2.4, starM); for (const u of [0, 1]) star(cv, ...P(u, 1), 1.8, starM); } },
  fxU(g, v, S, y) { if (v === 'side') RB.forEach((c, i) => { const P = []; for (let k = 0; k <= 12; k++) { const u = k / 12; P.push([54 + u * 20, 41 + y + i * 0.55 - u * u * 12 + Math.sin(u * 4 - S.t * TAU) * 1.4 + i * u * 0.6]); } g.line(P, c, 0.75, 3); }); else RB.forEach((c, i) => g.line(arc(20, 46 + y, 25 - i * 0.9, 27 - i * 0.9, 195, 345, 40), c, 0.5, 4)); },
  fxO(g, v, S, y) { sparkles(g, S, v === 'side' ? [[4, 34 + y, 2.2], [52, 30, 2.2, 0.3], [62, 34, 2.4, 0.55], [66, 22, 2, 0.8], [30, 48, 1.8, 0.65]] : [[1, 28, 2.2], [39, 26, 2.2, 0.35], [8, 47, 1.8, 0.7], [33, 47, 1.8, 0.15]], ['#ffffff', '#fff2a0', '#b0f0ff', '#ffc4ec']); },
});
const st5 = (x, y, r, sy = 1) => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, R = i % 2 ? r * 0.45 : r; return [x + Math.cos(a) * R, y + Math.sin(a) * R * sy]; });
// メダル王の じゅうたん: まるい 形・大きな メダルの もよう・ふちに メダルが ならぶ
const royal = cloth6('#5a2a9a'), royal2 = cloth6('#8a4ad0');
const medal = (cv, x, y, r, m = goldK, rib = redA) => { plate(cv, [[x - r * 0.8, y - r * 2], [x + r * 0.8, y - r * 2], [x + r * 0.4, y - r * 0.4], [x - r * 0.4, y - r * 0.4]], rib, { bw: 0.3 }); ball(cv, x, y, r, r, m); star(cv, x, y, r * 0.66, starM, { ol: 'none' }); };
const mY = (S) => -0.5 + wave(S.t, 0) * 0.5;
const medalCarpet = {
  dim: [84, 94], hopY: mY, crop: () => 33,
  paint(cv, v, l, S) {
    const cx = v === 'side' ? 24 : 20, W = v === 'side' ? 24 : 20, y = 40.6; cv.home(0, mY(S));
    if (l === 'back') { const id = cv.part({ ol: 'line' }); cv.ell(cx, y, W, 6.4, royal, { bulge: 0.5 }); for (const [r, m] of [[0.94, goldK], [0.86, royal], [0.7, goldK], [0.66, royal2]]) { cv.part({ ol: 'none', clip: null, cast: false }); cv.ell(cx, y, W * r, 6.4 * r, m, { bulge: 0.4 }); } void id; ball(cv, cx, y - 0.6, 12.6, 3.4, royal2); return; }
    // 手前の 半分
    const arcF = (r, a0 = 0, a1 = 180) => arc(cx, y, W * r, 6.4 * r, a0, a1, 24); const near = (r0, r1, m) => { cv.part({ ol: 'none', cast: false }); cv.poly([...arcF(r0), ...arcF(r1).reverse()], m, { n: [0.05, 0.1] }); };
    cv.part({ ol: 'line' }); cv.poly([...arcF(1), ...arcF(0.4).reverse()], royal, { n: [0.05, 0.1] }); near(0.94, 0.86, goldK); near(0.72, 0.67, goldK); for (let i = 0; i < 7; i++) { const a = ((i + 0.5) / 7) * Math.PI; star(cv, cx + Math.cos(a) * W * 0.78, y + Math.sin(a) * 6.4 * 0.78, 0.95, starM, { ol: 'none' }); }
    // あつみ・ふさ・メダル
    for (let i = 0; i <= 14; i++) { const a = (0.04 + (i / 14) * 0.92) * Math.PI, p = [cx + Math.cos(a) * W, y + Math.sin(a) * 6.4 + 0.2]; tuft(cv, p, Math.PI / 2, 2.2, goldK, S, i * 0.1); } for (const [a, r] of [[0.14, 1.5], [0.32, 1.7], [0.5, 2.1], [0.68, 1.7], [0.86, 1.5]]) { const x = cx + Math.cos(a * Math.PI) * W, w = wave(S.t, a) * 0.4; medal(cv, x + w, y + Math.sin(a * Math.PI) * 6.4 + 2.8, r, goldK, a === 0.5 ? redA : cloth6('#3a7ad8')); }
  },
  fx(g, v, S, l) { const cx = v === 'side' ? 24 : 20, y = mY(S); if (l === 'under') { shadow(g, cx, 18); g.ell(cx, 46 + y, 25, 4, '#c8a0ff', 0.3, true); return; } for (let i = 0; i < 6; i++) { const a = (S.t / 1 + i / 6) * TAU, s = Math.sin(a), x = cx + Math.cos(a) * (cx + 5), yy = 34 + s * 5; if (s > -0.1) { g.ell(x, yy, 1.5, 1.5, '#8a5a10', 0.9); g.ell(x, yy, 1.2, 1.2, '#ffd84a', 1); g.ell(x - 0.4, yy - 0.4, 0.4, 0.4, '#ffffff', 1); } } sparkles(g, S, [[2, 36, 2], [cx * 2 - 2, 38, 2, 0.4], [cx, 49, 1.8, 0.7]], ['#ffffff', '#ffe98a']); },
};

// ───────────── 雲 ─────────────
const swirl = (cv, id, x, y, r, d = 1, m = null) => { const P = Array.from({ length: 16 }, (_, i) => { const a = i * 0.52 * d + 0.4, q = r * (1 - i / 17); return [x + Math.cos(a) * q, y + Math.sin(a) * q * 0.86]; }); if (m) { cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke(P, P.map((_, i) => 0.62 - i * 0.02), m, { n: [-0.2, -0.4] }); } else { cv.crease(P, 0.26, -0.5, { parts: [].concat(id) }); cv.crease(P.map(([a, b]) => [a - 0.3, b - 0.4]), 0.2, 0.3, { parts: [].concat(id) }); } };
const yellowC = fineMat({ r: ['#b06a10', '#e09a1c', '#ffc53a', '#ffe06a', '#fff4b0', '#ffffff'], th: [-0.56, -0.2, 0.16, 0.56, 0.9], ln: '#6a3a0c' }), goldC = fineMat({ r: ['#8a4a08', '#c67a10', '#f4aa22', '#ffd24e', '#fff0a0', '#ffffff'], th: [-0.52, -0.14, 0.24, 0.62, 0.9], ln: '#4a2406' }), iceC = fineMat({ r: ['#4a7ac8', '#82b4ee', '#b4dcff', '#dff4ff', '#ffffff', '#ffffff'], th: [-0.6, -0.26, 0.08, 0.46, 0.8], ln: '#28508c' });
const cY = (S) => -0.5 + wave(S.t, 0) * 0.5;
const puffy = (S, L, k = 0.35) => L.map(([x, y, r], i) => [x + wave(S.t, i * 0.17) * k, y + wave(S.t, i * 0.23 + 0.2) * k * 0.6, r + wave(S.t, i * 0.31) * k * 0.6]);
// もくもくの かたまり: 下も まるく でこぼこ。おく → 手前 の じゅん
const mass = (cv, L, m, y0, y1, dark = 0) => { const Y = bandY(cv, [[y0, 0.1 - dark], [mix(y0, y1, 0.45), -0.02 - dark], [y1, -0.42 - dark]]), tex = (ix, iy) => Y(ix, iy - cv.oy * 4), id = cv.part({ ol: 'line', cast: false }), ids = [id]; for (const [x, y, r] of L) cv.ell(x, y, r, r * 0.88, m, { tex, bulge: 0.8 }); L.forEach(([x, y, r], i) => { cv.part({ ol: i ? 'soft' : 'none', clip: ids.slice(), cast: false }); ids.push(cv.cur); cv.ell(x, y, r * 0.98, r * 0.86, m, { tex, bulge: 0.8 }); }); return ids; };
const under = (L) => { const o = []; for (let i = 0; i + 1 < L.length; i++) { const [a, b, r] = L[i], [c, d, q] = L[i + 1]; o.push([mix(a, c, 0.5), Math.max(b, d) + Math.min(r, q) * 0.42, Math.min(r, q) * 0.62]); } return o; };
const cloudArt = (o) => ({
  dim: o.dim || [88, 94], hopY: cY, crop: () => 42, lean: o.lean,
  paint(cv, v, l, S) {
    cv.home(0, cY(S)); const L = o.list(v);
    if (l === 'back') { o.far?.(cv, v, S); mass(cv, puffy(S, L.far), o.m, 34, 49, 0.06); return; }
    const near = puffy(S, L.near), ids = mass(cv, [...puffy(S, under(L.near)), ...near.filter((_, i) => i % 2), ...near.filter((_, i) => i % 2 === 0)], o.m, 38, 50.4); for (const [x, y, r, d] of L.swirl || []) swirl(cv, ids, x + wave(S.t, x * 0.05) * 0.3, y, r, d, o.sm); o.near?.(cv, v, S, ids);
  },
  fx: o.fx,
});
const cloud = cloudArt({
  m: yellowC,
  list: (v) => (v === 'side' ? { far: [[12, 41, 5], [22, 39.6, 6], [33, 40, 5.6], [40, 41.4, 4]], near: [[6.6, 44.4, 4.6], [14, 43.4, 5.6], [23.6, 43.6, 6], [33, 43.2, 5.4], [40.6, 44.6, 4]], base: 49, swirl: [[14, 44.6, 3, 1], [32.6, 44.4, 2.8, -1]] } : { far: [[8, 41.6, 5], [20, 39.4, 6.6], [32, 41.6, 5]], near: [[5.4, 44.6, 4.6], [13, 43.4, 5.4], [20.4, 44, 5.6], [27.6, 43.4, 5.4], [34.6, 44.6, 4.6]], base: 49.4, swirl: [[12, 45, 2.8, 1], [28.4, 45, 2.8, -1]] }),
  far(cv, v, S) { const w = wave(S.t, 0.2) * 1.2; if (v === 'side') { const P = curve([[38, 44], [46, 44 + w * 0.3], [51, 39 + w * 0.6], [48.6, 34 + w]], 6); cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => 4 - i * 0.19), yellowC); } else { const P = curve([[31, 42], [37, 38 + w * 0.3], [36, 31 + w * 0.6], [32.4, 27 + w]], 6); cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => 3.6 - i * 0.16), yellowC); } },
  fx(g, v, S, l) { const cx = v === 'side' ? 24 : 20; if (l === 'under') { shadow(g, cx, 17); return; } if (v === 'side') { for (let i = 0; i < 4; i++) { const p = (S.t + i / 4) % 1; puff(g, 50 + p * 11, 45 - p * 3 + Math.sin(i * 2) * 1.6, 1.6 * (1 - p) + 0.4, 0.8 * (1 - p), ['#fff4b0', '#ffd860', '#d89a2a']); } speedLines(g, S, [[46, 26, 8, 0], [44, 34, 9, 0.5]], '#fffbe0', 0.7); } sparkles(g, S, v === 'side' ? [[2, 38, 1.8], [36, 48, 1.6, 0.5]] : [[2, 38, 1.8], [38, 40, 1.8, 0.5]], ['#ffffff']); },
});
// 金色の ふわふわ雲: うずまきの めでたい 雲・長い 尾・竜の ひげの ような 流れ
const goldCloud = cloudArt({
  m: goldC, dim: [98, 94], sm: cloth6('#d87a10'),
  list: (v) => (v === 'side' ? { far: [[10, 41, 5.4], [21, 38.8, 6.6], [33, 40, 5.4]], near: [[3.4, 44, 5], [12, 42.6, 6.4], [22.6, 43.8, 6.4], [32.6, 43, 5.6], [41, 44.6, 4.4]], base: 49.2, swirl: [[4, 44.4, 3.6, 1], [13, 43.4, 4.6, 1], [23.6, 45, 4, -1], [33, 44, 4, -1]] } : { far: [[7, 41, 5.4], [20, 38.6, 7], [33, 41, 5.4]], near: [[3, 43.4, 5.4], [11.4, 43, 6], [20, 44.4, 5.8], [28.6, 43, 6], [37, 43.4, 5.4]], base: 49.4, swirl: [[3.4, 43.6, 4, 1], [12, 44.6, 4.2, 1], [28, 44.6, 4.2, -1], [36.6, 43.6, 4, -1]] }),
  far(cv, v, S) { const w = wave(S.t, 0.2) * 1.3; if (v === 'side') for (const [y, L, k] of [[41, 22, 0], [45, 17, 0.35]]) { const q = wave(S.t, k) * 1.4, P = curve([[38, y], [46, y - 2 + q * 0.4], [54, y + 0.6 + q], [40 + L, y - 3 + q * 1.4]], 6); cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => 3.4 - i * 0.16), goldC); } else for (const d of [-1, 1]) { const P = curve([[20 + d * 12, 42], [20 + d * 20, 37 + w * 0.4], [20 + d * 22, 29 + w], [20 + d * 17.6, 25.4 + w]], 6); cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => 3 - i * 0.13), goldC); } },
  near(cv, v, S) { const cx = v === 'side' ? 22.6 : 20; void S; ball(cv, cx, 47.4, 1.5, 1.5, rubyG); star(cv, cx, 47.4, 0.8, starM, { ol: 'none' }); },
  fx(g, v, S, l) { const cx = v === 'side' ? 24 : 20; if (l === 'under') { shadow(g, cx, 19); g.ell(cx, 42.6, 27, 8.6, '#ffe27a', 0.36, true); return; } for (let i = 0; i < 7; i++) { const p = (S.t + i * 0.31) % 1; g.star((v === 'side' ? 30 : 0) + ((i * 11) % (v === 'side' ? 34 : 40)) + (v === 'side' ? p * 8 : 0), 47 - ((i * 5) % 12) - (v === 'side' ? 0 : p * 6), 2 * Math.sin(p * Math.PI) + 0.1, i % 2 ? '#ffffff' : '#ffe27a'); } },
});
// ほうき星の 雲: 青白い 雲・前に 光る 星・ながい 3本の 尾
const cometCloud = cloudArt({
  m: iceC, dim: [98, 94],
  list: (v) => (v === 'side' ? { far: [[7, 42, 5], [17, 40.6, 6], [28, 41.4, 5]], near: [[1, 44.6, 4.6], [9, 44, 5.8], [18.6, 44.6, 6], [28, 44.4, 5]], base: 50, swirl: [[9, 45, 3, 1], [19.6, 45.6, 3, 1]] } : { far: [[8, 42.4, 5], [20, 40, 6.6], [32, 42.4, 5]], near: [[5, 45, 4.6], [13, 44.4, 5.4], [20, 45, 5], [27, 44.4, 5.4], [35, 45, 4.6]], base: 50, swirl: [[12.4, 45.6, 2.8, 1], [27.6, 45.6, 2.8, -1]] }),
  far(cv, v, S) { if (v === 'side') for (const [y, L, m, k] of [[40, 30, iceC, 0], [43.4, 38, gem6('#9ad0ff'), 0.3], [46.6, 26, iceC, 0.6]]) { const q = wave(S.t, k) * 1, P = curve([[24, y], [38, y + q * 0.3], [48, y - 1 + q], [24 + L, y - 2 - q * 0.6]], 6); cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => 2.6 * (1 - i / (P.length + 1)) + 0.2), m); } else if (v === 'back') for (const [d, m] of [[-1, iceC], [1, iceC], [0, gem6('#9ad0ff')]]) { const q = wave(S.t, d * 0.2) * 1; lock(cv, [20 + d * 8, 46], [20 + d * 11 + q, 49], [20 + d * 13 + q, 50], 2, m, { tip: 0.3, ol: 'line' }); } },
  near(cv, v, S) { const a = S.t * TAU / 5, [x, y] = v === 'side' ? [-2, 40.4] : [20, 45.4]; if (v === 'back') return; cv.part({ ol: 'line' }); cv.poly(Array.from({ length: 10 }, (_, i) => { const t = -Math.PI / 2 + a + (i * Math.PI) / 5, R = i % 2 ? 2.4 : 5; return [x + Math.cos(t) * R, y + Math.sin(t) * R]; }), starM, { n: 'bevel', bw: 1.6 }); if (v === 'front') { cv.part({ ol: 'none', cast: false }); for (const d of [-1.1, 1.1]) for (let k = 0; k < 3; k++) cv.px(cv.X(x + d), cv.Y(y) + k, INK); } for (const [a2, b2, s] of v === 'side' ? [[7, 40, 1.4], [27, 41, 1.7]] : [[6, 42, 1.5], [34, 42, 1.6]]) { cv.part({ ol: 'line', cast: false }); cv.poly([[a2, b2 - s * 1.6], [a2 + s * 0.7, b2], [a2, b2 + s], [a2 - s * 0.7, b2]], gem6('#8ae0ff'), { n: 'bevel', bw: 0.7 }); } },
  fx(g, v, S, l) { const cx = v === 'side' ? 20 : 20; if (l === 'under') { shadow(g, cx, 17); g.ell(v === 'side' ? 0 : 20, 41, 11, 9, '#fff0a0', 0.4, true); if (v === 'side') gpoly(g, [[22, 38], [70, 33], [70, 47], [22, 49]], '#9adcff', (x) => 0.36 * (1 - (x - 22) / 48)); return; } for (let i = 0; i < 9; i++) { const p = (S.t + i * 0.27) % 1; g.star((v === 'side' ? 26 + p * 36 : (i * 9) % 40), (v === 'side' ? 37 + (i * 4) % 11 : 38 + (i * 5) % 10 - p * 4), 1.9 * Math.sin(p * Math.PI) + 0.1, ['#ffffff', '#a8e8ff', '#fff0a0'][i % 3]); } },
});

// ───────────── 小さな 台風の 目（うずまく 雲・まんなかは しずか・雷） ─────────────
const stormM = fineMat({ r: ['#3a4468', '#5c6a94', '#8c9cc0', '#bccae0', '#e8f0fa', '#ffffff'], th: [-0.5, -0.14, 0.2, 0.56, 0.86], ln: '#232a48' }), storm2 = fineMat({ r: ['#2a3054', '#46507e', '#6c7aa8', '#98a8cc', '#c4d2ea', '#f0f6ff'], th: [-0.5, -0.14, 0.2, 0.56, 0.86], ln: '#181e3c' });
const tY = (S) => -0.6 + wave(S.t, 0) * 0.5;
const typhoon = {
  dim: [104, 100], hopY: (S) => tY(S), crop: () => 42,
  paint(cv, v, l, S) {
    const cx = 32, cy = 48.6; cv.home(0, tY(S)); const a0 = S.t * TAU / 3 * (v === 'back' ? 1 : 1);
    const ring = (far) => { // うずの 腕（3本）
      const D = []; for (let k = 0; k < 3; k++) for (let i = 0; i < 9; i++) { const u = i / 8, a = a0 + (k * TAU) / 3 + u * 2.5, r = mix(14, 30, u); D.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.25, mix(5.6, 1.8, u ** 1.3), Math.sin(a)]); }
      const E = D.filter((q) => (q[3] < 0) === far).sort((p, q) => p[3] - q[3]).map(([x, y, r]) => [x, y - r * 0.24, r * 1.12]); return mass(cv, E, far ? storm2 : stormM, cy - 12, cy + 9);
    };
    if (l === 'back') { cv.part({ ol: 'line' }); cv.ell(cx, cy + 1, 25, 6.6, storm2, { bulge: 0.6 }); ring(true); ball(cv, cx, cy - 1.4, 12.4, 3.4, cloth6('#a8e0f4'), { bulge: -0.5 }); cv.part({ ol: 'soft', cast: false }); cv.stroke(arc(cx, cy - 1.4, 9, 2.4, 0, 360, 24), 0.36, snow); return; }
    const ids = ring(false); for (const [x, y, r, d] of [[14, 50, 3.4, 1], [30, 54, 3.6, 1], [48, 51, 3.4, 1]]) swirl(cv, ids, x + wave(S.t, x * 0.05) * 1.5, y, r, d);
  },
  fx(g, v, S, l) {
    const cx = 32, y = tY(S), k = S.f; if (l === 'under') { shadow(g, cx, 24, 0.24); for (let i = 0; i < 3; i++) { const p = (S.t + i / 3) % 1; g.line(arc(cx, 40 - i * 9 + y, 21 + i * 1.6, 4, 180 + p * 180, 250 + p * 180, 12), '#e8f6ff', 0.55, 2); } return; }
    for (let i = 0; i < 1; i++) { const p = (S.t + i / 3) % 1; g.line(arc(cx, 41 - i * 10 + y, 21 + i * 1.6, 4.4, p * 180 - 10, 60 + p * 180 - 10, 12), '#ffffff', 0.7, 2); }
    if (k === 1 || k === 2) g.bolt([[8, 44 + y], [5, 48 + y], [8, 48.6 + y], [4.6, 54 + y]], '#ffe95a', 1); if (k === 4 || k === 5) g.bolt([[56, 43 + y], [59.4, 47 + y], [56.4, 48 + y], [60, 53.6 + y]], '#ffe95a', 1);
    for (let i = 0; i < 5; i++) { const p = (S.t * 2 + i * 0.2) % 1; g.line([[14 + i * 9 + p, 53 + p * 5], [13.4 + i * 9 + p, 54.6 + p * 5]], '#8ac8ff', 0.9, 2); }
  },
};


// ───────────── 空飛ぶ 本（ひらいた ページが 羽の ように・光る 文字・しおり） ─────────────
const coverM = fineMat({ r: ['#241048', '#3c1e74', '#5a34a4', '#7e54cc', '#b08cf0', '#f0e4ff'], th: [-0.32, 0, 0.38, 0.7, 0.92], ln: '#160830' }), pageM = fineMat({ r: ['#a88a6a', '#d0b894', '#ecdcbc', '#fbf2dc', '#ffffff', '#ffffff'], th: [-0.5, -0.18, 0.14, 0.5, 0.86], ln: '#5a4430' }), glyph = fineMat('#6a4ad0');
const bookY = (S) => -0.5 + wave(S.t, 0) * 0.5;
const lines = (cv, id, P, n, S, k) => { for (let i = 0; i < n; i++) { const v = (i + 0.8) / (n + 0.6), a = 0.14, b = i % 3 === 2 ? 0.6 : 0.86; cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke([P(a, v), P((a + b) / 2, v), P(b, v)], 0.16, glyph, { n: [0, 0] }); } void S; void k; };
const book = {
  dim: [92, 94], hopY: bookY, crop: () => 33,
  paint(cv, v, l, S) {
    cv.home(0, bookY(S)); const f = wave(S.t, 0) * 1.6, side = v === 'side', cx = side ? 26 : 22;
    // 1まいの 面: s … ひだり(-1)・みぎ(1)、u … 背から そと、q … おくから 手前
    const W = side ? 25 : 22.6, D = side ? 6.4 : 8, y0 = side ? 37.4 : 36; const P = (s, up, w) => (u, q) => { const x = cx + s * (u * W * w) + (q - 0.5) * (side ? 3.4 : s * 2.6), bow = Math.sin(u * Math.PI * 0.55) * (5.4 + up) - u * u * (1.2 - f * 0.9) * 1.6; return [x, y0 + q * D - bow * 0.72 + 2.4]; };
    const leaf = (s, up, w, m, n) => { const F = P(s, up, w), A = [], B = []; for (let i = 0; i <= 12; i++) { A.push(F(i / 12, 0)); B.unshift(F(i / 12, 1)); } const id = cv.part({ ol: 'line' }); cv.poly([...A, ...B], m, { n: [s * -0.1, -0.1], tex: bandX(cv, s < 0 ? [[cx - W, -0.12], [cx - W * 0.5, 0.08], [cx, -0.4]] : [[cx, -0.45], [cx + W * 0.4, 0.02], [cx + W, -0.2]]) }); if (n) lines(cv, id, F, n, S); return [id, F]; };
    if (l === 'back') { for (const s of [-1, 1]) leaf(s, -1.6, 1.08, coverM); for (const s of [-1, 1]) { leaf(s, -0.8, 1.02, pageM); leaf(s, 0, 1, pageM, side ? 4 : 5); } 
      // めくれる ページ
      const t = S.t, s = Math.cos(t * Math.PI), hgt = Math.sin(t * Math.PI) * 13, id = cv.part({ ol: 'line' }); const A = curve([[cx - 1.4, y0 + 2], [cx - 1.4 + s * W * 0.5, y0 - hgt * 0.9], [cx - 1.4 + s * W * 0.9, y0 - hgt * 0.8]], 5), B = A.map(([x, y]) => [x + 3, y + D]).reverse(); if (v !== 'front') cv.poly([...A, ...B], pageM, { n: [-0.1, -0.2] }); void id; return; }
    // 手前の 半分の ページ（人の ひざの 前）
    for (const s of [-1, 1]) { const F = P(s, 0, 1), A = [], B = []; for (let i = 0; i <= 12; i++) { A.push(F(i / 12, 0.62 - 0.12 * Math.sin((i / 12) * Math.PI))); B.unshift(F(i / 12, 1)); } cv.part({ ol: 'soft', cast: false }); cv.poly([...A, ...B], pageM, { n: [s * -0.1, -0.1], tex: bandX(cv, s < 0 ? [[cx - W, -0.12], [cx - W * 0.5, 0.08], [cx, -0.4]] : [[cx, -0.45], [cx + W * 0.4, 0.02], [cx + W, -0.2]]) }); lines(cv, cv.cur, (u, v) => F(u, 0.55 + v * 0.45), 2, S); }
    // 手前の ふち（表紙の あつみ・金の かど・しおり）
    for (const s of [-1, 1]) { const F = P(s, -1.6, 1.08), G2 = P(s, 0, 1), A = [], B = [], C = []; for (let i = 0; i <= 12; i++) { const [x, y] = F(i / 12, 1), g = G2(i / 12, 1); A.push([x, y + 0.6]); B.unshift([x, y + 2.2]); C.push(g); } plate(cv, [...C, ...A.slice().reverse()], pageM, { n: [0, 0.1] }); for (let i = 1; i < 3; i++) seam(cv, cv.cur, C.map(([x, y], k) => [mix(x, A[k][0], i / 3), mix(y, A[k][1], i / 3)]), 0.4, 0.1); plate(cv, [...A, ...B], coverM, { bw: 0.7 }); const e = F(1, 1); plate(cv, [[e[0] - s * 5, F(0.8, 1)[1] + 0.4], [e[0] + s * 0.6, e[1] + 0.4], [e[0] + s * 0.6, e[1] + 2.6], [e[0] - s * 5, F(0.8, 1)[1] + 2.4]], goldK, { bw: 0.6 }); ball(cv, e[0] - s * 1.4, e[1] + 1.4, 0.7, 0.7, rubyG, { ol: 'soft' }); }
    const sp = [cx + (side ? 1.7 : 0), y0 + D + 3]; plate(cv, rr(sp[0] - 2, sp[1] - 2.4, 4, 3.6, 1), coverM, { bw: 1 }); star(cv, sp[0], sp[1] - 0.6, 1.4, starM); { const w = wave(S.t, 0.2) * 0.8; cv.part({ ol: 'line' }); cv.poly([[sp[0] - 1, sp[1] + 1], [sp[0] + 1, sp[1] + 1], [sp[0] + 1 + w, sp[1] + 4.6], [sp[0] + w, sp[1] + 3.6], [sp[0] - 1 + w, sp[1] + 4.6]], rubyG, { n: 'row' }); }
  },
  fx(g, v, S, l) {
    const cx = v === 'side' ? 26 : 22, y = bookY(S); if (l === 'under') { shadow(g, cx, 18); for (const [r, a] of [[17, 0.6], [12, 0.8]]) g.line(arc(cx, 48.8, r, r * 0.12, 0, 360, 40), '#b08aff', a, 2); g.ell(cx, 48.8, 16, 1.8, '#8a5aff', 0.3, true); return; }
    // うかぶ 文字と 星
    const T = ['1010', '0110', '1101'], L = v === 'side' ? [[3, 30], [48, 28], [44, 16], [6, 16]] : [[1, 32], [42, 30], [39, 16], [4, 14]]; L.forEach(([x, q], i) => { const p = (S.t + i * 0.25) % 1, a = Math.sin(p * Math.PI), yy = q + y - p * 8; if (i % 2) g.star(x, yy, 2.2 * a, '#e0c8ff'); else { const c = ['#d8b8ff', '#a8e0ff'][i >> 1]; g.line(arc(x, yy, 2.1, 2.1, 0, 360, 14), c, a, 1); g.line([[x, yy - 1.5], [x + 1.3, yy + 0.8], [x - 1.3, yy + 0.8], [x, yy - 1.5]], c, a, 1); } }); void T;
  },
};

// ───────────── 空飛ぶ カード（大きな 赤い カード・ICと 星の しるし・ポイントの 玉） ─────────────
const cardR = gloss('#d8202e'), chipM = fineMat({ r: ['#6a4a10', '#a8801c', '#dcb03c', '#f6d870', '#fff4c0', '#ffffff'], ln: '#4a300a' });
const cardY = (S) => -0.6 + wave(S.t, 0) * 0.5;
const flying_card = {
  dim: [84, 94], hopY: cardY, crop: () => 42,
  paint(cv, v, l, S) {
    cv.home(0, cardY(S)); if (l === 'front') return; const side = v === 'side', cx = side ? 24 : 22, y = 40.6, t = wave(S.t, 0.1) * 0.4;
    // 面（おくゆきの ある 板）: u 左右、q おくゆき
    const P = side ? (u, q) => [cx - 23 + u * 46 + (q - 0.5) * 5, y - 2.6 + q * 7 + (u - 0.5) * (1.6 + t)] : (u, q) => { const w = mix(15.6, 21, q); return [cx + (u - 0.5) * 2 * w, y - 4 + q * 9.4 + (u - 0.5) * t * 2]; };
    const Q = (a, b, c, d) => [P(a, b), P(c, b), P(c, d), P(a, d)], R = (a, b, c, d, r = 0.05) => [P(a + r, b), P(c - r, b), P(c, b + r * 3), P(c, d - r * 3), P(c - r, d), P(a + r, d), P(a, d - r * 3), P(a, b + r * 3)];
    const low = R(0, 0, 1, 1).map(([x, q]) => [x, q + 1.8]); plate(cv, low, cloth6('#7a0e1c'), { bw: 0.6 }); const id = plate(cv, R(0, 0, 1, 1), cardR, { n: [-0.05, -0.1], tex: bandX(cv, [[cx - 22, 0.05], [cx - 6, -0.14], [cx - 2, 0.16], [cx + 6, 0.2], [cx + 8, -0.12], [cx + 22, -0.3]]) });
    patch(cv, id, Q(-0.1, 0.68, 1.1, 0.84), white); patch(cv, id, Q(-0.1, 0.9, 1.1, 0.94), goldK); const c = plate(cv, R(0.08, 0.2, 0.24, 0.54, 0.02), chipM, { bw: 0.5 }); seam(cv, c, [P(0.16, 0.2), P(0.16, 0.54)], 0.7); seam(cv, c, [P(0.08, 0.37), P(0.24, 0.37)], 0.7);
    for (const [u, r] of [[0.8, 0]]) { const p = P(u, 0.36); void r; cv.part({ ol: 'soft', cast: false }); cv.poly(st5(p[0], p[1], 2.7, 0.62), starM, { n: 'bevel', bw: 0.8 }); } for (let i = 0; i < 4; i++) patch(cv, id, Q(0.32 + i * 0.09, 0.42, 0.39 + i * 0.09, 0.54), snow);
  },
  fx(g, v, S, l) {
    const cx = v === 'side' ? 24 : 22, y = cardY(S); if (l === 'under') { shadow(g, cx, 18); g.ell(cx, 47 + y, 22, 3, '#ff8a7a', 0.35, true); for (const d of [-1, 1]) gpoly(g, [[cx + d * 14 - 2, 46 + y], [cx + d * 14 + 2, 46 + y], [cx + d * 14 + 3.4, 50], [cx + d * 14 - 3.4, 50]], '#ffd86a', 0.5); return; }
    for (let i = 0; i < 5; i++) { const p = (S.t + i / 5) % 1, x = (v === 'side' ? 6 + i * 11 + p * 6 : 1 + i * 10.4), q = 44 + y - p * 22, a = Math.sin(p * Math.PI) ** 0.6; if (v !== 'side' && i > 0 && i < 4 && p < 0.9) continue; g.ell(x, q, 1.9, 1.9, '#8a5a10', a); g.ell(x, q, 1.6, 1.6, '#ffd23a', a); g.line([[x - 0.5, q + 0.8], [x - 0.5, q - 0.8], [x + 0.5, q - 0.8], [x + 0.5, q], [x - 0.5, q]], '#a06a10', a, 1); } if (v === 'side') speedLines(g, S, [[48, 30, 8, 0], [48, 38, 9, 0.5]], '#ffe0d0', 0.7);
  },
};

// ───────────── ハスの葉（大きな 葉・ピンクの 花・水の 玉） ─────────────
const leafM = fineMat({ r: ['#12502c', '#1c7a3a', '#34a24a', '#62c860', '#a6ec8a', '#f0ffd8'], th: [-0.4, -0.06, 0.32, 0.7, 0.92], ln: '#0a3018' }), leafD = cloth6('#1c7a3a'), lotM = fineMat({ r: ['#b03a78', '#e06aa0', '#ff9cc4', '#ffc8dc', '#fff0f6', '#ffffff'], th: [-0.5, -0.14, 0.22, 0.6, 0.88], ln: '#6a1a48' });
const flower = (cv, x, y, s, S) => { const o = 0.9 + wave(S.t) * 0.06; for (const [a, L] of [[-2.7, 0.9], [-0.44, 0.9], [-2.2, 1.05], [-0.94, 1.05], [-1.57, 1.15]]) { const b = -1.57 + (a + 1.57) * o; lock(cv, [x, y + 1.4 * s], [x + Math.cos(b - 0.2) * 3 * s, y + 1 * s + Math.sin(b) * 3 * s], [x + Math.cos(b) * 5.6 * L * s, y + 1 * s + Math.sin(b) * 5.6 * L * s], 1.9 * s, lotM, { tip: 0.15, ol: 'line', root: false, ease: 2 }); } for (const [a, L] of [[-2.4, 0.7], [-0.74, 0.7], [-1.57, 0.8]]) lock(cv, [x, y + 2 * s], [x + Math.cos(a - 0.15) * 2.4 * s, y + 1.6 * s + Math.sin(a) * 2 * s], [x + Math.cos(a) * 4.6 * L * s, y + 1.6 * s + Math.sin(a) * 4.6 * L * s], 1.9 * s, lotM, { tip: 0.15, ol: 'line', root: false, ease: 2 }); ball(cv, x, y + 1.4 * s, 1.2 * s, 0.9 * s, starM); };
const lY = (S) => -0.4 + wave(S.t, 0) * 0.4;
const lotus = {
  dim: [84, 94], hopY: lY, crop: () => 42,
  paint(cv, v, l, S) {
    const side = v === 'side', cx = side ? 22 : 20, W = side ? 23 : 20.6; cv.home(0, lY(S)); const w = wave(S.t, 0.1) * 0.4;
    if (l === 'back') {
      cv.part({ ol: 'line' }); cv.ell(cx, 46.6, W * 0.8, 2.6, leafD, { bias: -0.1 }); const E = arc(cx, 44, W, 5.4, 0, 360, 40).map(([x, y], i) => [x, y - Math.max(0, Math.cos(((i / 40) * TAU))) ** 6 * 2.4 - Math.max(0, -Math.cos(((i / 40) * TAU))) ** 6 * 2.4 + Math.sin(i * 1.3 + S.t * TAU) * 0.22]); const id = cv.part({ ol: 'line' }); cv.poly(E, leafM, { n: 'sphere', bias: -0.04 }); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU + 0.2; cv.crease([[cx, 43.4], [cx + Math.cos(a) * W * 0.9, 43.8 + Math.sin(a) * 4.8]], 0.2, 0.32, { parts: [id] }); cv.crease([[cx + 0.6, 43.8], [cx + Math.cos(a) * W * 0.9 + 0.5, 44.3 + Math.sin(a) * 4.8]], 0.16, -0.3, { parts: [id] }); }
      stripe(cv, id, [...E, E[0]], 0.5, cloth6('#8ade6a')); for (const [x, y, r] of [[cx - W * 0.6, 45.4, 1.3], [cx + W * 0.34, 46.4, 1], [cx - W * 0.2, 47, 0.8]]) { ball(cv, x + w * 0.5, y, r, r * 0.8, gem6('#a8e8ff'), { ol: 'soft' }); } if (v === 'back') flower(cv, cx - 15, 38.4, 0.8, S); return;
    }
    if (side) { flower(cv, 41, 38.4, 1.15, S); flower(cv, 3, 41, 0.62, S); } else if (v === 'front') { flower(cv, 36, 39.4, 1.05, S); flower(cv, 4, 42, 0.62, S); } else flower(cv, 36, 39, 1.05, S);
  },
  fx(g, v, S, l) { const cx = v === 'side' ? 22 : 20; if (l === 'under') { for (let i = 0; i < 3; i++) { const p = (S.t + i / 3) % 1; g.line(arc(cx, 48.6, 14 + p * 14, 1.4 + p * 1.6, 0, 360, 40), '#a8e8ff', 0.85 * (1 - p), 2); } g.ell(cx, 48.6, 20, 2, '#5ab8e8', 0.4, true); return; } if (v === 'side') for (let i = 0; i < 5; i++) { const p = (S.t + i / 5) % 1; g.ell(44 + p * 9, 46 - Math.sin(p * Math.PI) * (4 + i % 3 * 2), 0.8, 0.9, '#c8f2ff', 0.95 * (1 - p)); } sparkles(g, S, [[cx - 14, 44, 1.6], [cx + 9, 45.4, 1.5, 0.5]], ['#ffffff']); },
};

// ───────────── 空飛ぶ ほうき（まがった 柄・黒ねこ・リボン・星の 粉） ─────────────
const straw = fineMat({ r: ['#6a3a10', '#9a5e1c', '#cc8a30', '#eab650', '#fce08a', '#fff8d0'], ln: '#3c1e08' }), catM = fineMat({ r: ['#0c0a16', '#1a1828', '#2c2a42', '#46446a', '#7472a0', '#d0d0f0'], th: [-0.3, 0.04, 0.44, 0.76, 0.93], ln: '#06050e' }), ribR = cloth6('#e83a5a');
const catS = (cv, x, y, s, S) => { const w = wave(S.t, 0) * 1.4; const T = curve([[x + 2 * s, y], [x + 5 * s, y - 1 * s], [x + 5.6 * s + w * 0.3, y - 5 * s], [x + 7.6 * s + w, y - 7 * s]], 5); cv.part({ ol: 'line' }); cv.stroke(T, 0.8 * s, catM); cv.part({ ol: 'line' }); cv.poly(shape([[x - 2.4 * s, y + 1 * s], [x - 2 * s, y - 3 * s], [x + 0.4 * s, y - 4 * s], [x + 2.6 * s, y - 1.6 * s], [x + 2.6 * s, y + 1 * s]], 4), catM, { n: 'sphere' }); for (const d of [-1, 1]) plate(cv, [[x - 1.4 * s + d * 1.9 * s - 1.1 * s, y - 6 * s], [x - 1.4 * s + d * 2.3 * s, y - 9.4 * s], [x - 1.4 * s + d * 1.9 * s + 1.1 * s, y - 6 * s]], catM, { bw: 0.5 }); ball(cv, x - 1.4 * s, y - 5 * s, 3.4 * s, 2.9 * s, catM); for (const d of [-1, 1]) eye(cv, x - 1.8 * s + d * 1.4 * s, y - 5 * s, 1.7 * s, 2 * s, { side: d, iris: ['#6a7a10', '#c8d82a', '#f8ffa0'], white: null, pupil: 'slit', lid: 0.05, shut: S.f === 3, smile: true, hi2: false }); rod(cv, [[x - 3.4 * s, y - 2.4 * s], [x + 0.6 * s, y - 2.4 * s]], 0.5 * s, ribR); ball(cv, x - 1.8 * s, y - 1.9 * s, 0.7 * s, 0.7 * s, goldK); };
const brY = (S) => -0.5 + wave(S.t, 0) * 0.5;
const broom = {
  dim: [92, 94], hopY: brY, crop: () => 38, lean: () => -0.06,
  paint(cv, v, l, S) {
    cv.home(0, brY(S)); const w = wave(S.t, 0.15);
    if (v === 'side') {
      if (l === 'back') return;
      const tail = (n, r) => { for (let i = 0; i < n; i++) { const k = (i / (n - 1) - 0.5) * 2, q = wave(S.t, i * 0.13) * 0.5; lock(cv, [38.6, 41.6 + k * 1], [44, 40.4 + k * 4], [53 - Math.abs(k) * 2.4, 40 + k * 4.4 + q], r, straw, { tip: 0.3, ol: i % 2 ? 'soft' : 'line', cast: i % 2 === 0 }); } };
      tail(9, 1.6); rod(cv, curve([[-6, 37], [4, 39.6], [16, 42.6], [28, 42.4], [40, 41.4]], 6), 1.15, wood); ball(cv, -6, 36.8, 1.7, 1.7, starM); star(cv, -6, 36.8, 1, rubyG, { ol: 'none' }); for (const x of [38.6, 40.8]) rod(cv, [[x, 39], [x + 0.2, 44]], 0.62, ribR); { cv.part({ ol: 'line' }); cv.poly(shape([[40, 44], [43, 46], [44.4 + w * 0.6, 49.4], [41.6, 47.4]], 3), ribR, { n: 'sphere' }); } catS(cv, 43.6, 37.6, 1.02, S);
      // 前に つるした ランプ
      rod(cv, [[1, 39], [1 + w * 0.2, 42]], 0.24, black, { ol: 'none' }); plate(cv, rr(-0.8 + w * 0.3, 42.4, 3.8, 4.4, 1), starM, { bw: 0.8 }); plate(cv, rr(-1.2 + w * 0.3, 41.6, 4.6, 1.2, 0.4), black, { bw: 0.4 }); plate(cv, rr(-1.2 + w * 0.3, 46, 4.6, 1.2, 0.4), black, { bw: 0.4 }); return;
    }
    const cx = 20, back = v === 'back';
    if (l === 'back') { if (!back) { for (let i = 0; i < 7; i++) { const k = (i / 6 - 0.5) * 2; lock(cv, [cx + k, 41], [cx + k * 5, 38], [cx + k * 8, 35 + Math.abs(k) * 2], 1.5, straw, { tip: 0.3, ol: 'line' }); } catS(cv, cx + 13, 38, 0.95, S); } else rod(cv, [[cx, 42], [cx, 36]], 1, wood); return; }
    if (!back) { rod(cv, [[cx, 41], [cx, 45.4]], [1.3, 1.6], wood); ball(cv, cx, 46.4, 2.3, 2.3, starM); star(cv, cx, 46.4, 1.4, rubyG, { ol: 'none' }); rod(cv, [[cx + 5, 42], [cx + 5 + w * 0.2, 43.6]], 0.24, black, { ol: 'none' }); plate(cv, rr(cx + 3.2 + w * 0.3, 43.4, 3.6, 4.2, 1), starM, { bw: 0.8 }); plate(cv, rr(cx + 2.8 + w * 0.3, 42.8, 4.4, 1.1, 0.4), black, { bw: 0.4 }); plate(cv, rr(cx + 2.8 + w * 0.3, 47, 4.4, 1.1, 0.4), black, { bw: 0.4 }); return; }
    for (let i = 0; i < 9; i++) { const k = (i / 8 - 0.5) * 2, q = wave(S.t, i * 0.13) * 0.4; lock(cv, [cx + k * 1.4, 40], [cx + k * 5, 44], [cx + k * 7 + q, 50 - Math.abs(k) * 2.4], 1.7, straw, { tip: 0.3, ol: i % 2 ? 'soft' : 'line', cast: i % 2 === 0 }); } for (const y of [40, 41.8]) rod(cv, [[cx - 2.6, y], [cx + 2.6, y]], 0.62, ribR); for (const d of [-1, 1]) { cv.part({ ol: 'line' }); cv.poly(shape([[cx, 41], [cx + d * 4.4, 38.6], [cx + d * 5, 42]], 3), ribR, { n: 'sphere' }); } ball(cv, cx, 41, 1.1, 1.1, goldK);
  },
  fx(g, v, S, l) { const s = v === 'side'; if (l === 'under') { shadow(g, s ? 24 : 20, 14); return; } for (let i = 0; i < 9; i++) { const p = (S.t + i * 0.27) % 1; if (s) g.star(50 + p * 15, 40 + ((i * 5) % 9) - 4 + p * 3, 2 * (1 - p) + 0.2, ['#ffe27a', '#ffffff', '#c8b0ff'][i % 3], 0.95 * (1 - p * 0.6)); else g.star(20 + ((i * 7) % 22) - 11, 44 + p * 6 - (i % 3), 1.5 * Math.sin(p * Math.PI) + 0.1, ['#ffe27a', '#ffffff', '#c8b0ff'][i % 3]); } if (s) { glowDot(g, 1, 44, 5.4, '#ffe08a', 0.6); speedLines(g, S, [[46, 22, 8, 0], [44, 30, 9, 0.5]], '#ffffff', 0.7); } else if (v === 'front') glowDot(g, 25, 45.6, 5, '#ffe08a', 0.6); },
};

// ───────────── ほうき星（かおの ある 大きな 星・7色の 尾） ─────────────
const faceOn = (cv, x, y, s, S) => { for (const d of [-1, 1]) eye(cv, x + d * 2.2 * s, y, 1.9 * s, 2.4 * s, { side: d, iris: ['#3a2414', '#5a3820', '#a87848'], white: null, lid: 0, shut: S.f === 3, smile: true, hi2: false, pr: 0.3 }); cv.crease([[x - 0.9 * s, y + 1.9 * s], [x, y + 2.4 * s], [x + 0.9 * s, y + 1.9 * s]], 0.16, -0.9); for (const d of [-1, 1]) cv.glaze(x + d * 3.8 * s, y + 1.4 * s, 1.1 * s, 0.7 * s, '#ff7a7a', 0.6); };
const sY = (S) => -0.8 + wave(S.t, 0) * 0.5;
const bigStar = (cv, x, y, r, sy, S, rot = 0) => { const P = Array.from({ length: 10 }, (_, i) => { const t = -Math.PI / 2 + rot + (i * Math.PI) / 5, R = i % 2 ? r * 0.54 : r; return [x + Math.cos(t) * R, y + Math.sin(t) * R * sy]; }); cv.part({ ol: 'line' }); const R2 = shape(P, 3); cv.poly(R2, starM, { n: 'bevel', bw: 2.6, bs: 0.9 }); return cv.cur; };
const shooting_star = {
  dim: [92, 94], hopY: (S) => sY(S) + 0.3, crop: () => 42, lean: () => -0.05,
  paint(cv, v, l, S) {
    cv.home(0, sY(S)); const s = v === 'side', cx = s ? 28 : 20, tilt = wave(S.t, 0.2) * 0.06;
    if (l === 'back') { if (s) for (const [y, L, c, k] of [[41, 26, '#ff8ac0', 0], [44, 32, '#ffd84a', 0.25], [47, 24, '#7ad0ff', 0.5]]) { const q = wave(S.t, k) * 1.2, P = curve([[30, y], [42, y + q * 0.4], [50, y - 0.6 + q], [30 + L, y - 1.4 - q * 0.5]], 6); cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => 2.2 * (1 - i / (P.length + 2)) + 0.2), gem6(c)); } return; }
    const id = bigStar(cv, cx, 45, 13.4, 0.52, S, tilt + (v === 'back' ? 0 : 0)); void id; if (v !== 'back') faceOn(cv, cx - (s ? 2.4 : 0), 45, 1, S); else for (const d of [-1, 1]) cv.crease([[cx + d * 2, 43], [cx + d * 6, 47]], 0.3, -0.3);
  },
  fx(g, v, S, l) { const s = v === 'side', cx = s ? 28 : 20, y = sY(S); if (l === 'under') { shadow(g, cx, 14); g.ell(cx, 43.4 + y, 19, 8, '#fff0a0', 0.45, true); if (s) ['#ff7a9a', '#ffb04a', '#ffe86a', '#7ae08a', '#6ac0ff', '#b08aff'].forEach((c, i) => g.line(curve([[34, 39 + i * 1.7], [48, 38.6 + i * 1.7 + wave(S.t, i * 0.1)], [62, 37 + i * 1.9 + wave(S.t, i * 0.1 + 0.3) * 1.6]], 6), c, 0.5, 5)); return; } for (let i = 0; i < 8; i++) { const p = (S.t + i * 0.29) % 1; g.star(s ? 36 + p * 25 : cx - 18 + ((i * 11) % 37), s ? 38 + ((i * 4) % 11) : 40 + ((i * 5) % 10) - p * 5, 2.1 * Math.sin(p * Math.PI) + 0.1, ['#ffffff', '#ffe27a', '#a8e8ff', '#ffb0dc'][i % 4]); } },
};

// ───────────── 三日月（光る 月・うさぎの クッション・星の ゆれかざり） ─────────────
const moonM = fineMat({ r: ['#a87a30', '#d8aa50', '#f8d878', '#fff0ac', '#fffbe0', '#ffffff'], th: [-0.46, -0.12, 0.26, 0.64, 0.9], ln: '#5a3c18' });
const crY = (S) => -0.6 + wave(S.t, 0) * 0.5;
const crescent = {
  dim: [84, 94], hopY: crY, crop: () => 34,
  paint(cv, v, l, S) {
    cv.home(0, crY(S)); const s = v === 'side', cx = s ? 24 : 22;
    const moon = () => { const id = cv.part({ ol: 'line' }), A = [], B = []; for (let i = 0; i <= 34; i++) { const u = i / 34, t = (-14 + 208 * u) * Math.PI / 180, r = 20.8 - Math.sin(u * Math.PI) ** 0.8 * 7.6; A.push([cx + Math.cos(t) * 20.8, 27 + Math.sin(t) * 20.4]); B.unshift([cx + Math.cos(t) * r, 27 + Math.sin(t) * (r - 0.4)]); } cv.poly([...A, ...B], moonM, { n: 'sphere', sph: [cx, 30, 21, 19] }); for (const [x, y, r] of [[cx - 13, 38, 1.8], [cx + 8, 44, 1.5], [cx + 14.4, 36, 1.2], [cx - 4, 45, 1]]) { cv.crease(arc(x, y, r, r * 0.8, 0, 360, 12), 0.18, -0.35, { parts: [id] }); cv.glaze(x, y, r, r * 0.8, '#d89a4a', 0.3); } return id; };
    if (l === 'back') { plate(cv, shape([[cx - 11, 40], [cx - 10, 35.6], [cx, 34.6], [cx + 10, 35.6], [cx + 11, 40]], 3), cloth6('#e88ab8'), { n: 'sphere' }); return; }
    const id = moon(); void id; if (v !== 'back') faceOn(cv, cx + (s ? -9 : 0), s ? 41 : 43, 0.86, { f: S.f }); else star(cv, cx, 43.6, 2.6, starM);
    for (const d of [-1, 1]) { const p = [cx + d * 20.2, 21.4]; ball(cv, p[0], p[1], 1.4, 1.4, rubyG); } for (const [d, L, c] of [[-14, 5, '#ff9ac8'], [-6.4, 3.4, '#8ae0ff'], [6.4, 3.4, '#ffe27a'], [14, 5, '#c0a0ff']]) { const w = wave(S.t, d * 0.03) * 0.8, y0 = 27 + Math.sqrt(Math.max(0, 1 - (d / 20.6) ** 2)) * 20.4; rod(cv, [[cx + d, y0], [cx + d + w, Math.min(49, y0 + L)]], 0.18, white, { ol: 'none' }); star(cv, cx + d + w, Math.min(48.8, y0 + L), 1.3, gem6(c), { ol: 'line' }); }
  },
  fx(g, v, S, l) { const cx = v === 'side' ? 24 : 22; if (l === 'under') { shadow(g, cx, 14); g.ell(cx, 31, 26, 20, '#fff2b0', 0.4, true); return; } sparkles(g, S, [[cx - 23, 20, 2.4], [cx + 22, 16, 2.2, 0.3], [cx - 20, 42, 1.8, 0.55], [cx + 22, 40, 2, 0.8], [cx + 16, 6, 1.8, 0.15]], ['#ffffff', '#fff0a0', '#ffc4ec']); },
};

// ───────────── 大きな シルクハット（つや・赤い リボン・うさぎ・トランプ・鳩） ─────────────
const hatM = fineMat({ r: ['#08060e', '#14101e', '#241e34', '#3e3656', '#70688e', '#dcd8f0'], th: [-0.28, 0.06, 0.44, 0.74, 0.9], ln: '#040308' }), bunny = fineMat({ r: ['#a898b0', '#d0c4d4', '#ece4ee', '#ffffff', '#ffffff', '#ffffff'], ln: '#5a4a6a' });
const hY2 = (S) => -0.6 + wave(S.t, 0) * 0.5;
const rabbit = (cv, x, y, s, S) => { const w = wave(S.t, 0.1) * 0.6; for (const d of [-1, 1]) { lock(cv, [x + d * 1.4 * s, y - 2 * s], [x + d * 2.2 * s, y - 6 * s], [x + d * 2.4 * s + w * d, y - 9.4 * s + (d > 0 ? Math.abs(w) : 0)], 1.4 * s, bunny, { tip: 0.6, ol: 'line' }); cv.part({ ol: 'none', cast: false }); cv.stroke([[x + d * 1.7 * s, y - 3.4 * s], [x + d * 2.3 * s + w * d * 0.8, y - 8 * s]], 0.55 * s, cloth6('#ff9ab8')); } ball(cv, x, y, 3.8 * s, 3.4 * s, bunny); for (const d of [-1, 1]) { eye(cv, x + d * 1.6 * s, y - 0.2 * s, 1.5 * s, 2 * s, { side: d, iris: ['#6a1024', '#c02a48', '#ff8aa0'], white: null, lid: 0, shut: S.f === 3, smile: true, hi2: false }); cv.glaze(x + d * 2.6 * s, y + 1.2 * s, 0.9 * s, 0.6 * s, '#ff8aa8', 0.6); } ball(cv, x, y + 0.9 * s, 0.5 * s, 0.4 * s, cloth6('#ff7a9a'), { ol: 'none' }); };
const silk_hat = {
  dim: [84, 94], hopY: hY2, crop: () => 34,
  paint(cv, v, l, S) {
    cv.home(0, hY2(S)); const s = v === 'side', cx = s ? 22 : 20, W = 15.4;
    if (l === 'back') { cv.part({ ol: 'line' }); cv.ell(cx, 30, W + 0.6, 3.6, hatM); cv.part({ ol: 'soft', cast: false }); cv.ell(cx, 30.2, W - 1, 2.7, cloth6('#7a1430'), { bulge: -0.6 }); if (v !== 'back') rabbit(cv, cx + (s ? 12.6 : 12.4), 26, 0.94, S); return; }
    // つばの ある 下・ぼうしの つつ（逆さ）
    const id = cv.part({ ol: 'line' }); cv.poly([...arc(cx, 30, W + 0.6, 3.6, 180, 0, 20), ...curve([[cx + W + 0.6, 30], [cx + W - 1.4, 38], [cx + W - 1, 45]], 4), ...arc(cx, 45, W - 1, 3.4, 0, 180, 16), ...curve([[cx - W + 1, 45], [cx - W + 1.4, 38], [cx - W - 0.6, 30]], 4)], hatM, { n: 'row', cx: 0.92 });
    patch(cv, id, [...arc(cx, 40, W + 1, 3.6, 180, 0, 16), ...arc(cx, 44, W + 1, 3.6, 0, 180, 16)], redA, { n: 'row' }); patch(cv, id, [...arc(cx, 40, W + 1, 3.6, 180, 0, 16), ...arc(cx, 40.7, W + 1, 3.6, 0, 180, 16)], goldK, { n: 'row' });
    // 上の ふち（人の 前）
    cv.part({ ol: 'line' }); cv.poly([...arc(cx, 30, W + 3.6, 4.6, 0, 180, 24), ...arc(cx, 30, W - 0.6, 2.8, 180, 0, 24)], hatM, { n: [-0.05, -0.3], tex: bandX(cv, [[cx - 18, 0], [cx - 10, 0.24], [cx - 2, -0.1], [cx + 18, -0.4]]) });
    plate(cv, shape([[cx - 5, 44], [cx - 5.4, 49], [cx, 50], [cx + 5.4, 49], [cx + 5, 44]], 2).map(([x, y]) => [x, Math.min(y, 49.6)]), pitch, { ol: 'none', n: [0, 0] }); void id; star(cv, cx, 45.4, 3, starM); for (const d of [-1, 1]) { cv.part({ ol: 'line' }); cv.poly(shape([[cx + d * 1.4, 45], [cx + d * 6, 42.6], [cx + d * 7, 46], [cx + d * 5, 48.6]], 3), redA, { n: 'sphere' }); } star(cv, cx, 45.4, 2.6, starM);
    if (v === 'front') rabbit(cv, cx + 12.4, 29.4, 0.94, S); if (s) rabbit(cv, cx + 13, 29.4, 0.94, S); rod(cv, [[cx - 14, 29], [cx - 19, 21 + wave(S.t) * 0.5]], 0.7, pitch); rod(cv, [[cx - 18, 22.6 + wave(S.t) * 0.4], [cx - 19.2, 20.6 + wave(S.t) * 0.5]], 0.75, white);
  },
  fx(g, v, S, l) {
    const cx = v === 'side' ? 22 : 20, card = (x, y, a, c) => { const w = 2.4 * Math.abs(Math.cos(a)) + 0.3; gpoly(g, [[x - w - 0.3, y - 3.3], [x + w + 0.3, y - 3.3], [x + w + 0.3, y + 3.3], [x - w - 0.3, y + 3.3]], '#2a1a3a', 0.9); gpoly(g, [[x - w, y - 3], [x + w, y - 3], [x + w, y + 3], [x - w, y + 3]], '#ffffff', 1); if (w > 1.2) gpoly(g, [[x, y - 1.6], [x + w * 0.6, y], [x, y + 1.6], [x - w * 0.6, y]], c, 1); };
    for (let i = 0; i < 6; i++) { const a = (S.t + i / 6) * TAU, sn = Math.sin(a), x = cx + Math.cos(a) * 24, y = 36 + sn * 6 + hY2(S); if ((sn < 0) === (l === 'under')) card(x, y, a * 2, i % 2 ? '#e0283a' : '#2a2440'); }
    if (l === 'under') { shadow(g, cx, 13); g.ell(cx, 48.8, 15, 1.8, '#ffb0e0', 0.35, true); return; } sparkles(g, S, [[cx - 19, 19, 2.4], [cx + 20, 22, 2, 0.35], [cx - 8, 48, 1.8, 0.7]], ['#ffffff', '#ffe27a', '#ffb0e0']);
  },
};

// ───────────── 魔法陣の 円ばん（金の ふち・回る 紋・うかぶ 石） ─────────────
const discM = fineMat({ r: ['#0c0e36', '#181c5c', '#2a3488', '#4454b8', '#7c94ec', '#e4ecff'], th: [-0.32, 0.02, 0.4, 0.72, 0.92], ln: '#080a26' }), cyM = fineMat({ r: ['#1a8ac0', '#38b8e8', '#7ae4ff', '#c0f8ff', '#ffffff', '#ffffff'], th: [-0.6, -0.1, 0.5, 0.9, 1.05], ln: '#0c4a7a' });
const dY = (S) => -0.8 + wave(S.t, 0) * 0.5;
const magic_disc = {
  dim: [104, 100], hopY: (S) => dY(S) + 0.3, crop: () => 42,
  paint(cv, v, l, S) {
    const cx = 32, cy = 48; cv.home(0, dY(S)); if (l === 'front') { for (let i = 0; i < 4; i++) { const a = S.t * TAU / 4 + (i * TAU) / 4 + 0.4, sn = Math.sin(a); if (sn < 0.1) continue; const x = cx + Math.cos(a) * 27, y = cy - 7 + sn * 5; cv.part({ ol: 'line' }); cv.poly([[x, y - 3.4], [x + 1.6, y - 0.6], [x, y + 2.4], [x - 1.6, y - 0.6]], [gem6('#ff6a9a'), gem6('#6ae0ff'), gem6('#ffd84a'), gem6('#a88aff')][i], { n: 'bevel', bw: 1 }); } return; }
    for (let i = 0; i < 4; i++) { const a = S.t * TAU / 4 + (i * TAU) / 4 + 0.4, sn = Math.sin(a); if (sn >= 0.1) continue; const x = cx + Math.cos(a) * 27, y = cy - 7 + sn * 5; cv.part({ ol: 'line' }); cv.poly([[x, y - 3], [x + 1.4, y - 0.5], [x, y + 2], [x - 1.4, y - 0.5]], [gem6('#ff6a9a'), gem6('#6ae0ff'), gem6('#ffd84a'), gem6('#a88aff')][i], { n: 'bevel', bw: 0.9 }); }
    // 下の 水晶・ふち・面
    cv.part({ ol: 'line' }); cv.poly(shape([[cx - 17, cy + 2.4], [cx - 9, cy + 7.6], [cx, cy + 9.4], [cx + 9, cy + 7.6], [cx + 17, cy + 2.4]], 4), discM, { n: 'sphere', bias: -0.1 }); ball(cv, cx, cy + 7.6, 2.6, 2.2, cyM); cv.part({ ol: 'line' }); cv.ell(cx, cy + 1.8, 28, 7.2, goldK, { bias: -0.2 }); cv.part({ ol: 'line' }); cv.ell(cx, cy, 28, 7.2, goldK, { bulge: 0.6 }); cv.part({ ol: 'soft', cast: false }); cv.ell(cx, cy, 25, 6.2, discM, { bulge: -0.5 }); const id = cv.cur, E = (r, a) => [cx + Math.cos(a) * 25 * r, cy + Math.sin(a) * 6.2 * r], ring = (r, w) => { cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke(Array.from({ length: 41 }, (_, i) => E(r, (i / 40) * TAU)), w, cyM, { n: [-0.1, -0.2] }); };
    ring(0.93, 0.24); ring(0.74, 0.2); for (const k of [0, 1]) { const P = []; for (let i = 0; i <= 3; i++) P.push(E(0.74, S.t * TAU / 3 + (i * TAU) / 3 + k * Math.PI)); cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke(P, 0.24, cyM, { n: [-0.1, -0.2] }); } for (let i = 0; i < 12; i++) { const a = -S.t * TAU / 12 + (i * TAU) / 12, p = E(0.835, a); cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(i % 3 ? [[p[0] - 0.7, p[1]], [p[0], p[1] - 0.5], [p[0] + 0.7, p[1]], [p[0], p[1] + 0.5]] : st5(p[0], p[1], 1.4, 0.6), i % 3 ? cyM : starM, { n: [-0.1, -0.2] }); }
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.39, p = [cx + Math.cos(a) * 26.6, cy + Math.sin(a) * 6.8]; ball(cv, p[0], p[1] + 0.4, 0.9, 0.8, i % 2 ? rubyG : sapG, { ol: 'soft' }); }
  },
  fx(g, v, S, l) {
    const cx = 32, y = dY(S); if (l === 'under') { shadow(g, cx, 20, 0.22); g.line(arc(cx, 57, 20, 1.6, 0, 360, 40), '#8ae4ff', 0.6, 2); gpoly(g, [[cx - 17, 50], [cx + 17, 50], [cx + 20, 57.6], [cx - 20, 57.6]], '#7ad8ff', (px, q) => 0.34 * (1 - (q - 50) / 9)); g.ell(cx, 46 + y, 33, 9, '#8ab8ff', 0.3, true); return; }
    for (let i = 0; i < 8; i++) { const p = (S.t + i * 0.29) % 1, a = i * 2.4, x = cx + Math.cos(a) * 22, q = 48 + Math.sin(a) * 5 - p * 22 + y; g.line([[x, q], [x, q + 3]], '#a8f0ff', 0.8 * Math.sin(p * Math.PI), 2); if (i % 2) g.star(x, q, 1.7 * Math.sin(p * Math.PI), '#ffffff'); }
  },
};

// ───────────── 小さな 星（海と 陸・わっか・草花が 生えては 消える・月） ─────────────
const seaM = fineMat({ r: ['#0a2a6a', '#1450a4', '#2a80d8', '#58b4f4', '#a8e4ff', '#ffffff'], th: [-0.4, -0.06, 0.34, 0.72, 0.93], ln: '#061a48' }), landM = fineMat({ r: ['#14502a', '#227a36', '#42a844', '#7ad05c', '#c4f294', '#ffffff'], th: [-0.4, -0.06, 0.34, 0.72, 0.93], ln: '#0c3018' }), ringM = fineMat({ r: ['#6a4a8a', '#9a78c0', '#c8a8e8', '#ecd8ff', '#ffffff', '#ffffff'], ln: '#3c2458' });
const pY = (S) => -0.5 + wave(S.t, 0) * 0.5;
const LANDS = [[0, -0.5, 0.34, 0.26], [0.36, 0.1, 0.3, 0.32], [0.62, -0.3, 0.2, 0.18], [0.72, 0.42, 0.26, 0.2], [0.14, 0.56, 0.22, 0.16], [0.9, -0.05, 0.16, 0.24]];
const tiny_planet = {
  dim: [96, 112], ms: 100, hopY: (S) => pY(S), crop: () => 42,
  paint(cv, v, l, S) {
    const cx = 30, R = 15.6, cy = 53.4; cv.home(0, pY(S)); const RX = 27, RY = 5.6, rot = -0.14, E = (a, k = 1) => { const x = Math.cos(a) * RX * k, y = Math.sin(a) * RY * k; return [cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]; };
    const half = (a0, a1) => { for (const [k, w, m] of [[1, 1.3, ringM], [0.86, 0.8, starM]]) { cv.part({ ol: 'line' }); cv.stroke(Array.from({ length: 19 }, (_, i) => E(a0 + ((a1 - a0) * i) / 18, k)), w, m, { n: [-0.1, -0.35] }); } };
    if (l === 'back') { half(Math.PI, TAU); cv.part({ ol: 'line' }); cv.ell(cx, cy, R, R, seaM); const id = cv.cur, ids = [id];
      // 陸（自転）
      for (const [u, q, a, b] of LANDS) for (const w of [0, 1]) { const p = ((u + S.t + w) % 1) * 2 - 1; if (w || Math.abs(p) > 1.2) continue; const lon = p * Math.PI * 0.5, c = Math.cos(lon), x = cx + Math.sin(lon) * R * Math.sqrt(1 - q * q * 0.8), y = cy + q * R * 0.94; cv.part({ ol: 'soft', clip: ids, cast: false }); cv.poly(shape(Array.from({ length: 9 }, (_, i) => { const t = (i / 9) * TAU, r = 1 + Math.sin(i * 2.7 + u * 9) * 0.26; return [x + Math.cos(t) * a * R * r * Math.max(0.2, c), y + Math.sin(t) * b * R * r]; }), 3), landM, { n: 'sphere', sph: [cx, cy, R, R] }); }
      for (const [u, q, L] of [[0.2, -0.24, 7], [0.7, 0.24, 8], [0.45, 0.6, 5]]) { const p = ((u + S.t * 1) % 1) * 2 - 1, x = cx + p * R * 1.1; const n = []; for (let k = 0; k < cv.parts.length; k++) if (k >= id) n.push(k); cv.part({ ol: 'none', clip: n, cast: false }); cv.stroke([[x - L / 2, cy + q * R], [x + L / 2, cy + q * R + 0.4]], [0.6, 0.9], snow, { n: [-0.2, -0.2] }); }
      // 草と 花（生えて 消える）
      for (const [d, k, c] of [[-10.4, 0, '#ff6a9a'], [10.6, 0.33, '#ffd84a'], [-5.6, 0.66, '#8a9aff'], [6, 0.15, '#ff9a4a'], [13.4, 0.5, '#ff8ad0'], [-13.6, 0.8, '#ffe27a']]) { const h = Math.max(0, Math.sin(((S.t + k) % 1) * Math.PI)) * 4.6, y = cy - Math.sqrt(R * R - d * d), a = Math.atan2(y - cy, d); if (h < 0.7) continue; const e = [cx + d + Math.cos(a) * h, y + Math.sin(a) * h]; rod(cv, [[cx + d, y + 0.6], e], 0.4, landM); for (const s of [-1, 1]) { cv.part({ ol: 'soft', cast: false }); cv.lock([cx + d, y + 0.4], [cx + d + s * 1.2, y - h * 0.3], [cx + d + s * 2, y - h * 0.55], 0.6, 0.2, landM); } for (let i = 0; i < 5; i++) { const t = (i / 5) * TAU; cv.part({ ol: 'soft', cast: false }); cv.ell(e[0] + Math.cos(t) * h * 0.26, e[1] + Math.sin(t) * h * 0.26, h * 0.24, h * 0.24, gem6(c)); } ball(cv, e[0], e[1], h * 0.17, h * 0.17, starM, { ol: 'none' }); } return; }
    half(0, Math.PI); { const a = S.t * TAU, p = E(a, 1.12); if (Math.sin(a) > -0.2) ball(cv, p[0], p[1] - 2, 2.3, 2.3, moonM); }
  },
  fx(g, v, S, l) { const cx = 30; if (l === 'under') { g.ell(cx, 69.6, 13, 1.4, '#1a1440', 0.24, true); g.ell(cx, 52, 24, 19.4, '#8ac8ff', 0.3, true); return; } for (let i = 0; i < 4; i++) { const p = (S.t + i / 4) % 1, a = i * 1.6 + 0.4; g.ell(cx + Math.cos(a) * (12 + p * 8), 66 + p * 5, 0.9 * (1 - p) + 0.3, 0.8 * (1 - p) + 0.3, '#8a7a9a', 0.9 * (1 - p)); } sparkles(g, S, [[4, 40, 2.2], [56, 44, 2, 0.35], [8, 64, 1.8, 0.65], [52, 62, 2, 0.85], [2, 14, 1.8, 0.2], [57, 18, 1.8, 0.5]], ['#ffffff', '#fff0a0', '#c0e4ff']); },
};

// ───────────── 大なべの ふたの そり（第140回 A班）: みがいた 銀の ふた・銅の ふち・まるまった 木の そり足・うしろに おたまの さお と ランプ ─────────────
const lidM = fineMat({ r: ['#46526e', '#7484a2', '#aab8d0', '#d6e0f0', '#f6faff', '#ffffff'], th: [-0.3, 0.02, 0.36, 0.66, 0.88], ln: '#28304a' });
const copM = fineMat({ r: ['#5a240c', '#94461c', '#cc7434', '#eca05c', '#ffd2a0', '#ffffff'], th: [-0.3, 0.02, 0.42, 0.76, 0.92], ln: '#3a180a' });
const runM = wood, glassY = gem6('#ffcf5a'), enam = cloth6('#3a7ac0');
const zY = (S) => -0.5 + wave(S.t, 0) * 0.45;
// おたま（さおの 上に まるい さじ。x … さおの いち、y0 … さじの 上、y1 … 根もと）
const ladleS = (cv, x, y0, y1) => { rod(cv, curve([[x, y1], [x + 0.6, (y0 + y1) / 2], [x, y0 + 7]], 6), 0.95, runM); rod(cv, [[x, y0 + 9.6], [x, y0 + 6]], 1.3, copM); cv.part({ ol: 'line' }); cv.poly(shape([[x - 5.4, y0 + 1.6], [x - 4.6, y0 + 5], [x - 2, y0 + 7.4], [x + 2, y0 + 7.4], [x + 4.6, y0 + 5], [x + 5.4, y0 + 1.6]], 4), lidM, { n: 'sphere' }); ball(cv, x, y0 + 1.6, 5.4, 2, lidM, { bulge: 0.4 }); ball(cv, x, y0 + 1.8, 4.2, 1.3, black, { ol: 'none' }); };
const lampS = (cv, x, y, sw) => { rod(cv, [[x - sw * 0.5, y - 3.6], [x, y - 1.4]], 0.3, black); plate(cv, rr(x - 2.3, y - 1.4, 4.6, 1.2, 0.5), copM, { bw: 0.4 }); plate(cv, rr(x - 1.9, y - 0.2, 3.8, 4.2, 0.7), glassY, { bw: 0.6 }); for (const d of [-1.9, 0, 1.9]) rod(cv, [[x + d, y - 0.2], [x + d, y + 4]], 0.22, black, { ol: 'none' }); plate(cv, rr(x - 2.4, y + 3.9, 4.8, 1.2, 0.5), copM, { bw: 0.4 }); };
const lidS = (cv, cx, cy, rx) => {
  cv.part({ ol: 'line' }); cv.poly(shape([[cx - rx * 0.86, cy + 1.6], [cx - rx * 0.5, cy + 4.6], [cx, cy + 5.6], [cx + rx * 0.5, cy + 4.6], [cx + rx * 0.86, cy + 1.6]], 4), lidM, { n: 'sphere', bias: -0.16 });
  ball(cv, cx, cy + 1, rx, 5.4, copM, { bias: -0.1 }); const id = ball(cv, cx, cy, rx - 0.6, 5, lidM, { bulge: 0.5 });
  const E = (k, a) => [cx + Math.cos(a) * (rx - 0.6) * k, cy + Math.sin(a) * 5 * k], ring = (k, w, m) => { cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke(Array.from({ length: 41 }, (_, i) => E(k, (i / 40) * TAU)), w, m, { n: [-0.1, -0.2] }); };
  ring(0.9, 0.34, enam); ring(0.62, 0.18, chrome);
  for (let i = 0; i < 18; i++) { const p = E(0.78, (i / 18) * TAU + 0.1); cv.part({ ol: 'none', clip: id, cast: false }); cv.poly([[p[0] - 1, p[1]], [p[0], p[1] - 0.5], [p[0] + 1, p[1]], [p[0], p[1] + 0.5]], i % 3 ? enam : copM, { n: [-0.1, -0.2] }); }
};
const runner = (cv, x0, x1, y, r = 1) => rod(cv, curve([[x1 + 2, y - 0.6], [x1, y], [(x0 + x1) / 2, y], [x0 + 5, y], [x0 + 0.6, y - 2.2], [x0 - 0.6, y - 6], [x0 + 2.4, y - 8.6], [x0 + 5, y - 6.6], [x0 + 3.6, y - 4.6]], 5), r, runM);
const qv_dish_sled = {
  dim: [96, 96], hopY: (S) => zY(S) + 0.4, crop: () => 33,
  paint(cv, v, l, S) {
    const sw = wave(S.t, 0.2) * 1.1, y = 46.6;
    if (v === 'side') {
      const cx = 28;
      if (l === 'back') { runner(cv, 6, 50, 55.4, 0.8); cv.home(0, zY(S)); ladleS(cv, 50.6, 12, y + 1); lampS(cv, 45.2 + sw * 0.4, 23, sw); rod(cv, curve([[50.4, 18.4], [47.6, 18.2], [45.2 + sw * 0.1, 20]], 4), 0.4, copM); lidS(cv, cx, y, 25); return; }
      for (const x of [15, 40]) { rod(cv, [[x, y + 5.2], [x - 0.6, 56]], 1, runM); ball(cv, x, y + 5.4, 1.4, 1.1, copM, { ol: 'soft' }); }
      runner(cv, 3, 52, 56.8); ball(cv, 7.2, 51, 0.8, 0.8, copM, { ol: 'soft' });
      cv.home(0, zY(S)); rod(cv, curve([[4.6, 49.4], [7, 44.6], [13, 41.4], [18.6, 39]], 5), 0.42, cloth6('#c03a48')); // 前の たづな
      return;
    }
    const cx = 23, fr = v === 'front';
    if (l === 'back') { cv.home(0, zY(S)); if (fr) { ladleS(cv, cx + 11, 10, y); rod(cv, curve([[cx + 11.4, 17], [cx + 14.4, 16.8], [cx + 16.4 + sw * 0.1, 19]], 4), 0.4, copM); lampS(cv, cx + 16.4 + sw * 0.4, 22, sw); } lidS(cv, cx, y, 20.4); return; }
    for (const d of [-1, 1]) { const x = cx + d * 12.4; if (fr) { rod(cv, [[x, y + 5], [x, 56.6]], 1.1, runM); rod(cv, curve([[x, 56.8], [x + d * 0.4, 52.6], [x, 49.4]], 4), 1.7, runM); ball(cv, x, 49.4, 2, 1.8, runM); ball(cv, x, 49.4, 0.8, 0.7, copM, { ol: 'soft' }); } else { rod(cv, [[x, y + 5], [x, 56.6]], 1.2, runM); plate(cv, rr(x - 1.5, 54.8, 3, 2.6, 0.6), copM, { bw: 0.5 }); } }
    cv.home(0, zY(S)); if (fr) rod(cv, curve([[cx - 12, 47.6], [cx - 6, 44.4], [cx, 43.4], [cx + 6, 44.4], [cx + 12, 47.6]], 5), 0.42, cloth6('#c03a48')); else { ladleS(cv, cx + 11, 10, y + 2); rod(cv, curve([[cx + 11.4, 17], [cx + 14.4, 16.8], [cx + 16.4 + sw * 0.1, 19]], 4), 0.4, copM); lampS(cv, cx + 16.4 + sw * 0.4, 22, sw); }
  },
  fx(g, v, S, l) {
    const cx = v === 'side' ? 28 : 23; if (l === 'under') { g.ell(cx, 57, v === 'side' ? 26 : 17, 1.4, '#1a1440', 0.22, true); return; }
    const w = 0.55 + wave(S.t, 0.3) * 0.12; if (v === 'side') glowDot(g, 45.2, 25 + zY(S), 8, '#ffe08a', w); else if (v === 'back') glowDot(g, cx + 16.4, 24 + zY(S), 8, '#ffe08a', w); else glowDot(g, cx + 16.4, 24 + zY(S), 5, '#ffe08a', w * 0.8);
    const q = S.t, a = 1.6 * Math.sin(q * Math.PI); g.star(cx - 14 + q * 24, 45.4 + zY(S), Math.max(0.1, a), '#ffffff');
  },
};

// ───────────── 大男の おさじ（第146回 A班）: みがいた 金の 大きな さじ。すくう 所に すわって、柄が うしろへ 上がる ─────────────
const spoonM = fineMat({ r: ['#6a4210', '#a06c1c', '#d0983a', '#f0c868', '#fff0b4', '#ffffff'], th: [-0.3, 0.02, 0.4, 0.74, 0.92], ln: '#3a2208' });
const bowlS = (cv, cx, y, rx) => {
  cv.part({ ol: 'line' }); cv.poly(shape([[cx - rx, y], [cx - rx * 0.8, y + 5.4], [cx - rx * 0.36, y + 8.6], [cx + rx * 0.36, y + 8.6], [cx + rx * 0.8, y + 5.4], [cx + rx, y]], 4), spoonM, { n: 'sphere', bias: -0.1 });
  ball(cv, cx, y, rx, 5, spoonM, { bulge: 0.3 }); const id = ball(cv, cx, y + 0.6, rx - 2, 3.8, cloth6('#a8324a'), { bias: -0.1 });
  for (let i = 0; i < 5; i++) { cv.part({ ol: 'none', clip: id, cast: false }); ball(cv, cx - rx * 0.7 + i * rx * 0.35, y + 1.4 + (i % 2) * 0.8, 1, 0.6, starM, { ol: 'none', clip: id }); }
};
const qv_big_spoon = {
  dim: [96, 96], hopY: (S) => zY(S) + 0.4, crop: () => 33,
  paint(cv, v, l, S) {
    const y = 46.4, sw = wave(S.t, 0.2) * 0.8;
    cv.home(0, zY(S));
    if (v === 'side') {
      if (l === 'back') { rod(cv, curve([[42, y + 1], [49, y - 6], [54, y - 17], [56 + sw * 0.3, y - 28]], 6), 1.7, spoonM); ball(cv, 56 + sw * 0.3, y - 30, 3.4, 4, spoonM); ball(cv, 56 + sw * 0.3, y - 30, 1.3, 1.6, gem6('#3aa86a'), { ol: 'soft' }); bowlS(cv, 25, y, 21); return; }
      cv.part({ ol: 'soft' }); cv.stroke(curve([[4.4, y + 1.6], [14, y + 5.4], [25, y + 6.2], [36, y + 5.4], [45.6, y + 1.6]], 6), 0.7, spoonM, { n: [-0.2, -0.6] });
      return;
    }
    const cx = 23, fr = v === 'front';
    const handle = () => { rod(cv, curve([[cx, y], [cx + 0.6, y - 12], [cx, y - 28]], 5), 1.8, spoonM); ball(cv, cx, y - 30, 3.6, 4.2, spoonM); ball(cv, cx, y - 30, 1.4, 1.7, gem6('#3aa86a'), { ol: 'soft' }); };
    if (l === 'back') { if (fr) handle(); bowlS(cv, cx, y, 18); return; }
    cv.part({ ol: 'soft' }); cv.stroke(curve([[cx - 17, y + 1.8], [cx - 8, y + 5.8], [cx, y + 6.6], [cx + 8, y + 5.8], [cx + 17, y + 1.8]], 6), 0.7, spoonM, { n: [-0.2, -0.6] });
    if (!fr) handle();
  },
  fx(g, v, S, l) {
    const cx = v === 'side' ? 25 : 23; if (l === 'under') { g.ell(cx, 56.4, v === 'side' ? 22 : 16, 1.3, '#1a1440', 0.22, true); return; }
    const q = S.t, a = 1.8 * Math.sin(q * Math.PI); g.star(cx - 12 + q * 22, 46 + zY(S), Math.max(0.1, a), '#ffffff');
  },
};

// ───────────── 大皿のふね（第148回 B班）: 白い 深皿の ふね・青い もようと 金の ふち・フォークの ほばしらに 赤い ナプキンの 旗・へさきに ハート・足もとに 青い 波 ─────────────
const poteM = fineMat({ r: ['#7484b0', '#a8b6d8', '#d6def0', '#f3f6fd', '#ffffff', '#ffffff'], th: [-0.42, -0.06, 0.28, 0.6, 0.9], ln: '#26345c' });
const blueM = fineMat({ r: ['#163a78', '#2058a4', '#3a80d0', '#6cb0ee', '#b4deff', '#ffffff'], th: [-0.3, 0.02, 0.42, 0.76, 0.92], ln: '#122a58' });
const napR = cloth6('#d8343c'), napW = cloth6('#fff4e8'), nami6 = fineMat({ r: ['#2a78c0', '#4aa4e0', '#7accf4', '#b4ecff', '#e8fcff', '#ffffff'], th: [-0.3, 0.0, 0.34, 0.66, 0.9], ln: '#1c5490' });
// 旗（x から dir の むきへ なびく。赤白の チェック）
const napkin = (cv, x, y, L, h, dir, t) => {
  const P = (u, v) => [x + dir * L * u, y + h * v + Math.sin(u * 5.4 - t * TAU) * 1.3 * u + u * 0.8], N = 10, up = [], lo = [];
  for (let i = 0; i <= N; i++) { up.push(P(i / N, 0)); lo.unshift(P(i / N, 1)); }
  const id = cv.part({ ol: 'line' }); cv.poly([...up, ...lo], napW, { n: [-0.1, -0.1] });
  for (let a = 0; a < 4; a++) for (let b = 0; b < 3; b++) if ((a + b) % 2 === 0) { cv.part({ ol: 'none', clip: id, cast: false }); cv.poly([P(a / 4, b / 3), P((a + 1) / 4, b / 3), P((a + 1) / 4, (b + 1) / 3), P(a / 4, (b + 1) / 3)], napR, { n: [-0.1, -0.1] }); }
  for (const u of [0.3, 0.72]) cv.crease([P(u, 0), P(u, 1)], 0.4, Math.sin(u * 5.4 - t * TAU) * 0.4, { parts: [id] });
};
// フォークの ほばしら（y0 … 先・y1 … 根もと）
const forkMast = (cv, x, y0, y1) => { rod(cv, [[x, y1], [x, y0 + 8]], 0.95, lidM); for (const d of [-2.7, -0.9, 0.9, 2.7]) rod(cv, [[x + d, y0 + 4.6], [x + d, y0]], 0.52, lidM); plate(cv, shape([[x - 3.3, y0 + 3.6], [x + 3.3, y0 + 3.6], [x + 3.1, y0 + 6.6], [x + 1.2, y0 + 8.8], [x - 1.2, y0 + 8.8], [x - 3.1, y0 + 6.6]], 4), lidM, { bw: 0.6 }); rod(cv, [[x, y0 + 10.2], [x, y0 + 8.6]], 1.3, goldK); };
const heartAt = (cv, x, y, r) => { cv.part({ ol: 'line' }); cv.poly(shape([[x, y + r], [x - r, y - r * 0.05], [x - r * 0.62, y - r * 0.8], [x, y - r * 0.34], [x + r * 0.62, y - r * 0.8], [x + r, y - r * 0.05]], 4), gem6('#f0506a'), { n: 'sphere' }); cv.part({ ol: 'none', clip: cv.cur, cast: false }); cv.poly(shape([[x - r * 0.7, y - r * 0.1], [x - r * 0.5, y - r * 0.6], [x - r * 0.1, y - r * 0.3]], 3), cloth6('#ffffff'), { n: [-0.1, -0.2] }); };
// ふねの 内がわ（人の うしろ）と、手前の 皿の かべ（人の 足を かくす）
const hullIn = (cv, cx, y, rx) => { ball(cv, cx, y, rx, 5.4, goldK, { bias: -0.1 }); ball(cv, cx, y + 0.2, rx - 1, 4.7, poteM, { bulge: -0.4, bias: -0.12, ol: 'soft' }); };
const hullOut = (cv, cx, y, rx, t) => {
  const E = (k, a, dy = 0) => [cx + Math.cos(a) * rx * k, y + dy + Math.sin(a) * 5.4 * k], front = Array.from({ length: 21 }, (_, i) => E(1, Math.PI - (i / 20) * Math.PI));
  plate(cv, rr(cx - rx * 0.42, y + 12.2, rx * 0.84, 2.6, 1.1), blueM, { bw: 0.5 });
  const id = cv.part({ ol: 'line' }); cv.poly([...front, ...curve([[cx + rx, y], [cx + rx * 0.88, y + 6.6], [cx + rx * 0.56, y + 11.6], [cx + rx * 0.3, y + 13.2], [cx - rx * 0.3, y + 13.2], [cx - rx * 0.56, y + 11.6], [cx - rx * 0.88, y + 6.6], [cx - rx, y]], 4)], poteM, { n: 'sphere' });
  const bandAt = (dy, k, w, m) => { cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke(Array.from({ length: 25 }, (_, i) => E(k, Math.PI - (i / 24) * Math.PI, dy)), w, m, { n: [0.35, 0.55] }); };
  bandAt(3.7, 0.96, 1.7, blueM); bandAt(7.2, 0.86, 0.42, blueM);
  for (let i = 1; i < 12; i++) { const p = E(0.96, Math.PI - (i / 12) * Math.PI, 3.7); ball(cv, p[0], p[1], 0.7, 0.7, goldK, { ol: 'none' }); }
  rod(cv, front, 0.62, goldK, { ol: 'soft' }); void t;
};
const seaRow = (cv, cx, y, w, t, k) => { const n = 16, up = Array.from({ length: n + 1 }, (_, i) => [cx - w + (i / n) * w * 2, y + Math.sin(i * 1.15 + t * TAU + k) * 1.1 * Math.sin((i / n) * Math.PI)]); cv.part({ ol: 'soft', cast: false }); cv.poly([...up, ...curve([[cx + w, y], [cx + w * 0.7, y + 2.6], [cx, y + 3.4], [cx - w * 0.7, y + 2.6], [cx - w, y]], 4)], nami6, { n: [0.2, 0.42] }); cv.part({ ol: 'none', clip: cv.cur, cast: false }); cv.stroke(up.map(([a, b]) => [a, b + 0.5]), 0.5, cloth6('#ffffff'), { n: [0.1, 0.2] }); };
const c14d_plate_ship = {
  dim: [96, 96], hopY: (S) => zY(S) + 0.4, crop: () => 33,
  paint(cv, v, l, S) {
    const y = 43.4, side = v === 'side', cx = side ? 27 : 23, rx = side ? 24 : 19.6;
    if (l === 'back') {
      seaRow(cv, cx, 54, rx * 0.98, S.t, 2); cv.home(0, zY(S));
      if (side) { napkin(cv, 44.6, 13.6, 13, 9, 1, S.t); forkMast(cv, 44, 3.6, y + 2); } else if (v === 'front') { napkin(cv, cx + 12.4, 13.4, 9.6, 8.4, 1, S.t); forkMast(cv, cx + 12, 3.6, y); }
      hullIn(cv, cx, y, rx); return;
    }
    cv.home(0, zY(S)); hullOut(cv, cx, y, rx, S.t);
    if (side) { rod(cv, curve([[cx - rx + 0.6, y + 2], [cx - rx - 1.8, y - 1.6], [cx - rx - 1, y - 4.6]], 4), 0.9, goldK); heartAt(cv, cx - rx - 0.4, y - 6.4, 2.9); }
    else if (v === 'front') { rod(cv, [[cx, y + 5], [cx, y + 2.6]], 0.9, goldK); heartAt(cv, cx, y + 7.4, 3.5); }
    else { napkin(cv, cx + 12.4, 13.4, 9.6, 8.4, 1, S.t); forkMast(cv, cx + 12, 3.6, y + 3); }
    cv.home(0, 0); seaRow(cv, cx, 54.8, rx * 0.8, S.t, 0);
  },
  fx(g, v, S, l) {
    const cx = v === 'side' ? 27 : 23; if (l === 'under') { g.ell(cx, 57.4, v === 'side' ? 24 : 18, 1.4, '#1a1440', 0.22, true); return; }
    for (let i = 0; i < 4; i++) { const p = (S.t + i / 4) % 1, a = v === 'side' ? cx - 16 + i * 11 : cx - 12 + i * 8; g.ell(a + p * 3, 55 - Math.sin(p * Math.PI) * 4, 0.9 * (1 - p) + 0.25, 0.9 * (1 - p) + 0.25, '#e8fcff', 0.95 * (1 - p)); }
    g.star(cx - 12 + S.t * 22, 45.6 + zY(S), Math.max(0.1, 1.6 * Math.sin(S.t * Math.PI)), '#ffffff');
  },
};

export const FLOATS = { c14d_plate_ship, qv_big_spoon, qv_dish_sled, carpet: carpetA, gold_carpet: goldCarpet, rainbow_carpet: rainbowCarpet, medal_carpet: medalCarpet, cloud, gold_cloud: goldCloud, comet_cloud: cometCloud, typhoon_eye: typhoon, book, flying_card, lotus, broom, shooting_star, crescent, silk_hat, magic_disc, tiny_planet };
void [rubber, cream, chrome, gold, steel, inside, leather, crest, text, Glow, cloudBank];
