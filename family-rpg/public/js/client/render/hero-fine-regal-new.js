// この ゲームだけの 新しい 姿（res 8）の 部品: 月・雪・太陽・灯台・旅・竿 の 系統と、はじめの 職業
//   頭の 物（あみがさ・道化の 帽子・リボン・かけた 輪・日の かんむり）と しるし
import { fold } from './hero-fine-canvas.js';
import { edge, jewel, bez, arc, SHAPES, DEG } from './hero-fine-regal-kit.js';

// しるし: 灯台・うき
SHAPES.beacon = { F: [[[-0.44, 1.1], [-0.26, -0.2], [0.26, -0.2], [0.44, 1.1]], [[-0.5, -0.2], [0, -0.95], [0.5, -0.2]], [[-0.66, -0.42], [-1.25, -0.78], [-1.25, -0.2]], [[0.66, -0.42], [1.25, -0.78], [1.25, -0.2]]], D: [[0, -0.42, 0.2]] };
SHAPES.float = { R: [[0.98, 0.12]], F: [[[-0.1, -1.0], [0.1, -1.0], [0.1, -0.3], [-0.1, -0.3]], [[0, -0.42], [0.42, 0.1], [0.3, 0.6], [0, 0.78], [-0.3, 0.6], [-0.42, 0.1]]], D: [[0, 0.18, 0.18]] };

