// 自転車・バイク・小さな 乗り物の こまかい 絵。よこ … 左むき。人の 足は ペダルの 上（2つの 姿勢で こぐ）
import { shape, curve, at } from './vehicle-fine-kit.js';
import {
  gloss, rubber, pitch, snow, black, white, cream, chrome, gold, steel, iron, wood, glass, inside, red, lampOn, lampRed, lampOr, leather, cloth6, gem6, fineMat, mix, TAU, INK, crest, wave,
  bandY, rr, plate, box, rod, ball, stripe, patch, seam, star, wheel, wheelF, headlamp, lamp, text, rivets, arc, flag,
  gpoly, puff, exhaust, beam, glowDot, speedLines, sparkles, jig,
} from './vehicle-fine-machine.js';

// ───────────── 自転車の ほねぐみ ─────────────
// o: g じめん, r・rr 前後の 車輪, xf・xr 車輪の x, H ハンドルの つけね [x, y], B ペダルの じく, seat [x, y], bar（ハンドルの 線）, m・m2（わく）, kind 'dia'・'step'（またぎやすい）・'curl'
const pedal = (cv, B, S, r, m, near, o = {}) => { const a = -S.t * TAU + (near ? 0 : Math.PI), p = [B[0] + Math.cos(a) * r, B[1] + Math.sin(a) * r]; rod(cv, [B, p], 0.5, m); plate(cv, rr(p[0] - 1.9, p[1] - 0.5, 3.8, 1.2, 0.4), o.pm || black, { bw: 0.4 }); };
const chainRing = (cv, B, S, r, m) => { ball(cv, B[0], B[1], r, r, m, { bulge: 0.5 }); for (let i = 0; i < 5; i++) { const a = -S.t * TAU + (i * TAU) / 5; ball(cv, B[0] + Math.cos(a) * r * 0.58, B[1] + Math.sin(a) * r * 0.58, r * 0.2, r * 0.2, rubber, { ol: 'none' }); } };
const fender = (cv, x, y, r, a0, a1, m) => { cv.part({ ol: 'line' }); cv.stroke(arc(x, y, r, r, a0, a1, 14), 0.7, m, { n: [-0.2, -0.4] }); };
function cycleSide(cv, S, l, o) {
  const g = o.g || 50, r = o.r || 9, r2 = o.r2 || r, F = [o.xf, g - r], R = [o.xr, g - r2], { H, B, seat } = o, t = o.t || 0.85, m = o.m, m2 = o.m2 || m;
  cv.home(0, 0);
  if (l === 'back') {
    o.far?.(cv, S);
    wheel(cv, R[0], R[1], r2, S, { k: 'wire', m: chrome, ...o.w, ...(o.w2 || {}) }); wheel(cv, F[0], F[1], r, S, { k: 'wire', m: chrome, ...o.w });
    if (o.fender) { fender(cv, F[0], F[1], r + 0.9, 200, 318, o.fender); fender(cv, R[0], R[1], r2 + 0.9, 196, 350, o.fender); }
    pedal(cv, B, S, o.cr || 3.2, steel, false, o);
    rod(cv, [[B[0], B[1] - 1.5], [R[0], R[1] - 1]], 0.24, iron, { ol: 'soft' }); rod(cv, [[B[0], B[1] + 1.5], [R[0], R[1] + 1]], 0.24, iron, { ol: 'soft' });
    // 後ろの わく → まえの わく
    rod(cv, [B, R], t * 0.7, m2); rod(cv, [[mix(B[0], seat[0], 0.72), mix(B[1], seat[1], 0.72)], R], t * 0.66, m2);
    rod(cv, [B, [seat[0], seat[1] + 1.4]], t, m); rod(cv, [[mix(B[0], seat[0], 0.8), mix(B[1], seat[1], 0.8)], [seat[0], seat[1] + 1]], t * 0.62, chrome);
    if (o.kind === 'step') { rod(cv, curve([[H[0] + 0.4, H[1] + 3.4], [mix(H[0], B[0], 0.5), mix(H[1], B[1], 0.62) + 2], B], 5), t * 1.15, m); } else if (o.kind === 'curl') { rod(cv, curve([[H[0] + 0.4, H[1] + 3], [mix(H[0], B[0], 0.5) - 1, mix(H[1], B[1], 0.7) + 2], [B[0], B[1]]], 6), t * 1.1, m); rod(cv, curve([[H[0] + 1, H[1] + 2], [mix(H[0], seat[0], 0.5), mix(H[1], seat[1], 0.5) + 5], [mix(B[0], seat[0], 0.6), mix(B[1], seat[1], 0.6)]], 6), t * 0.7, m2); } else { rod(cv, [[H[0] + 0.6, H[1] + 4], B], t * 1.1, m); rod(cv, [[H[0] + 0.4, H[1] + 2], [mix(B[0], seat[0], 0.78), mix(B[1], seat[1], 0.78)]], t, m); }
    // フォーク・ヘッド
    rod(cv, curve([[H[0] + 0.5, H[1] + 3.6], [mix(H[0], F[0], 0.6) + 0.5, mix(H[1], F[1], 0.62)], F], 4), t * 0.78, m2); rod(cv, [H, [H[0] + 0.6, H[1] + 4]], t * 1.25, m); o.over?.(cv, S, F, R);
    ball(cv, F[0], F[1], 0.9, 0.9, chrome); ball(cv, R[0], R[1], 1.1, 1.1, chrome);
    // サドル
    cv.part({ ol: 'line' }); cv.poly(shape([[seat[0] - 4.6, seat[1] + 0.2], [seat[0] - 1, seat[1] - 0.6], [seat[0] + 3.4, seat[1] - 1.6], [seat[0] + 4, seat[1] + 0.8], [seat[0] + 1, seat[1] + 1.8], [seat[0] - 2, seat[1] + 1.4]], 3), o.sm || leather, { n: 'sphere' });
    o.behind?.(cv, S);
    return;
  }
  chainRing(cv, B, S, o.ch || 2, o.cm || steel); pedal(cv, B, S, o.cr || 3.2, steel, true, o);
  o.front?.(cv, S, F, R);
  // ハンドル
  rod(cv, [H, [H[0] + 0.2, H[1] - 1.6]], 0.6, chrome); rod(cv, o.bar || curve([[H[0] - 0.6, H[1] - 1.8], [H[0] + 2, H[1] - 3], [H[0] + 5.6, H[1] - 2.4]], 4), 0.52, o.bm || chrome); const E = (o.bar || [[0, 0], [H[0] + 5.6, H[1] - 2.4]]).slice(-1)[0]; rod(cv, [[E[0] - 2.2, E[1] - 0.1], [E[0] + 0.4, E[1]]], 0.85, o.grip || black);
  o.last?.(cv, S, F, R);
}
// 前・うしろ: cx, wheel（はば・高さ）, bar [y, はんぶんの はば], m
function cycleEnd(cv, S, l, o, back) {
  const g = o.g || 50, cx = o.cx || 18, r = back ? o.r2 || o.r || 9 : o.r || 9, w = o.tw || 2.4, m = o.m, by = o.by || 29, bw = o.bw || 11.4; cv.home(0, 0);
  const bars = () => { rod(cv, curve([[cx - bw, by + (o.dy ?? 0.6)], [cx - bw * 0.55, by - 1], [cx, by + 0.6], [cx + bw * 0.55, by - 1], [cx + bw, by + (o.dy ?? 0.6)]], 4), 0.55, o.bm || chrome); for (const d of [-1, 1]) rod(cv, [[cx + d * (bw - 2.6), by], [cx + d * (bw + 0.6), by + (o.dy ?? 0.6)]], 0.95, o.grip || black); };
  if (l === 'back') { if (back) { bars(); o.farB?.(cv, S, cx); } else o.farF?.(cv, S, cx); return; }
  if (!back) {
    wheelF(cv, cx, g, w, r * 2, S, { m: o.tire, pitch: 2 }); for (const d of [-1, 1]) rod(cv, [[cx + d * 1.9, g - r], [cx + d * 1.9, g - r * 2 - 0.4], [cx, g - r * 2 - 2.4]], 0.55, m); if (o.fender) plate(cv, rr(cx - 1.9, g - r * 2 - 1.6, 3.8, r * 0.9, 1.6), o.fender, { bw: 0.9 }); rod(cv, [[cx, g - r * 2 - 1.4], [cx, by + 0.6]], 1.1, m); { const a = -S.t * TAU, y = g - 9 + Math.sin(a) * 2.6; for (const d of [-1, 1]) plate(cv, rr(cx + d * 5 - 2, y * (d > 0 ? 1 : 1) + (d > 0 ? 0 : -Math.sin(a) * 5.2), 4, 1.3, 0.4), black, { bw: 0.4 }); }
    bars(); o.face?.(cv, S, cx); return;
  }
  wheelF(cv, cx, g, w, r * 2, S, { m: o.tire, pitch: 2, up: true }); for (const d of [-1, 1]) rod(cv, [[cx + d * 2, g - r], [cx + d * 1.6, g - r * 2]], 0.5, m); if (o.fender) plate(cv, rr(cx - 1.9, g - r * 2 - 1.6, 3.8, r * 1.1, 1.6), o.fender, { bw: 0.9 }); rod(cv, [[cx, g - r * 2], [cx, o.sy || 32]], 0.8, chrome);
  cv.part({ ol: 'line' }); cv.poly(shape([[cx - 4, (o.sy || 32) - 0.4], [cx, (o.sy || 32) - 1.4], [cx + 4, (o.sy || 32) - 0.4], [cx + 3, (o.sy || 32) + 1.8], [cx, (o.sy || 32) + 2.4], [cx - 3, (o.sy || 32) + 1.8]], 3), o.sm || leather, { n: 'sphere' }); ball(cv, cx, g - r * 1.35, 1.1, 1, lampRed); o.rear?.(cv, S, cx);
}
const cycle = (o) => ({ step: true, dim: o.dim, size: o.size, ms: o.ms, hopY: o.hopY, crop: o.crop, paint(cv, v, l, S) { if (v === 'side') cycleSide(cv, S, l, { ...o, ...o.side }); else cycleEnd(cv, S, l, { ...o, ...o.end }, v === 'back'); }, fx: o.fx });

