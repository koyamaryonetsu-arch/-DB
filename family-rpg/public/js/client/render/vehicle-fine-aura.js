// 術・つばさ・頭の プロペラなど、からだで 飛ぶ・走る 乗り物の こまかい 絵
//   人は まえに かたむく（lean）・自分の 足で 走る（run）・残像（ghosts）。気の 流れは Glow の 層
import { shape, curve, wing, lock, bez } from './vehicle-fine-kit.js';
import {
  gloss, rubber, pitch, snow, black, white, cream, chrome, gold, steel, wood, glass, lampRed, lampOn, cloth6, gem6, fineMat, mix, TAU, crest, wave,
  bandY, bandX, rr, plate, rod, ball, stripe, patch, seam, star, arc,
  gpoly, puff, glowDot, speedLines, sparkles,
} from './vehicle-fine-machine.js';

const G = 50;
const starM = fineMat({ r: ['#b87420', '#e0a838', '#ffd860', '#ffeb9a', '#fffbe0', '#ffffff'], th: [-0.5, -0.12, 0.34, 0.74, 0.92], ln: '#5a3a18' });
const rockM = fineMat({ r: ['#3a3440', '#5c5562', '#837c88', '#aca6ae', '#d6d2d8', '#ffffff'], th: [-0.34, 0, 0.34, 0.68, 0.92], ln: '#241f2a' });
const rockAt = (cv, x, y, s, k = 0) => { cv.part({ ol: 'line', cast: false }); cv.poly(Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * TAU + k, r = s * (0.8 + 0.3 * Math.sin(i * 2.3 + k * 5)); return [x + Math.cos(a) * r, y + Math.sin(a) * r * 0.9]; }), rockM, { n: 'bevel', bw: s * 0.6 }); };
// ゆらめく 炎の かたち（気）: まんなか cx・足もと y1・頭の 上 y0。lean … 上が 後ろへ ながれる
function auraShape(S, cx, y0, y1, w, o = {}) {
  const L = [], R = [], n = o.n || 7, h = y1 - y0; for (let i = 0; i <= n * 2; i++) { const u = i / (n * 2), y = y1 - u * h, b = w * Math.min(1, 0.52 + u * 1.7) * (u > 0.62 ? 1 - ((u - 0.62) / 0.38) ** 1.7 * 0.86 : 1), t = i % 2 ? 1 : 0.76, q = Math.sin(S.t * TAU * 1 + i * 1.9) * w * 0.09, sx = (o.sweep || 0) * u; L.push([cx - b * t + q + sx, y - (i % 2 ? h * 0.06 : 0)]); R.unshift([cx + b * t + q * 0.7 + sx, y - (i % 2 ? h * 0.06 : 0)]); }
  return [...L, [cx + (o.sweep || 0) * 1.05 + Math.sin(S.t * TAU) * 1.4, y0 - h * 0.1], ...R];
}

// ───────────── ぶくう術（黄金の 気・うきあがる 石・いなずま） ─────────────
const bY = (S) => -0.8 + wave(S.t, 0) * 0.6;
const bukujutsu = {
  dim: [92, 94], hopY: (S) => bY(S) + 0.3, crop: () => 42, lean: () => -0.3,
  paint(cv, v, l, S) {
    cv.home(0, 0); const cx = v === 'side' ? 22 : 20; if (l === 'front') { for (const [d, k, s] of [[-15, 0, 1.7], [16, 0.4, 1.4], [9, 0.75, 1]]) { const p = (S.t + k) % 1; rockAt(cv, cx + d, 49 - p * 12, s * (1 - p * 0.3), k + p * 2); } return; }
    for (const [d, k, s] of [[-11, 0.55, 1.3], [12, 0.2, 1.5], [-19, 0.85, 1]]) { const p = (S.t + k) % 1; rockAt(cv, cx + d, 48 - p * 14, s * (1 - p * 0.3), k + p * 2); }
  },
  fx(g, v, S, l) {
    const s = v === 'side', cx = s ? 25 : 20, y = bY(S), sw = s ? 9 : 0;
    if (l === 'under') {
      for (const [r, a] of [[21, 0.5], [15, 0.8]]) g.line(arc(cx - (s ? 3 : 0), 48.8, r + wave(S.t) * 1.4, (r + wave(S.t) * 1.4) * 0.13, 0, 360, 44), '#ffe27a', a, 2); g.ell(cx - (s ? 3 : 0), 48.8, 17, 2, '#ffd23a', 0.4, true);
      gpoly(g, shape(auraShape(S, cx - 2, -7 + y, 45 + y, 20, { sweep: sw }), 2), '#ffb81e', 0.42); gpoly(g, shape(auraShape({ t: S.t + 0.3 }, cx - 2, -3 + y, 44 + y, 16.6, { sweep: sw }), 2), '#ffd83a', 0.62); gpoly(g, shape(auraShape({ t: S.t + 0.6 }, cx - 2, 2 + y, 43 + y, 13.4, { sweep: sw }), 2), '#fff6b0', 0.72); return;
    }
    // からだの 前を とおる 光・いなずま
    for (let i = 0; i < 6; i++) { const p = (S.t + i * 0.37) % 1, x = cx - 17 + ((i * 13) % 34) + (s ? p * 5 : 0); g.line([[x, 44 - p * 40], [x, 39 - p * 40]], '#fffbd0', 0.95 * Math.sin(p * Math.PI), 2); }
    const B = [[[cx - 14, 30], [cx - 17, 25], [cx - 13, 23], [cx - 16.6, 17]], [[cx + 14, 38], [cx + 17.6, 33], [cx + 14, 31], [cx + 18, 25]]]; if (S.f % 3 === 0) g.bolt(B[0], '#a8f0ff', 0.95); if (S.f % 3 === 1) g.bolt(B[1], '#a8f0ff', 0.95);
    if (s) speedLines(g, S, [[40, 12, 9, 0], [42, 24, 11, 0.4], [40, 36, 9, 0.75]], '#fffbe0', 0.8);
  },
};

