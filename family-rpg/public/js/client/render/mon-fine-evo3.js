// 第139回 進化した 仲間の 絵 その3: 火こぞうの 家族・ゆきんこの 家族
import { M6, tone, shape, at, curve, mirror, lock, ink, dot, arc, blush, mix } from './mon-fine-kit.js';
import { gold, soft, crisp, pose, glow, star, twinkle, rise, maw, smile, eyes, scaled, scaledFx, fire } from './mon-fine-d3.js';
import { stand } from './mon-fine-d1-kit.js';
import { sash } from './mon-fine-evo2.js';

// ながく まがる 線: 1まいで かくと わく ぜんたいを しらべて おそいので、みじかく わけて かく（見た目は おなじ）
export const long = (cv, P, r, m, o = {}, n = 5) => { const N = P.length - 1; if (N < 9) return cv.stroke(P, r, m, o); for (let i = 0; i < N; i += n) { const j = Math.min(N, i + n); cv.stroke(P.slice(i, j + 1), Array.isArray(r) ? r.slice(i, j + 1) : r, m, { ...o, cap0: i === 0 && !o.ring, cap1: j === N && !o.ring }); } };
// ───────────── 火こぞうの 家族 ─────────────
//   もとの 火こぞう: 炎の くせっ毛・とがり耳・小さな 角・つり目と 1本きば・おなかの 星・しっぽの 火
const FO = soft(['#8a1414', '#b82218', '#de3a1c', '#f85a26', '#ff8440', '#ffd090'], '#560c10', [-0.42, -0.06, 0.32, 0.74, 0.96]), FO2 = soft(['#c4481a', '#e46c1c', '#fc9428', '#ffb93c', '#ffdc6c', '#fff8c8'], '#8a2c10'), FY = soft(['#e89a20', '#f8bc2c', '#ffd848', '#ffec7c', '#fff8b8', '#ffffff'], '#a85a14'), HORN = M6(['#1e0c12', '#36161a', '#542424', '#783a30', '#a45e48', '#d8987c'], '#12060c');
const wood = tone('wood'), SKINW = M6(['#b89468', '#d8b88c', '#f0dab4', '#fff2d8', '#fffaec', '#ffffff'], '#6a4428'), DRUM = M6(['#6a0e0a', '#961c12', '#c8301a', '#e85030', '#ff8a5c', '#ffd8b8'], '#40080a'), HAPPI = M6(['#141c44', '#1e2a62', '#2c3e88', '#4058b0', '#7090dc', '#c0d4ff'], '#0c102a'), WHT = M6(['#a89cb4', '#d0c8d8', '#f0ebf0', '#ffffff', '#ffffff', '#ffffff'], '#5a4a62'), TWIST = M6(['#8a1830', '#b8283c', '#e4404a', '#fa6a64', '#ffa498', '#ffe0d8'], '#4e0c1e'), BACHI = M6(['#9a6020', '#c48838', '#f0c070', '#fcdc9c', '#fff2d0', '#ffffff'], '#5a3410');
// ほむらの 紋（円に 炎）
const homura = (cv, p, r, o = {}) => { cv.part({ ol: o.ol || 'line', cast: false, clip: o.clip }); cv.ell(p[0], p[1], r, r, o.m || WHT); cv.part({ ol: 'none', cast: false }); const T = at(p[0], p[1] + r * 0.62, o.rot || 0, r / 10); cv.poly(crisp(T.all([[-5.4, -4], [-5.6, -8.4], [-3.2, -11], [-2, -8.6], [0.6, -15.4, 1], [2.4, -9.6], [4, -10.8, 1], [5.6, -7], [5, -2.8], [0, 0]]).map((q, i) => ([4, 6].includes(i) ? [...q, 1] : q)), 3), o.m1 || FO, { n: [-0.1, -0.2] }); cv.part({ ol: 'none', cast: false }); cv.poly(crisp(T.all([[-2.6, -3.6], [-2.4, -6], [0.4, -9.4], [2.6, -5.6], [2.4, -3], [0, -1.6]]).map((q, i) => (i === 2 ? [...q, 1] : q)), 3), o.m2 || FY, { n: [-0.1, -0.2] }); };
// 頭: H … まんなか。o: big（たてがみの 大きさ）, horn(cv, H, S), band(cv, H, S), brow（まゆの 太さ）
function impHead(cv, H, S, o = {}) {
  const sw = S.sway, sg = S.sway2, K = o.big || 1;
  const hair = (k, mt, ol, yy = 0) => { const id = cv.part({ ol, cast: false }); cv.poly(crisp(H.all((o.mane || [[-12, -3], [-14, -13, 1], [-8.6, -11.4], [-8, -19, 1], [-3.6, -14.6], [1.4, -24.4, 1], [4.6, -14.6], [9.6, -18.6, 1], [9, -10.6], [14, -12.4, 1], [12, -3]]).map(([x, y, c], i) => [x * k * (0.6 + K * 0.4) + (c ? (i % 4 ? sw : sg) * (0.6 + Math.abs(y) * 0.05) : 0), y * k * K + yy - (c && i % 3 === 2 ? S.ear : 0), c])).map((p, i) => ((o.mane || [0, [0, 0, 1], 0, [0, 0, 1], 0, [0, 0, 1], 0, [0, 0, 1], 0, [0, 0, 1], 0])[i]?.[2] ? [p[0], p[1], 1] : [p[0], p[1]])), 4), mt, { n: 'sphere', cy: -0.4, bias: 0.12 }); return id; };
  o.horn(cv, H, S); hair(1, FO, 'line');
  if (o.mid) hair(0.82, FO2, 'none', -1.6);
  for (const d of [-1, 1]) { const e = (d < 0 ? S.ear : S.ear2) * 1.6 - S.hurt * 4 - S.down * 4, id = cv.part({ ol: 'line' }); cv.poly(crisp(H.all([[d * 11, -4.6], [d * 17, -7.6 - e * 0.5], [d * 24.6, -11.4 - e], [d * 19, -2 - e * 0.4], [d * 11, 3.4]]).map((q, i) => (i === 2 ? [...q, 1] : q)), 4), FO, { n: 'sphere' }); cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly(crisp(H.all([[d * 12, -2.6], [d * 17, -5.4 - e * 0.5], [d * 22, -9 - e * 0.9], [d * 17, -1.6 - e * 0.4], [d * 12, 1.4]]).map((q, i) => (i === 2 ? [...q, 1] : q)), 3), FO2, { n: [0.2, 0.2] }); if (o.ring) { const p = H([d * 18.6, -3.4 - e * 0.5]); cv.part({ ol: 'line', cast: false }); cv.ell(p[0], p[1] + 1.6, 1.8, 2.2, gold); } }
  const h = cv.part({ ol: 'line' }), hc = H([-1.4, -1]); cv.poly(shape(H.all(mirror([[0, -12], [8, -10.4], [13, -3], [12.6, 4.4], [7.6, 10.4], [0, 12]])), 4), FO, { n: 'sphere', sph: [hc[0], hc[1], 15.4 * H.s, 14 * H.s] }); glow(cv, h)(H([0, 8]), 8 * H.s, 4 * H.s, '#ffb648', 0.4);
  cv.part({ ol: 'none', clip: h, cast: false }); cv.poly(crisp(H.all([[-9, -14], [9, -14], [6.6, -8], [4, -5.6], [2, -8], [-0.6, -4.2], [-3, -8], [-6, -5.4]]).map((q, i) => ([3, 5, 7].includes(i) ? [...q, 1] : q)), 3), FO2, { n: 'sphere', bias: 0.12 });
  hair(0.56, FO2, 'none', -5.6); hair(0.3, FY, 'none', -8); o.band?.(cv, H, S);
  eyes(cv, S, H, 5.4, -0.4, 6.6, 7.2, { iris: ['#6a1010', '#c02c1c', '#ffa060'], lid: o.lid ?? 0.16, tilt: 0.22, rim: '#3a0a10', white: '#fffaf0' });
  for (const d of [-1, 1]) { if (o.brow) { cv.part({ ol: 'soft', cast: false }); const P = curve(H.all([[d * 1.6, -3.2], [d * 5, -6], [d * 9, -7.6], [d * 12.6, -11.4]]), 5), n = P.length - 1; long(cv, P, P.map((_, i) => o.brow * (1 - (i / n) ** 2 * 0.86) * H.s), FY, { bias: -0.1 }); } else ink(cv, curve(H.all([[d * 1.6, -3.4], [d * 5, -5.6], [d * 9.4, -6.6]]), 4), '#6a1410', 5); blush(cv, ...H([d * 9.4, 4.2]), 2.2 * H.s, 1.4 * H.s, '#ff4a3a', 0.55); }
  if (S.hurt || S.down) smile(cv, H([0, 6.4]), 2.6, '#4a0c14', 3, -1); else maw(cv, H, 0.4, 4.4, 4.8, 3.6 + S.open * 1.6, { fang: o.fangs || 1 });
  return h;
}
const impHand = (cv, h, r = 3.6) => { cv.part({ ol: 'line' }); cv.ell(h[0], h[1], r, r * 0.95, FO); for (const k of [-0.9, 0.5]) cv.crease([[h[0] - r * 0.7, h[1] + k], [h[0] + r * 0.7, h[1] + k * 1.1]], 0.36, -0.36, { parts: [cv.cur] }); };
const tail = (cv, U, S, pts, k = 1) => { const P = curve(pts.map((p) => U(...p)), 6), n = P.length - 1; cv.part({ ol: 'line' }); long(cv, P, P.map((_, i) => (2.8 - (i / n) * 1.4) * k), FO); fire(cv, at(...P[n], 0.16 + S.sway * 0.1), 4.4 * k, 12 * k, S); };