// ───────────── 部品 ─────────────
const wicker = fineMat({ r: ['#5a3416', '#8a5426', '#b87c3e', '#dca860', '#f4d090', '#fff0c8'], ln: '#3c200c' });
const basketSide = (cv, x, y, w, h, m = wicker) => { const id = plate(cv, [[x, y], [x + w, y], [x + w - 1.2, y + h], [x + 1.4, y + h]], m, { n: [-0.05, -0.05], tex: bandY(cv, [[y, 0.1], [y + h, -0.3]]) }); for (let k = y + 1.6; k < y + h - 0.4; k += 1.5) cv.crease([[x, k], [x + w, k]], 0.14, -0.4, { parts: [id] }); for (let k = x + 1.6; k < x + w; k += 1.7) cv.crease([[k, y], [k + (x + w / 2 - k) * 0.16, y + h]], 0.14, -0.4, { parts: [id] }); rod(cv, [[x - 0.3, y], [x + w + 0.3, y]], 0.6, m); };
const negi = (cv, x, y, a, L) => { const e = [x + Math.cos(a) * L, y + Math.sin(a) * L]; rod(cv, [[x, y], [mix(x, e[0], 0.5), mix(y, e[1], 0.5)]], 0.9, white); rod(cv, [[mix(x, e[0], 0.42), mix(y, e[1], 0.42)], [mix(x, e[0], 0.75), mix(y, e[1], 0.75)]], 0.9, cloth6('#7ac84a'), { ol: 'soft' }); for (const d of [-0.35, 0.1, 0.5]) { cv.part({ ol: 'line', cast: false }); cv.lock([mix(x, e[0], 0.72), mix(y, e[1], 0.72)], [e[0], e[1]], [e[0] + Math.cos(a + d) * 3, e[1] + Math.sin(a + d) * 3], 0.8, 0.2, cloth6('#3a9a3a')); } };
const bread = (cv, x, y, a) => { rod(cv, [[x, y], [x + Math.cos(a) * 8, y + Math.sin(a) * 8]], [1.3, 1.2], cloth6('#d89a4a')); for (const k of [0.35, 0.6, 0.85]) cv.crease([[x + Math.cos(a) * 8 * k - 1, y + Math.sin(a) * 8 * k - 0.4], [x + Math.cos(a) * 8 * k + 1, y + Math.sin(a) * 8 * k + 0.4]], 0.2, 0.4); };
const bell = (cv, x, y) => ball(cv, x, y, 1.2, 1, gold);
const dust = (g, S, x, y, n = 3) => { for (let i = 0; i < n; i++) { const p = (S.t + i / n) % 1; puff(g, x + p * 8, y - p * 2, 0.5 + p * 1.2, 0.5 * (1 - p), ['#fff6e0', '#e8d8b8', '#b8a488']); } };

// ───────────── 自転車（青・ベルと ライト。はじめの 1台） ─────────────
const blueC = gloss('#2f7ae0'), whiteT = cream;
const bicycle = cycle({
  g: 50, r: 9.4, xf: 11.6, xr: 42.6, H: [18.6, 27], B: [29, 42.4], seat: [34, 33.4], m: blueC, fender: blueC, sm: leather, w: { tire: rubber },
  side: { front(cv) { headlamp(cv, 14.6, 30, 1.9, 1.9); bell(cv, 20.4, 23.4); }, over(cv) { star(cv, 23.4, 35.4, 1.5, gold, { ol: 'none' }); plate(cv, rr(26, 35.4, 2.6, 4.8, 1), white, { bw: 0.6 }); rod(cv, [[36.6, 32.6], [46.6, 32.2]], 0.5, chrome); rod(cv, [[45.6, 32.4], [42.8, 40]], 0.36, chrome); lamp(cv, 47, 33.4, 1.8, 1.8, lampRed); } },
  end: { cx: 18, by: 28.4, face(cv, S, cx) { headlamp(cv, cx, 31.6, 2.4, 2.4); bell(cv, cx + 4, 26.6); star(cv, cx, 27.6, 1.4, gold); }, rear(cv, S, cx) { plate(cv, rr(cx - 5, 33.6, 10, 1.3, 0.5), chrome, { bw: 0.5 }); } },
  fx(g, v, S, l) { if (l === 'under') { if (v === 'side') dust(g, S, 48, 49); return; } if (v === 'side') beam(g, 13, 30, 10, 2.8); else if (v === 'front') glowDot(g, 18, 31.6, 5, '#fff2b0', 0.5); },
});

// ───────────── ママチャリ（またぎやすい わく・さすべえ・ネギの かご・子ども いす） ─────────────
const mamaM = gloss('#c8cede'), mamaG = gloss('#e65a8a'), umbP = gloss('#f07aa8');
const umbrella = (cv, x, y, w, S, m, m2) => { const q = wave(S.t, 0.1) * 0.3; rod(cv, [[x, y], [x, y + 13]], 0.42, chrome); const id = cv.part({ ol: 'line' }); const P = [[x - w, y + 4 + q]]; for (let i = 1; i <= 16; i++) { const a = Math.PI + (i / 16) * Math.PI; P.push([x + Math.cos(a) * w, y + 4 + Math.sin(a) * 7.6 + q * (1 - i / 8)]); } for (let i = 5; i > 0; i--) { const a = x - w + (2 * w * i) / 5, b = x - w + (2 * w * (i - 0.5)) / 5; P.push([a, y + 4], [b, y + 2.4]); } cv.poly(P, m, { n: 'sphere', sph: [x - 2, y + 4, w * 1.2, 9] }); for (const [k, d] of [[-0.6, 1], [0.2, 1]]) { cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(curve([[x, y - 4], [x + w * k * 0.8, y - 2], [x + w * k, y + 5]], 4).concat(curve([[x + w * (k + 0.4 * d), y + 5], [x + w * (k + 0.4) * 0.8, y - 2], [x, y - 4]], 4)), m2, { n: 'sphere', sph: [x - 2, y + 4, w * 1.2, 9] }); } ball(cv, x, y - 4, 0.7, 0.9, chrome); };
const mamachari = cycle({
  dim: [88, 104], g: 62, r: 9, xf: 11, xr: 43, H: [17, 39], B: [29, 54], seat: [34, 45.4], m: mamaM, m2: mamaM, fender: mamaG, sm: black, kind: 'step', w: {}, t: 1,
  side: {
    bar: curve([[16.4, 37.2], [18.6, 34.6], [24, 35]], 4),
    behind(cv) { rod(cv, [[37, 44.6], [48, 44.2]], 0.55, chrome); rod(cv, [[46.6, 44.4], [43.4, 52]], 0.4, chrome); plate(cv, shape([[39.4, 44], [40, 36], [47, 34.6], [49.4, 35.6], [48.6, 44]], 3), mamaG, { bw: 1 }); plate(cv, rr(41, 40.4, 8, 1.6, 0.6), black, { bw: 0.5 }); star(cv, 44.4, 38.4, 1.3, snow, { ol: 'none' }); },
    far(cv, S) { umbrella(cv, 25, 7.6, 14.6, S, umbP, snow); },
    front(cv, S) { negi(cv, 9, 34, -1.9 + wave(S.t) * 0.03, 10); bread(cv, 12, 33, -1.2); ball(cv, 6.4, 32.4, 1.9, 1.9, gem6('#e8483a')); ball(cv, 14.4, 33, 1.7, 1.5, gem6('#f0a030')); basketSide(cv, 3, 33.4, 13.4, 8.4, chrome); headlamp(cv, 7, 44.6, 1.7, 1.7); bell(cv, 19.8, 33.6); },
  },
  end: { cx: 18, g: 62, by: 40.6, bw: 12, sy: 45, farF(cv, S, cx) { umbrella(cv, cx, 7.6, 16.4, S, umbP, snow); }, farB(cv, S, cx) { umbrella(cv, cx, 7.6, 16.4, S, umbP, snow); }, face(cv, S, cx) { negi(cv, cx - 5, 41, -2.25, 8); ball(cv, cx + 3.4, 39, 2, 2, gem6('#e8483a')); basketSide(cv, cx - 7, 40, 14, 7.4, chrome); headlamp(cv, cx, 49.6, 1.8, 1.8); }, rear(cv, S, cx) { plate(cv, shape([[cx - 5.4, 50], [cx - 5.4, 41], [cx, 39.8], [cx + 5.4, 41], [cx + 5.4, 50]], 2), mamaG, { bw: 1.2 }); star(cv, cx, 45, 2, snow, { ol: 'none' }); } },
  fx(g, v, S, l) { if (l === 'under') { if (v === 'side') dust(g, S, 49, 61); return; } if (v === 'side') beam(g, 5, 44.6, 9, 2.6); },
});

