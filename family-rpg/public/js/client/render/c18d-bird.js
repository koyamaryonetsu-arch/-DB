// 第6部 第1章 第4幕の 白い 大鳥（c18d_shiro）の 部品 ※ ネタバレ注意。地図の 絵（c18d-bird-art.js）と 大写し（c18d-cut-uro.js）が おなじ 部品を つかう
//   フウラと おなじ 種の、ずっと 年を とった 鳥。色は ほとんど ぬけて 白い。羽の うすい 所が あり、くちばしの 先は すりへって 丸い。飾りは 何も ない
//   1たんい = 半ドット。左むきが もと。原点は すわって いる 底の まん中
import { fineMat, shape, at, curve, tufted, fur, mix } from './vehicle-fine-kit.js';
import { kit, blade, plume, leg } from './fuura-art.js';

const so = (r, ln) => fineMat({ r, ln, th: [-0.46, -0.14, 0.2, 0.56, 0.9] }), { cos, sin, PI } = Math;
export const OLD18 = {
  W: so(['#7a8088', '#a0a5a8', '#c6c8c4', '#e2e2da', '#f4f2e9', '#ffffff'], '#474c56'), WS: so(['#6a727c', '#8e959b', '#b2b6b6', '#cfd0ca', '#e6e5dc', '#fbfaf4'], '#3f444e'), DOWN: so(['#94898a', '#aea3a2', '#c4bab6', '#d6cec8', '#e6e0d8', '#f6f2ea'], '#5c5252'),
  T: so(['#73898a', '#92a8a6', '#b2c4be', '#ccd9d2', '#e4ebe4', '#fbfdf8'], '#465457'), P: so(['#8c7c84', '#a8989e', '#c4b6b8', '#dacfce', '#ece5e2', '#fffafa'], '#5a4c54'), S: so(['#75828e', '#94a1ac', '#b4bfc6', '#ced7da', '#e5eaea', '#fbfdfd'], '#465058'), G: so(['#8c8064', '#a89c7c', '#c4b898', '#dad0b4', '#eee8d2', '#fffcf0'], '#5a503e'),
  B: so(['#75685c', '#948674', '#b2a48c', '#cabda2', '#e2d8c0', '#f8f2e2'], '#443b36'), L: so(['#55504c', '#726c64', '#918a7e', '#aea698', '#cbc4b4', '#eae4d6'], '#34302e'),
};
const { W, WS, DOWN, T, P, S: SK, G, B, L } = OLD18, IRIS = ['#2a4650', '#5f979c', '#c4ece4'];
// うすい 所: 羽の 間から、うぶ毛の ような 下の 羽が 見える
const thin = (K, id, x, y, a, b, r = 0) => { const T0 = K.sub(x, y, r), q = T0.poly([[-a, 0], [-a * 0.6, -b], [a * 0.3, -b * 0.8], [a, -b * 0.1], [a * 0.5, b], [-a * 0.4, b * 0.8]], DOWN, { clip: id, cast: false, ol: 'none', bias: -0.06 }, 4); fur(K.cv, q, Array.from({ length: 5 }, (_, i) => [...T0.F([(-0.6 + i * 0.3) * a, ((i % 2) - 0.5) * b * 0.8]), T0.F.rot + 0.4 + i * 0.1, a * 0.34 * K.s]), 0.3); };