// ───── ほむら若衆: ねじりはちまきと はっぴの まつりの 若い衆。ばちで 太鼓を うちならす
const taiko = (cv, p, r, S) => { const T = at(p[0], p[1], 0, r / 14), b = S.hit * 0.5; for (const d of [-1, 1]) { cv.part({ ol: 'line' }); cv.poly(T.all([[d * 6, 9], [d * 10.4, 7], [d * 14, 15.6], [d * 9.6, 15.6]]), wood, { n: 'bevel', bw: 0.9 }); } cv.part({ ol: 'line' }); cv.stroke(T.all([[-10, 12.8], [10, 12.8]]), 1.2 * T.s, wood); const id = cv.part({ ol: 'line' }); cv.ell(p[0], p[1], r, r, DRUM); for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; cv.part({ ol: 'soft', cast: false }); cv.ell(p[0] + Math.cos(a) * r * 0.88, p[1] + Math.sin(a) * r * 0.88, 0.95 * T.s, 0.95 * T.s, gold); } void id; cv.part({ ol: 'line', cast: false }); cv.ell(p[0], p[1], r * (0.76 - b * 0.03), r * (0.76 - b * 0.03), SKINW, { bulge: 0.5 }); homura(cv, p, r * 0.5, { ol: 'none', m: SKINW }); };
const bachi = (cv, h, a, L = 17) => { const T = at(h[0], h[1], a); cv.part({ ol: 'line' }); cv.stroke(T.all([[0, 4], [0, -L]]), [1.5, 1.9], BACHI); cv.part({ ol: 'soft', cast: false }); cv.stroke(T.all([[0, 4], [0, -3]]), 1.7, TWIST); cv.part({ ol: 'line' }); cv.ell(...T([0, -L]), 2.3, 2.3, BACHI); };
const wakashuPaint = scaled(1.3, (cv, S) => {
  const U0 = stand(S, 54, { fwd: 4, b: 1.2, low: 4.4, sq: 0.3 }), U = (x, y) => { const p = U0(x, y); return [p[0] + 7, p[1]]; }, q = S.swing, dn = S.down;
  tail(cv, U, S, [[5, -9], [14, -4.6], [20 + S.sway * 0.6, -9], [21 + S.sway * 1.4, -17]]);
  // 右手（がめんの 右）: ばちを ふりあげる
  const rh = q < 0 ? U(mix(18, 14, -q), mix(-25, -46, -q)) : U(mix(18, -9, q), mix(-25, -21, q)), ra = q < 0 ? mix(-0.36, 0.5, -q) : mix(-0.36, -1.0, q), rs = U(8, -22);
  const rArm = () => { bachi(cv, rh, ra); cv.part({ ol: 'line' }); long(cv, curve([rs, [mix(rs[0], rh[0], 0.6) + 1.4, mix(rs[1], rh[1], 0.5) + 2.6], rh], 5), 3, FO); { const m = [mix(rs[0], rh[0], 0.52) + 0.8, mix(rs[1], rh[1], 0.52) + 1.8]; cv.part({ ol: 'line', cast: true }); cv.stroke([rs, m], [4.4, 5.6], HAPPI); cv.part({ ol: 'soft', cast: false }); const n = Math.atan2(m[1] - rs[1], m[0] - rs[0]) + 1.571; cv.stroke([[m[0] + Math.cos(n) * 5, m[1] + Math.sin(n) * 5], [m[0] - Math.cos(n) * 5, m[1] - Math.sin(n) * 5]], 1, WHT); } impHand(cv, rh); };
  if (q <= 0) rArm();
  // 足・ももひき・たび
  for (const d of [-1, 1]) { const x = U(d * 5.6, 0)[0] + d * (S.wind + dn * 3), f = [x + d * 0.6 - (d < 0 ? S.hit * 2 : 0), 0]; cv.part({ ol: 'line' }); cv.stroke([U(d * 4.4, -10), [f[0], -4]], [4, 3.4], WHT); cv.part({ ol: 'line' }); cv.poly(shape([[f[0] - 4.8, -0.2], [f[0] - 4.4, -3], [f[0], -4.6], [f[0] + 4.4, -3], [f[0] + 4.8, -0.2]], 3), HAPPI, { n: 'sphere' }); }
  // 体
  const b = cv.part({ ol: 'line' }), bc = U(-1, -16); cv.poly(shape(mirror([[0, -28], [7.4, -26], [11, -18], [10.4, -10], [6, -5.6], [0, -5]]).map((p) => U(...p)), 4), FO, { n: 'sphere', sph: [bc[0], bc[1], 13, 13.4] }); cv.part({ ol: 'none', clip: b, cast: false }); cv.ell(...U(0, -15.6), 6, 7.4, FO2, { bulge: 0.8, bias: 0.1 }); star(cv, U(0, -19), 2.7, FY, { ol: 'soft' });
  // はっぴ: こん色・白い えり・すその なみもよう・おび
  const w = S.sway * 0.8; for (const d of [-1, 1]) { const id = cv.part({ ol: 'line', cast: true }); cv.poly(crisp([[3, -27.6, 1], [9, -26], [12, -18], [13.6 + w * d, -6.4, 1], [9 + w * d, -5.4], [4.4 + w * d * 0.5, -6, 1], [4.6, -16]].map(([x, y, c]) => [...U(d * x, y), c]), 4), HAPPI, { n: 'sphere', bias: d > 0 ? -0.05 : 0.04 }); cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(crisp([[3, -8.6], [5.2, -10.6, 1], [7.4, -8.6], [9.6, -10.6, 1], [11.8, -8.6], [14.4, -10.8, 1], [15, -4], [3, -4]].map(([x, y, c]) => [...U(d * x + w, y), c]), 3), TWIST, { n: [-0.1, -0.1] }); cv.part({ ol: 'soft', cast: false }); long(cv, curve([U(d * 3, -27.6), U(d * 4.6, -16), U(d * 4.4 + w * d * 0.5, -6.2)], 5), 1.5, WHT); }
  { const id = cv.part({ ol: 'line', cast: true }); cv.poly(shape([U(-11.4, -14), U(0, -12.6), U(11.4, -14), U(12, -10.4), U(0, -8.8), U(-12, -10.4)], 3), TWIST, { n: 'sphere' }); cv.crease(curve([U(-11, -12), U(0, -10.6), U(11, -12)], 4), 0.36, -0.3, { parts: [id] }); lock(cv, U(1, -10.4), U(2.4, -7), U(3 + w, -3), 1.4, TWIST, { ol: 'line', tip: 0.8 }); lock(cv, U(0, -10.4), U(-1, -7.4), U(-1.4 + w, -4), 1.3, TWIST, { ol: 'line', tip: 0.8 }); }
  homura(cv, U(8.6, -21.4), 2.6, { ol: 'soft' });
  // 頭
  const H = at(...U(0, -36), S.sway * 0.03 + S.hurt * 0.14 - S.hit * 0.1 + S.wind * 0.06, 1);
  impHead(cv, H, S, { big: 1.2, horn: (cv, H) => { for (const d of [-1, 1]) lock(cv, H([d * 8, -9]), H([d * 12.4, -15]), H([d * 11.4, -23.4]), 2.7, HORN, { ol: 'line', tip: 0.16, root: false }); }, band: (cv, H, S) => {
    // ねじりはちまき（白と 赤）
    const P = curve(H.all([[-13.4, -5.4], [-7, -9.4], [0, -10.8], [7, -9.4], [13.4, -5.4]]), 5), n = P.length - 1, id = cv.part({ ol: 'line', cast: true }); long(cv, P, 2.3, WHT); for (let i = 1; i < n; i += 2) { cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke([[P[i][0] - 1.2, P[i][1] + 2.6], [P[i][0] + 1.4, P[i][1] - 2.6]], 0.85, TWIST); } const k = H([13, -6.4]); for (const [a, l] of [[-0.9 + S.sway * 0.1, 8], [-0.2 + S.sway * 0.12, 7]]) lock(cv, k, [k[0] + Math.cos(a) * l * 0.6, k[1] + Math.sin(a) * l * 0.6 - 1], [k[0] + Math.cos(a) * l, k[1] + Math.sin(a) * l], 1.6, WHT, { ol: 'line', tip: 0.9 }); cv.part({ ol: 'line', cast: true }); cv.ell(k[0], k[1], 2.2, 2.2, TWIST);
  } });
  // 太鼓・左手（がめんの 左）
  const dp = [-17.6, -16.2]; taiko(cv, dp, 13.4, S);
  const lh = U(mix(-15, -13, S.wind) - 1, -27.4 + S.breath * 0.6 + (q > 0 ? -5 * q : 0) + S.wind * 1), ls = U(-8.4, -22); { bachi(cv, lh, -0.86 - (q > 0 ? -0.5 * q : 0), 13); const m = [mix(ls[0], lh[0], 0.5) - 0.4, mix(ls[1], lh[1], 0.5) + 2.6]; cv.part({ ol: 'line' }); cv.stroke([m, lh], 3, FO); cv.part({ ol: 'line', cast: true }); cv.stroke([ls, m], [4.4, 5.2], HAPPI); impHand(cv, lh); }
  if (q > 0) rArm();
});
const wakashuFx = (g, S) => { g.ell(10, -30, 40, 34, '#ff9a30', 0.1 + S.breath * 0.02, true); rise(g, S, [[-34, -30, 0], [38, -24, 0.5], [0, -74, 0.3, 0.8], [22, -78, 0.75, 0.8], [40, -44, 0.15, 0.7]], ['#ffd848', '#ff9428'], 13, 1.3); if (S.hit) { const x = -23, y = -21; for (const [r, a] of [[20, 0.75], [25, 0.5], [30, 0.3]]) g.line(arc(x, y, r, r, 142, 268, 18), '#fff0a8', a, 3); for (let i = 0; i < 8; i++) { const a = i * 0.785; g.star(x + Math.cos(a) * 13, y + Math.sin(a) * 13, 3, i % 2 ? '#ffb030' : '#fff4b0'); } } };