// ───────────── がたがたの 先生の 自転車（さび・黒い わく・大きな かばん・ガムテープ） ─────────────
const rust = fineMat({ r: ['#3a1c12', '#643220', '#8e4c2a', '#b8703c', '#dca060', '#f4d09a'], ln: '#26100a' }), oldK = fineMat({ r: ['#141820', '#232c34', '#384650', '#566a72', '#8aa0a4', '#d8e8e6'], ln: '#0c1016' });
const rattle = (S) => [0, -0.5, 0, -0.75, 0, -0.25][S.f];
const teacher_bike = cycle({
  g: 50, r: 9.6, xf: 11.4, xr: 43, H: [18.4, 25.6], B: [29.6, 41.8], seat: [34, 33.6], m: oldK, m2: rust, fender: oldK, sm: leather, w: { m: rust, sc: '#8a7a6a', sc2: '#b8a894', hub: rust }, t: 1, hopY: rattle,
  side: {
    over(cv, S) { patch(cv, cv.cur, [[0, 0], [1, 0], [1, 1]], rust); plate(cv, rr(23, 33.4, 3, 2.2, 0.3), cloth6('#d8c08a'), { bw: 0.3 }); rod(cv, [[37, 32.8], [50, 32 + rattle(S) * 0.4]], 0.55, rust); rod(cv, [[48.6, 32.6], [44, 40]], 0.4, rust); plate(cv, rr(39.6, 24 + rattle(S) * 0.6, 11.4, 8, 1.2), leather, { bw: 1.1 }); plate(cv, rr(39.6, 24 + rattle(S) * 0.6, 11.4, 3.4, 1), leather, { bw: 0.9 }); plate(cv, rr(44, 26.4 + rattle(S) * 0.6, 2.4, 1.8, 0.4), gold, { bw: 0.4 }); plate(cv, rr(41, 21.6 + rattle(S) * 0.8, 8, 2.6, 0.4), white, { bw: 0.5 }); text(cv, 42, 22.2 + rattle(S) * 0.8, 'A-4', '#c03a3a'); },
    front(cv, S) { basketSide(cv, 5.4, 26.4 + rattle(S) * 0.4, 9.6, 7.4, rust); plate(cv, rr(7, 23 + rattle(S) * 0.6, 3, 5, 0.3), cloth6('#3a8a5a'), { bw: 0.5 }); plate(cv, rr(10.4, 22 + rattle(S) * 0.6, 2.6, 6, 0.3), cloth6('#c8483a'), { bw: 0.5 }); basketSide(cv, 5.4, 27.4 + rattle(S) * 0.4, 9.6, 6.4, rust); headlamp(cv, 9, 36.6, 1.8, 1.8, { rim: rust }); bell(cv, 21, 22.4); },
  },
  end: { cx: 18, by: 27.8, sy: 33, bw: 12, dy: 1.4, face(cv, S, cx) { const q = rattle(S) * 0.5; plate(cv, rr(cx - 4.6, 24.6 + q, 3.4, 6, 0.3), cloth6('#3a8a5a'), { bw: 0.5 }); plate(cv, rr(cx - 0.6, 23.6 + q, 3, 7, 0.3), cloth6('#c8483a'), { bw: 0.5 }); basketSide(cv, cx - 6.4, 29 + q, 12.8, 6.6, rust); headlamp(cv, cx, 37.4, 1.8, 1.8, { rim: rust }); }, rear(cv, S, cx) { const q = rattle(S) * 0.6; plate(cv, rr(cx - 6.6, 28.6 + q, 13.2, 8.4, 1.2), leather, { bw: 1.2 }); plate(cv, rr(cx - 6.6, 28.6 + q, 13.2, 3.6, 1), leather, { bw: 0.9 }); plate(cv, rr(cx - 1.4, 31.2 + q, 2.8, 1.8, 0.4), gold, { bw: 0.4 }); plate(cv, rr(cx - 5, 26.6 + q, 9.6, 2.2, 0.4), white, { bw: 0.5 }); } },
  fx(g, v, S, l) { if (l === 'under') { if (v === 'side') dust(g, S, 49, 49, 4); return; } const k = S.f % 3; if (v === 'side') { for (const [x, y, d] of [[3, 22, -1], [52, 20, 1]]) if (k < 2) { g.line([[x, y], [x + d * 2.6, y - 1.6]], '#fff6c0', 0.9, 2); g.line([[x, y + 3], [x + d * 3, y + 3]], '#fff6c0', 0.9, 2); } } else for (const d of [-1, 1]) if (k < 2) g.line([[18 + d * 13, 25], [18 + d * 15.4, 23]], '#fff6c0', 0.9, 2); },
});

