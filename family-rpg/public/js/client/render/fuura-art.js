// 風の大鳥フウラの 体（地上 c18a-fuura-art.js・空と レース vehicle-fine-sky.js が おなじ 部品を つかう）
//   ツルの しなやかさと ワシの 力。立つと 人の 2ばいと すこし。しるし: 白い 体・金の かんむり 3本・首の 星・緑 → 桃 → 青の 羽・目の 上の 緑の 線
//   1たんい = 半ドット。左むきが もと。どの 部品も K（paint-kit.js）の 原点から かく
import { fineMat, tone, shape, at, curve, starPts, tufted, fur, mix } from './vehicle-fine-kit.js';
import { kit } from './paint-kit.js';

const T5 = [-0.46, -0.14, 0.2, 0.56, 0.9], so = (r, ln, th = T5) => fineMat({ r, ln, th });
export const FM = {
  W: so(['#5f6c86', '#92a0b4', '#c2ccd6', '#e6ebec', '#faf9f4', '#ffffff'], '#3b4560'), WS: so(['#4f5c78', '#74839c', '#9eacbe', '#c4ced8', '#e2e8ec', '#fafcfc'], '#333d58'),
  teal: so(['#1c4a52', '#286a6c', '#388a82', '#56a898', '#8accb4', '#d4f0dc'], '#143640'), pink: so(['#7a3458', '#a04c70', '#c46a88', '#dc90a4', '#f0bcc4', '#fff0ee'], '#4c2040'), sky: so(['#24406c', '#345a8a', '#4c7aa8', '#6e9cc2', '#a4c6dc', '#e4f4fa'], '#1a2c50'),
  deep: so(['#1e3058', '#2a4474', '#3c5c90', '#587ca8', '#88a8c8', '#d0e0f0'], '#162242'), vio: so(['#443468', '#5c4884', '#7a64a4', '#9c88c0', '#c4b4dc', '#f0e8f8'], '#2c2248'), gold: tone('gold'),
  beak: so(['#6a4a34', '#946a3c', '#c0924a', '#deb866', '#f4dc9c', '#fffae0'], '#40291f'), leg: so(['#4e463c', '#6e6250', '#948468', '#b8a884', '#dccfaa', '#f8f2d8'], '#2e2826'), claw: so(['#23242e', '#363844', '#50535f', '#787c86', '#b0b4ba', '#f0f2f4'], '#16161e'),
};
const { W, WS, teal, pink, sky, deep, vio, gold, beak, leg: LEG, claw } = FM, IRIS = ['#123c4c', '#1f8a9a', '#a8f6e4'], { cos, sin } = Math, pt = (p, a, L) => [p[0] + cos(a) * L, p[1] + sin(a) * L], mid = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];

// 1まいの 羽。a → c、sag … そり、r … 半ぶんの はば、tip … 先の 色
export function blade(K, a, c, r, m, o = {}) {
  const cv = K.cv, dx = c[0] - a[0], dy = c[1] - a[1], s = o.sag || 0, b = [a[0] + dx * 0.55 - dy * s, a[1] + dy * 0.55 + dx * s], P = curve(K.F.all([a, b, c]), 7), n = P.length - 1, bias = o.bias || 0;
  const w = (u) => r * K.s * (u < 0.58 ? 0.5 + 0.55 * Math.min(1, u * 2.2) : Math.max(0.1, 1.05 * (1 - ((u - 0.58) / 0.42) ** 1.9)));
  const id = cv.part({ ol: 'line', cast: !!o.cast }); cv.stroke(P, P.map((_, i) => w(i / n)), m, { bias });
  if (o.tip) { const k = Math.round(n * (o.tipAt ?? 0.66)); cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke(P.slice(k), r * 1.5 * K.s, o.tip, { bias }); }
  cv.crease(P, 0.15 * K.s, -0.34, { parts: [id] }); return id;
}
// 長い かざり羽: 細い じくの 先に 目だま。pts … 道
export function plume(K, pts, m, r = 2, o = {}) {
  const cv = K.cv, P = curve(K.F.all(pts), 9), n = P.length - 1, b = o.bias || 0, id = cv.part({ ol: 'line', cast: false });
  cv.stroke(P, P.map((_, i) => { const u = i / n; return K.s * r * (u < 0.6 ? 0.34 + u * 0.3 : u < 0.86 ? mix(0.52, 1.5, (u - 0.6) / 0.26) : mix(1.5, 0.12, ((u - 0.86) / 0.14) ** 1.4)); }), m, { bias: b });
  cv.crease(P, 0.18 * K.s, -0.35, { parts: [id] }); const at1 = (u) => P[Math.round(n * u)]; for (let u = 0.2; u < 0.72; u += 0.085) { const p = at1(u), q = at1(u + 0.04), a = Math.atan2(q[1] - p[1], q[0] - p[0]); for (const d of [-1, 1]) { cv.part({ ol: 'soft', cast: false }); const e = [q[0] + cos(a + d * 0.5) * r * 1.5 * K.s, q[1] + sin(a + d * 0.5) * r * 1.5 * K.s]; cv.stroke([p, q, e], [0.42 * K.s, 0.4 * K.s, 0.12 * K.s], m, { bias: b + 0.04 }); } }
  const c = at1(0.87); cv.part({ ol: 'soft', cast: false }); cv.ell(c[0], c[1], r * 0.86 * K.s, r * 0.86 * K.s, gold); cv.part({ ol: 'none', cast: false }); cv.ell(c[0], c[1], r * 0.5 * K.s, r * 0.5 * K.s, deep);
}
export const PLUMES = [teal, pink, sky, teal, pink]; // 緑 → 桃 → 青