// ───────────── 桜の風（花びらの うず・風の おび・残像） ─────────────
const petal = (g, x, y, r, a, c, al) => { const P = []; for (let i = 0; i < 9; i++) { const t = (i / 8) * Math.PI * 2, u = Math.cos(t) * r * (i === 0 || i === 8 ? 0.7 : 1), v = Math.sin(t) * r * 0.56; P.push([x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]); } gpoly(g, P, c, al); g.ell(x - r * 0.2, y - r * 0.2, r * 0.3, r * 0.2, '#ffffff', al * 0.8); };
const sakura_dash = {
  dim: [96, 94], run: true, crop: () => 42, lean: () => -0.2, ghosts: (v) => (v === 'side' ? [[15, 1.4, 0.16], [8, 0.7, 0.34]] : v === 'front' ? [[0, -7, 0.18], [0, -3.6, 0.32]] : [[0, 3, 0.2]]),
  paint() {},
  fx(g, v, S, l) {
    const s = v === 'side', cx = s ? 24 : 20, C = ['#ffb8d0', '#ff94b8', '#ffe0ea', '#ffffff'], under = l === 'under';
    // 風の おび: 体の まわりを うずまく
    for (let k = 0; k < 3; k++) { const a0 = S.t * 360 + k * 120, y = 44 - k * 12, rx = 21 - k * 2.4, ry = 4.6 - k * 0.5; for (let q = 0; q < 5; q++) { const a = a0 + q * 24, m = ((a % 360) + 360) % 360, back = m > 180; if (back !== under) continue; g.line(arc(cx + (s ? k * 2.6 : 0), y, rx, ry, a, a + 25, 6), q > 2 ? '#ffd0e0' : '#ffffff', 0.85 - q * 0.13, 3 - (q > 2 ? 1 : 0)); } }
    for (let i = 0; i < 16; i++) { const p = (S.t + i * 0.137) % 1, front = i % 2 === 0; if (front === under) continue; let x, y; if (s) { x = cx - 14 + p * 46 + Math.sin(i * 3) * 4; y = 47 - ((i * 7) % 40) - Math.sin(p * 5 + i) * 3; } else { const a = p * TAU + i; x = cx + Math.cos(a) * (15 + (i % 4) * 2.4); y = 46 - ((i * 5) % 42) - p * 4 + Math.sin(a) * 3; } petal(g, x, y, 1.5 + (i % 3) * 0.4, i + p * 7, C[i % 4], 0.98 * Math.min(1, Math.sin(p * Math.PI) * 1.8)); }
    if (under) { for (let i = 0; i < 4; i++) { const p = (S.t + i / 4) % 1; puff(g, cx + (s ? 4 + p * 16 : (i - 1.5) * 9), 48.6 - p * 3, 0.9 + p * 2, 0.7 * (1 - p), ['#ffffff', '#ffe0ea', '#f0b0c8']); } g.ell(cx, 49, 17, 1.6, '#ffb8d0', 0.4, true); }
  },
};