// ───────────── 家族の 三人乗り自転車（緑・前と 後ろに 子どもの いす・そこに 小さな 人形の 家族） ─────────────
const greenC = gloss('#37a85c');
const skinK = fineMat({ r: ['#c88a70', '#e8b494', '#f8d2ae', '#fde2c8', '#fff0e0', '#fffaf4'], ln: '#6a3a30' });
const kid = (cv, x, y, s, c, hair, view) => { plate(cv, rr(x - 2.6 * s, y + 2 * s, 5.2 * s, 5 * s, 1.6 * s), cloth6(c), { bw: 1 }); ball(cv, x, y, 3 * s, 2.9 * s, skinK, { bulge: 0.6, bias: 0.2 }); const h = cloth6(hair); cv.part({ ol: 'line', cast: false }); if (view === 'back') cv.ell(x, y - 0.2 * s, 3.2 * s, 3.1 * s, h); else cv.poly(shape([[x - 3.2 * s, y + 0.6 * s], [x - 3 * s, y - 2 * s], [x, y - 3.4 * s], [x + 3 * s, y - 2 * s], [x + 3.2 * s, y + 0.8 * s], [x + (view === 'side' ? 0.4 : 1.8) * s, y - 0.6 * s], [x - 1.4 * s, y - 1 * s]], 3), h, { n: 'sphere' }); if (view !== 'back') { cv.part({ ol: 'none', cast: false }); for (const d of view === 'side' ? [-1.7] : [-1.1, 1.1]) { const X = cv.X(x + d * s), Y = cv.Y(y + 0.4 * s); cv.px(X, Y, INK); cv.px(X, Y + 1, INK); cv.px(X, Y + 2, INK); } cv.glaze(x + (view === 'side' ? -0.6 : 0) * s, y + 1.4 * s, 2.4 * s, 0.7 * s, '#ff9a9a', 0.4); } };
const helmet = (cv, x, y, s, m) => { cv.part({ ol: 'line', cast: false }); cv.poly(shape([[x - 3.6 * s, y - 0.8 * s], [x - 3 * s, y - 3 * s], [x, y - 4.4 * s], [x + 3 * s, y - 3 * s], [x + 3.6 * s, y - 0.8 * s]], 3), m, { n: 'sphere' }); };
const qv_family_bike = cycle({
  dim: [90, 94], g: 50, r: 8.6, xf: 7.6, xr: 47, H: [15.4, 27.4], B: [29, 43], seat: [34, 33.6], m: greenC, fender: white, sm: leather, w: {}, kind: 'step', t: 1.1, 
  side: {
    behind(cv, S) { const q = wave(S.t, 0.1) * 0.3; rod(cv, [[38, 34.6], [53, 34.2]], 0.6, chrome); rod(cv, [[51, 34.6], [47, 41]], 0.45, chrome); kid(cv, 47, 21.4 + q, 1.12, '#f0b43a', '#6a3a24', 'side'); helmet(cv, 47, 21.4 + q, 1.12, gloss('#ff7aa8')); plate(cv, shape([[42, 34], [41.6, 29], [45, 28.4], [50, 28.6], [52.4, 20.6], [54.4, 21], [53.6, 34]], 3), gloss('#ff7aa8'), { bw: 1 }); },
    front(cv, S) { const q = wave(S.t, 0.4) * 0.3; kid(cv, 11.4, 19.4 + q, 1.05, '#4a9ae8', '#3a2a24', 'side'); helmet(cv, 11.4, 19.4 + q, 1.05, gloss('#ffb42a')); plate(cv, shape([[4.6, 31.6], [4.4, 25.4], [8, 25], [13, 25.4], [15.4, 18.6], [17.2, 19], [16.4, 31.6]], 3), gloss('#ffb42a'), { bw: 1 }); star(cv, 8.6, 28.6, 1.4, snow, { ol: 'none' }); headlamp(cv, 6.4, 34.6, 1.7, 1.7); },
    last(cv, S) { rod(cv, [[54, 34], [54.6, 12]], 0.32, white); flag(cv, 54.6, 12, 7, 4.6, gloss('#ff6a4a'), S); },
  },
  end: { cx: 18, by: 29.6, bw: 13, sy: 33, face(cv, S, cx) { const q = wave(S.t, 0.4) * 0.3; kid(cv, cx, 29.4 + q, 1.02, '#4a9ae8', '#3a2a24', 'front'); helmet(cv, cx, 29.4 + q, 1.02, gloss('#ffb42a')); plate(cv, shape([[cx - 6, 41], [cx - 6.4, 34], [cx, 35], [cx + 6.4, 34], [cx + 6, 41]], 3), gloss('#ffb42a'), { bw: 1.2 }); star(cv, cx, 38, 1.6, snow, { ol: 'none' }); }, rear(cv, S, cx) { const q = wave(S.t, 0.1) * 0.3; kid(cv, cx, 27 + q, 1.15, '#f0b43a', '#6a3a24', 'back'); helmet(cv, cx, 26.6 + q, 1.2, gloss('#ff7aa8')); plate(cv, shape([[cx - 6.6, 41], [cx - 6.8, 31], [cx, 29.8], [cx + 6.8, 31], [cx + 6.6, 41]], 3), gloss('#ff7aa8'), { bw: 1.4 }); star(cv, cx, 35.6, 2.1, snow, { ol: 'none' }); } },
  fx(g, v, S, l) { if (l === 'under') { if (v === 'side') dust(g, S, 53, 49); return; } const L = v === 'side' ? [[2, 14], [58, 8], [24, 0]] : [[2, 20], [35, 16], [33, 2]]; L.forEach(([x, y], i) => { const p = (S.t + i * 0.33) % 1, a = Math.sin(p * Math.PI); g.ell(x, y - p * 4, 1.1, 0.85, ['#ffe27a', '#ff9ad0', '#9ae0ff'][i], a); g.line([[x + 0.8, y - p * 4], [x + 0.8, y - 4 - p * 4], [x + 2.6, y - 3.2 - p * 4]], ['#ffe27a', '#ff9ad0', '#9ae0ff'][i], a, 2); }); },
});


// ───────────── 金色の 自転車（大きな 前輪の 昔の 形・宝石・太陽の 車輪） ─────────────
const gG = fineMat({ r: ['#5a2f0c', '#99610f', '#d2952a', '#f6c84a', '#ffeb9c', '#ffffff'], th: [-0.3, 0.02, 0.38, 0.7, 0.88], ln: '#3a1c0a' }), gW = { m: gG, sc: '#f0bc3c', sc2: '#fff0a8', hub: gG, rf: gem6('#ff4a68') }, ruby = gem6('#ff3a5a'), sapp = gem6('#4aa8ff');
const wineC = cloth6('#a8243c');
const gold_bicycle = {
  step: true, dim: [88, 98], crop: () => 42,
  paint(cv, v, l, S) {
    const G = 50; cv.home(0, 0);
    if (v === 'side') {
      const F = [15.4, G - 15.4], B = [42.4, G - 5.6];
      if (l === 'back') {
        wheel(cv, B[0], B[1], 5.6, S, { k: 'wire', ...gW, n: 10, tire: rubber });
        wheel(cv, F[0], F[1], 15.4, S, { k: 'wire', ...gW, n: 18, sp: 3, tw: 1.2, tire: rubber }); cv.part({ ol: 'soft', cast: false }); cv.stroke(arc(F[0], F[1], 9.4, 9.4, 0, 360, 30), 0.3, gG);
        pedal(cv, F, S, 4, gG, false, { pm: wineC });
        const P = curve([[18, 17.6], [26, 18.4], [34.4, 24.6], [39.6, 34], B], 8); rod(cv, P, 1.05, gG); for (const i of [6, 14, 22]) ball(cv, P[i][0], P[i][1], 1.1, 1.1, i === 14 ? ruby : sapp, { ol: 'soft' }); rod(cv, [[18, 16.4], F], 0.85, gG); plate(cv, rr(30.4, 31.6, 4, 1.2, 0.4), gG, { bw: 0.4 });
        cv.part({ ol: 'line' }); cv.poly(shape([[19.6, 25.6], [24, 24.6], [29.4, 24.6], [31, 26.8], [27, 28.4], [21, 27.4]], 3), wineC, { n: 'sphere' }); return;
      }
      pedal(cv, F, S, 4, gG, true, { pm: wineC }); star(cv, F[0], F[1], 2.6, gG); rod(cv, [[18, 17.4], [18, 14.4]], 0.7, gG); rod(cv, curve([[13, 18.6], [15.6, 14.6], [20, 14.6], [24.6, 17]], 4), 0.6, gG); rod(cv, [[22.6, 15.9], [24.8, 17.1]], 0.95, wineC); headlamp(cv, 12.6, 21, 2.2, 2.2, { rim: gG }); star(cv, 12.4, 17.2, 1.3, gG);
      for (const [k, c] of [[0, '#ff6a8a'], [1, '#6ac8ff'], [2, '#ffffff']]) { cv.part({ ol: 'soft', cast: false }); const w = wave(S.t, k * 0.2); cv.lock([25, 17.4], [28 + k * 0.6, 18 + k + w * 0.5], [31.4 + k * 0.6, 19.6 + k * 1.6 + w], 0.55, 0.25, cloth6(c)); }
      return;
    }
    const cx = 18, back = v === 'back';
    if (l === 'back') { if (back) { wheelF(cv, cx, G, 2.4, 30.8, S, { m: rubber }); for (const d of [-1, 1]) rod(cv, curve([[cx, 17], [cx + d * 7, 16], [cx + d * 11.6, 18.4]], 4), 0.6, gG); } return; }
    if (!back) { wheelF(cv, cx, G, 2.6, 30.4, S, { pitch: 2.2 }); for (const d of [-1, 1]) { rod(cv, [[cx + d * 2.1, G - 15.4], [cx + d * 2.1, 21], [cx, 18.6]], 0.7, gG); plate(cv, rr(cx + d * 4.6 - 2, G - 15.4 + d * Math.sin(-S.t * TAU) * 3.4, 4, 1.3, 0.4), wineC, { bw: 0.4 }); } ball(cv, cx, G - 15.4, 1.4, 1.4, ruby); rod(cv, curve([[cx - 12, 23.4], [cx - 7, 21.4], [cx, 22], [cx + 7, 21.4], [cx + 12, 23.4]], 4), 0.62, gG); for (const d of [-1, 1]) { rod(cv, [[cx + d * 9.6, 22], [cx + d * 12.4, 23.6]], 1, wineC); for (const [k, c] of [[0, '#ff6a8a'], [1, '#6ac8ff']]) { cv.part({ ol: 'soft', cast: false }); const w = wave(S.t, k * 0.2 + d * 0.1) * 0.8; cv.lock([cx + d * 12.6, 24], [cx + d * (13 + k), 27], [cx + d * (13 + k * 1.6) + w, 30.4 - k], 0.55, 0.25, cloth6(c)); } } headlamp(cv, cx, 26.4, 2.6, 2.6, { rim: gG }); star(cv, cx, 22.4, 1.7, gG); return; }
    wheelF(cv, cx, G, 2.4, 11.2, S, { up: true }); for (const d of [-1, 1]) rod(cv, [[cx + d * 2, G - 5.6], [cx + d * 1.6, 37], [cx, 34]], 0.62, gG); rod(cv, [[cx, 35], [cx, 27]], 1, gG); ball(cv, cx, 31, 1.2, 1.2, ruby, { ol: 'soft' }); cv.part({ ol: 'line' }); cv.poly(shape([[cx - 4.4, 26], [cx, 24.6], [cx + 4.4, 26], [cx + 3, 28.4], [cx, 29], [cx - 3, 28.4]], 3), wineC, { n: 'sphere' }); star(cv, cx, 38.4, 1.8, gG);
  },
  fx(g, v, S, l) { if (l === 'under') return; if (v === 'side') { beam(g, 10, 21, 11, 3); sparkles(g, S, [[4, 26, 2.4], [28, 44, 1.8, 0.3], [40, 26, 2.2, 0.55], [20, 46, 1.8, 0.75], [44, 38, 1.8, 0.15]], ['#ffffff', '#ffe98a']); } else { if (v === 'front') glowDot(g, 18, 26.4, 5.4, '#fff2b0', 0.5); sparkles(g, S, [[8, 40, 2], [28, 36, 2, 0.4], [18, 46, 1.8, 0.7]], ['#ffffff', '#ffe98a']); } },
};