// ───── ほむら大将: 炎の たてがみ・金の 角あて・じんばおり。せなかに 火の 輪、手に 大きな 火の うちわ
const JIN = M6(['#5a0c1c', '#861626', '#b42430', '#d43c3a', '#f07060', '#ffc8b4'], '#36060f'), ARM = M6(['#1c1626', '#2e2438', '#46364c', '#624c62', '#927a8c', '#d4c0c8'], '#0e0a14');
const uchiwa = (cv, T, S) => { const s = T.s, bend = S.swing * 1.6; cv.part({ ol: 'line' }); cv.stroke(T.all([[0, 7], [0, -8]]), 1.9 * s, M6(['#4a1a10', '#6a2816', '#8a3a1e', '#ac5630', '#d08858', '#f8cca0'], '#2a0c08')); cv.part({ ol: 'line' }); cv.ell(...T([0, 7.6]), 2.3 * s, 2 * s, gold); const id = cv.part({ ol: 'line', cast: true }), F = (k) => shape(T.all([[0, -6.6 - (1 - k) * 4], [-9 * k, -9 - (1 - k) * 3], [-16.4 * k, -20 + bend * 0.5], [-14.4 * k, -31 * (0.5 + k * 0.5) - (1 - k) * 4 + bend], [-6 * k, -38 + (1 - k) * 18 + bend], [6 * k, -38 + (1 - k) * 18 + bend], [14.4 * k, -31 * (0.5 + k * 0.5) - (1 - k) * 4 + bend], [16.4 * k, -20 + bend * 0.5], [9 * k, -9 - (1 - k) * 3]]), 4); cv.poly(F(1), gold, { n: 'bevel', bw: 1.8 * s }); const f = cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly(F(0.88), TWIST, { n: 'sphere', cx: 0.6, cy: 0.6 }); for (let i = -4; i <= 4; i++) cv.crease(T.all([[i * 0.5, -10], [i * 3.4, -34 + Math.abs(i) * 1.6]]), 0.36, -0.22, { parts: [f] }); homura(cv, T([0, -22]), 8.6 * s, { rot: T.rot, m: FY }); for (const d of [-1, 1]) sash(cv, [T([0, 5]), T([d * 3 + S.sway, 11]), T([d * 4 + S.sway * 2, 17])], 0.8, 1.7, TWIST); };
const taishouPaint = scaled(1.3 * 0.8, (cv, S) => {
  const U = stand(S, 76, { fwd: 5, b: 1.3, low: 5, sq: 0.27 }), q = S.swing, dn = S.down, w = S.sway * 1.3;
  // せなかの 火の 輪
  { const c = U(0, -50); for (const i of [0, 8, 1, 7, 2, 6, 3, 5, 4]) { const a = -Math.PI * (-0.12 + i / 8 * 1.24), R = 24, h = 15 + (i % 2 ? 0 : 4) + (i % 2 ? S.sway : S.sway2) * 1.4 + S.wind * 3 - dn * 5; fire(cv, at(c[0] + Math.cos(a) * R * 1.12, c[1] + Math.sin(a) * R, a + Math.PI / 2, 1), 5.6, h, S); } const P = Array.from({ length: 29 }, (_, i) => { const a = -Math.PI * (-0.16 + i / 28 * 1.32); return [c[0] + Math.cos(a) * 27, c[1] + Math.sin(a) * 24]; }), id = cv.part({ ol: 'line', cast: false }); long(cv, P, 2.1, gold); cv.crease(P.map(([x, y]) => [x, y - 0.5]), 0.5, 0.36, { parts: [id] }); }
  tail(cv, U, S, [[8, -15], [22, -7], [32 + w * 0.5, -12], [34 + w, -24]], 1.3);
  const rh = q < 0 ? U(mix(26, 24, -q), mix(-33, -51, -q)) : U(mix(26, -10, q), mix(-33, -31, q)), ra = q < 0 ? mix(0.2, 0.34, -q) : mix(0.2, -1.24, q) + w * 0.01, rs = U(14, -44);
  const arm = (s, h, k) => { const e = [mix(s[0], h[0], 0.56) + k, mix(s[1], h[1], 0.5) + 4.6]; cv.part({ ol: 'line' }); cv.stroke([s, e], [5.4, 4.6], FO); cv.part({ ol: 'line' }); cv.stroke([e, h], [4.6, 4], FO); const m = [mix(e[0], h[0], 0.55), mix(e[1], h[1], 0.55)], n = Math.atan2(h[1] - e[1], h[0] - e[0]); cv.part({ ol: 'line', cast: true }); cv.stroke([[m[0] - Math.cos(n) * 2.6, m[1] - Math.sin(n) * 2.6], [m[0] + Math.cos(n) * 2.6, m[1] + Math.sin(n) * 2.6]], [5.4, 5], ARM); for (const z of [-2.8, 2.8]) { cv.part({ ol: 'soft', cast: false }); cv.stroke([[m[0] + Math.cos(n) * z - Math.sin(n) * 4.8, m[1] + Math.sin(n) * z + Math.cos(n) * 4.8], [m[0] + Math.cos(n) * z + Math.sin(n) * 4.8, m[1] + Math.sin(n) * z - Math.cos(n) * 4.8]], 0.9, gold); } };
  const rArm = () => { uchiwa(cv, at(rh[0], rh[1], ra, 1.06), S); arm(rs, rh, q > 0 ? 0 : 3.6); impHand(cv, rh, 4.8); };
  if (q <= 0) rArm();
  // 足（すねあて）
  for (const d of [-1, 1]) { const f = [d * (11 + dn * 3 + S.wind) - (d < 0 ? S.hit * 3 : 0), 0]; cv.part({ ol: 'line' }); cv.stroke([U(d * 7.6, -20), [f[0], -8]], [7, 5.4], WHT); cv.part({ ol: 'line', cast: true }); cv.poly(shape([[f[0] - 5.4, -12.6], [f[0], -14], [f[0] + 5.4, -12.6], [f[0] + 4.8, -4], [f[0] - 4.8, -4]], 3), ARM, { n: 'sphere' }); cv.part({ ol: 'soft', cast: false }); cv.stroke([[f[0], -13.6], [f[0], -4.6]], 0.9, gold); cv.part({ ol: 'line' }); cv.poly(shape([[f[0] - 7.4, -0.2], [f[0] - 6.4, -4.2], [f[0], -6], [f[0] + 6.4, -4.2], [f[0] + 7.4, -0.2]], 3), FO, { n: 'sphere' }); for (const z of [-3, 0, 3]) cv.crease([[f[0] + z, -3], [f[0] + z * 1.2, -0.2]], 0.4, -0.4, { parts: [cv.cur] }); }
  // 体
  const b = cv.part({ ol: 'line' }), bc = U(-2, -34); cv.poly(shape(mirror([[0, -51], [12, -49], [17, -40], [15.4, -26], [11, -17], [0, -15.4]]).map((p) => U(...p)), 4), FO, { n: 'sphere', sph: [bc[0], bc[1], 19, 20] }); cv.part({ ol: 'none', clip: b, cast: false }); cv.ell(...U(0, -31), 9, 12, FO2, { bulge: 0.8, bias: 0.1 }); for (const d of [-1, 1]) cv.crease(curve([U(d * 1, -40), U(d * 6, -38.6), U(d * 9.6, -41)], 4), 0.6, -0.24, { parts: [b, cv.cur] }); star(cv, U(0, -33.4), 4.2, FY, { ol: 'soft' });
  // まえかけ・おび
  { const id = cv.part({ ol: 'line', cast: true }); cv.poly(crisp([[-8, -22], [8, -22], [9 + w * 0.5, -7, 1], [w * 0.5, -4.6], [-9 + w * 0.5, -7, 1]].map(([x, y, c]) => [...U(x, y), c]), 4), WHT, { n: 'sphere' }); cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(crisp([[-9, -10], [-6, -12.6, 1], [-3, -10], [0, -12.6, 1], [3, -10], [6, -12.6, 1], [9.6, -10], [10, -3], [-10, -3]].map(([x, y, c]) => [...U(x + w * 0.5, y), c]), 3), TWIST, { n: [-0.1, -0.1] }); homura(cv, U(w * 0.2, -16.6), 3.6, { ol: 'soft' }); const r = cv.part({ ol: 'line', cast: true }); long(cv, curve([U(-15.4, -24), U(0, -21.6), U(15.4, -24)], 5), 2.9, WHT); for (let i = 0; i < 8; i++) { cv.part({ ol: 'none', clip: r, cast: false }); const x = -13.4 + i * 3.8, y = -21.9 - (x / 15.4) ** 2 * 2.2; cv.stroke([U(x - 1, y + 3), U(x + 1.4, y - 3)], 1, gold); } }
  // じんばおり（そでなし。金の ふち・かたに 炎の 毛）
  for (const d of [-1, 1]) { const id = cv.part({ ol: 'line', cast: true }); cv.poly(crisp([[5, -51, 1], [15, -50, 0], [20.4, -43, 1], [19, -30], [24 + w * d, -9, 1], [18 + w * d, -7], [13 + w * d, -8.4, 1], [12, -26], [9.4, -40]].map(([x, y, c]) => [...U(d * x, y), c]), 4), JIN, { n: 'sphere', bias: d > 0 ? -0.05 : 0.04 }); cv.crease(curve([U(d * 15.6, -40), U(d * 15.4, -26), U(d * 18 + w * d, -11)], 4), 0.6, -0.28, { parts: [id] }); cv.part({ ol: 'soft', cast: false }); long(cv, curve([U(d * 5, -51), U(d * 9.4, -40), U(d * 12, -26), U(d * 13 + w * d, -8.8)], 5), 1.4, gold); cv.part({ ol: 'soft', cast: false }); long(cv, curve([U(d * 13 + w * d, -8.8), U(d * 18 + w * d, -7.6), U(d * 24 + w * d, -9.6)], 4), 1.1, gold); homura(cv, U(d * 14.4, -38.6), 3.2, { ol: 'soft', m: FY }); fire(cv, at(...U(d * 17, -45), d * 0.5), 6, 11 + (d < 0 ? S.sway : S.sway2) * 1.4, S); }
  // 左うで: こしに 手
  { const s = U(-14.4, -44), h = q > 0 ? U(-15, -25) : U(-16 - S.wind * 2, -24), e = [h[0] - 9 - S.hit, mix(s[1], h[1], 0.6)]; cv.part({ ol: 'line' }); cv.stroke([s, e], [5.4, 4.6], FO); cv.part({ ol: 'line' }); cv.stroke([e, h], [4.6, 4], FO); cv.part({ ol: 'line', cast: true }); cv.stroke([[mix(e[0], h[0], 0.24), mix(e[1], h[1], 0.24)], [mix(e[0], h[0], 0.74), mix(e[1], h[1], 0.74)]], [5.4, 5], ARM); impHand(cv, h, 4.8); }
  // 頭
  const H = at(...U(0, -61), S.sway * 0.02 + S.hurt * 0.12 - S.hit * 0.08 + S.wind * 0.05, 1.12);
  impHead(cv, H, S, { big: 1.16, mid: true, brow: 1.9, lid: 0.24, fangs: 2, ring: true, mane: [[-12, 6], [-19, 5, 1], [-14.6, -3], [-21, -9, 1], [-13.4, -10], [-15.4, -20, 1], [-7.6, -15.4], [-7, -26, 1], [-1.4, -18], [3, -31, 1], [6.4, -17], [12, -25, 1], [11.4, -13], [19.6, -17, 1], [14.4, -6], [20.4, -2, 1], [12, 6]],
    horn: (cv, H) => { for (const d of [-1, 1]) { const P = curve(H.all([[d * 8, -10], [d * 17, -14], [d * 20, -22], [d * 15.6, -30]]), 7), n = P.length - 1, id = cv.part({ ol: 'line' }); long(cv, P, P.map((_, i) => 4.1 * (1 - (i / n) ** 1.3 * 0.86)), HORN); for (const i of [10, 13, 16]) cv.crease([[P[i][0] - 3, P[i][1] - 0.6], [P[i][0] + 3, P[i][1] + 0.8]], 0.42, 0.24, { parts: [id] }); for (const i of [4, 7]) { const a = P[i - 1], b = P[i + 1], n = Math.atan2(b[1] - a[1], b[0] - a[0]) + 1.571, r = 4.3 - i * 0.1; cv.part({ ol: 'line', cast: true }); cv.stroke([[P[i][0] - Math.cos(n) * r, P[i][1] - Math.sin(n) * r], [P[i][0] + Math.cos(n) * r, P[i][1] + Math.sin(n) * r]], 1.2, gold); } } },
    band: (cv, H) => { const id = cv.part({ ol: 'line', cast: true }); cv.poly(crisp(H.all([[-12.6, -6], [-6, -9.6], [0, -10.6], [6, -9.6], [12.6, -6], [13, -9.4], [5, -13.4], [0, -20], [-5, -13.4], [-13, -9.4]]).map((p, i) => ([0, 4, 5, 7, 9].includes(i) ? [...p, 1] : p)), 4), gold, { n: 'bevel', bw: 1.4 }); void id; homura(cv, H([0, -13]), 3.3, { ol: 'line', m: TWIST }); } });
  if (q > 0) rArm();
});
const taishouUnder = (g, S) => { g.ell(0, -64, 60, 56, '#ff8a20', 0.13 + S.wind * 0.06, true); g.ell(0, 0, 44, 3.4, '#ff9a30', 0.4, true); };
const taishouFx = (g, S) => {
  rise(g, S, [[-48, -50, 0], [50, -40, 0.5], [-24, -108, 0.3], [30, -112, 0.75], [56, -78, 0.15], [-56, -86, 0.6]], ['#ffd848', '#ff9428'], 18, 1.7); twinkle([[-46, -112, 3, 0.2, '#fff0b0'], [54, -104, 2.6, 0.7, '#ffd860']])(g, S);
  if (S.hit) for (const [y, r, k] of [[-30, 9, 0], [-50, 12, 1], [-66, 8, 2], [-16, 7, 1]]) for (const [z, c, a] of [[1, '#ff5a1a', 0.45], [0.68, '#ffa030', 0.7], [0.36, '#fff4b0', 0.95]]) { g.ell(-48 - k * 4, y, r * 1.7 * z, r * z, c, a, true); g.ell(-40 + k * 4, y - r * 0.5, r * 0.8 * z, r * 0.6 * z, c, a, true); }
};