// ───── 頭 ─────（原点は 頭の まん中。長さ 16・くちばしの 先まで 21）
const crownFeather = (K, p, a, L, w, mess) => { const q = pt(p, a - 0.2, L * 0.5), e = pt(p, a + 0.12, L); e[1] += w * 0.4 + (mess ? 1.6 : 0); const P = curve(K.F.all([p, q, e]), 6), n = P.length - 1, id = K.cv.part({ ol: 'line', cast: false }); K.cv.stroke(P, P.map((_, i) => { const u = i / n; return K.s * (0.3 + 0.62 * Math.max(0, sin(Math.PI * Math.min(1, u * 0.86 + 0.02))) ** 1.6 * (u > 0.4 ? 1 : 0.7) - (u > 0.9 ? 0.4 : 0)); }), gold); K.cv.crease(P, 0.16 * K.s, -0.4, { parts: [id] }); };
const CR = [[-0.8, 13], [-0.44, 17], [-0.1, 14]];
export function headSide(K, S = {}) {
  const cv = K.cv, w = S.w || 0, bk = S.back || 0; CR.forEach(([a, L], i) => crownFeather(K, [2.4 + i * 1.3, -4.4 + i * 0.9], a + bk * 0.45 + w * 0.03 * (i + 1) + (S.mess ? [0.5, -0.36, 0.6][i] : 0), L, w, S.mess));
  K.poly([[-6.2, 1.5], [-10.6, 2 + (S.open || 0) * 1.8], [-9.6, 3.1 + (S.open || 0) * 1.8], [-5.4, 3.9]], beak, { bias: -0.24, cast: false }, 3);
  const h = K.poly([[-7, -0.6], [-5.8, -4], [-1, -5.9], [4.6, -4.8], [8.4, -0.4], [7, 3.8], [1, 5], [-5, 4]], W, { ol: 'soft', sph: [0, -0.4, 9.6, 7.4] });
  K.poly([[-5.6, -2.7], [-9.4, -2.3], [-12.4, -0.2], [-13.1, 3.8, 1], [-11.4, 1.9], [-8.4, 1.7], [-5.2, 2.3], [-4.6, 0]], beak, { cast: false }, 4); K.ink([[-8, -0.6], [-6.8, -0.4]], 2, '#4a3022', 0); K.crease([[-11.4, -0.8], [-8.6, -1.6], [-6, -1.6]], 0.4, 0.3); void h;
  K.eye(-2.3, -0.7, 3.5, 2.7, { side: -1, iris: IRIS, lid: S.lid ?? 0.26, tilt: 0.16, pr: 0.5, ir: 0.72, shut: S.shut ? 1 : 0, look: S.look || [-0.3, 0], rim: '#22283c', bold: true });
  { const l = [[-6.2, -1.5], [-3.4, -3.2], [1, -2.8], [5.4, -0.8], [10.4, 0.6 + w * 0.2]], P = curve(K.F.all(l), 5), n = P.length - 1; cv.part({ ol: 'soft', cast: false }); cv.stroke(P, P.map((_, i) => K.s * mix(0.4, 0.2, i / n) + K.s * 0.9 * sin(Math.PI * Math.min(1, i / n * 1.05))), teal); }
}
const both = (l) => [...l, ...l.slice(1, -1).reverse().map(([x, y]) => [-x, y])];
const HF = [[0, -6.6], [3.8, -5.6], [6.4, -2.2], [6, 1.6], [3.6, 5], [0, 6.2]];
export function headFront(K, S = {}) {
  const cv = K.cv, w = S.w || 0; [[-2.14, 9.4], [-1, 9.4], [-1.57, 12.6]].forEach(([a, L], i) => crownFeather(K, [cos(a) * 2, -4.6], a + w * 0.02 + (S.mess ? [0.3, -0.36, 0.2][i] : 0), L, 0, 0)); K.poly(both(HF), W, { sph: [-0.6, -0.6, 8.4, 7.6] });
  for (const d of [-1, 1]) { K.eye(d * 3.7, -0.4, 3.1, S.keen ? 2.7 : 3, { side: d, iris: IRIS, lid: S.lid ?? (S.keen ? 0.26 : 0.14), tilt: S.keen ? 0.12 : -0.05, pr: 0.5, ir: 0.76, shut: S.shut ? 1 : 0, look: S.look || [-d * 0.2, 0], rim: '#22283c', bold: true }); const P = curve(K.F.all(S.keen ? [[d * 1.5, -2.2], [d * 3.6, -3.1], [d * 6, -2.4], [d * 7.8, 0.6]] : [[d * 1.7, -3.4], [d * 3.9, -3.7], [d * 6.2, -2.2], [d * 7.8, 1]]), 5), n = P.length - 1; cv.part({ ol: 'soft', cast: false }); cv.stroke(P, P.map((_, i) => K.s * (0.24 + 0.8 * sin(Math.PI * i / n))), teal); }
  const b = K.poly([[-1.9, -0.6], [0, -1.7], [1.9, -0.6], [2, 2.6], [1, 5.2], [0, 7.6, 1], [-1, 5.2], [-2, 2.6]], beak, { cast: false }); K.crease([[0, -1], [0, 4]], 0.4, 0.3, [b]);
}
export function headBack(K, S = {}) { K.poly(both(HF), W, { sph: [-0.6, -0.6, 8.4, 7.6] }); for (const d of [-1, 1]) K.tube([[d * 6.2, -1], [d * 4.4, 1.4], [d * 2, 5]], [0.4, 0.9, 0.3], teal, { ol: 'soft', cast: false }); [[-2.14, 9.4], [-1, 9.4], [-1.57, 12.6]].forEach(([a, L]) => crownFeather(K, [cos(a) * 2, -3], a + (S.w || 0) * 0.02, L, 0, 0)); }