const at = (H, l) => l.map(([u, v]) => [H.X(u), H.y + v]);
// あみがさ: ひくい 三角の かさ・あみ目の すじ・ひも
export function sedge(cv, H, view, C) {
  const K = C.head, side = view === 'side', back = view === 'back', w = cv.mg.l ? 11.4 : 10.4;
  cv.part({ ol: 'line' });
  if (!back) cv.ell(H.X(0), H.y - 3.2, w, 2.0, K.in, { bulge: 0.4, bias: -0.25 });
  cv.part({ ol: 'line' });
  const id = cv.cur, y = back ? -2.8 : -4.0;
  cv.poly(at(H, [[0, -12.6], [w * 0.5, -8.4], [w, y], ...arc(0, y, w, back ? 2.4 : 1.2, 0, 180, 14), [-w, y], [-w * 0.5, -8.4]]), K.m, { cx: 0.85, cy: 0.7 });
  for (let i = -4; i <= 4; i++) cv.crease(at(H, [[i * 0.2, -11.8], [i * w * 0.23, y + 1.2]]), 0.15, i % 2 ? -0.36 : 0.26, { parts: [id] });
  for (const t of [0.35, 0.62, 0.84]) cv.crease(at(H, bez([-w * t, -12.6 + t * 9.0], [0, -11.4 + t * 11.4], [w * t, -12.6 + t * 9.0], 8)), 0.14, -0.34, { parts: [id] });
  edge(cv, at(H, arc(0, y - 0.35, w, back ? 2.4 : 1.2, 0, 180, 14)), id, C.trim, 0.36);
  jewel(cv, H.X(0), H.y - 12.3, 0.75, 0.7, C.gem, null, C.trim);
  if (!back) for (const s of side ? [0] : [-1, 1]) { cv.part({ ol: 'soft' }); cv.stroke(at(H, side ? bez([0.6, -2.4], [0.4, 2.4], [2.4, 6.2], 5) : bez([s * 7.4, -2.2], [s * 7.6, 2.6], [s * 3.2, 6.6], 6)), 0.3, K.band, { lw: 0.8 }); }
}
// 道化の 帽子: 左右に わかれた さきと すず
export function jesterHat(cv, H, view, C) {
  const K = C.head, side = view === 'side', back = view === 'back', big = K.big ? 1 : 0.82;
  const arm = (s, m) => { cv.part({ ol: 'line' }); const id = cv.cur, q = at(H, [[s * 2.6, -7.4], [s * 8.6, -14.0 * big], [s * 11.2 * big, -6.4]]); cv.lock(...q, 3.1, 0.7, m); cv.crease(bez(...q, 7).slice(1), 0.24, -0.4, { parts: [id] }); jewel(cv, q[2][0], q[2][1] + 0.6, 0.95, 1.0, C.trim); };
  if (side) { arm(-1, K.m); arm(0.72, K.in); } else for (const s of [-1, 1]) arm(s, (s > 0) === !back ? K.in : K.m);
  cv.part({ ol: 'line' });
  const id = cv.cur;
  cv.poly(at(H, side ? [[7.2, -3.0], ...arc(-0.6, -2.4, 8.2, 7.0, -10, -178, 14), [-8.6, -1.6]] : [[-8.4, -2.4], ...arc(0, -2.4, 8.4, 7.2, 182, 358, 16), [8.4, -2.4]]), K.m, { cx: 0.9, cy: 0.8 });
  if (!side) { cv.part({ ol: 'soft', clip: id }); cv.poly(at(H, [[0, -11], [back ? -10 : 10, -11], [back ? -10 : 10, 0], [0, 0]]), K.in, { n: [0.1, -0.1] }); }
  const n = side ? 4 : 5;
  for (let i = 0; i < n; i++) { const u = side ? 6.0 - i * 4.4 : -7.0 + i * 3.5, v = side ? -2.4 + i * 0.2 : -2.6 - Math.sqrt(Math.max(0, 1 - (u / 9) ** 2)) * 0.9; cv.part({ ol: 'line' }); cv.poly(at(H, [[u - 1.9, v - 1.0], [u + 1.9, v - 1.0], [u, v + 1.8]]), K.band, { n: 'bevel', bw: 0.5, bs: 0.8 }); }
}
// リボン
export function bow(cv, H, view, C) {
  const K = C.head, side = view === 'side', u0 = side ? -3.6 : 0, v0 = -8.6, z = side ? 0.7 : 1;
  for (const s of [-1, 1]) {
    cv.part({ ol: 'line' });
    const id = cv.cur;
    cv.poly(at(H, [[u0, v0 - 0.4], [u0 + s * 2.2 * z, v0 - 3.0], [u0 + s * 5.0 * z, v0 - 3.2], [u0 + s * 5.6 * z, v0 - 0.4], [u0 + s * 4.8 * z, v0 + 1.8], [u0 + s * 2.2 * z, v0 + 1.2]]), K.m, { n: 'sphere', cx: 0.85, cy: 0.85 });
    fold(cv, at(H, [[u0 + s * 0.7, v0 - 0.4], [u0 + s * 3.8 * z, v0 - 0.8]]), id, 0.45);
    edge(cv, at(H, [[u0 + s * 5.0 * z, v0 - 3.1], [u0 + s * 5.5 * z, v0 - 0.4], [u0 + s * 4.8 * z, v0 + 1.7]]), id, C.trim, 0.3);
  }
  cv.part({ ol: 'line' });
  cv.ell(H.X(u0), H.y + v0 - 0.5, 1.15, 1.35, K.m, { bulge: 1 });
  jewel(cv, H.X(u0), H.y + v0 - 0.5, 0.55, 0.62, C.gem);
}
// 日の かんむり: ひろがる 光の 板と まるい 日
export function sunfan(cv, H, view, C) {
  const side = view === 'side', back = view === 'back', L = side ? [[6.6, -20], [3.6, 6], [0.2, 24]] : [[-6.6, -58], [-4.4, -36], [-2.2, -17], [2.2, 17], [4.4, 36], [6.6, 58], [0, 0]];
  L.forEach(([u, a], i) => {
    const h = u === 0 ? 7.0 : 5.0 - Math.abs(u) * 0.14, s = Math.sin(a * DEG), c = -Math.cos(a * DEG), y = -4.0, T = (p, q) => [u + s * q - c * p, y + c * q + s * p];
    cv.part({ ol: 'line' });
    cv.poly(at(H, [T(-0.8, 0), T(-1.05, h * 0.6), T(0, h), T(1.05, h * 0.6), T(0.8, 0)]), i % 2 ? C.trim : C.head.pm || C.trim, { n: 'bevel', bw: 0.6, bs: 0.95 });
  });
  cv.part({ ol: 'line' });
  const v = -4.3, up = side ? [[7.1, v], [-8.7, v + 0.8]] : arc(0, v + 0.4, 8.4, 1.3, 186, 354, 12), dn = up.map(([a, b]) => [a, b + 1.5]);
  cv.poly(at(H, [...up, ...dn.reverse()]), C.trim, { n: 'bevel', bw: 0.45, bs: 0.95 });
  if (!back) jewel(cv, H.X(side ? 5.8 : 0), H.y - 4.7, side ? 0.8 : 1.35, 1.45, C.gem, null, C.trim);
}
// かけた 輪（夜の 羽の 職業）
export function brokenRing(cv, H, view, C) {
  const side = view === 'side', cx = side ? -0.8 : 0, rx = side ? 4.6 : 6.2;
  for (const [a, b, dy] of [[24, 284, 0], [304, 350, -0.9]]) { cv.part({ ol: 'line', cast: false }); cv.stroke(at(H, arc(cx, -11.0 + dy, rx, 1.8, a, b, 16)), 0.66, C.p2, { lw: 0.9 }); cv.part({ ol: 'none', cast: false }); cv.stroke(at(H, arc(cx, -11.25 + dy, rx, 1.8, a, b, 16)), 0.2, C.trim, { lw: 0.6 }); }
}
export const HEADS2 = { sedge, jesterHat, bow, sunfan, brokenRing };