// ───────────── 忍び走り（ひくい 姿勢・残像・木の葉・けむり） ─────────────
const leaf = (g, x, y, r, a, c, al) => { const P = [[-1, 0], [-0.4, -0.5], [0.4, -0.45], [1.1, 0], [0.4, 0.45], [-0.4, 0.5]].map(([u, v]) => [x + (u * Math.cos(a) - v * Math.sin(a)) * r, y + (u * Math.sin(a) + v * Math.cos(a)) * r]); gpoly(g, P, '#1c4a1e', al); gpoly(g, P.map(([px, py]) => [mix(px, x, 0.2), mix(py, y, 0.2)]), c, al); g.line([P[0], P[3]], '#d8f0a0', al * 0.8, 1); };
const ninja_dash = {
  dim: [100, 94], run: true, crop: () => 42, lean: () => -0.4, runAt: 2, ghosts: (v) => (v === 'side' ? [[21, 2, 0.13], [14, 1.4, 0.24], [7, 0.7, 0.4]] : v === 'front' ? [[0, -9, 0.15], [0, -5, 0.3]] : [[0, 4, 0.2]]),
  paint() {},
  fx(g, v, S, l) {
    const s = v === 'side', cx = s ? 26 : 20, under = l === 'under';
    if (under) { for (let i = 0; i < 6; i++) { const p = (S.t + i / 6) % 1; puff(g, cx + (s ? 8 + p * 24 : ((i * 7) % 30) - 15), 48 - p * (s ? 5 : 9), 1.2 + p * 3.2, 0.75 * (1 - p), ['#ffffff', '#dfe4ee', '#a8b0c4']); } g.ell(cx, 49, 16, 1.5, '#20284a', 0.24, true); if (s) for (const [y, k] of [[20, 0], [30, 0.35], [40, 0.7]]) { const p = (S.t + k) % 1; gpoly(g, [[34 + p * 8, y - 1], [62 + p * 4, y], [34 + p * 8, y + 1]], '#dff4ff', 0.6 * Math.sin(p * Math.PI)); } }
    for (let i = 0; i < 9; i++) { const p = (S.t + i * 0.23) % 1; if ((i % 2 === 0) === under) continue; const x = s ? cx - 16 + p * 50 : cx + Math.cos(i * 2.4 + p * 2) * (16 + (i % 3) * 2), y = s ? 46 - ((i * 9) % 38) + Math.sin(p * 6 + i) * 3 : 46 - ((i * 11) % 44) - p * 5; leaf(g, x, y, 2 + (i % 3) * 0.4, i + p * 8, ['#5ac84a', '#8ae05a', '#f0b83a'][i % 3], 0.98 * Math.min(1, Math.sin(p * Math.PI) * 1.8)); }
    if (!under && s) speedLines(g, S, [[36, 13, 14, 0], [40, 25, 16, 0.3], [38, 36, 15, 0.6], [32, 45, 16, 0.85]], '#ffffff', 0.9); else if (!under) for (let i = 0; i < 5; i++) { const p = (S.t + i / 5) % 1, x = cx + [-17, 17, -14, 15, -19][i]; g.line([[x, 44 - p * 34], [x, 36 - p * 34]], '#ffffff', 0.7 * Math.sin(p * Math.PI), 2); }
  },
};

// ───────────── 念力ふわり（むらさきの 輪・うかぶ 石と 水晶・ひたいの 光） ─────────────
const pY = (S) => -0.6 + wave(S.t, 0) * 0.6, violet = gem6('#b06aff'), cyanG = gem6('#6ae0ff');
const psy_float = {
  dim: [92, 94], hopY: (S) => pY(S), crop: () => 42,
  paint(cv, v, l, S) {
    const cx = v === 'side' ? 22 : 20; cv.home(0, 0); for (let i = 0; i < 6; i++) { const a = S.t * TAU / 6 + (i * TAU) / 6 + 0.3, sn = Math.sin(a), y = 26 + sn * 5 + ((i % 3) - 1) * 9 + wave(S.t, i * 0.17) * 1.2, x = cx + Math.cos(a) * (18.6 + (i % 2) * 2), z = 1 + sn * 0.2; if ((sn < 0) !== (l === 'back')) continue; if (i % 2) { cv.part({ ol: 'line', cast: false }); cv.poly([[x, y - 3.4 * z], [x + 1.6 * z, y - 0.6], [x, y + 2.6 * z], [x - 1.6 * z, y - 0.6]], i % 4 === 1 ? violet : cyanG, { n: 'bevel', bw: 1 }); } else rockAt(cv, x, y, 2.4 * z, i); }
  },
  fx(g, v, S, l) {
    const cx = v === 'side' ? 22 : 20, y = pY(S), under = l === 'under';
    const ring = (cy, r, ry, c, a, rot) => { for (let q = 0; q < 24; q++) { const t0 = (q / 24) * TAU, m = Math.sin(t0 + 0.13) < 0; if (m !== under) continue; const P = []; for (let k = 0; k <= 3; k++) { const t = t0 + (k / 3) * (TAU / 24); const px = Math.cos(t) * r, py = Math.sin(t) * ry; P.push([cx + px * Math.cos(rot) - py * Math.sin(rot), cy + px * Math.sin(rot) + py * Math.cos(rot)]); } g.line(P, c, a * (0.55 + 0.45 * Math.sin(t0 * 2 + S.t * TAU)), 3); } };
    ring(24 + y, 21, 5, '#c890ff', 0.95, 0.34); ring(24 + y, 21, 5, '#8ae8ff', 0.95, -0.34); 
    if (under) { gpoly(g, shape(auraShape(S, cx, -3 + y, 46 + y, 17, { n: 5 }), 3), '#a86aff', 0.36); gpoly(g, shape(auraShape({ t: S.t + 0.4 }, cx, 1 + y, 44 + y, 14, { n: 5 }), 3), '#e0b8ff', 0.46); for (let i = 0; i < 3; i++) { const p = (S.t + i / 3) % 1; g.line(arc(cx, 48.8, 18 * (1 - p) + 4, (18 * (1 - p) + 4) * 0.13, 0, 360, 36), '#d0a0ff', p * 0.95, 2); } g.ell(cx, 48.8, 14, 1.8, '#b070ff', 0.5, true); return; }
    sparkles(g, S, [[cx - 17, 8, 2], [cx + 17, 14, 2, 0.35], [cx - 15, 40, 1.8, 0.6], [cx + 14, 38, 1.8, 0.85]], ['#ffffff', '#e0c0ff', '#a8f0ff']); if (v !== 'back') g.star(v === 'side' ? cx - 9.6 : cx, 11.4 + y, 3.4 + wave(S.t) * 0.8, '#e8b8ff', 0.95);
  },
};