// ───────────── 銀河の 自転車（夜空の わく・星が まわる 車輪・星の 尾） ─────────────
const nightM = fineMat({ r: ['#0a0a30', '#16184e', '#28307c', '#4452b4', '#7c94ea', '#e0ecff'], th: [-0.3, 0.02, 0.38, 0.7, 0.9], ln: '#070720' }), galT = fineMat({ r: ['#2a1a6a', '#4a34a8', '#7a5ae0', '#a890ff', '#dcd0ff', '#ffffff'], ln: '#160c40' }), starY = fineMat({ r: ['#b87420', '#e0a838', '#ffd860', '#ffeb9a', '#fffbe0', '#ffffff'], th: [-0.5, -0.12, 0.34, 0.74, 0.92], ln: '#5a3a18' }), iceM = gem6('#7adcff');
const galWheel = (cv, x, y, r, S) => { ball(cv, x, y, r, r, galT, { bulge: 0.8 }); ball(cv, x, y, r * 0.82, r * 0.82, nightM, { ol: 'soft', bulge: -0.5, bias: -0.25 }); const D = cv.cur; const a = -S.t * TAU / 5 * 2; for (const [q, k] of [[0.62, 0.3], [0.5, 2.4], [0.66, 4.4]]) { const u = -S.t * TAU + k; cv.part({ ol: 'none', cast: false, clip: D }); cv.ell(x + Math.cos(u) * r * q, y + Math.sin(u) * r * q, 0.45, 0.45, iceM); } cv.part({ ol: 'soft', cast: false, clip: D }); const P = []; for (let i = 0; i < 10; i++) { const t = a + (i * Math.PI) / 5 - Math.PI / 2, R = i % 2 ? r * 0.36 : r * 0.8; P.push([x + Math.cos(t) * R, y + Math.sin(t) * R]); } cv.poly(P, starY, { n: 'bevel', bw: r * 0.24 }); ball(cv, x, y, r * 0.14, r * 0.14, iceM, { ol: 'soft' }); };
const dots = (cv, id, list) => { for (const [x, y, k] of list) { cv.part({ ol: 'none', cast: false, clip: id }); const X = cv.X(x), Y = cv.Y(y); cv.px(X, Y, '#ffffff'); if (k) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) cv.px(X + a, Y + b, '#b8d8ff'); } };
const galY = (S) => -0.5 + wave(S.t, 0) * 0.5;
const galaxy_bicycle = {
  step: true, dim: [92, 94], hopY: (S) => galY(S), crop: () => 42,
  paint(cv, v, l, S) {
    const G = 50; cv.home(0, galY(S));
    if (v === 'side') {
      const F = [9.4, 40.6], R = [44.6, 40.6];
      if (l === 'back') {
        pedal(cv, [29, 38.4], S, 3.2, starY, false, { pm: galT }); galWheel(cv, F[0], F[1], 9, S); galWheel(cv, R[0], R[1], 9, S);
        // うねる わく（天の川）
        const P = curve([[16, 22], [18, 30], [26, 37], [33, 34], [40, 33], R], 7), id = rod(cv, P, P.map((_, i) => 2.2 - Math.abs(i / P.length - 0.4) * 1.6), nightM); dots(cv, id, [[17, 26, 1], [20, 32], [24, 35, 1], [29, 35.4], [34, 34, 1], [39, 34]]); rod(cv, curve([[16, 22], [13, 31], F], 5), 1, galT); rod(cv, curve([[29, 37], [33, 31], [34.4, 28.4]], 4), 0.9, galT);
        cv.part({ ol: 'line' }); cv.poly(shape([[29, 28], [34, 27], [39.4, 24.6], [40.6, 27.4], [36, 30], [31, 30]], 3), galT, { n: 'sphere' }); rod(cv, curve([[38, 33.4], [46, 29], [50.4, 23.4]], 4), 0.6, starY); star(cv, 51, 22, 2.6 + wave(S.t) * 0.3, starY); return;
      }
      ball(cv, 29, 38.4, 2.4, 2.4, starY); star(cv, 29, 38.4, 1.6, iceM); pedal(cv, [29, 38.4], S, 3.2, starY, true, { pm: galT });
      // 三日月の ライトと ハンドル
      rod(cv, [[16, 22.6], [16.4, 19.6]], 0.8, galT); rod(cv, curve([[13, 22], [15.4, 18.4], [20, 18], [23.6, 20.4]], 4), 0.6, starY); rod(cv, [[21.8, 19.2], [24, 20.7]], 0.95, galT); cv.part({ ol: 'line' }); cv.poly([...arc(9.6, 23, 4.6, 4.6, 70, 290, 12), ...arc(11.6, 23, 3.4, 3.4, 280, 80, 10)], starY, { n: 'bevel', bw: 1 }); return;
    }
    const cx = 18, back = v === 'back';
    if (l === 'back') { if (back) rod(cv, curve([[cx - 12, 24], [cx, 22], [cx + 12, 24]], 5), 0.6, starY); return; }
    wheelF(cv, cx, G - 0.6, 3.6, 18, S, { m: galT, up: back, groove: false }); { const y = (S.t * 3) % 1; star(cv, cx, 34.6 + (back ? 1 - y : y) * 6, 1.3, starY); star(cv, cx, 42 + (back ? 1 - y : y) * 5, 1.1, starY); }
    for (const d of [-1, 1]) { rod(cv, curve([[cx + d * 2.6, 41], [cx + d * 3, 33], [cx, 29]], 4), 0.8, nightM); plate(cv, rr(cx + d * 5.4 - 2, 38 + d * Math.sin(-S.t * TAU) * 3, 4, 1.3, 0.4), galT, { bw: 0.4 }); }
    if (!back) { rod(cv, [[cx, 31], [cx, 25]], 1.3, nightM); rod(cv, curve([[cx - 12, 25.6], [cx - 6, 23.6], [cx, 25], [cx + 6, 23.6], [cx + 12, 25.6]], 4), 0.62, starY); for (const d of [-1, 1]) { rod(cv, [[cx + d * 9.6, 24.4], [cx + d * 12.4, 25.8]], 1, galT); star(cv, cx + d * 13.4, 26, 1.3, iceM); } cv.part({ ol: 'line' }); cv.poly([...arc(cx, 28.4, 3.8, 3.8, 20, 240, 12), ...arc(cx + 1.6, 27.4, 2.8, 2.8, 230, 30, 10)], starY, { n: 'bevel', bw: 0.9 }); return; }
    rod(cv, [[cx, 32], [cx, 28.6]], 1, galT); cv.part({ ol: 'line' }); cv.poly(shape([[cx - 4.4, 27.6], [cx, 26.2], [cx + 4.4, 27.6], [cx + 3, 30], [cx, 30.6], [cx - 3, 30]], 3), galT, { n: 'sphere' }); star(cv, cx, 34, 2.6 + wave(S.t) * 0.3, starY);
  },
  fx(g, v, S, l) {
    if (l === 'under') { if (v === 'side') { const c = ['#7ad8ff', '#a88aff', '#ff9ae0']; c.forEach((k, i) => { const P = []; for (let q = 0; q <= 8; q++) P.push([46 + q * 2.4, 36 + i * 3 + Math.sin((q / 8) * 5 - S.t * TAU + i) * (0.5 + q * 0.16)]); g.line(P, k, 0.6, 4 - i); }); } for (const x of v === 'side' ? [9.4, 44.6] : [18]) g.ell(x, 49.6, 7, 1.2, '#9ab8ff', 0.6, true); return; }
    const L = v === 'side' ? [[52, 34], [57, 42], [62, 38], [50, 46], [4, 26], [28, 46]] : [[6, 34], [30, 38], [9, 46], [27, 47], [33, 28]]; L.forEach(([x, y], i) => { const p = (S.t + i * 0.23) % 1; g.star(x + (v === 'side' ? p * 4 : 0), y - (v === 'side' ? 0 : p * 3), 1.9 * Math.sin(p * Math.PI) + 0.2, ['#ffe99a', '#9ae4ff', '#e0c0ff'][i % 3]); });
    if (v === 'side') { beam(g, 7, 23, 9, 3, '#fff6c0', 0.4); }
  },
};