// ───────────── ゆきんこの 家族 ─────────────
//   もとの ゆきんこ: 白い ずきんと みの・ふわふわの ふち・青い ひとみと あかい ほお・赤い ぽんぽん・胸の けっしょう
const SNOW = soft(['#7288b8', '#94acd4', '#b8cbe8', '#dbe7f6', '#f8fbff', '#ffffff'], '#4a5c8a'), SNOWS = M6(['#8ea4cc', '#b0c4e2', '#d2e0f2', '#ecf4fd', '#ffffff', '#ffffff'], '#5a6c9a'), ICE = M6(['#78a8dc', '#9cc6f0', '#c0e2fc', '#dcf4ff', '#f6fdff', '#ffffff'], '#3a6cac'), KSKIN = M6(['#d8a49c', '#f0c8ba', '#fde2d6', '#fff0e8', '#fffaf4', '#ffffff'], '#7a4a54', [-0.6, -0.34, 0, 0.5, 0.9]), RED = M6(['#6a1428', '#981e34', '#c83246', '#ec5260', '#ff8a8c', '#ffe0dc'], '#420c1e'), CRY = M6(['#2e7cc0', '#4ca2e0', '#76c4f6', '#a0deff', '#d4f4ff', '#ffffff'], '#1c4c84');
const KON = M6(['#1e2658', '#2e3a7c', '#4452a0', '#6274c4', '#98acec', '#dce6ff'], '#141a40'), YHAIR = soft(['#6a8cc8', '#8eb0e2', '#b2d0f4', '#d4e8ff', '#f2faff', '#ffffff'], '#3c5894'), KIM = soft(['#3e62bc', '#5a86d8', '#7cacf0', '#a0ccff', '#d0e8ff', '#ffffff'], '#26407e'), KIM2 = soft(['#6e94d8', '#94b8ec', '#b8d8fc', '#d8ecff', '#f4fbff', '#ffffff'], '#3a5a98'), PEACH = M6(['#a83464', '#d05484', '#f07ca4', '#ff9cbc', '#ffc8da', '#ffffff'], '#6a1c40'), DEEP = soft(['#1c2f80', '#2c48a8', '#4268cc', '#608ee8', '#9cc4ff', '#e8f6ff'], '#122058'), MID = soft(['#3458b4', '#4c7cd4', '#6ea2f0', '#94c6ff', '#c8e6ff', '#ffffff'], '#1e3a78');
// 雪の けっしょう: n … かざりの 段
function flake(cv, p, R, rot = 0, o = {}) {
  const k = R / 10, m = o.m || CRY, w = o.w || 1;
  for (let i = 0; i < 6; i++) { const T = at(p[0], p[1], rot + i * Math.PI / 3, k); cv.part({ ol: o.ol || 'line', cast: false }); cv.poly(T.all([[-w, 0], [-w, -3.6], [-3.2, -5.8], [-2.6, -7.2], [-w, -6.2], [-w, -7.4], [-2.2, -8.8], [-1.6, -9.8], [0, -8.8], [0, -11], [0, -8.8], [1.6, -9.8], [2.2, -8.8], [w, -7.4], [w, -6.2], [2.6, -7.2], [3.2, -5.8], [w, -3.6], [w, 0]]), m, { n: 'bevel', bw: 0.9 * k }); }
  if (o.core !== false) { cv.part({ ol: 'line', cast: false }); cv.poly(Array.from({ length: 6 }, (_, i) => { const a = rot + i * Math.PI / 3; return [p[0] + Math.cos(a) * 2.7 * k, p[1] + Math.sin(a) * 2.7 * k]; }), o.c || SNOWS, { n: 'bevel', bw: 0.8 * k }); }
}
const pom = (cv, p, r) => { cv.part({ ol: 'line', cast: true }); cv.poly(shape(Array.from({ length: 16 }, (_, i) => { const a = i / 16 * 6.2832, q = i % 2 ? r * 1.12 : r * 0.94; return [p[0] + Math.cos(a) * q, p[1] + Math.sin(a) * q]; }), 2), RED, { n: 'sphere' }); cv.glaze(p[0] - r * 0.34, p[1] - r * 0.4, r * 0.3, r * 0.22, '#ffd0cc', 0.7, { parts: [cv.cur] }); };
// つららの 髪飾り
function kanzashi(cv, p, S, k = 1, d = 1) { for (const [x, l, i] of [[-2.8, 7, 0], [0, 10, 1], [2.8, 7.6, 2]]) { const w = S.sway * (0.7 + i * 0.2), T = (a, b) => [p[0] + (a * d + w * (b / 10)) * k, p[1] + b * k]; cv.part({ ol: 'line', cast: true }); cv.poly([T(x - 1.2, 2), T(x + 1.2, 2), T(x + 0.7, l * 0.6), T(x, l + 2), T(x - 0.8, l * 0.6)], CRY, { n: 'bevel', bw: 0.8 * k }); } flake(cv, p, 5.6 * k, 0.26, { m: SNOWS, w: 1.4, core: false }); cv.part({ ol: 'line', cast: false }); cv.ell(p[0], p[1], 1.9 * k, 1.9 * k, M6(['#1c3ea0', '#2e5ed0', '#5a9aff', '#8cc0ff', '#d0e8ff', '#ffffff'], '#122868')); }
// 顔
function yukiFace(cv, H, S, o = {}) {
  const fc = cv.part({ ol: 'line' }); cv.poly(shape(H.all(mirror([[0, -12], [8, -10.6], [11.6, -3], [11, 4], [7, 9.6], [0, 12]])), 5), KSKIN, { n: 'sphere' });
  const puff = o.blow && S.hit; eyes(cv, S, H, 5, 1.4, 5.2, o.lady ? 7 : 7.6, { iris: ['#24489a', '#4a8ae0', '#b0e4ff'], lid: o.lady ? 0.18 : 0.06, rim: '#22305e', white: '#ffffff', lash: o.lady, tilt: o.lady ? 0.06 : 0 });
  for (const d of [-1, 1]) { blush(cv, ...H([d * 7.8, 6]), 2.5, 1.6, '#ff7a9a', 0.7); if (!S.hurt) ink(cv, curve(H.all([[d * 2.6, -4.4 - (S.wind ? -0.6 : 0)], [d * 5.4, -5.4], [d * 8, -4.6]]), 4), o.browC || '#4a5a94', 2); }
  if (puff) { const p = H([-0.6, 7]); cv.part({ ol: 'line', cast: false }); cv.ell(p[0], p[1], 1.3, 1.4, RED); } else if (S.open > 0.25) maw(cv, H, 0, 6, 2.3, 3.4, {}); else smile(cv, H([0, 6.8]), 1.9, '#a83a52');
  return fc;
}
// ながい そで（ふりそで）: a … かた、h … 手。下へ たれる 長さ drop
function furi(cv, a, h, drop, m, m2, S, o = {}) {
  const L = Math.hypot(h[0] - a[0], h[1] - a[1]) || 1, u = [(h[0] - a[0]) / L, (h[1] - a[1]) / L], N = Math.abs(u[0]) > 0.15 ? [-u[1] * Math.sign(u[0]), Math.abs(u[0])] : [-Math.sign(h[0] - a[0] || o.d || 1), 0.2], w = o.w || 4.4, z = S.sway * 1.6 + (o.fly || 0), up = (p, k) => [p[0] - N[0] * k, p[1] - N[1] * k], q = [h[0] - u[0] * 1.4, h[1] - u[1] * 1.4];
  const A = up(q, w), B = [q[0] + z, q[1] + drop], C = [mix(a[0], h[0], 0.42) + z * 0.8, mix(a[1], h[1], 0.42) + drop * 0.96 + 2], D = [mix(a[0], h[0], 0.16) + z * 0.2, mix(a[1], h[1], 0.16) + w * 1.5];
  const inn = cv.part({ ol: 'line' }); cv.poly(crisp([[...A, 1], [q[0] + u[0] * 2.6, q[1] + u[1] * 2.6 + drop * 0.4], [...B, 1], [mix(A[0], B[0], 0.5) - u[0] * 3, mix(A[1], B[1], 0.5)]], 4), m2, { n: 'sphere', bias: -0.12 }); void inn;
  const id = cv.part({ ol: 'line', cast: true }); cv.poly(crisp([[...up(a, w), 1], [...A, 1], [mix(A[0], B[0], 0.5) - u[0] * 1, mix(A[1], B[1], 0.5)], [...B, 1], [mix(B[0], C[0], 0.5), mix(B[1], C[1], 0.5) + 1.6], [...C, 1], D, [a[0] + N[0] * w, a[1] + w, 1]], 4), m, { n: 'sphere' });
  cv.crease(curve([[mix(a[0], h[0], 0.3), mix(a[1], h[1], 0.3) + w * 0.4], [mix(a[0], h[0], 0.5) + z * 0.3, mix(a[1], h[1], 0.5) + drop * 0.4], [mix(B[0], C[0], 0.6), mix(B[1], C[1], 0.6) - 2]], 4), 0.6, -0.22, { parts: [id] });
  cv.part({ ol: 'none', clip: id, cast: false }); long(cv, curve([[B[0], B[1] - 2.2], [mix(B[0], C[0], 0.5), mix(B[1], C[1], 0.5) - 0.8], [C[0], C[1] - 2.4]], 4), 0.8, SNOWS);
  if (o.mark) flake(cv, [mix(q[0], C[0], 0.36) + z * 0.4, mix(q[1], C[1], 0.36) + drop * 0.42], o.mark, 0.2, { m: SNOWS, w: 1.3, ol: 'none', core: false });
  cv.part({ ol: 'line' }); cv.ell(h[0], h[1], 2.9, 2.7, KSKIN); for (const e of [-0.5, 0.4]) { cv.part({ ol: 'soft', cast: false }); const g = Math.atan2(u[1], u[0]) + e; cv.stroke([[h[0] + Math.cos(g) * 1.4, h[1] + Math.sin(g) * 1.4], [h[0] + Math.cos(g) * 4.2, h[1] + Math.sin(g) * 4.2]], 1, KSKIN); }
}