// ───────────── ゴムの ロケット（のびる 腕・あつい けむり） ─────────────
export const ARM_KEYS = { skin: ['#010203', '#020304', '#030405', '#040506', '#050607', '#060708'], cloth: ['#110203', '#120304', '#130405', '#140506', '#150607', '#160708'] };
const armSk = fineMat({ r: ARM_KEYS.skin, th: [-0.42, -0.08, 0.3, 0.68, 0.93], ln: '#4a2418' }), armCl = fineMat({ r: ARM_KEYS.cloth, th: [-0.42, -0.08, 0.3, 0.68, 0.93], ln: '#2a1428' });
const fist = (cv, x, y, s, side) => { const id = cv.part({ ol: 'line' }); cv.poly(shape([[x - 3.4 * s, y - 1 * s], [x - 2.6 * s, y - 3 * s], [x + 1.4 * s, y - 3.2 * s], [x + 3.2 * s, y - 1 * s], [x + 3 * s, y + 2.2 * s], [x, y + 3.2 * s], [x - 3 * s, y + 2.2 * s]], 4), armSk, { n: 'sphere' }); for (const k of side ? [-1.4, 0.2, 1.7] : [-1.5, 0, 1.5]) cv.crease(side ? [[x - 3.4 * s, y + k * s], [x - 1 * s, y + k * s]] : [[x + k * s, y - 3 * s], [x + k * s, y - 0.4 * s]], 0.2, -0.5, { parts: [id] }); cv.part({ ol: 'line' }); cv.ell(x + (side ? 0.6 : 2) * s, y + 1 * s, 1.5 * s, 1.1 * s, armSk); };
const gY = (S) => -0.6 + wave(S.t, 0) * 0.5;
const gomu_rocket = {
  dim: [108, 94], hopY: (S) => gY(S), crop: () => 42, lean: () => -0.24,
  paint() {},
  arm(cv, v, S) {
    cv.home(0, gY(S)); const s = v === 'side', cx = s ? 40 : 22, L = 27 + wave(S.t, 0) * 4; if (s) { for (const [y, dy, k] of [[27.6, -3, 1], [30, 0.4, 0]]) { const x0 = 33, x1 = x0 - L - k * 1.4, P = Array.from({ length: 12 }, (_, i) => { const u = i / 11; return [mix(x0, x1, u), mix(y, y - 3 + dy, u) + Math.sin(u * 9 - S.t * TAU * 2) * 0.55 * Math.sin(u * Math.PI)]; }); cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => 1.75 - Math.sin((i / 11) * Math.PI) * 0.5), armSk, { bias: k ? -0.14 : 0 }); fist(cv, x1 - 1.6, P[11][1], 1.12, true); cv.part({ ol: 'line' }); cv.stroke([[x0 + 3, y + 0.6], [x0 - 1, y]], [2.6, 2.3], armCl, { bias: k ? -0.14 : 0 }); } return; }
    if (v === 'front') { const g2 = 1.5 + wave(S.t, 0) * 0.2; for (const d of [-1, 1]) { const P = bez([cx + d * 8, 27.6], [cx + d * 11, 33], [cx + d * 7.4, 39], 8); cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => 1.8 + i * 0.12), armSk); fist(cv, cx + d * 7, 41.4, g2 * (d < 0 ? 1.05 : 1), false); cv.part({ ol: 'line' }); cv.stroke([[cx + d * 7, 26.8], [cx + d * 9, 29.4]], [2.4, 2.3], armCl); } return; }
    for (const d of [-1, 1]) { const P = Array.from({ length: 10 }, (_, i) => { const u = i / 9; return [cx + d * (8.6 + Math.sin(u * 3) * 2.6), mix(26, 26 - L * 0.95, u)]; }); cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => 1.75 - i * 0.05), armSk); fist(cv, P[9][0], P[9][1] - 1.6, 0.9, false); cv.part({ ol: 'line' }); cv.stroke([[cx + d * 7.6, 28.4], [cx + d * 9, 25.4]], [2.4, 2.2], armCl); }
  },
  fx(g, v, S, l) {
    const s = v === 'side', cx = s ? 40 : 22; if (l === 'under') { for (let i = 0; i < 7; i++) { const p = (S.t + i / 7) % 1; if (s) puff(g, cx + 6 + p * 21, 40 - p * 8 + Math.sin(i * 2.3) * 3, 1.6 + p * 3.6, 0.8 * (1 - p), ['#ffffff', '#ffe4dc', '#f0a898']); else puff(g, cx + Math.sin(i * 2.3) * 13, 47 - p * 20, 1.5 + p * 3, 0.7 * (1 - p), ['#ffffff', '#ffe4dc', '#f0a898']); } g.ell(cx, 48.8, 14, 1.4, '#1a1440', 0.2, true); return; }
    if (s) { speedLines(g, S, [[52, 16, 12, 0], [54, 28, 13, 0.35], [52, 42, 11, 0.7]], '#ffffff', 0.85); const x = 33 - 27 - wave(S.t, 0) * 4 - 7; g.line(arc(x + 5, 26, 7, 8, 120, 240, 10), '#ffffff', 0.85, 3); g.line(arc(x + 5, 26, 9.4, 11, 135, 225, 8), '#ffe4a0', 0.65, 2); } else if (v === 'front') for (const d of [-1, 1]) g.line(arc(cx + d * 7, 41, 7.4, 6.6, 30, 150, 8), '#ffffff', 0.7, 2);
  },
};