export function shiroHead(K, S = {}) {
  const w = S.w || 0; // かんむり: 1本は 折れて 短い
  for (const [x, y, a, l] of [[3, -4.6, -0.42, 11.5], [4.4, -3.8, -0.06, 6.4], [5.6, -2.8, 0.22, 10]]) { const p = [x, y], q = [x + cos(a - 0.2) * l * 0.5, y + sin(a - 0.2) * l * 0.5], e = [x + cos(a + 0.2) * l, y + sin(a + 0.2) * l + 0.6 + w * 0.2]; K.tube([p, q, e], [0.4, 1.1, 0.3], G, { cast: false }); }
  K.poly([[-6.2, 1.5], [-10, 1.9 + (S.open || 0) * 1.8], [-9.4, 3 + (S.open || 0) * 1.8], [-5.4, 3.9]], B, { bias: -0.24, cast: false }, 3);
  const h = K.poly([[-7, -0.6], [-5.8, -4], [-1, -5.9], [4.6, -4.9], [8.6, -0.4], [7.2, 4], [1, 5.2], [-5, 4]], W, { ol: 'soft', sph: [0, -0.4, 9.8, 7.6] });
  // くちばし: かぎの 先が すりへって、丸い
  K.poly([[-5.6, -2.7], [-9.2, -2.4], [-11.6, -0.9], [-12.4, 1], [-11.8, 2.3], [-10.4, 2.2], [-8.2, 1.7], [-5.2, 2.3], [-4.6, 0]], B, { cast: false }, 4); K.ink([[-8, -0.7], [-6.8, -0.5]], 2, '#4a3e38', 0); K.crease([[-11.2, 0], [-8.6, -1.6], [-6, -1.7]], 0.4, 0.3); for (const q of [-10.6, -9.6]) K.crease([[q, -0.2], [q + 0.3, 1.4]], 0.35, -0.24);
  K.poly([[-5.4, -1.6], [-3, -3.4], [0.6, -2.4], [1.2, 0.4], [-1.6, 1.8], [-4.6, 1.2]], DOWN, { clip: h, ol: 'none', cast: false, bias: 0.04 }, 4); // 目の まわりは、羽が うすい
  K.eye(-2.3, -0.7, 3.3, 2.4, { side: -1, iris: IRIS, lid: S.lid ?? 0.36, tilt: -0.16, pr: 0.5, ir: 0.72, shut: S.shut ? 1 : 0, look: S.look || [-0.3, 0], rim: '#3a3e48', bold: true });
  K.tube([[-5.6, -3], [-2.8, -4], [1.4, -3.6], [5.2, -1.6], [8.6, 0.2]], [0.3, 0.7, 0.9, 0.7, 0.2], T, { ol: 'soft', cast: false });
  K.crease([[-3.8, 1.7], [-2.2, 2.2], [-0.4, 1.9]], 0.5, -0.24, [h]); fur(K.cv, h, [[3.4, -2.4, 0.4], [5.4, 0.4, 0.6], [3, 2.4, 0.9], [0.6, 3.4, 1.2]].map(([x, y, a]) => [...K.F([x, y]), a + K.F.rot, 2 * K.s]), 0.22);
}
// くび: 年を とって、羽が ぱさつく。P … 根もと → 頭
export function shiroNeck(K, P0, r0 = 11, r1 = 4) {
  const C = curve(K.F.all(P0), 8), n = C.length - 1, id = K.cv.part({ ol: 'line', root: true }), R = (u) => r1 + (r0 - r1) * (1 - u) ** 1.6; K.cv.stroke(C, C.map((_, i) => K.s * R(i / n)), W);
  const q = (u, d) => { const i = Math.min(n - 1, Math.round(u * n)), a = Math.atan2(C[i + 1][1] - C[i][1], C[i + 1][0] - C[i][0]); return [[C[i][0] - sin(a) * d * R(u) * K.s, C[i][1] + cos(a) * d * R(u) * K.s], a + PI]; };
  for (let k = 0; k < 9; k++) { const u = 0.08 + k * 0.1; for (const d of [-0.62, -0.16, 0.34, 0.76]) { const [p, a] = q(u, d); fur(K.cv, id, [[p[0], p[1], a + d * 0.24 * (k % 2 ? 1 : -0.4), 2.8 * K.s * (1 - u * 0.4)]], 0.24); } }
  for (const [u, d, l] of [[0.2, 1, 6.4], [0.46, 1, 5], [0.3, -1, 6], [0.6, -1, 4.6]]) for (let k = 0; k < 4; k++) { const [p, a] = q(u + (k - 1.5) * 0.034, d * 0.84), L = l * [0.7, 1, 0.86, 0.6][k] * K.s, e = a - d * (0.3 + (k % 2) * 0.16), P = (t, o) => [p[0] + cos(e + d * o) * L * t, p[1] + sin(e + d * o) * L * t]; K.cv.part({ ol: 'soft', cast: false }); K.cv.stroke([p, P(0.55, 0), P(1, 0.16)], [1.15 * K.s, 0.8 * K.s, 0.14 * K.s], k % 2 ? WS : W); } // 毛羽立ち: みじかい 羽が 首に そって 下へ return id;
}
const TAILS = [[[30, -12], [50, -8], [70, -3], [92, -2]], [[30, -11], [46, -5], [62, -1.4], [80, -1]], [[30, -14], [54, -11], [74, -6], [96, -7]], [[30, -15], [52, -14], [70, -11], [86, -12]]];
// たたんだ つばさ。羽は 長さが そろわず、2・3本 ぬけて いる
const JIT = [0, -3, 2, -5, 1, -2, 4, -1];
export function shiroWing(K, o = {}) {
  const J = (i) => JIT[i % 8]; if (o.far) { for (const [x, y] of [[66, 2], [60, -3]]) blade(K, [20, 0], [x, y], 3.2, SK, { bias: -0.2, sag: 0.03 }); return; }
  [[71, 7], [66, 3], [55, -2.4], [48, -4.6]].forEach(([x, y], i) => blade(K, [10, 5 - i * 1.6], [x + J(i), y], 3.3, i % 2 ? SK : WS, { tip: i === 1 ? P : null, tipAt: 0.86, sag: -0.04, cast: i % 2 }));
  [[52, 13], [48, 8], [38, 1], [32, -3]].forEach(([x, y], i) => blade(K, [6, 9 - i * 2.8], [x + J(i + 3), y], 3.6, i % 2 ? T : WS, { sag: -0.06, cast: i % 2 }));
  [[35, 15], [33, 9.4], [25, 0.6], [20, -4]].forEach(([x, y], i) => blade(K, [0, 10 - i * 3.2], [x + J(i + 5), y], 3.6, i % 2 ? W : WS, { sag: -0.06 }));
  const id = K.poly([[-9, 0], [-6, -8], [3, -10.6], [13, -8.4], [20, -2], [19, 6], [12, 12], [3, 13], [-5, 9]], W, { ol: 'none', cast: false, sph: [4, -7, 42, 32] }, 4); thin(K, id, 9, 2.4, 6.4, 3.6, 0.2);
  for (const [x, n] of [[15, 4], [6.4, 4], [-0.6, 4]]) for (let i = 0; i < n; i++) { if (x === 15 && i === 2) continue; const y = mix(-7, 10, i / (n - 1)) * (x < 2 ? 0.86 : 1); blade(K, [x - 6, y * 0.86], [x + 7 + J(i + x) * 0.3, y + 0.8 + J(i) * 0.2], 3, i === 1 ? WS : W, { sag: -0.05, cast: true }); }
}
// 半分 開いた つばさ（11-3）: 長い 羽の 間に すきまが ある
export function shiroSpread(K, R0, a, len, d, o = {}) { const b = o.far ? -0.24 : 0, P1 = (p, an, l) => [p[0] + cos(an) * l * d, p[1] + sin(an) * l], E = P1(R0, a - 0.3, len * 0.34), Q = P1(E, a + 0.5, len * 0.32); for (let i = 9; i >= 0; i--) { if (i === 3 || i === 7) continue; const u = i / 9, p = u < 0.5 ? [mix(Q[0], E[0], u * 2), mix(Q[1], E[1], u * 2)] : [mix(E[0], R0[0], u * 2 - 1), mix(E[1], R0[1], u * 2 - 1)], an = mix(a + 0.7, a + 1.5, u); blade(K, p, P1(p, an, len * mix(0.62, 0.42, u) + JIT[i % 8]), len * 0.046, i % 2 ? SK : WS, { bias: b, sag: -0.05 * d, cast: i % 2 }); }
  for (let i = 8; i >= 0; i--) { const u = i / 8, p = u < 0.5 ? [mix(Q[0], E[0], u * 2), mix(Q[1], E[1], u * 2)] : [mix(E[0], R0[0], u * 2 - 1), mix(E[1], R0[1], u * 2 - 1)]; blade(K, p, P1(p, mix(a + 0.6, a + 1.46, u), len * 0.26), len * 0.05, i % 3 ? W : T, { bias: b, sag: -0.05 * d }); } K.tube([R0, E, Q], [len * 0.07, len * 0.06, len * 0.03], o.far ? WS : W, { bias: b }); }