// ───────────── 星のかけらの 自転車（水色・星の かご・きらきらの リボン） ─────────────
const aquaM = fineMat({ r: ['#14586e', '#2388a4', '#48bcd4', '#86e4f0', '#ccfaff', '#ffffff'], th: [-0.3, 0.02, 0.38, 0.7, 0.88], ln: '#0c3a4c' }), shard = (cv, x, y, s, k) => { cv.part({ ol: 'line', cast: false }); cv.poly([[x, y - s * 1.3], [x + s * 0.7, y - s * 0.2], [x + s * 0.3, y + s], [x - s * 0.5, y + s * 0.8], [x - s * 0.7, y - s * 0.3]], [iceM, gem6('#ffd84a'), gem6('#ff9ad8')][k % 3], { n: 'bevel', bw: s * 0.6 }); };
const star_bicycle = cycle({
  g: 50, r: 8.4, xf: 10, xr: 41, H: [16.6, 29.6], B: [28, 43], seat: [31.4, 34.4], m: aquaM, m2: white, fender: aquaM, sm: gem6('#ffb0dc'), kind: 'curl', bm: white, grip: gem6('#ff9ad8'), pm: gem6('#ffd84a'), cm: starY, w: { m: white, hub: starY, rf: gem6('#ffd84a'), sc: '#9adcf0', sc2: '#ffffff', n: 10 },
  side: {
    over(cv, S, F, R) { for (const [x, y] of [F, R]) { cv.part({ ol: 'soft', cast: false }); const a = -S.t * TAU / 5 * 2, P = []; for (let i = 0; i < 10; i++) { const t = a + (i * Math.PI) / 5, q = i % 2 ? 2 : 4.6; P.push([x + Math.cos(t) * q, y + Math.sin(t) * q]); } cv.poly(P, starY, { n: 'bevel', bw: 1.2 }); } },
    behind(cv, S) { rod(cv, [[36, 34.6], [45.6, 34.2]], 0.55, white); plate(cv, rr(37.6, 27.4, 8, 6.6, 1.4), gem6('#ffb0dc'), { bw: 1 }); star(cv, 41.6, 30.8, 2, starY); shard(cv, 39.6, 26.4, 1.7, 0); shard(cv, 43.4, 26.2, 1.9, 1); for (const k of [0, 1]) { cv.part({ ol: 'line', cast: false }); const w = wave(S.t, k * 0.25); cv.lock([46, 31 + k * 2], [50, 31 + k * 2 + w * 0.8], [54.6, 32.6 + k * 3 + w * 1.4], 0.9, 0.5, gem6(k ? '#ff9ad8' : '#ffd84a')); } },
    front(cv, S) { shard(cv, 8, 25.8, 2, 0); shard(cv, 11.6, 24.8, 2.3, 1); shard(cv, 14.4, 26.4, 1.7, 2); star(cv, 10.4, 31.4 + wave(S.t) * 0.1, 5.8, starY, { q: 0.52, ol: 'line' }); cv.part({ ol: 'none', cast: false }); for (const d of [-1.3, 1.1]) { const X = cv.X(10.2 + d), Y = cv.Y(31.2); cv.px(X, Y, INK); cv.px(X, Y + 1, INK); cv.px(X, Y + 2, INK); } cv.line(cv.X(9.6), cv.Y(32.8), cv.X(10.8), cv.Y(32.8), '#c05a3a'); cv.glaze(8, 32.4, 1, 0.6, '#ff7a8a', 0.6); cv.glaze(12.6, 32.4, 1, 0.6, '#ff7a8a', 0.6); bell(cv, 19.8, 25.4); },
  },
  end: { cx: 18, by: 29.4, sy: 34, face(cv, S, cx) { shard(cv, cx - 4, 26.6, 1.8, 0); shard(cv, cx, 25.6, 2, 1); shard(cv, cx + 4, 26.6, 1.8, 2); star(cv, cx, 32.4, 6.6, starY, { q: 0.52, ol: 'line' }); cv.part({ ol: 'none', cast: false }); for (const d of [-1.5, 1.5]) { const X = cv.X(cx + d), Y = cv.Y(32); cv.px(X, Y, INK); cv.px(X, Y + 1, INK); cv.px(X, Y + 2, INK); } cv.line(cv.X(cx - 0.6), cv.Y(33.8), cv.X(cx + 0.6), cv.Y(33.8), '#c05a3a'); for (const d of [-1, 1]) cv.glaze(cx + d * 2.8, 33.4, 1, 0.6, '#ff7a8a', 0.6); }, rear(cv, S, cx) { plate(cv, rr(cx - 5.4, 30, 10.8, 8, 1.6), gem6('#ffb0dc'), { bw: 1.2 }); star(cv, cx, 34.2, 2.5, starY); shard(cv, cx - 2.6, 29.4, 1.8, 0); shard(cv, cx + 2.6, 29.2, 1.9, 1); for (const d of [-1, 1]) { cv.part({ ol: 'line', cast: false }); const w = wave(S.t, d * 0.2); cv.lock([cx + d * 4.6, 37], [cx + d * 7, 40], [cx + d * 7.6 + w, 44], 0.9, 0.5, gem6(d > 0 ? '#ff9ad8' : '#ffd84a')); } } },
  fx(g, v, S, l) { if (l === 'under') return; sparkles(g, S, v === 'side' ? [[4, 22, 2.2], [16, 21, 1.6, 0.4], [50, 28, 2, 0.6], [55, 40, 1.8, 0.2], [48, 46, 1.6, 0.8], [26, 48, 1.4, 0.5]] : [[7, 25, 2], [29, 27, 1.8, 0.4], [10, 44, 1.6, 0.7], [27, 45, 1.8, 0.15]], ['#ffffff', '#fff0a0', '#b0f4ff', '#ffc4ec']); },
});