// ───────────── 闇の翼（黒い 羽・むらさきの 光・まいちる 羽） ─────────────
const dk = fineMat({ r: ['#0a0614', '#181028', '#2a1e44', '#443268', '#6e5a9c', '#cbb8f4'], th: [-0.34, 0, 0.4, 0.72, 0.92], ln: '#05030c' }), dk2 = fineMat({ r: ['#120a24', '#24163e', '#3c2660', '#5c4088', '#8a6ebc', '#e0d0ff'], th: [-0.34, 0, 0.36, 0.7, 0.92], ln: '#080412' }), dk3 = fineMat({ r: ['#1c1030', '#341e52', '#523478', '#7650a4', '#a686d4', '#f0e4ff'], th: [-0.34, 0, 0.34, 0.68, 0.92], ln: '#0c0618' });
const wY = (S) => -0.8 - wave(S.t, 0.15) * 0.7, fl = (S) => wave(S.t, 0) * 0.42;
const dark_wings = {
  dim: [108, 98], ms: 96, hopY: (S) => wY(S) + 0.3, crop: () => 42, lean: () => -0.14,
  paint(cv, v, l, S) {
    cv.home(0, wY(S)); const W = { m: dk, m2: dk2, m3: dk3, tip: cloth6('#7a3ac8'), n: 9 }, f = fl(S);
    if (v === 'side') { if (l === 'back') { wing(cv, [27, 22], -0.86 + f * 0.8, 30, 1, { ...W, bias: -0.12, tip: null }); return; } wing(cv, [27.6, 25], -0.5 + f, 32, 1, W); star(cv, 28, 25.4, 1.7, gem6('#b05aff')); return; }
    if (l === 'back' ? v === 'front' : v === 'back') { for (const d of [-1, 1]) wing(cv, [32 + d * 5, 24.6], -0.42 + f, 31, d, { ...W, sweep: 1.3 }); if (v === 'back') { cv.part({ ol: 'line' }); cv.poly(shape([[32, 20], [35.6, 24], [32, 30], [28.4, 24]], 3), dk3, { n: 'sphere' }); star(cv, 32, 24.6, 2, gem6('#b05aff')); } }
  },
  fx(g, v, S, l) {
    const cx = v === 'side' ? 24 : 32; if (l === 'under') { g.ell(cx, 25, v === 'side' ? 26 : 33, 24, '#7a3ae0', 0.34, true); g.ell(cx, 48.8, 15, 1.8, '#6a2ad0', 0.5, true); return; }
    for (let i = 0; i < 8; i++) { const p = (S.t + i * 0.21) % 1, x = v === 'side' ? 20 + ((i * 11) % 38) + p * 6 : ((i * 17) % 64), y = 14 + ((i * 7) % 14) + p * 24, a = i + Math.sin(p * 5 + i) * 0.8, al = 0.95 * Math.min(1, Math.sin(p * Math.PI) * 1.6), P = [[-2.4, 0], [-0.6, -0.8], [1.6, -0.6], [2.4, 0.1], [1.2, 0.7], [-0.8, 0.6]].map(([u, w]) => [x + u * Math.cos(a) - w * Math.sin(a), y + u * Math.sin(a) + w * Math.cos(a)]); gpoly(g, P, i % 2 ? '#1c1030' : '#4a2e78', al); g.line([P[0], P[3]], '#b89aec', al, 1); } sparkles(g, S, [[cx - 17, 40, 2], [cx + 15, 44, 1.8, 0.4], [cx - 13, 8, 1.8, 0.7]], ['#d8b0ff', '#ffffff']);
  },
};