// くちばしの 枝: 白い 皮（old … 少し かわいて 灰色）
export const twig18 = (K, x, y, a, l = 34, m = null) => { const Q = K.sub(x, y, a), M = m || so(['#8a8c80', '#b2b5a6', '#d4d7c8', '#eceee2', '#fbfcf4', '#ffffff'], '#4a4a44'); Q.tube([[-l * 0.5, 0.8], [-l * 0.16, -0.5], [l * 0.2, 0.3], [l * 0.5, -0.3]], [0.5, 1, 1.15, 1.1], M, { cast: false }); Q.tube([[-l * 0.16, -0.5], [-l * 0.3, -2.6], [-l * 0.36, -4]], [0.6, 0.45, 0.2], M, { cast: false }); for (let i = 0; i < 5; i++) Q.crease([[(-0.34 + i * 0.17) * l, -0.8], [(-0.33 + i * 0.17) * l, 0.8]], 0.5, -0.4); Q.dot(l * 0.5, -0.3, 0.7, 0.9, '#d4e09c'); };
const BODY = [[-36, -4], [-35, 6], [-27, 15], [-6, 19], [18, 18], [34, 10], [40, 0], [31, -9], [10, -16], [-12, -19], [-29, -14]];
// pose: sit・okosu・hane・oku・low。S { w 息, shut, lid, look, eda, soto }
export const NECKS = {
  sit: [[[-22, -26], [-37, -31], [-42, -42], [-34, -51], [-30, -54]], [-33, -57, -0.16]], me: [[[-22, -26], [-37, -33], [-42, -46], [-37, -58], [-33, -64]], [-36, -67, -0.1]], soto: [[[-22, -26], [-36, -34], [-40, -49], [-36, -63], [-34, -71]], [-38, -75, 0.1]],
  oku: [[[-22, -26], [-39, -33], [-52, -32.6], [-59.6, -27.6], [-62.4, -21]], [-65, -18, -0.7]], low: [[[-22, -22], [-37, -25], [-44, -33], [-38, -42], [-34, -46]], [-37, -49, -0.1]], okosu: [[[-24, -40], [-38, -50], [-43, -66], [-38, -80], [-35, -87]], [-39, -91, 0.02]],
};
export function shiroSit(K, S = {}) {
  const p = S.pose || 'sit', up = p === 'okosu' || p === 'hane', b = (S.w || 0) * 0.4, lift = up ? -15 : p === 'low' ? 3 : 0, [N, H0] = NECKS[p === 'hane' ? 'okosu' : p], H = S.head || H0, Q = K.sub(2, -20 + lift + b * 0.4, up ? 0.2 : 0);
  if (!S.noTail) TAILS.forEach((l, i) => plume(K, l.map(([x, y], k) => [x, y + (k > 1 ? sin(i * 2 + b) * 0.4 : 0)]), [T, P, SK, WS][i], 1.9)); if (p === 'hane') shiroSpread(K, [-12, -48], -0.9, 72, 1, { far: 1 }); else shiroWing(Q.sub(-14, -8, -0.02, 1.02), { far: 1 });
  if (up) { leg(K, [6, -16], [9, 0], { side: 1, far: 1, tw: 6 }); leg(K, [-6, -16], [-7, 0], { side: 1, tw: 6 }); }
  const pts = shape(Q.F.all(BODY), 6), c = Q.F([-8, -4]), id = Q.cv.part({ ol: 'line' }); Q.cv.poly(tufted(pts, (x, y, nx, ny) => (ny > 0.2 ? 1.5 : 0.5), 3.4), W, { n: 'sphere', sph: [c[0], c[1], 40 * K.s, 23 * K.s] });
  thin(Q, id, -21, 7, 7, 4.6, 0.3); thin(Q, id, 22, 11, 6, 3.4, -0.2); fur(Q.cv, id, [[-30, 0, 1.3], [-26, 9, 0.9], [-14, 12, 0.6], [-4, 14, 0.3], [8, 14, 0.1], [-28, -8, 1.5], [-16, 0, 1.1], [-20, -10, 1.4], [30, 4, -0.3]].map(([x, y, a]) => [...Q.F([x, y]), a + Q.F.rot, 3 * K.s]), 0.26);
  if (S.neckOff) { shiroWing(Q.sub(-13, -6, 0.02, 1.08)); return; }
  shiroNeck(K, (S.neck || N).map(([x, y], i) => [x, y + b * (i / 3)])); const Kh = K.sub(H[0], H[1] + b, H[2], 1.12); if (!S.noHead) { if (S.eda && p !== 'oku') twig18(K, H[0] - 22, H[1] + b + 1.6, 0.16); shiroHead(Kh, S); }
  if (p === 'hane') shiroSpread(K, [-14, -46], -0.62, 78, 1); else shiroWing(Q.sub(-13, -6, 0.02, 1.08));
}