// ───── ゆきむすめ: ずきんを おろした 雪の むすめ。つららの 髪飾りと 桃色の おび。そでを ひるがえして おどる
const musumePaint = scaled(1.24, (cv, S) => {
  const U = pose(S, { h: 76, fly: 0.8, go: 5 }), w = S.sway * 1.5, q = S.raise, dn = S.down;
  const Z = (l) => l.map(([x, y, c]) => { const p = U(x, y), k = Math.max(0, (y + 30) / 30); return [p[0] + w * k, Math.min(-0.8, p[1]), c]; });
  // おびの むすび（うしろの 大きな リボン）
  for (const d of [-1, 1]) { cv.part({ ol: 'line' }); cv.poly(crisp([[d * 4, -31], [d * 15, -40 + S.ear], [d * 21, -36, 1], [d * 18.6, -29], [d * 20, -23, 1], [d * 12, -24], [d * 4, -27]].map(([x, y, c]) => [...U(x, y), c]), 4), PEACH, { n: 'sphere', bias: -0.08 }); sash(cv, [U(d * 5, -27), U(d * 12, -18), U(d * 16 + w, -9)], 1.8, 3.2, PEACH, { bias: -0.1 }); }
  // かみ（うしろ）
  const H = at(...U(0, -54), S.sway * 0.04 + S.hurt * 0.12 + S.wind * 0.08 - S.hit * 0.05, 1);
  { const id = cv.part({ ol: 'line' }); cv.poly(crisp([[0, -15], [10, -13], [15, -4], [15.6, 7], [18 + w * 0.6, 17], [16 + w * 0.8, 23, 1], [11 + w * 0.6, 20], [8 + w * 0.6, 24, 1], [0, 20], [-8 + w * 0.6, 24, 1], [-11 + w * 0.6, 20], [-16 + w * 0.8, 23, 1], [-18 + w * 0.6, 17], [-15.6, 7], [-15, -4], [-10, -13]].map(([x, y, c]) => [...H([x, y]), c]), 4), KON, { n: 'sphere', bias: -0.1 }); for (const d of [-1, 1]) for (const x of [13, 16]) cv.crease(curve([H([d * x * 0.9, -2]), H([d * x, 10]), H([d * (x - 1) + w * 0.6, 20])], 4), 0.5, -0.24, { parts: [id] }); }
  // おろした ずきん（せなか）
  { const id = cv.part({ ol: 'line' }); cv.poly(crisp([[-12, -44], [-15.6, -38], [-14, -30], [-6, -24], [0, -19, 1], [6, -24], [14, -30], [15.6, -38], [12, -44]].map(([x, y, c]) => [...U(x, y), c]), 4), SNOW, { n: 'sphere', bias: -0.16 }); void id; }
  // 足（わらぐつ）
  for (const d of [-1, 1]) { const p = U(d * 4.6 + (d > 0 ? S.hit * 3 : 0), -2.6); cv.part({ ol: 'line' }); cv.ell(p[0], p[1] - 0.4, 3.8, 2.8, M6(['#6a4a34', '#94704a', '#bc9664', '#dcbc88', '#f4deb4', '#ffffff'], '#3e2a20')); }
  // きもの（すそは みのの ような ぎざぎざの 白い ふち）
  const id = cv.part({ ol: 'line', cast: true }), c = U(-3, -20); cv.poly(crisp(Z([[-7, -42], [0, -43], [7, -42], [9, -31], [13, -17], [19, -5.6, 1], [12, -3.6], [0, -2.6], [-12, -3.6], [-19, -5.6, 1], [-13, -17], [-9, -31]]), 4), KIM, { n: 'sphere', sph: [c[0], c[1], 18, 24] });
  { const h = cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly(crisp(Z([[-20, -8], [-15, -10.4, 1], [-11, -7.4], [-7, -10.6, 1], [-3, -7], [1, -10.4, 1], [5, -7], [9, -10.6, 1], [13, -7.6], [17, -10.4, 1], [21, -7], [21, 2], [-21, 2]]), 3), SNOW, { n: 'sphere', cy: 0.3 }); void h; }
  for (const x of [-9, -3.4, 8]) cv.crease(Z(curve([[x * 0.6, -28], [x, -16], [x * 1.3, -9]], 4)), 0.5, -0.22, { parts: [id] }); { const f = Z(curve([[1.4, -29], [3.4, -16], [3, -3]], 5)); cv.crease(f, 0.7, -0.34, { parts: [id] }); cv.crease(f.map(([x, y]) => [x - 1.2, y]), 0.6, 0.34, { parts: [id] }); }
  for (const [x, y, r] of [[-9, -14.6, 3.4], [10.4, -17.6, 2.8], [-3.4, -21, 2.2]]) flake(cv, Z([[x, y]])[0], r, 0.3, { m: SNOWS, w: 1.3, ol: 'none', core: false });
  // おび・けっしょう・赤い ぽんぽん
  { const o = cv.part({ ol: 'line', cast: true }); cv.poly(shape([U(-9, -32.6), U(0, -31.4), U(9, -32.6), U(10, -26), U(0, -24.4), U(-10, -26)], 3), PEACH, { n: 'sphere' }); cv.crease(curve([U(-9, -30.6), U(0, -29.4), U(9, -30.6)], 4), 0.36, 0.3, { parts: [o] }); cv.part({ ol: 'soft', cast: false }); long(cv, curve([U(-9.6, -28.6), U(0, -27.2), U(9.6, -28.6)], 4), 0.8, RED); for (const d of [-1, 1]) { const p = U(d * 6 + S.sway2, -20.4); cv.part({ ol: 'line', cast: false }); long(cv, curve([U(d * 1, -27), U(d * 4.4, -25), p], 4), 0.7, RED); pom(cv, p, 2.7); } flake(cv, U(0, -28), 5.4); }
  // そで: かた手を 上、かた手を よこへ（うつ 時は 両手を ひろげる）
  const hL = U(mix(-22, -23, q) - S.hit * 2, mix(-47, -52, q) + dn * 14 + S.breath), hR = U(mix(22, 21, q) + S.wind * -3, mix(-31, -50, q) + dn * 6 - S.breath);
  furi(cv, U(7, -39), hR, 17, KIM2, PEACH, S, { d: 1, mark: 3.6, fly: S.hit * 5 - S.wind * 3 }); furi(cv, U(-7, -39), hL, 19, KIM2, PEACH, S, { d: -1, mark: 3.8, fly: S.hit * 5 - S.wind * 3 });
  // えり と おろした ずきん（ふわふわの ふち）
  { for (const d of [-1, 1]) { cv.part({ ol: 'soft', cast: false }); long(cv, curve([U(d * 5.6, -41.6), U(d * 2.4, -37), U(-d * 1, -32.8)], 4), 1.3, SNOWS); } cv.part({ ol: 'line', cast: true }); for (const i of [0, 6, 1, 5, 2, 4, 3]) { const a = i / 6 * Math.PI, p = U(Math.cos(a) * 11, -43.4 + Math.sin(a) * 3.4); cv.ell(p[0], p[1], 3.5 - Math.sin(a) * 0.7, 3.1 - Math.sin(a) * 0.7, SNOW, { bulge: 0.7, bias: 0.12 }); } }
  // 頭
  yukiFace(cv, H, S);
  { const id = cv.part({ ol: 'line', cast: true }); cv.poly(crisp([[0, -15.6], [8, -14.4], [13.4, -8], [14.6, 2], [14.4, 10, 1], [11.6, 5], [10.4, -2, 1], [8, -5], [6, -1.6, 1], [4, -5.4], [1.4, -1.8, 1], [-1, -5.4], [-3.6, -1.6, 1], [-6, -5], [-10.4, -2, 1], [-11.6, 5], [-14.4, 10, 1], [-14.6, 2], [-13.4, -8], [-8, -14.4]].map(([x, y, c]) => [...H([x, y]), c]), 4), KON, { n: 'sphere' }); for (const x of [-8, -3, 2.4, 7]) cv.crease(curve(H.all([[x * 0.4, -14], [x * 0.9, -9], [x, -4.6]]), 4), 0.4, -0.26, { parts: [id] }); const G = glow(cv, id); for (const [x, y, a] of [[-6.4, -10.2, -0.5], [-1.6, -11.6, -0.12], [3, -11.4, 0.16]]) G(H([x, y]), 2.3, 0.9, '#c8dcff', 0.75, a); }
  kanzashi(cv, H([10.4, -9.6]), S, 1.06);
});
const snowfall = (list) => (g, S) => { for (const [x, y, p, h, r] of list) { const q = (S.t + p) % 1; g.ell(x + Math.sin(q * 6.28) * 2.4, y + q * h, r, r, '#ffffff', 0.95 * Math.sin(q * 3.14)); } };
const musumeFx = (g, S) => {
  twinkle([[34, -86, 3.2, 0, '#ffffff'], [-36, -80, 3, 0.5, '#bfe8ff'], [36, -12, 2.4, 0.3, '#ffffff'], [-34, -10, 2.2, 0.75, '#bfe8ff']])(g, S); snowfall([[-40, -74, 0.1, 56, 1.3], [40, -70, 0.6, 52, 1.2], [18, -98, 0.35, 40, 1], [-16, -100, 0.8, 36, 1.1]])(g, S);
  if (S.raise > 0.3) for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + S.hit * 0.3, r = 34 + (i % 3) * 5; g.star(Math.cos(a) * r, -46 + Math.sin(a) * r * 0.8, (i % 2 ? 2.8 : 1.8) * S.raise * 1.2, i % 2 ? '#bfe8ff' : '#ffffff'); }
};