// ───────────── 竹とんぼ プロペラ（木の 羽・まわる 風・星の つけね） ─────────────
const bamboo = fineMat({ r: ['#6a4a14', '#9a7424', '#ccaa40', '#ead06a', '#fbf0a8', '#ffffff'], ln: '#3c2808' }), prY = (S) => -0.8 + wave(S.t, 0) * 0.7;
const propeller = {
  dim: [84, 102], hopY: (S) => prY(S) + 0.3, crop: () => 42, lean: () => -0.12,
  paint(cv, v, l, S) {
    if (l === 'back') return; const s = v === 'side', cx = 20 + (s ? -2.6 : 0), y = -1.6 + prY(S), a = S.t * TAU / 2 * 1 + 0.5, c = Math.cos(a), t = Math.sin(a) * 1.4; cv.home(0, 0);
    ball(cv, cx + (s ? 0.6 : 0), y + 10.6, 3.6, 1.7, gloss('#3a8ae0')); star(cv, cx + (s ? 0.6 : 0), y + 10.6, 1.2, starM, { ol: 'none' }); rod(cv, [[cx + (s ? 0.6 : 0), y + 9.8], [cx, y]], 0.8, bamboo); for (const k of [3, 6.4]) rod(cv, [[cx - 0.7, y + k], [cx + 0.9, y + k]], 0.24, wood, { ol: 'none' });
    const L = 15.6; for (const d of c >= 0 ? [-1, 1] : [1, -1]) { const e = [cx + d * c * L, y - 0.4 + d * t], m = [cx + d * c * L * 0.5, y - 0.4 + d * t * 0.5]; const id = cv.part({ ol: 'line' }); cv.poly(shape([[cx, y - 1.2], [m[0], m[1] - 1.7], [e[0] - d * c * 0.6, e[1] - 1.5], [e[0], e[1]], [e[0] - d * c * 0.6, e[1] + 1.4], [m[0], m[1] + 0.9], [cx, y + 0.8]], 3), bamboo, { n: d > 0 ? [-0.2, -0.4] : [0.1, 0.1] }); stripe(cv, id, [[cx + d * c * L * 0.74, y - 3 + d * t * 0.7], [cx + d * c * L * 0.74, y + 3 + d * t * 0.7]], 0.9 * Math.abs(c) + 0.1, cloth6('#e84a4a')); } ball(cv, cx, y - 0.4, 1.5, 1.4, starM);
  },
  fx(g, v, S, l) { const s = v === 'side', cx = 20 + (s ? -2.6 : 0), y = -2 + prY(S); if (l === 'over') { g.ell(cx, y, 16.4, 2.6, '#fff6c8', 0.3); for (let i = 0; i < 2; i++) g.line(arc(cx, y, 16.4, 2.6, S.t * 360 + i * 180, S.t * 360 + i * 180 + 70, 10), '#ffffff', 0.9, 2); if (s) speedLines(g, S, [[38, 20, 9, 0], [39, 32, 10, 0.4], [37, 44, 8, 0.75]], '#ffffff', 0.8); return; } for (let i = 0; i < 4; i++) { const p = (S.t + i / 4) % 1; g.line(arc(20, 51 + p * 5, 5 + p * 8, 1 + p * 1.2, 0, 360, 24), '#ffffff', 0.7 * (1 - p), 2); } g.ell(20, 57.6, 12, 1.3, '#1a1440', 0.22, true); for (const d of [-1, 1]) puff(g, 20 + d * 5, 51 + wave(S.t, d * 0.2) * 0.6, 2.4, 0.7); },
};