// ── 前・後ろ（すわる。原点は 底の まん中）
const both = (P) => [...P, ...P.slice(1, -1).reverse().map(([x, ...q]) => [-x, ...q])];
const HF = [[0, -6], [4.6, -4.8], [7.6, -0.4], [6.6, 4], [3, 6.2], [0, 6.8]];
const crest = (K, w) => [[-2.2, 7.4], [-1.5, 10.4], [-0.9, 5]].forEach(([a, l]) => K.tube([[cos(a) * 2, -4.4], [cos(a) * l * 0.6, -4.4 + sin(a) * l * 0.6], [cos(a + w * 0.03) * l, -4.4 + sin(a) * l + 0.6]], [0.4, 1.1, 0.3], G, { cast: false }));
export function shiroHeadFront(K, S = {}) {
  crest(K, S.w || 0); K.poly(both(HF), W, { sph: [-0.6, -0.6, 8.6, 7.8] });
  for (const d of [-1, 1]) { K.ball(d * 3.7, 0, 3.6, 2.8, DOWN, { ol: 'none', cast: false }); K.eye(d * 3.7, -0.3, 3, 2.5, { side: d, iris: IRIS, lid: S.lid ?? 0.3, tilt: -0.24, pr: 0.5, ir: 0.72, shut: S.shut ? 1 : 0, look: S.look || [-d * 0.2, 0], rim: '#3a3e48', bold: true }); K.tube([[d * 1.8, -4], [d * 4.6, -3.7], [d * 7.4, 0]], [0.3, 0.9, 0.2], T, { ol: 'soft', cast: false }); }
  const b = K.poly([[-2.1, -0.6], [0, -1.7], [2.1, -0.6], [2.4, 2.4], [1.8, 5], [0, 6], [-1.8, 5], [-2.4, 2.4]], B, { cast: false }); K.crease([[0, -1], [0, 3.4]], 0.4, 0.3, [b]);
}
export function shiroHeadBack(K, S = {}) { K.poly(both(HF), W, { sph: [-0.6, -0.6, 8.6, 7.8] }); for (const d of [-1, 1]) K.tube([[d * 6.2, -1], [d * 4.4, 1.4], [d * 2, 5]], [0.3, 0.8, 0.2], T, { ol: 'soft', cast: false }); crest(K, S.w || 0); }
const HILL = [[-39, -10], [-37, -26], [-27, -39], [-13, -46], [13, -46], [27, -39], [37, -26], [39, -10], [28, 1], [0, 3], [-28, 1]], wingF = (K, d, x, y, a, s) => kit(K.cv, at(...K.F([d * x, y]), a + K.F.rot, K.s * s, d));
const mound = (K, m = W) => { const pts = shape(K.F.all(HILL), 6), c = K.F([-6, -26]), id = K.cv.part({ ol: 'line' }); K.cv.poly(tufted(pts, (x, y, nx, ny) => (ny > 0.1 ? 1.4 : 0.4), 3.4), m, { n: 'sphere', sph: [c[0], c[1], 42 * K.s, 32 * K.s] }); return id; };
const HY = { sit: -72, me: -78, soto: -84, oku: -46, low: -62, okosu: -98 };
export function shiroFront(K, S = {}) {
  const p = S.pose || 'sit', up = p === 'okosu' || p === 'hane', w = (S.w || 0) * 0.3, G0 = K.sub(0, up ? -15 : p === 'low' ? 2 : 0), hy = (HY[p === 'hane' ? 'okosu' : p]) + w + (up ? 15 : 0);
  if (up) for (const d of [-1, 1]) leg(K, [d * 9, -16], [d * 9.4, 0], { tw: 6 }); [[-1, 58, 0], [1, 58, 2], [-1, 44, 1], [1, 44, 3]].forEach(([d, x, i]) => plume(G0, [[d * 6, -12], [d * x * 0.5, -8], [d * x * 0.8, -3], [d * x, -1 + (up ? 13 : 0)]], [T, P, SK, WS][i], 1.9)); if (p === 'hane') for (const d of [-1, 1]) shiroSpread(G0, [d * 22, -36], -0.5, 76, d);
  const id = mound(G0); if (p !== 'hane') for (const d of [-1, 1]) shiroWing(wingF(G0, d, 27, -32, 1.2, 0.62));
  for (const [y, n, h] of [[-6, 6, 24], [-13, 6, 25], [-20, 5, 21]]) for (let i = 0; i < n; i++) { if ((i * 3 + y) % 7 === 0) continue; const x = mix(-h, h, i / (n - 1)) * 0.8; blade(G0, [x * 0.94, y - 9], [x, y + 3 + JIT[(i + n) % 8] * 0.3], 4, i % 3 ? W : WS, { cast: true }); } thin(G0, id, 9, -9, 7, 4, 0.1);
  const L = p === 'oku'; shiroNeck(G0, L ? [[0, -36], [0, -40], [0, -44]] : [[0, -30], [w, -44], [w * 1.4, mix(-44, hy, 0.6)], [w, hy + 4]], 15, 4.6); shiroHeadFront(G0.sub(w, hy, 0, 1.12), S); if (S.eda && !L) twig18(G0, w, hy + 6.4, 0.06);
}
// 後ろから 見た、たたんだ つばさ: 体の わきに そって 3段。先は 腰の 方へ 寄り、地面より 下へは 出ない
const backWing = (K, d) => {
  for (let i = 0; i < 5; i++) blade(K, [d * (32 - i * 3), -24], [d * (31 - i * 5), -1.6 - i * 0.5 + JIT[i] * 0.3], 3.7, i % 2 ? SK : WS, { cast: true, sag: 0.05 * d });
  for (let i = 0; i < 5; i++) blade(K, [d * (31 - i * 3), -31], [d * (35 - i * 5), -11.5 + JIT[i + 2] * 0.4], 3.8, i % 3 === 1 ? T : i % 2 ? W : WS, { cast: true, sag: 0.04 * d });
  for (let i = 0; i < 4; i++) blade(K, [d * (26 - i * 3.4), -39 - i], [d * (32.6 - i * 5), -22 - i * 0.6 + JIT[i + 4] * 0.4], 3.8, i % 2 ? WS : W, { cast: true });
};
export function shiroBack(K, S = {}) {
  const p = S.pose || 'sit', up = p === 'okosu' || p === 'hane', w = (S.w || 0) * 0.3, G0 = K.sub(0, up ? -15 : p === 'low' ? 2 : 0), hy = HY[p === 'hane' ? 'okosu' : p] + w + (up ? 15 : 0);
  if (up) for (const d of [-1, 1]) leg(K, [d * 9, -16], [d * 9.4, 0], { tw: 6 }); if (p === 'hane') for (const d of [-1, 1]) shiroSpread(G0, [d * 20, -36], -0.5, 76, d);
  if (p !== 'oku') { shiroNeck(G0, [[0, -30], [0, -46], [w, mix(-46, hy, 0.6)], [w, hy + 4]], 15, 4.6); if (p === 'soto' || S.out) { shiroHead(kit(G0.cv, at(...G0.F([w + 2, hy - 1]), G0.F.rot - 0.2, G0.s * 1.12, -1)), S); } else shiroHeadBack(G0.sub(w, hy, 0, 1.12), S); }
  mound(G0); if (p !== 'hane') for (const d of [-1, 1]) backWing(G0, d); for (const [y, n, h] of [[-17, 3, 8], [-23, 4, 13], [-29, 5, 17], [-35, 4, 13]]) for (let i = 0; i < n; i++) { const x = mix(-h, h, i / (n - 1)); blade(G0, [x * 0.9, y - 8], [x, y + 4 + JIT[(i + n) % 8] * 0.3], 3.8, i % 3 ? W : T, { cast: true }); }
  [[-1, 40, 0], [1, 40, 2], [-1, 16, 1], [1, 18, 3]].forEach(([d, x, i]) => plume(G0, [[d * 4, -14], [d * x * 0.4, -7], [d * x * 0.72, 0], [d * x, 5 + (up ? 12 : 0)]], [T, P, SK, WS][i], 2));
}
export { at, kit };