// ───── くび・首かざり・足 ─────
export function neck(K, P, r0 = 8.4, r1 = 3.7) { const C = curve(K.F.all(P), 7), n = C.length - 1, id = K.cv.part({ ol: 'soft', root: true }); K.cv.stroke(C, C.map((_, i) => K.s * (r1 + (r0 - r1) * (1 - i / n) ** 1.7)), W); for (const u of [0.12, 0.26, 0.4]) { const p = C[Math.round(u * n)], q = C[Math.round(u * n) + 1], a = Math.atan2(q[1] - p[1], q[0] - p[0]) + Math.PI; for (const d of [-1, 0, 1]) fur(K.cv, id, [[p[0] - sin(a) * d * 3 * (1 - u), p[1] + cos(a) * d * 3 * (1 - u), a + d * 0.3, 2.2 * K.s]], 0.24); } return id; }
export const star = (K, x, y, r = 3.2) => { K.part(); K.cv.poly(starPts(...K.F([x, y]), r * K.s, 0.44), gold, { n: 'bevel', bw: 0.9 * K.s }); K.ball(x, y, r * 0.24, r * 0.24, sky, { ol: 'soft', cast: false }); };
// 首の 星: a・c … くさりの はし、b … 星の ところ
export const pendant = (K, a, b, c) => { K.tube([a, mid(a, b, 0.6), b, mid(c, b, 0.6), c], 0.72, gold, { cast: true }); star(K, b[0], b[1] + 1.4); };
const toe = (K, a, b, c) => { K.tube([a, b, c], [1.7, 1.45, 1.05], LEG, { cast: false }); const an = Math.atan2(c[1] - b[1], c[0] - b[0]), d = c[0] < a[0] ? -1 : 1, T = K.sub(c[0], c[1], d < 0 ? Math.PI + an * 0 : 0, 1); T.poly(d < 0 ? [[-0.6, 1.3, 1], [2.4, 1.2], [4.2, -1.2, 1], [1.8, -0.7], [-0.6, -1, 1]].map(([x, y, k]) => [x, -y, k]) : [[-0.6, -1.3, 1], [2.4, -1.2], [4.2, 1.2, 1], [1.8, 0.7], [-0.6, 1, 1]], claw, { cast: false }, 3); };
// 足: h … もも、f … 足うら。side … 横むき・grip … つかむ・t … 足を あげた 角度
export function leg(K, h, f, o = {}) {
  const b = o.far ? -0.26 : 0, k = o.k || [h[0] + 2.4, mix(h[1], f[1], 0.42)], an = [f[0] + (o.side ? 0.6 : 0), f[1] - 3];
  K.tube([k, mid(k, an, 0.5), an], [1.75, 1.5, 1.75], LEG, { bias: b }); const n = 5; for (let i = 1; i < n; i++) { const p = mid(k, an, i / n); K.ink([[p[0] - 1.1, p[1] - 0.3], [p[0], p[1] + 0.3], [p[0] + 1.1, p[1] - 0.2]], 2, '#5c5244'); }
  const T = K.sub(an[0], an[1], o.t || 0), g = o.grip ? 1.6 : 0; if (o.side) { toe(T, [0.6, 0.6], [2.6, 1.4], [4.6, 2.4 + g]); toe(T, [0, 0.4], [-3, 0.9], [-6, 2.3 + g]); toe(T, [0, 0.9], [-2, 1.8], [-3.8, 3.2 + g]); } else for (const x of [-3.6, 3.6, 0]) { T.tube([[x * 0.2, 0], [x * 0.7, 1], [x, 2.4]], [1.6, 1.4, 1.15], LEG, { cast: false }); T.poly([[x - 0.9, 2.2, 1], [x + 0.9, 2.2, 1], [x + 0.5, 4.2 + g], [x, 5.2 + g, 1], [x - 0.5, 4.2 + g]], claw, { cast: false }, 3); }
  // ももの 羽
  const w = o.tw || 5.4, id = K.poly([[h[0] - w, h[1] - 3], [h[0], h[1] - 6], [h[0] + w, h[1] - 3], [k[0] + 2.6, k[1] - 1.4], [k[0] + 0.4, k[1] + 1.6, 1], [k[0] - 2.4, k[1] - 0.8]], W, { bias: b, cast: false }, 4); for (const x of [-2, 0.4, 2.4]) K.crease([[h[0] + x, h[1] + 0.6], [mix(h[0], k[0], 0.7) + x * 0.5, mix(h[1], k[1], 0.75)]], 0.4, -0.24, [id]);
}