// ───────────── 白い ハンググライダー（三角の 翼・銀の わく・月と 星の もよう） ─────────────
const silkW = fineMat({ r: ['#5a6a98', '#8a9cc8', '#bccbe8', '#e8eefa', '#ffffff', '#ffffff'], th: [-0.44, -0.12, 0.2, 0.52, 0.86], ln: '#2c3a64' }), navyS = cloth6('#2a3f8c'), glY = (S) => -0.8 + wave(S.t, 0) * 0.7;
const glider = {
  dim: [112, 104], hopY: (S) => glY(S) + 0.3, crop: () => 42, lean: () => -0.34,
  paint(cv, v, l, S) {
    cv.home(0, glY(S)); const w = wave(S.t, 0.1) * 0.7;
    if (v === 'side') {
      if (l === 'back') { cv.part({ ol: 'line' }); cv.poly(shape([[-3, -1], [18, -9.6], [52, -8 + w], [60, -4 + w], [30, -1]], 3), silkW, { n: [0, 0.4], bias: -0.2 }); rod(cv, [[27, -2], [22, 27]], 0.5, chrome); return; }
      const id = cv.part({ ol: 'line' }); cv.poly([...curve([[-5, 1.4], [8, -4.6], [26, -7], [46, -6 + w * 0.6], [62, -1 + w]], 5), ...curve([[62, -1 + w], [52, 1.6 + w * 0.6], [42, 0.4], [32, 2.6], [20, 1.4], [8, 3], [-5, 1.4]], 4)], silkW, { n: [-0.05, -0.05], tex: bandY(cv, [[-7, 0.3], [-2, 0], [3, -0.4]]) }); for (const x of [10, 24, 38, 50]) seam(cv, id, [[x, -8], [x + 2, 4]], 0.45, 0.16); patch(cv, id, [[46, -8], [66, -6], [66, 4], [50, 4]], navyS); star(cv, 55, -1.6 + w * 0.8, 1.5, starM, { ol: 'none' }); cv.part({ ol: 'none', clip: id, cast: false }); cv.poly([...arc(31, -2.6, 3, 2.6, 60, 300, 10), ...arc(32.4, -2.6, 2.2, 1.9, 290, 70, 8)], starM, { n: [0, -0.2] });
      rod(cv, [[-6, 1.4], [8, -4.8], [26, -7.2], [46, -6.2 + w * 0.6], [62, -1.2 + w]], 0.55, chrome); rod(cv, [[27, 1], [13.4, 27.4]], 0.62, chrome); rod(cv, [[13.4, 27.4], [22, 27.6]], 0.62, chrome); rod(cv, [[11.6, 27.2], [15, 27.6]], 0.95, black); rod(cv, [[-5, 1.4], [13.4, 27.4]], 0.14, white, { ol: 'none' }); return;
    }
    const cx = 36, back = v === 'back';
    const sail = () => { const A = [[cx, -9], [cx + 14, -7], [cx + 29, -2.6 + w], [cx + 41, 4 + w * 1.6], [cx + 33, 4.6 + w], [cx + 24, 3 + w * 0.6], [cx + 15, 4.4], [cx + 7, 2.4], [cx, 4]], P = [...curve(A, 4), ...curve(A.map(([x, y]) => [2 * cx - x, y]).reverse(), 4)], id = cv.part({ ol: 'line' }); cv.poly(P, silkW, { n: [-0.05, -0.05], tex: bandY(cv, [[-9, 0.3], [-3, 0], [4, -0.35]]) }); for (const d of [-1, 1]) { for (const k of [9, 19, 29]) seam(cv, id, [[cx + d * k * 0.86, -10], [cx + d * k, 8]], 0.45, 0.16); patch(cv, id, [[cx + d * 30, -8], [cx + d * 46, -4], [cx + d * 46, 10], [cx + d * 34, 10]], navyS); star(cv, cx + d * 34.6, 2 + w * 1.2, 1.4, starM, { ol: 'none' }); rod(cv, curve([[cx, -9.2], [cx + d * 14, -7.2], [cx + d * 29, -2.8 + w], [cx + d * 41.4, 4 + w * 1.6]], 5), 0.55, chrome); } cv.part({ ol: 'none', clip: id, cast: false }); cv.poly([...arc(cx, -2, 3.8, 3.8, 50, 310, 12), ...arc(cx + 1.8, -2, 2.8, 2.8, 300, 60, 10)], starM, { n: [0, -0.2] }); ball(cv, cx, -9.2, 1.1, 1.1, gold); };
    if (l === 'back') { sail(); for (const d of [-1, 1]) if (back) rod(cv, [[cx, 3], [cx + d * 11, 29]], 0.62, chrome); return; }
    if (!back) { for (const d of [-1, 1]) rod(cv, [[cx + d * 8, 2.6], [cx + d * 13, 29.4]], 0.6, chrome); rod(cv, [[cx - 13, 29.4], [cx + 13, 29.4]], 0.7, chrome); for (const d of [-1, 1]) rod(cv, [[cx + d * 7.4, 29.4], [cx + d * 11, 29.4]], 1, black); } else for (const d of [-1, 1]) rod(cv, [[cx + d * 8, 2.6], [cx + d * 13, 28]], 0.6, chrome);
  },
  fx(g, v, S, l) { const s = v === 'side', cx = s ? 28 : 36; if (l === 'under') { g.ell(cx, 59.6, 18, 1.4, '#1a1440', 0.2, true); g.ell(s ? 34 : 36, 1, 24, 18, '#fff6d0', 0.22, true); return; } for (let i = 0; i < 4; i++) { const p = (S.t + i / 4) % 1, a = 0.8 * Math.sin(p * Math.PI); if (s) g.line(curve([[40 + p * 10, 12 + i * 11], [48 + p * 10, 11 + i * 11], [56 + p * 10, 12.4 + i * 11]], 4), '#ffffff', a, 2); else { const x = [4, 68, 14, 60][i]; g.line([[x, 34 + (i % 2) * 8 - p * 12], [x, 26 + (i % 2) * 8 - p * 12]], '#ffffff', a, 2); } } sparkles(g, S, s ? [[4, -7, 2], [48, -10, 2, 0.4], [60, 6, 1.8, 0.7]] : [[8, -4, 2], [62, -6, 2, 0.4], [36, -13, 1.8, 0.7]], ['#ffffff', '#fff0a0']); },
};

