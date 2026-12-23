// こまかい 体の 部品（全員）: あたま・みみ・くび・手。色は K.skin（はだの色 5つ・カッパなどの はだも）
import { bez } from './hero-fine-canvas.js';

function headPts(H, fem) {
  const out = [], chin = fem ? 0.3 : 0.27;
  for (let i = 0; i < 48; i++) {
    const t = (i / 48) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t);
    out.push([H.x + H.rx * c * (s > 0 ? 1 - chin * s * s : 1), H.y + (s > 0 ? H.ry * 0.94 : H.ry) * s]);
  }
  return out;
}
export function headFront(cv, H, K) {
  const { x, y, rx, ry } = H;
  for (const s of [-1, 1]) {
    cv.part({ ol: 'line' });
    const e = cv.cur;
    cv.ell(x + s * (rx - 0.1), y + 1.45, 1.15, 1.6, K.skin, { bulge: 0.7 });
    cv.crease(bez([x + s * (rx + 0.45), y + 0.5], [x + s * (rx + 0.75), y + 1.5], [x + s * (rx + 0.1), y + 2.4], 5), 0.2, -0.75, { parts: [e] });
  }
  cv.part({ ol: 'line' });
  cv.poly(headPts(H, K.fem), K.skin, { n: 'sphere', sph: [x - 1.0, y - 0.6, rx * 1.16, ry * 1.2], cx: 0.66, bias: 0.08 });
}
export function headBack(cv, H, K) {
  const { x, y, rx, ry } = H;
  cv.part({ ol: 'line' });
  cv.poly(headPts(H, K.fem), K.skin, { n: 'sphere', sph: [x - 1.0, y - 0.6, rx * 1.16, ry * 1.2], cx: 0.8 });
  for (const s of [-1, 1]) { cv.part({ ol: 'line' }); cv.ell(x + s * (rx - 0.1), y + 1.5, 1.1, 1.5, K.skin, { bulge: 0.6 }); }
}
export function headSide(cv, H, K) {
  const { y, rx, ry } = H, X = H.X, F = H.facing;
  cv.part({ ol: 'line' });
  const back = [], top = [];
  for (let i = 0; i <= 26; i++) { const t = -Math.PI / 2 - (i / 26) * Math.PI; back.push([X(Math.cos(t) * rx), y + Math.sin(t) * ry]); }
  for (let i = 0; i <= 10; i++) { const t = -Math.PI * 0.18 - (i / 10) * Math.PI * 0.32; top.push([X(Math.cos(t) * rx), y + Math.sin(t) * ry]); }
  // おでこ → はな → くち → あご（まるく やわらかい 横顔。女の子は はなと あごが すこし 小さい）
  const n = K.fem ? 0.14 : 0;
  const prof = [[X(-2.4), y + 5.8], [X(1.4), y + 6.75], [X(3.9 - n), y + 6.8], [X(5.4 - n * 2), y + 6.25], [X(6.3 - n), y + 5.3], [X(6.65), y + 4.75], [X(6.85), y + 4.3], [X(7.0), y + 3.85], [X(6.95), y + 3.4], [X(7.45 - n), y + 3.0], [X(7.6 - n), y + 2.6], [X(7.2), y + 2.0], [X(7.02), y + 1.2], [X(7.05), y + 0.2], [X(6.85), y - 1.2], [X(6.5), y - 2.6]];
  cv.poly([...top, ...back.slice(1), ...prof], K.skin, { n: 'sphere', sph: [X(0.4) - 0.8, y - 0.6, rx * 1.2, ry * 1.2], cx: 0.76, bias: F > 0 ? 0.1 : 0.04 });
  cv.part({ ol: 'line' });
  const e = cv.cur;
  cv.ell(X(-1.2), y + 1.5, 1.25, 1.7, K.skin, { bulge: 0.55, bias: 0.05 });
  cv.crease(bez([X(-0.6), y + 0.5], [X(-2.0), y + 0.6], [X(-1.6), y + 2.4], 6), 0.2, -0.75, { parts: [e] });
  cv.crease([[X(-0.9), y + 1.4], [X(-1.2), y + 2.1]], 0.15, -0.4, { parts: [e] });
}
export function neck(cv, P, K) {
  cv.part({ ol: 'line' });
  const x = P.side ? P.X(-0.3) : 16, y = P.head.y + 5.1, w = K.fem ? 1.5 : 1.7;
  cv.poly([[x - w, y], [x + w, y], [x + w + 0.05, y + 3.4], [x - w - 0.05, y + 3.4]], K.skin, { cx: 0.6, bias: -0.25 });
}
// 手。grip: ぶきを にぎって いる  m: 手ぶくろ（ない ときは はだ）
export function hand(cv, A, P, K, grip, m = K.skin, big = 1) {
  const [x, y] = A.hand, z = (K.fem ? 0.88 : 1) * big;
  const s = P.side ? P.facing : -(A.s || 1); // からだの がわ
  cv.part({ ol: 'line' });
  const id = cv.cur;
  cv.ell(x, y, 1.36 * z, 1.46 * z, m, { bulge: 0.8, bias: 0.05 });
  for (const d of [-0.52, 0.05, 0.62]) {
    if (grip) cv.crease([[x - 0.9 * z, y + d * z], [x + 0.55 * z, y + d * z + 0.1]], 0.12, -0.36, { parts: [id] });
    else cv.crease([[x + d * z, y + 0.45 * z], [x + d * 1.05 * z, y + 1.35 * z]], 0.12, -0.36, { parts: [id] });
  }
  if (!P.back) {
    cv.part({ ol: 'soft' });
    cv.ell(x + s * 0.75 * z, y - 0.25 * z, 0.46 * z, 0.78 * z, m, { bulge: 0.7, rot: s * 0.35, bias: 0.08 });
  }
  return id;
}