// ───── 体 ─────（横むき。まん中が 原点、じくは 水平。長さ 58・厚み 28）
const BODY = [[-28, -5], [-27, 3], [-20, 10.6], [-7, 15], [8, 13], [20, 7.6], [31, 0.6], [25, -5.4], [12, -9.6], [-2, -12.4], [-17, -13]];
export function bodySide(K, S = {}) { const id = K.cv.part({ ol: 'line' }), pts = shape(K.F.all(BODY), 6), c = K.F([-6, -1]); K.cv.poly(S.mess ? tufted(pts, (x, y, nx, ny) => (ny > -0.1 ? 1.3 : 0.4), 3.2) : pts, W, { n: 'sphere', sph: [c[0], c[1], 29 * K.s, 16.4 * K.s] });
  fur(K.cv, id, [[-24, 0, 1.2], [-20, 5, 0.9], [-14, 8, 0.6], [-22, -5, 1.4], [-16, 1.6, 1], [-8, 10.6, 0.4], [0, 10.6, 0.2], [8, 9, 0], [-17, -3, 1.3], [16, 5, -0.2]].map(([x, y, a]) => [...K.F([x, y]), a + K.F.rot, 2.6 * K.s]), 0.26); return id; }
// たたんだ つばさ（かたが 原点、うしろへ 64）。far … むこうの つばさの 先だけ
export function folded(K, o = {}) {
  const m = o.mess, J = (i, a, b) => (m ? [[-3, 5], [2, -2], [-5, -6], [1, 2], [-2, -5], [1, 1], [0, 3], [-2, -3]][i % 8].map((v, k) => v * (k ? b : a)) : [0, 0]);
  if (o.far) { for (const [x, y, i] of [[62, 1, 0], [60, -2.6, 1], [55, -5, 2]]) { const [a, b] = J(i + 2, 1, 1); blade(K, [20, 0], [x + a, y + b], 2.9, deep, { tip: pink, tipAt: 0.84, bias: -0.2, sag: 0.03 }); } return; }
  [[68, 5], [65, 1.6], [60.4, -0.8], [55, -2.6], [49, -4], [43, -5]].forEach(([x, y], i) => { const [a, b] = J(i, 1, 1); blade(K, [10, 4 - i * 1.3], [x + a, y + b], 3, i % 2 ? deep : sky, { tip: pink, tipAt: 0.84, sag: -0.04, cast: i % 2 }); });
  [[48, 11.4], [45.6, 7.6], [42, 4], [37.4, 0.6], [32, -2.6]].forEach(([x, y], i) => { const [a, b] = J(i + 3, 0.8, 0.8); blade(K, [6, 8 - i * 2.2], [x + a, y + b], 3.3, teal, { sag: -0.06, cast: i % 2 }); });
  [[32, 13], [31, 8.6], [28.6, 4.4], [25, 0.6], [20.4, -3.4]].forEach(([x, y], i) => { const [a, b] = J(i + 5, 0.5, 0.6); blade(K, [0, 9 - i * 2.6], [x + a, y + b], 3.2, i % 2 ? W : WS, { sag: -0.06 }); });
  // 肩の こまかい 羽（うろこの ように 3だん）
  K.poly([[-8, 0], [-5, -7], [3, -9.6], [12, -7.6], [18, -2], [18, 5], [12, 10.6], [3, 12], [-4, 8.6]], W, { ol: 'none', cast: false, sph: [4, -6, 40, 30] }, 4);
  for (const [x, n] of [[14, 5], [7, 5], [0.4, 4]]) for (let i = 0; i < n; i++) { const y = mix(-6.4, 9.4, i / (n - 1)) * (x < 2 ? 0.86 : 1), [a, b] = m && (i + x) % 3 < 1 ? [0, -2] : [0, 0]; blade(K, [x - 6, y * 0.86], [x + 7.4 + a, y + 0.6 + b], 2.7, W, { sag: -0.05, cast: true }); }
  K.poly([[-9.4, 0], [-6, -7.6], [1, -9.8], [5.4, -7.4], [3.4, -3.6, 1], [6.6, -1.4], [3.8, 1.6, 1], [6, 4.6], [2.4, 6.6, 1], [2, 10], [-4.4, 8]], W, { cast: false, ol: 'soft', sph: [0, -6, 26, 22] }, 3);
  if (m) for (const [a, b, c] of [[[2, -8], [8, -14], [14, -14]], [[14, -6], [21, -11], [27, -10]], [[8, 10], [12, 15.6], [18, 16.6]]]) K.lock(a, b, c, 1.9, W);
}
// ひろげた つばさ。R … かた、a … うでの むき（右へ 0）、L … 長さ、d … 右 1・左 -1、bend … 手くびの 折れ、sw … 羽の ながれる むき
export function spread(K, R, a, L, d, o = {}) {
  const P = (p, an, l) => [p[0] + cos(an) * l * d, p[1] + sin(an) * l], be = o.bend ?? 0.34, E = P(R, a - 0.16, L * 0.26), Q = P(E, a + be * 0.5, L * 0.26), H = P(Q, a + be, L * 0.12), sw = o.sw ?? 1.5, b = o.far ? -0.26 : 0, m = o.mess, c1 = o.far ? deep : sky, J = (i) => (m && !o.far ? [0, 0.16, -0.1, 0.24, -0.2, 0.1, 0][i % 7] : 0), sg = -0.06 * d;
  // 風切り羽: 手（先が 指の ように わかれる）と うで
  const np = 8, ns = 8; for (let i = ns - 1; i >= 0; i--) { const u = i / (ns - 1), p = u < 0.5 ? mid(Q, E, u * 2) : mid(E, R, u * 2 - 1), an = mix(a + be + sw * 0.82, a + sw, u) + J(i + 2); blade(K, p, P(p, an, L * mix(0.4, 0.3, u)), L * 0.046, i % 2 ? deep : c1, { tip: i % 2 ? null : pink, tipAt: 0.88, bias: b, sag: sg, cast: i % 2 }); }
  for (let i = np - 1; i >= 0; i--) { const u = i / (np - 1), p = mid(H, Q, u), an = a + be + mix(0.04, sw * 0.76, u ** 0.9) + J(i); blade(K, p, P(p, an, L * mix(0.56, 0.42, u)), L * 0.036, i % 2 ? deep : c1, { tip: pink, tipAt: 0.82, bias: b, sag: sg, cast: i % 2 }); }
  const row = (n, l0, l1, r, mt, k) => { for (let i = n - 1; i >= 0; i--) { const u = i / (n - 1), p = u < 0.24 ? mid(H, Q, u / 0.24) : u < 0.62 ? mid(Q, E, (u - 0.24) / 0.38) : mid(E, R, (u - 0.62) / 0.38), an = mix(a + be + 0.3, a + sw, Math.min(1, u * 1.7) ** 0.8) + J(i + k) * 0.7; blade(K, p, P(p, an, L * mix(l0, l1, u)), L * r, mt, { bias: b, sag: sg }); } };
  row(12, 0.27, 0.21, 0.038, teal, 1); row(14, 0.165, 0.145, 0.034, o.far ? WS : W, 3); row(15, 0.095, 0.09, 0.03, o.far ? WS : W, 5);
  const id = K.tube([P(R, a + Math.PI, L * 0.03), E, Q, H, P(H, a + be + 0.1, L * 0.06)], [L * 0.05, L * 0.046, L * 0.036, L * 0.026, L * 0.01], o.far ? WS : W, { bias: b }); for (const u of [0.15, 0.3, 0.45, 0.6, 0.75, 0.9]) { const p = u < 0.5 ? mid(R, E, u * 2) : mid(E, Q, u * 2 - 1), e = P(p, a + sw - 0.3, L * 0.06); fur(K.cv, id, [[...K.F(p), Math.atan2(e[1] - p[1], e[0] - p[0]) + K.F.rot, L * 0.055 * K.s]], 0.28); }
}