// ───── ふぶき姫: 雪の お宮の 姫。大きな けっしょうの 光を せおい、つららの かんむり・ゆかまで とどく 白い かみ・かさねの きもの
const himePaint = scaled(1.3 * 0.76, (cv, S) => {
  const U = pose(S, { h: 96, fly: 0.7, go: 4 }), w = S.sway * 1.7, w2 = S.sway2 * 1.7, q = S.raise, dn = S.down;
  const Z = (l) => l.map(([x, y, c]) => { const p = U(x, y), k = Math.max(0, (y + 40) / 40); return [p[0] + w * k, Math.min(-0.8, p[1]), c]; });
  // けっしょうの 光背
  { const p = U(0, -64), R = 35 + S.breath * 0.6 + q * 1.4; flake(cv, p, R, 0.03 * S.sway, { w: 0.86, core: false, m: ICE }); cv.part({ ol: 'line', cast: false }); long(cv, arc(p[0], p[1], 20, 20, 0, 360, 40), 1.1, ICE, { ring: true }); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6 - 0.52 + 0.52; cv.part({ ol: 'line', cast: false }); cv.ell(p[0] + Math.cos(a) * 20, p[1] + Math.sin(a) * 20, 2.3, 2.3, CRY); } }
  const H = at(...U(0, -72), S.sway * 0.024 + S.hurt * 0.1 - S.hit * 0.07 + S.wind * 0.05, 1.04);
  // ながい かみ（ゆかへ ひろがる）
  { const id = cv.part({ ol: 'line' }), F = (x, y, c) => { const p = Z([[x, y]])[0]; return [p[0] + w2 * 0.4, p[1], c]; }; cv.poly(crisp([[...H([0, -15])], [...H([11, -12])], [...H([16, -2])], [...H([18, 14])], F(22, -44), F(27, -24), F(38, -8), F(43, -2.4, 1), F(32, -4), F(27, -1, 1), F(16, -4), F(0, -3), F(-16, -4), F(-27, -1, 1), F(-32, -4), F(-43, -2.4, 1), F(-38, -8), F(-27, -24), F(-22, -44), [...H([-18, 14])], [...H([-16, -2])], [...H([-11, -12])]], 4), YHAIR, { n: 'sphere', bias: -0.06 }); for (const d of [-1, 1]) for (const [a, b, c, e] of [[15, 20, 24, 33], [17, 23, 29, 38], [13, 16, 20, 26]]) cv.crease(curve([H([d * a, 2]), F(d * b, -42), F(d * c, -20), F(d * e, -5)], 5), 0.6, -0.22, { parts: [id] }); for (const d of [-1, 1]) cv.crease(curve([H([d * 15.4, 0]), F(d * 20.6, -44), F(d * 26, -22), F(d * 34.6, -6)], 5), 0.5, 0.3, { parts: [id] }); }
  // かさねの すそ: うすい 青 → こい 青（下から 1まいずつ）
  const lay = (x1, y1, m, n, tr) => { const id = cv.part({ ol: 'line', cast: true }), c = U(-4, -26); cv.poly(crisp(Z([[-9, -54], [0, -55.6], [9, -54], [12, -40], [x1 * 0.62, -24], [x1 * 0.86, -12], [x1, y1, 1], ...Array.from({ length: n - 1 }, (_, i) => { const u = 1 - 2 * (i + 1) / n; return [x1 * u, y1 + 2.4 * (1 - u * u) + (i % 2 ? 0 : 0.8)]; }), [-x1, y1, 1], [-x1 * 0.86, -12], [-x1 * 0.62, -24], [-12, -40]]), 4), m, { n: 'sphere', sph: [c[0], c[1], x1 * 1.05, 32] }); if (tr) { cv.part({ ol: 'none', clip: id, cast: false }); long(cv, Z(curve([[-x1, y1 - 0.6], [-x1 * 0.5, y1 + 1], [0, y1 + 1.8], [x1 * 0.5, y1 + 1], [x1, y1 - 0.6]], 5)), 1.1, tr); } return id; };
  lay(31, -4.6, SNOW, 8); lay(27.4, -7, KIM2, 8, SNOWS); lay(23.6, -9.8, KIM, 8, SNOWS);
  const id = lay(19.6, -13, DEEP, 8, SNOWS);
  for (const [x, y, r] of [[-10.6, -20.4, 4.4], [11.6, -23, 3.8], [-3, -28.6, 3], [6, -17.6, 2.6]]) flake(cv, Z([[x, y]])[0], r, 0.26, { m: SNOWS, w: 1.2, ol: 'none', core: false }); { const f = Z(curve([[1.6, -40], [4.4, -26], [4, -12]], 5)); cv.crease(f, 0.7, -0.3, { parts: [id] }); cv.crease(f.map(([x, y]) => [x - 1.3, y]), 0.6, 0.34, { parts: [id] }); }
  // おび・かざりひも（赤い ぽんぽん）
  { const o = cv.part({ ol: 'line', cast: true }); cv.poly(shape([U(-10.6, -44.6), U(0, -43), U(10.6, -44.6), U(12, -35.6), U(0, -33.6), U(-12, -35.6)], 3), SNOWS, { n: 'sphere' }); for (const y of [-42, -37]) cv.crease(curve([U(-11, y), U(0, y + 1.6), U(11, y)], 4), 0.4, -0.24, { parts: [o] }); cv.part({ ol: 'soft', cast: false }); long(cv, curve([U(-11.6, -40), U(0, -38.2), U(11.6, -40)], 4), 1, RED); for (const d of [-1, 1]) { const p = U(d * 6.6 + S.sway2 * 1.2, -26.6 + d * 1.4); cv.part({ ol: 'line', cast: false }); long(cv, curve([U(0, -38), U(d * 5, -33.6), p], 4), 0.8, RED); pom(cv, p, 3.1); } flake(cv, U(0, -39), 7); }
  // えり（かさね）
  for (const [k, m] of [[0, DEEP], [1.8, KIM2], [3.4, SNOWS]]) for (const d of [1, -1]) { cv.part({ ol: 'soft', cast: false }); long(cv, curve([U(d * (8 - k * 0.9), -56.6), U(d * (4 - k * 0.5), -51), U(-d * 1.4, -44.6 - k * 0.8)], 4), 1.3, m); }
  // そで（いちばん 大きい）: 右手は 口もと → ふうっと 息、左手は そでを ひろげる
  const hL = S.hit ? U(-21, -59) : U(-27 - S.wind * 2, -41 - q * 14 + dn * 9 + S.breath), hR = U(mix(27, 25, q), mix(-43, -56, q) + dn * 8 - S.breath);
  const slv = (a, h, d) => { furi(cv, a, [h[0], h[1]], 27, KIM2, SNOWS, S, { d, w: 5.6, fly: S.hit * 5 - S.wind * 3 - d * 1 }); furi(cv, a, [h[0] - d * 1.8, h[1] - 0.4], 23, MID, DEEP, S, { d, w: 5.4, mark: 5, fly: S.hit * 5 - S.wind * 3 - d * 1 }); };
  slv(U(9, -51), hR, 1); slv(U(-9, -51), hL, -1);
  // かたの ふわふわ（もとの ずきんの ふち）
  cv.part({ ol: 'line', cast: true }); for (const d of [-1, 1]) for (let i = 0; i < 5; i++) { const p = U(d * (6.6 + i * 1.7), -58.6 + i * i * 0.3); cv.ell(p[0], p[1], 3.1, 2.9, SNOWS, { bulge: 0.8, bias: 0.05 }); }
  // 頭
  yukiFace(cv, H, S, { lady: true, blow: true, browC: '#7a94c8' });
  { const id = cv.part({ ol: 'line', cast: true }); cv.poly(crisp([[0, -16], [8.6, -14.8], [14, -8], [15.4, 3], [15.8 + w * 0.3, 16], [14.8 + w * 0.5, 25, 1], [11.4 + w * 0.3, 14], [11, 3], [9.4, -4.6], [5, -9.6], [0.6, -11.6, 1], [-4, -9], [-8.6, -4.6], [-11, 3], [-11.4 + w * 0.3, 14], [-14.8 + w * 0.5, 25, 1], [-15.8 + w * 0.3, 16], [-15.4, 3], [-14, -8], [-8.6, -14.8]].map(([x, y, c]) => [...H([x, y]), c]), 4), YHAIR, { n: 'sphere' }); for (const d of [-1, 1]) for (const [a, b] of [[8, 12.8], [5.6, 11.6]]) cv.crease(curve(H.all([[d * a * 0.4, -14.6], [d * a, -9.6], [d * b, 1], [d * b * 1.06, 12]]), 5), 0.45, -0.24, { parts: [id] }); lock(cv, H([1, -13]), H([-2, -8.6]), H([-5.4, -3.6]), 2.1, YHAIR, { ol: 'soft', tip: 0.2 }); lock(cv, H([1.4, -13]), H([4, -9]), H([6.4, -4.4]), 2, YHAIR, { ol: 'soft', tip: 0.2 }); const G = glow(cv, id); for (const [x, y, a] of [[-8, -11, -0.6], [-3.4, -13.4, -0.2]]) G(H([x, y]), 2.6, 1, '#ffffff', 0.9, a); }
  // つららの かんむり
  { const B = curve(H.all([[-10.4, -12.4], [0, -16], [10.4, -12.4]]), 6); for (const [i, l] of [[1, 7], [11, 7], [3, 10.4], [9, 10.4], [6, 15]]) { const p = B[i], a = (i - 6) * 0.1 + H.rot, c = Math.cos(a), n = Math.sin(a), T = (x, y) => [p[0] + x * c - y * n, p[1] + x * n + y * c]; cv.part({ ol: 'line', cast: false }); cv.poly([T(-2, 1), T(-1.5, -l * 0.5), T(0, -l), T(1.5, -l * 0.5), T(2, 1)], CRY, { n: 'bevel', bw: 1.1 }); } cv.part({ ol: 'line', cast: true }); cv.stroke(B, 1.6, SNOWS); const p = H([0, -15.6]); cv.part({ ol: 'line', cast: true }); cv.poly([[p[0] - 2.8, p[1]], [p[0], p[1] - 3.6], [p[0] + 2.8, p[1]], [p[0], p[1] + 3.6]], RED, { n: 'bevel', bw: 1.2 }); for (const d of [-1, 1]) dot(cv, ...H([d * 6, -14.4]), 0.9, 0.9, '#5a9aff'); }
  kanzashi(cv, H([13, -7]), S, 1.16);
  // 足もとの 氷の はな
  for (const d of [-1, 1]) for (const [x, l, a, r] of [[41, 13, 0.34, 2.8], [36.4, 18, 0.08, 3], [32, 11, -0.24, 2.4]]) { const T = at(d * x, -0.4, a * d); cv.part({ ol: 'line', cast: false }); cv.poly(T.all([[-r, 0], [-r * 0.9, -l * 0.66], [0, -l], [r * 0.9, -l * 0.62], [r, 0]]), CRY, { n: 'bevel', bw: 1.5 }); cv.crease(T.all([[0, -l * 0.9], [-r * 0.2, -l * 0.5], [0, 0]]), 0.36, 0.4, { parts: [cv.cur] }); }
});
const himeUnder = (g, S) => { g.ell(0, -84, 54, 52, '#dff4ff', 0.2 + S.raise * 0.12, true); g.ell(0, 0, 58, 3.2, '#e8f8ff', 0.6, true); };
const himeFx = (g, S) => {
  twinkle([[-50, -118, 3.6, 0, '#ffffff'], [52, -112, 3.2, 0.5, '#bfe8ff'], [-54, -52, 2.6, 0.3, '#ffffff'], [56, -58, 2.8, 0.75, '#ffffff'], [30, -132, 2.4, 0.15, '#bfe8ff']])(g, S); snowfall([[-54, -100, 0.1, 80, 1.5], [54, -96, 0.6, 76, 1.4], [34, -124, 0.35, 60, 1.2], [-32, -128, 0.8, 60, 1.3], [-60, -60, 0.45, 50, 1.1]])(g, S);
  if (S.hit) { const x = -4, y = -86; for (let i = 0; i < 22; i++) { const u = i / 21, r = 3 + u * 11; g.ell(x - 5 - u * 48, y + 3 + Math.sin(i * 2.3) * u * 13 + u * 10, r * 1.2, r * 0.8, i % 3 ? '#ffffff' : '#cfeeff', 0.26, true); } for (let i = 0; i < 12; i++) g.star(-14 - i * 4, -80 + Math.sin(i * 2.1) * (3 + i * 1.3) + i, 2 + (i % 3) * 0.8, i % 2 ? '#a8e4ff' : '#ffffff'); }
};

export const EVO3 = {
  homura_wakashu: { size: [41, 46], u: 2, pad: [6, 7], kind: 'swing', paint: wakashuPaint, over: wakashuFx },
  homura_taishou: { size: [57, 65], u: 1.6, pad: [7, 6], kind: 'swing', paint: taishouPaint, under: scaledFx(0.8, taishouUnder), over: scaledFx(0.8, taishouFx) },
  yuki_musume: { size: [39, 49], u: 2, pad: [6, 5], kind: 'cast', paint: musumePaint, over: musumeFx },
  fubuki_hime: { size: [54, 68], u: 1.52, pad: [7, 5], kind: 'cast', paint: himePaint, under: scaledFx(0.76, himeUnder), over: scaledFx(0.76, himeFx) },
};