// ───────────── 大きな ドローン（4つの 羽・カメラの 目・光る ライト） ─────────────
const droneW = fineMat({ r: ['#3a4462', '#66748e', '#9aa8c0', '#ccd6e6', '#f4f8ff', '#ffffff'], th: [-0.36, -0.02, 0.32, 0.62, 0.88], ln: '#1c2338' }), dnY = (S) => -0.6 + wave(S.t, 0) * 0.6;
const drone = {
  dim: [96, 94], ms: 60, hopY: (S) => dnY(S), crop: () => 42,
  paint(cv, v, l, S) {
    cv.home(0, dnY(S)); const cx = 28, y = 37.4, rot = (x, q, near) => { rod(cv, [[cx, y + 1.4], [x, q + 2]], near ? 1.5 : 1.2, black); plate(cv, rr(x - 2, q - 1.4, 4, 5, 1.2), droneW, { bw: 1 }); lamp1(cv, x, q + 4, near, S); const a = S.t * TAU * 1.5 + x, c = Math.cos(a) * 9.6; cv.part({ ol: 'soft', cast: false }); cv.stroke([[x - c, q - 2 - Math.sin(a) * 0.7], [x + c, q - 2 + Math.sin(a) * 0.7]], 0.55, black); ball(cv, x, q - 2, 1, 0.8, chrome); };
    if (l === 'back') { for (const x of [7, 49]) rot(x, 33.4, false); // 足
      for (const d of [-1, 1]) rod(cv, [[cx + d * 7, 41], [cx + d * 11, 47.6], [cx + d * 8, 47.8], [cx + d * 14, 47.8]], 0.62, black);
      const id = cv.part({ ol: 'line' }); cv.poly(shape([[cx - 14, y], [cx - 10, y - 2.6], [cx, y - 3.4], [cx + 10, y - 2.6], [cx + 14, y], [cx + 11, y + 4.4], [cx, y + 6], [cx - 11, y + 4.4]], 5), droneW, { n: 'sphere' }); plate(cv, shape([[cx - 11, y - 1], [cx, y - 3], [cx + 11, y - 1], [cx, y + 1]], 4), black, { bw: 0.8 }); stripe(cv, id, curve([[cx - 14, y + 2.4], [cx, y + 4], [cx + 14, y + 2.4]], 5), 0.5, gem6('#3ad0ff')); return; }
    for (const x of [-1, 57]) rot(x, 38.4, true);
    if (v === 'back') { for (const d of [-1, 1]) ball(cv, cx + d * 7, y + 3.6, 1.2, 1.1, lampRed); star(cv, cx, y + 4, 1.8, starM); return; }
    // カメラ（ゆれを おさえる 台）
    const kx = v === 'side' ? cx - 8 : cx, w = wave(S.t, 0.2) * 0.3; rod(cv, [[kx, y + 5], [kx, y + 7]], 0.9, black); plate(cv, rr(kx - 3.6, y + 5.6 + w, 7.2, 5.6, 1.6), black, { bw: 1 }); ball(cv, kx - (v === 'side' ? 2.4 : 0), y + 8.4 + w, 2.1, 2.1, chrome); ball(cv, kx - (v === 'side' ? 2.7 : 0), y + 8.4 + w, 1.4, 1.4, glass, { ol: 'soft' }); ball(cv, kx + 2.6, y + 6.6 + w, 0.55, 0.55, lampRed, { ol: 'none', bias: S.f % 6 < 3 ? 0.4 : -0.3 });
  },
  fx(g, v, S, l) { const y = dnY(S); const disc = (x, q) => { g.ell(x, q - 2 + y, 10.4, 1.9, '#dff2ff', 0.34); g.line(arc(x, q - 2 + y, 10.4, 1.9, S.t * 720, S.t * 720 + 80, 8), '#ffffff', 0.85, 2); }; if (l === 'under') { for (const x of [7, 49]) disc(x, 33.4); g.ell(28, 49.4, 18, 1.4, '#1a1440', 0.2, true); for (let i = 0; i < 3; i++) { const p = (S.t + i / 3) % 1; g.line(arc(28, 49, 12 + p * 18, 1 + p * 1.6, 0, 360, 36), '#e8f8ff', 0.7 * (1 - p), 2); } return; } for (const x of [-1, 57]) disc(x, 38.4); for (const [x, c, k] of [[-1, '#5aff8a', 0], [57, '#ff5a5a', 1]]) glowDot(g, x, 43 + y, 4.4, c, (S.f % 6 < 3) === !!k ? 0.8 : 0.35); if (v !== 'back') { const kx = v === 'side' ? 17 : 28; if (v === 'side') gpoly(g, [[kx, 45 + y], [-2, 48.6], [8, 50], [kx + 1, 47 + y]], '#8ae0ff', 0.3); } },
};
const lamp1 = (cv, x, y, near, S) => { void S; void near; ball(cv, x, y, 1.1, 0.9, x < 28 ? gem6('#3ae07a') : lampRed, { ol: 'line' }); };

export const AURAS = { bukujutsu, sakura_dash, ninja_dash, psy_float, gomu_rocket, dark_wings, propeller, glider, drone };
void [rubber, pitch, snow, cream, steel, lampOn, crest, bandX, lock];