// ───────────── 宇宙ママチャリ（ロケット・ヘルメットの 買い物かご・星の タイヤ） ─────────────
const purM = gloss('#6a4ae0'), rocketW = fineMat({ r: ['#4a5270', '#8088a8', '#b8c0d8', '#e8ecf8', '#ffffff', '#ffffff'], ln: '#2c3250' });
const flameB = (cv, x, y, L, S, dx, dy, k = 0) => { const w = 1 + wave(S.t * 3, k) * 0.18, n = [-dy, dx]; for (const [q, c] of [[1, '#ff6a2a'], [0.72, '#ffb42a'], [0.42, '#ffffff']]) { cv.part({ ol: q === 1 ? 'soft' : 'none', cast: false }); const e = L * q * w; cv.poly(shape([[x + n[0] * 1.6 * q, y + n[1] * 1.6 * q], [x + dx * e * 0.4 + n[0] * 1.9 * q, y + dy * e * 0.4 + n[1] * 1.9 * q], [x + dx * e, y + dy * e], [x + dx * e * 0.4 - n[0] * 1.9 * q, y + dy * e * 0.4 - n[1] * 1.9 * q], [x - n[0] * 1.6 * q, y - n[1] * 1.6 * q]], 3), c === '#ffffff' ? snow : gem6(c), { n: 'sphere', bias: 0.2 }); } };
const rocketS = (cv, x, y, L, r, S) => { plate(cv, [[x + L * 0.62, y - r], [x + L * 1.02, y - r * 2.1], [x + L * 1.06, y - r * 0.5]], red, { bw: 0.7 }); plate(cv, [[x + L * 0.62, y + r], [x + L * 1.02, y + r * 2.1], [x + L * 1.06, y + r * 0.5]], red, { bw: 0.7 }); plate(cv, rr(x + L * 0.96, y - r * 0.8, 2.4, r * 1.6, 0.6), iron, { bw: 0.7 }); const id = cv.part({ ol: 'line' }); cv.poly(shape([[x, y], [x + L * 0.2, y - r * 0.8], [x + L * 0.5, y - r], [x + L, y - r * 0.9], [x + L, y + r * 0.9], [x + L * 0.5, y + r], [x + L * 0.2, y + r * 0.8]], 4), rocketW, { n: [0, 0], tex: bandY(cv, [[y - r, 0], [y - r * 0.4, 0.2], [y + r * 0.2, -0.2], [y + r, -0.7]]) }); patch(cv, id, [[x - 1, y - r], [x + L * 0.24, y - r], [x + L * 0.24, y + r], [x - 1, y + r]], red, { tex: bandY(cv, [[y - r, 0], [y, -0.1], [y + r, -0.7]]) }); ball(cv, x + L * 0.48, y, r * 0.5, r * 0.5, chrome); ball(cv, x + L * 0.48, y, r * 0.34, r * 0.34, glass, { ol: 'none' }); };
const rmY = (S) => -0.6 + wave(S.t, 0) * 0.5;
const rocket_mamachari = {
  step: true, dim: [100, 98], hopY: (S) => rmY(S) - 0.2, crop: () => 42,
  paint(cv, v, l, S) {
    const o = { g: 54, r: 9.2, xf: 11, xr: 43.4, H: [17.6, 26.4], B: [29.4, 44.4], seat: [34, 33], m: purM, m2: purM, fender: starY, sm: galT, kind: 'step', t: 1.15, w: { m: starY, tire: galT, sc: '#8ae0ff', sc2: '#ffffff', hub: iceM, rf: starY }, pm: galT, cm: starY, bar: curve([[17, 24.6], [19, 22], [24.4, 22.4]], 4) };
    const face = (c, cx) => { plate(c, rr(cx - 7, 29.6, 14, 7.6, 1.6), rocketW, { bw: 1.2 }); };
    const y = rmY(S), base = cv.home.bind(cv); cv.home = (dx = 0, dy = 0) => base(dx, dy + y); base(0, y);
    if (v === 'side') {
      o.behind = (c) => { rod(c, [[37, 32.6], [47, 32]], 0.6, starY); rocketS(c, 36.4, 29, 15, 3.4, S); };
      o.far = (c) => { flameB(c, 54, 29, 7, S, 1, 0); };
      o.front = (c) => { negi(c, 7, 22.6, -1.95, 8.4); bread(c, 11, 22, -1.15); ball(c, 4.6, 21.6, 1.8, 1.8, gem6('#e8483a')); ball(c, 13.4, 22, 1.7, 1.5, gem6('#f0a030')); const id = plate(c, [[1, 22.6], [15.6, 22.6], [14, 31], [3, 31]], rocketW, { bw: 1 }); stripe(c, id, [[1, 28.4], [16, 28.4]], 0.8, purM); star(c, 8.4, 26, 1.7, starY); rod(c, [[0.6, 22.6], [16, 22.6]], 0.7, starY); headlamp(c, 7, 35, 2, 2, { rim: starY }); };
      cycleSide(cv, S, l, o); delete cv.home; return;
    }
    Object.assign(o, { cx: 22, by: 28, bw: 12, sy: 33, face(c, S2, cx) { negi(c, cx - 5, 29, -2.3, 7.6); ball(c, cx + 3.6, 27.6, 1.9, 1.9, gem6('#e8483a')); ball(c, cx + 0.4, 28, 1.6, 1.5, gem6('#f0a030')); face(c, cx); star(c, cx, 33.4, 2, starY); rod(c, [[cx - 7.4, 29.6], [cx + 7.4, 29.6]], 0.7, starY); headlamp(c, cx, 40, 2, 2, { rim: starY }); }, rear(c, S2, cx) { for (const d of [-1, 1]) { ball(c, cx + d * 7.6, 34, 4, 4, rocketW); ball(c, cx + d * 7.6, 34, 2.8, 2.8, iron, { ol: 'soft' }); ball(c, cx + d * 7.6, 34, 2, 2, gem6('#ff8a2a'), { ol: 'none', bias: S.f % 2 ? 0.4 : 0.1 }); plate(c, [[cx + d * 10.6, 32], [cx + d * 14.4, 29], [cx + d * 14, 36.4], [cx + d * 10.8, 36]], red, { bw: 0.7 }); } } });
    cycleEnd(cv, S, l, o, v === 'back'); delete cv.home;
  },
  fx(g, v, S, l) {
    const y = rmY(S); if (l === 'under') { for (const x of v === 'side' ? [11, 43.4] : [22]) { for (let i = 0; i < 2; i++) { const p = (S.t + i / 2) % 1; g.line(arc(x, 53.6, 3 + p * 6, 0.8 + p * 1, 0, 360, 20), '#8ae8ff', 0.9 * (1 - p), 2); } } return; }
    if (v === 'side') { glowDot(g, 58, 29 + y, 6, '#ffb04a', 0.5); for (let i = 0; i < 4; i++) { const p = (S.t + i / 4) % 1; puff(g, 60 + p * 11, 29 + y + Math.sin(i * 2) * 1.2, 0.8 + p * 2, 0.7 * (1 - p)); } sparkles(g, S, [[2, 14, 2], [50, 18, 1.8, 0.4], [26, 52, 1.6, 0.7]], ['#ffffff', '#ffe99a', '#a8ecff']); beam(g, 5, 35 + y, 10, 2.8, '#d0f8ff'); } else { if (v === 'back') for (const d of [-1, 1]) glowDot(g, 22 + d * 7.6, 34 + y, 5, '#ffa040', 0.6); sparkles(g, S, [[5, 18, 2], [38, 22, 1.8, 0.4], [10, 48, 1.6, 0.7]], ['#ffffff', '#ffe99a', '#a8ecff']); }
  },
};

// ───────────── PTA会長の 大三輪車（赤・後ろ 2輪・おべんとうの かご・見守りの 旗・たすき） ─────────────
const ptaR = gloss('#d83244'), sash = cloth6('#fff6e0'), safeY = gloss('#ffd22a');
const bento = (cv, x, y, s = 1) => { cv.part({ ol: 'line' }); cv.poly(shape([[x - 5 * s, y + 5 * s], [x - 5.4 * s, y + 1 * s], [x - 2 * s, y - 1 * s], [x + 2 * s, y - 1 * s], [x + 5.4 * s, y + 1 * s], [x + 5 * s, y + 5 * s]], 3), cloth6('#3a7ad0'), { n: 'sphere' }); const id = cv.cur; for (const [a, b] of [[-3, 1.4], [0.4, 2.8], [3.2, 1.2], [-1.6, 4], [2.4, 4.2]]) { cv.part({ ol: 'none', clip: id, cast: false }); cv.ell(x + a * s, y + b * s, 0.6 * s, 0.6 * s, snow); } for (const d of [-1, 1]) { cv.part({ ol: 'line', cast: false }); cv.poly(shape([[x, y - 0.8 * s], [x + d * 3.6 * s, y - 3.4 * s], [x + d * 4 * s, y - 0.6 * s]], 3), cloth6('#5a9aec'), { n: 'sphere' }); } ball(cv, x, y - 0.8 * s, 1 * s, 1 * s, cloth6('#5a9aec')); };
const safeFlag = (cv, x, y, S) => { rod(cv, [[x, y + 26], [x, y]], 0.5, white); ball(cv, x, y - 0.4, 0.9, 0.9, gold); const id = flag(cv, x + 0.3, y + 0.8, 10, 7, safeY, S, { amp: 0.8 }); cv.part({ ol: 'none', clip: id, cast: false }); cv.poly([[x + 2.6, y + 2.6 + wave(S.t, -0.2) * 0.3], [x + 7.6, y + 2.6 + wave(S.t, -0.45) * 0.6], [x + 5.2, y + 6.4 + wave(S.t, -0.35) * 0.5]], ptaR, { n: [0, -0.2] }); };
const pta_sanrinsha = {
  step: true, dim: [92, 98], hopY: jig, crop: () => 42,
  paint(cv, v, l, S) {
    const G = 54; cv.home(0, 0);
    if (v === 'side') {
      if (l === 'back') {
        safeFlag(cv, 53.6, 6, S); wheel(cv, 44.4, G - 8.4, 8.4, S, { k: 'wire', m: chrome, n: 10, hub: ptaR });
        cycleSide(cv, S, l, { g: G, r: 9.6, r2: 8.4, xf: 10.6, xr: 47, H: [17.4, 27], B: [30, 45.6], seat: [34.6, 34], m: ptaR, fender: ptaR, sm: black, kind: 'step', t: 1.35, w: { m: chrome, hub: gold } });
        // 後ろの 大きな 荷かご
        plate(cv, rr(39, 33.4, 17, 9, 1), wicker, { bw: 1 }); basketSide(cv, 38.4, 32.6, 18, 9.6, wicker); plate(cv, rr(42, 28.6, 5, 5, 0.6), white, { bw: 0.7 }); plate(cv, rr(47.6, 27.4, 5, 6, 0.6), cloth6('#5ab878'), { bw: 0.7 }); basketSide(cv, 38.4, 33, 18, 9.2, wicker);
        const id = rod(cv, curve([[19.4, 33], [25, 41], [31, 44]], 5), 1.3, sash); text(cv, 22.4, 37.4, 'PTA', '#d83244'); void id; return;
      }
      cycleSide(cv, S, l, { g: G, r: 9.6, r2: 8.4, xf: 10.6, xr: 47, H: [17.4, 27], B: [30, 45.6], seat: [34.6, 34], m: ptaR, w: {}, front(c) { bento(c, 8.8, 23, 1.05); basketSide(c, 2.4, 25.6, 12.8, 8.4, wicker); headlamp(c, 8, 37, 2, 2); star(c, 8.8, 29.8, 1.8, gold); bell(c, 20.4, 23.4); } }); return;
    }
    const cx = 20, back = v === 'back';
    if (l === 'back') { safeFlag(cv, 34, 6, S); if (!back) { for (const d of [-1, 1]) wheelF(cv, cx + d * 12.6, G, 3, 16.8, S); rod(cv, [[cx - 12, 45], [cx + 12, 45]], 0.9, ptaR); } else rod(cv, curve([[cx - 12, 30], [cx, 28], [cx + 12, 30]], 5), 0.55, chrome); return; }
    if (back) { for (const d of [-1, 1]) { wheelF(cv, cx + d * 12.6, G, 3.2, 16.8, S, { up: true }); plate(cv, rr(cx + d * 12.6 - 2.4, G - 18.4, 4.8, 7, 1.8), ptaR, { bw: 1 }); } rod(cv, [[cx - 12, 45.6], [cx + 12, 45.6]], 1, ptaR); plate(cv, rr(cx - 7, 28.4, 6, 6, 0.6), white, { bw: 0.7 }); plate(cv, rr(cx + 0.6, 27.4, 6, 7, 0.6), cloth6('#5ab878'), { bw: 0.7 }); basketSide(cv, cx - 11.6, 33.4, 23.2, 10.4, wicker); plate(cv, rr(cx - 6.6, 36, 13.2, 4.6, 0.8), sash, { bw: 0.6 }); text(cv, cx - 5.4, 37, 'PTA', '#d83244', 2); for (const d of [-1, 1]) lamp(cv, cx + d * 9 - 1.2, 43.4, 2.4, 2, lampRed); return; }
    cycleEnd(cv, S, l, { g: G, r: 9.6, cx, by: 30, bw: 12.4, m: ptaR, fender: ptaR, tw: 3, face(c) { bento(c, cx, 28.4, 1.05); basketSide(c, cx - 7.4, 31, 14.8, 7.4, wicker); star(c, cx, 34.6, 1.9, gold); headlamp(c, cx, 41.4, 2, 2); } }, false);
  },
  fx(g, v, S, l) { if (l === 'under') { if (v === 'side') dust(g, S, 54, 53, 4); return; } if (v === 'side') beam(g, 6, 37, 10, 2.8); sparkles(g, S, v === 'side' ? [[60, 4, 2], [3, 20, 1.8, 0.4], [40, 28, 1.6, 0.7]] : [[42, 4, 2], [7, 28, 1.8, 0.4]], ['#ffffff', '#ffe98a']); },
};