// ───── 立つ すがた ─────（原点は 足もと。頭の てっぺん 95）
export const TAIL = [[[28, -32], [46, -20], [62, -6], [84, -3.4]], [[28, -31], [42, -18], [56, -4], [76, -1.6]], [[28, -33], [48, -24], [66, -11], [86, -8]], [[27, -30], [38, -16], [50, -3.4], [67, -1]], [[28, -34], [50, -28], [68, -17], [84, -14]]];
export const tails = (K, l, w = 0, r = 2.1, o) => l.forEach((p, i) => plume(K, p.map(([x, y], k) => [x, y + (k > 1 ? sin(i * 2 + w) * 0.5 : 0)]), PLUMES[i], r, o));
const BIB = [[-13.6, -46], [-12, -53], [-6.4, -58], [0, -59], [6.4, -58], [12, -53], [13.6, -46], [11, -37], [6, -31], [0, -28], [-6, -31], [-11, -37]], TORSO = [[-20, -44], [-13, -57], [13, -57], [20, -44], [18, -31], [11, -21], [0, -17], [-11, -21], [-18, -31]];
const wingAt = (K, d, x, y, a, s) => kit(K.cv, at(...K.F([d * x, y]), a + K.F.rot, K.s * s, d));
// 前・後ろの 首: 上は 細く、根もとは 肩へ ひろがる
const collar = (K, hy, d, w) => { const m = (t) => mix(-54, hy, t), c = 1.1 * d + w * 0.2, id = K.poly([[-15, -50], [-9.6, m(0.14)], [-5.6 + c * 0.4, m(0.36)], [-3.7 + c, m(0.62)], [-3.1, hy + 3], [3.1, hy + 3], [3.7 + c, m(0.62)], [5.6 + c * 0.4, m(0.36)], [9.6, m(0.14)], [15, -50], [0, -44]], W, { ol: 'soft', sph: [-1.6, mix(-54, hy, 0.4), 11, 34] }, 5); fur(K.cv, id, [[-4, m(0.24), 1.8], [3.6, m(0.26), 1.4], [0, m(0.14), 1.57], [-6, m(0.08), 1.9], [6, m(0.08), 1.2], [-1.6, m(0.46), 1.6], [2, m(0.56), 1.5]].map(([x, y, a]) => [...K.F([x, y]), a, 2.6 * K.s]), 0.26); return id; };
export function standFront(K, S, o = {}) {
  const w = S.w || 0, hy = o.hy ?? -84; if (!o.low) [[-1, 60, 0], [1, 60, 2], [-1, 40, 1], [1, 40, 4]].forEach(([d, x, i]) => plume(K, o.hang ? [[d * 4, -26], [d * x * 0.24, -6], [d * x * 0.34, 10], [d * x * 0.42, 27 + sin(i + w) * 0.5]] : [[d * 4, -26], [d * x * 0.4, -12], [d * x * 0.7, -3], [d * x * 0.86, -1.6 + sin(i + w) * 0.4]], PLUMES[i], 2));
  if (o.under) o.under(); if (!o.low) for (const d of [-1, 1]) leg(K, [d * 7, -22], [d * 7.4, d * (o.step || 0) > 0 ? -6 : -2], { k: [d * 7.6, d * (o.step || 0) > 0 ? -16 : -13], grip: o.grip }); K.poly(TORSO, W, { sph: [-3, -42, 22, 25] }, 6); for (const d of [-1, 1]) if (!o.noWing) folded(o.low ? wingAt(K, d, 14, -47, 1.12, 0.6) : wingAt(K, d, 17.4, -50, 1.4, 0.82), S);
  collar(K, hy, -1, w); for (const [y, n, h] of [[-23.4, 3, 10], [-27.6, 5, 13], [-32, 5, 15], [-36.6, 6, 16.4]]) for (let i = 0; i < n; i++) { const x = mix(-h, h, i / (n - 1)) * 0.82; blade(K, [x * 0.92, y - 8], [x, y + 3.4 - Math.abs(x) * 0.12], 3.6, W, { cast: true }); }
  const pts = shape(K.F.all(BIB), 5), c = K.F([-3, -50]), id = K.cv.part({ ol: 'none' }); K.cv.poly(tufted(pts, (x, y, nx, ny) => (y > K.F([0, -50])[1] ? 1.5 : 0.2), 3), W, { n: 'sphere', sph: [c[0], c[1], 18 * K.s, 26 * K.s] });
  fur(K.cv, id, [[-7, -48, 1.8], [7, -48, 1.3], [-8, -42, 1.8], [-3, -40, 1.6], [4, -40, 1.5], [8, -42, 1.3], [-3, -35, 1.7], [3, -35, 1.4], [0, -45, 1.57]].map(([x, y, a]) => [...K.F([x, y]), a, 2.8]), 0.26);
  pendant(K, [-9.4, -58.6], [0, -48.6], [9.4, -58.6]); headFront(K.sub(o.hx || 0, hy, o.ha || 0, 1), S);
}
export function standBack(K, S, o = {}) {
  const w = S.w || 0, hy = o.hy ?? -84; if (!o.low) for (const d of [-1, 1]) leg(K, [d * 7, -22], [d * 7.4, d * (o.step || 0) > 0 ? -6 : -2], { k: [d * 7.6, d * (o.step || 0) > 0 ? -16 : -13], grip: o.grip }); collar(K, hy, 1, w); if (o.out) headSide(kit(K.cv, at(...K.F([1.6, hy - 1]), K.F.rot - 0.26, K.s, -1)), { back: -0.2, ...S }); else headBack(K.sub(o.hx || 0, hy, 0, 1), S);
  K.poly(TORSO, W, { sph: [-3, -42, 22, 25] }, 6); const t = o.tail || [[-1, 62, 0], [1, 62, 2], [-1, 36, 1], [1, 36, 4], [0, 10, 3]]; t.forEach(([d, x, i]) => plume(K, o.low ? [[d * 4, -30], [d * x * 0.3, -26], [d * x * 0.5, -21], [d * x * 0.66, -18.6]] : o.hang ? [[d * 3, -26], [d * x * 0.2, -10], [d * x * 0.32, 8], [d * x * 0.42, 30 + sin(i + w) * 0.5]] : [[d * 4, -26], [d * x * 0.3, -14], [d * x * 0.5, -6], [d * x * 0.64, -1.6 + sin(i + w) * 0.4]], PLUMES[i], 2.1));
  for (const d of [-1, 1]) if (!o.noWing) folded(o.low ? wingAt(K, d, 12.4, -48, 1.2, 0.62) : wingAt(K, d, 14.4, -50, 1.74, 0.84), S);
  const pts = shape(K.F.all([[-15, -49], [-9, -56], [-3, -59], [3, -59], [9, -56], [15, -49], [9, -42], [0, -37], [-9, -42]]), 4), c = K.F([-2, -56]), id = K.cv.part({ ol: 'none' }); K.cv.poly(tufted(pts, (x, y) => (y > K.F([0, -50])[1] ? 1.5 : 0.2), 3), W, { n: 'sphere', sph: [c[0], c[1], 20 * K.s, 22 * K.s] }); fur(K.cv, id, [[-6, -50, 1.8], [6, -50, 1.3], [0, -46, 1.57], [-3, -55, 1.6], [3, -55, 1.5]].map(([x, y, a]) => [...K.F([x, y]), a, 2.8]), 0.26);
}
export function standSide(K, S, o = {}) {
  const w = S.w || 0, T = K.sub(1, -41, 0.32); if (!o.noTail) tails(K, TAIL, w); folded(T.sub(-14, -6, -0.02, 1.04), { ...S, far: 1 });
  if (o.legs) o.legs(K); else leg(K, [7, -22], [9, 0], { side: 1, far: 1, grip: o.grip }); if (o.legs) ; else if (o.leg) o.leg(K); else leg(K, [-3, -24], [-2, 0], { side: 1, grip: o.grip }); bodySide(T, S);
  neck(K, o.neck || [[-17, -50], [-26, -60], [-27, -71], [-21, -80 + w * 0.3], [-20, -87 + w * 0.3]], 9.4); pendant(K, ...(o.pend || [[-29, -58], [-26, -49], [-13, -56]])); const [hx, hy, ha] = o.head || [-22, -89 + w * 0.3, 0]; (o.headFn || headSide)(o.flip ? kit(K.cv, at(...K.F([hx, hy]), K.F.rot + (ha || 0), K.s, -1)) : K.sub(hx, hy, ha || 0), S); folded(T.sub(-13, -4, 0.02, 1.06), S);
}
// ───── 飛ぶ すがた ─────（k … はばたき -1 上 〜 1 下。原点は 体の 下 40）
export function flySide(K, S, layer = 'all') {
  const k = S.k ?? 0, w = S.w || 0, a = mix(-0.86, 0.42, (k + 1) / 2), be = mix(0.2, 0.5, (k + 1) / 2), L = 76, bob = -k * 1.2, G = K.sub(0, bob), T = G.sub(0, -40, -0.04);
  if (layer !== 'front') { spread(G, [-6, -50], a - 0.22, L * 0.95, 1, { far: 1, sw: 1.25, bend: be, mess: S.mess }); [[-3, 0], [3, 1], [8, 2], [-7, 3], [12, 4]].forEach(([y, i]) => plume(G, [[29, -40], [44, -40 + y * 0.5 + sin(w + i) * 0.6], [60, -38 + y + sin(w + i + 1) * 1.6], [82, -37 + y * 1.25 + sin(w + i + 2) * 2.6]], PLUMES[i], 2)); }
  if (layer === 'back') return;
  leg(G, [16, -31], [38, -26.6], { side: 1, k: [24, -28.4], t: -1.5, far: 1, tw: 4 }); leg(G, [14, -30], [35, -24.6], { side: 1, k: [22, -26.6], t: -1.5, tw: 4 }); bodySide(T, S);
  neck(G, [[-20, -44], [-32, -45], [-41, -50], [-50, -56]], 9.4); pendant(G, [-30, -52.6], [-30, -38], [-22, -52]); headSide(G.sub(-55, -58, 0.02), { back: 0.5, ...S }); spread(G, [-8, -46], a, L, 1, { sw: 1.3, bend: be, mess: S.mess });
}
export function flyFront(K, S, layer = 'all') {
  const k = S.k ?? 0, w = S.w || 0, G = K.sub(0, -k * 1.2); if (layer !== 'front') { [[-1, 32, 0], [1, 32, 2], [-1, 15, 1], [1, 15, 4]].forEach(([d, x, i]) => plume(G, [[d * 2, -46], [d * x * 0.5, -58], [d * x * 0.8, -69], [d * x + sin(w + i), -80]], PLUMES[i], 1.7, { bias: -0.12 })); for (const d of [-1, 1]) spread(G, [d * 9, -45], mix(-0.7, 0.2, (k + 1) / 2), S.L || 84, d, { sw: 1.5, bend: mix(0.2, 0.5, (k + 1) / 2), mess: S.mess }); }
  if (layer === 'back') return; const id = G.poly([[-17, -44], [-10, -53], [10, -53], [17, -44], [14, -30], [7, -21], [0, -18], [-7, -21], [-14, -30]], W, { sph: [-2, -42, 19, 22] }, 6); fur(G.cv, id, [[-9, -41, 1.8], [9, -41, 1.3], [-10, -34, 1.7], [10, -34, 1.4], [-6, -27, 1.7], [6, -27, 1.4]].map(([x, y, a]) => [...G.F([x, y]), a, 2.8 * G.s]), 0.26);
  neck(G, [[0, -40], [0, -34], [0, -26]], 10, 6); pendant(G, [-12, -46], [0, -34], [12, -46]); headFront(G.sub(0, -21, 0, 1.12), { keen: 1, ...S });
}
export function flyBack(K, S, layer = 'all') {
  const k = S.k ?? 0, w = S.w || 0, G = K.sub(0, -k * 1.2); if (layer !== 'front') { neck(G, [[0, -50], [0, -60], [w * 0.2, -69]], 9, 4.4); headBack(G.sub(0, -72, 0, 0.94), S); for (const d of [-1, 1]) spread(G, [d * 9, -50], mix(-0.7, 0.2, (k + 1) / 2), S.L || 84, d, { sw: 1.5, bend: mix(0.2, 0.5, (k + 1) / 2), mess: S.mess }); }
  if (layer === 'back') return; [[-1, 36, 0], [1, 36, 2], [-1, 18, 1], [1, 18, 4], [0, 1, 3]].forEach(([d, x, i]) => plume(G, [[d * 2, -34], [d * x * 0.5, -23], [d * x * 0.8, -12], [d * x + sin(w + i), 0]], PLUMES[i], 2.2));
  G.poly([[-14, -52], [-8, -61], [8, -61], [14, -52], [12.4, -40], [6, -30], [0, -26], [-6, -30], [-12.4, -40]], W, { sph: [-2, -50, 18, 24] }, 6); for (const [y, l] of [[-36, [-1, 1]], [-41, [-2, 0, 2]], [-46.6, [-3, -1, 1, 3]], [-52, [-2, 0, 2]]]) for (const x of l) blade(G, [x * 2.4, y - 5], [x * 3, y + 5.4], 3, W, { cast: true });
}
export { at, kit };
