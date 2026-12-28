// 第6部の 細かい 返しぬい（一針ごとに、少し もどって、また 進む）。フウラの 足の 切れ端・つり床・ハルカの 羽・帆 は、かならず この 絵を 使う
import { M6 } from './mon-fine-kit.js';

export const THREAD = '#4a6a88'; // あいぞめの 糸（色あせ）
export const SAILC = M6(['#6a665e', '#88847a', '#a6a294', '#c0bcac', '#dad6c6', '#f4f1e4'], '#38353c', [-0.48, -0.16, 0.18, 0.54, 0.88]); // 古い 帆布の 灰色
const walk = (P, u) => { let L = 0; const D = []; for (let i = 1; i < P.length; i++) D.push(L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const d = u * L; let i = 0; while (i < D.length - 1 && D[i] < d) i++; const a = i ? D[i - 1] : 0, t = (d - a) / ((D[i] - a) || 1), p = P[i], q = P[i + 1]; return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, Math.atan2(q[1] - p[1], q[0] - p[0])]; };
// K … kit、P … 折れ線、n … 針の 数。big … 大写し（糸を より糸で かく）・upto … 何針めまで
export function backStitch(K, P, n, o = {}) {
  const N = o.upto ?? n; for (let i = 0; i < N; i++) {
    const a = walk(P, (i + 0.02) / n), b = walk(P, Math.min(1, (i + (o.big ? 1.22 : 0.7)) / n)), c = o.c || THREAD;
    if (!o.big) { K.ink([[a[0], a[1]], [b[0], b[1]]], o.t || 2, c, 0); continue; }
    const w = o.big, nx = -Math.sin(a[2]), ny = Math.cos(a[2]), p = [a[0] + nx * w * 0.5, a[1] + ny * w * 0.5], q = [b[0] - nx * w * 0.5, b[1] - ny * w * 0.5]; if (o.pucker) for (const d of [-1, 1]) K.crease([[a[0] + nx * d * w * 1.1, a[1] + ny * d * w * 1.1], [a[0] + nx * d * w * (2.6 + (i % 3) * 0.6) + 0.4, a[1] + ny * d * w * (2.6 + (i % 3) * 0.6)]], 0.5, -0.26); K.dot(p[0], p[1], w * 0.62, w * 0.5, '#3c3a40'); K.tube([p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - w * 0.12], q], [w * 0.34, w * 0.5, w * 0.34], o.m, { cast: true, ol: 'soft' });
    const T = K.sub((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, Math.atan2(q[1] - p[1], q[0] - p[0])), l = Math.hypot(q[0] - p[0], q[1] - p[1]); for (const u of [-0.24, 0, 0.24]) T.ink([[u * l - w * 0.2, w * 0.3], [u * l + w * 0.2, -w * 0.4]], 2, o.dark || '#2e4864', 0);
  }
}