// ───────────── 三輪車（赤・ひらひらの 旗・ラッパ） ─────────────
const triR = gloss('#e23a3a'), triY = gloss('#ffc428');
const tricycle = {
  step: true, dim: [84, 94], crop: () => 42,
  paint(cv, v, l, S) {
    const G = 50; cv.home(0, 0);
    if (v === 'side') {
      const F = [12, G - 8], R = [42, G - 5.4];
      if (l === 'back') {
        wheel(cv, R[0] - 2.4, R[1], 5.4, S, { k: 'disc', m: triY, n: 5, tire: rubber }); wheel(cv, F[0], F[1], 8, S, { k: 'wood', m: white, sm: triY, gap: triR, n: 6, hub: chrome, rim: 0.74 }); pedal(cv, F, S, 3.4, chrome, false, { pm: triY });
        rod(cv, curve([[17.4, 31], [20, 41], [30, 42.6], [42, 43]], 7), 1.5, triR); rod(cv, [[33, 42.4], [33.4, 36]], 0.9, chrome); rod(cv, [[16.4, 28.6], F], 1, triR); fender(cv, F[0], F[1], 9, 200, 325, triR);
        cv.part({ ol: 'line' }); cv.poly(shape([[28, 34.4], [33, 33.6], [38, 33.4], [39.4, 35.4], [35, 37.2], [29.6, 36.6]], 3), triY, { n: 'sphere' }); plate(cv, rr(36, 38.6, 12, 4, 1.4), triR, { bw: 1 }); wheel(cv, R[0] + 1.4, R[1], 5.4, S, { k: 'disc', m: triY, n: 5, tire: rubber, hub: triR });
        rod(cv, [[46.6, 39], [48, 19]], 0.36, white); const f = flag(cv, 48, 18.6, 8.6, 5.6, triY, S, { amp: 0.8, taper: 0.5 }); star(cv, 50.8, 21 + wave(S.t, -0.2) * 0.3, 1.4, triR, { ol: 'none' }); void f; return;
      }
      pedal(cv, F, S, 3.4, chrome, true, { pm: triY }); rod(cv, [[16.4, 29], [16.2, 25.6]], 0.8, chrome); rod(cv, curve([[14.6, 27.4], [16.4, 24.6], [20, 24.4], [23.4, 26.4]], 4), 0.6, chrome); rod(cv, [[21.4, 25.2], [23.8, 26.6]], 1, triY); ball(cv, 24.4, 27, 0.7, 0.7, triR);
      plate(cv, [[14.4, 26.4], [9.4, 24.6], [9.4, 29], [14.4, 27.8]], gold, { bw: 0.7 }); ball(cv, 15, 27.2, 1.3, 1.2, triR); for (const [k, c] of [[0, '#4ac0ff'], [1, '#ff7ab0']]) { cv.part({ ol: 'soft', cast: false }); const w = wave(S.t, k * 0.2); cv.lock([24.4, 27.4], [26.6, 29 + k], [28.4 + k, 31 + k + w], 0.6, 0.25, cloth6(c)); } return;
    }
    const cx = 18, back = v === 'back';
    if (l === 'back') { if (!back) { for (const d of [-1, 1]) wheelF(cv, cx + d * 9, G, 3.4, 10.8, S); rod(cv, [[cx - 9, 44], [cx + 9, 44]], 1, triR); rod(cv, [[cx + 12, 40], [cx + 14, 20]], 0.36, white); flag(cv, cx + 14, 19.6, 6.4, 5, triY, S, { taper: 0.5 }); } else rod(cv, curve([[cx - 11.4, 28.4], [cx, 26.4], [cx + 11.4, 28.4]], 5), 0.6, chrome); return; }
    if (!back) { wheelF(cv, cx, G, 3.4, 16, S); plate(cv, rr(cx - 2.6, G - 18, 5.2, 7.4, 2.2), triR, { bw: 1.2 }); for (const d of [-1, 1]) { rod(cv, [[cx + d * 2.6, 42], [cx + d * 2.4, 35], [cx, 32.4]], 0.8, triR); plate(cv, rr(cx + d * 5.4 - 2.2, 41.6 + d * Math.sin(-S.t * TAU) * 3, 4.4, 1.5, 0.5), triY, { bw: 0.5 }); } rod(cv, [[cx, 33], [cx, 29.6]], 1.1, chrome); rod(cv, curve([[cx - 11.4, 30.6], [cx - 6, 28.6], [cx, 30], [cx + 6, 28.6], [cx + 11.4, 30.6]], 4), 0.62, chrome); for (const d of [-1, 1]) { rod(cv, [[cx + d * 9, 29.4], [cx + d * 11.8, 30.8]], 1.05, triY); for (const [k, c] of [[0, '#4ac0ff'], [1, '#ff7ab0']]) { cv.part({ ol: 'soft', cast: false }); const w = wave(S.t, k * 0.2 + d * 0.1) * 0.7; cv.lock([cx + d * 12, 31], [cx + d * (12.6 + k), 33.4], [cx + d * (12.4 + k * 1.6) + w, 36], 0.6, 0.25, cloth6(c)); } } ball(cv, cx + 4, 28.6, 1.9, 1.9, gold); ball(cv, cx + 4, 28.6, 1, 1, pitch, { ol: 'none' }); star(cv, cx, 35.4, 1.8, triY); return; }
    for (const d of [-1, 1]) wheelF(cv, cx + d * 9, G, 3.6, 10.8, S, { up: true }); plate(cv, rr(cx - 10, 38.4, 20, 5.2, 1.8), triR, { bw: 1.3 }); star(cv, cx, 41, 1.8, triY); for (const d of [-1, 1]) lamp(cv, cx + d * 7 - 1.1, 40, 2.2, 1.9, lampRed); rod(cv, [[cx, 38.6], [cx, 35.6]], 0.9, chrome); cv.part({ ol: 'line' }); cv.poly(shape([[cx - 4.6, 34.4], [cx, 33], [cx + 4.6, 34.4], [cx + 3.2, 37], [cx, 37.6], [cx - 3.2, 37]], 3), triY, { n: 'sphere' }); rod(cv, [[cx + 9, 39], [cx + 11, 19]], 0.36, white); flag(cv, cx + 11, 18.6, 6.6, 5, triY, S, { taper: 0.5 });
  },
  fx(g, v, S, l) { if (l === 'under' && v === 'side') dust(g, S, 46, 49); },
};
export const CYCLES = { bicycle, mamachari, teacher_bike, qv_family_bike, gold_bicycle, galaxy_bicycle, star_bicycle, rocket_mamachari, pta_sanrinsha, tricycle };
void [at, wood, inside, lampOr, exhaust, speedLines, iron, crest, seam];
