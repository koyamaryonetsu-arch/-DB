// 第5部: 首長の 部品の 絵（第150回）。体・もも・すね・くび・しっぽ・頭（4つの 顔）を べつべつに かいて、c15-dino.js が つないで 歩かせる
//   1ドット = 大きさ 1 の 時の せかいの 1ドット（1マス = 16）。左むき。光は ひだりうえ
//   くび・しっぽは まっすぐ よこに かく（左の はしが ねもと、上が せなか）→ つなぐ 時に まげる
//   うらの はたらき手（hero-worker.js の { dino: { kind, part, half } }）で かく。kind 'scene' … 立って いる 物（c15-scene-parts.js）
import { MonCanvas, thicken, M6, at, mix } from './mon-fine-kit.js';
import { hash2 } from '../../shared/rng.js';
import { kit } from './c15-buddy-art.js';
import { SCENE_PARTS } from './c15-scene-parts.js';
import { KING_PARTS } from './c15d-king-parts.js'; // 第154回 第4幕（大あごの王）

const R = (i, s) => hash2(i, s, 150), TH = [-0.5, -0.16, 0.2, 0.58, 0.9], so = (r, l) => M6(r, l, TH), LINE = '#17323c';
export const SKIN = so(['#24606c', '#327a82', '#439490', '#4c9e98', '#66b4a8', '#92d0be'], '#1c444e'), SPOT = so(['#1e525e', '#266470', '#2e727c', '#357c84', '#408a90', '#5ca4a4'], '#1a3c46');
const BELLY = so(['#a8806c', '#c49c80', '#e0bc98', '#f0d4ae', '#fae6c6', '#fff6e0'], '#6e4c40'), CORAL = so(['#a03c30', '#c85440', '#ec7450', '#ff9c74', '#ffc8a4', '#fff0dc'], '#5c2018'), NAIL = so(['#a08c78', '#c8b49c', '#e8dcc4', '#fbf4e2', '#ffffff', '#ffffff'], '#5c4c40');
const MOSS = so(['#24602e', '#327a34', '#469a3e', '#62b44c', '#90d068', '#c8f098'], '#1c4428'), LEAFD = so(['#1f5c42', '#2f7c50', '#4aa45a', '#76c866', '#b0ea88', '#eaffc4'], '#143e30');
const FLW = [so(['#b04870', '#d8648c', '#f48cac', '#ffb4c8', '#ffd8e2', '#ffffff'], '#6a2444'), so(['#b8b4c4', '#dcd8e4', '#f8f6fa', '#ffffff', '#ffffff', '#ffffff'], '#6a6478'), so(['#c0802c', '#e8a63c', '#ffcc58', '#ffe28c', '#fff4c4', '#ffffff'], '#6e4414')];
const MAW = M6(['#5a1830', '#7a2440', '#a03a52', '#c85a6a', '#e88890', '#ffc0c0'], '#3a0c20');
const kOf = (cv) => kit(cv, at(0, 0, 0, 1)), clip = (K, id, l, m, o = {}, n = 5) => K.poly(l, m, { ol: 'none', clip: id, cast: false, ...o }, n);
export const spots = (K, id, l, m = SPOT) => { for (const [x, y, r, q = 0.78] of l) K.ball(x, y, r, r * q, m, { ol: 'none', clip: id, cast: false, bulge: 0.3, rot: (R(Math.round(x + 200), Math.round(y + 90)) - 0.5) * 0.9 }); };
const flower = (K, x, y, r, m) => { for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 - 1.57; K.ball(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.86, r * 0.72, r * 0.62, m, { ol: 'soft', cast: false }); } K.dot(x, y, r * 0.52, r * 0.46, m === FLW[2] ? '#c06a28' : '#ffd24c'); };

// ───── 体 ─────
function body(cv) {
  const K = kOf(cv);
  const id = K.poly([[-88, -20], [-74, -30], [-52, -37], [-22, -43], [10, -44], [42, -39], [66, -30], [84, -20], [88, -8], [80, 6], [62, 22], [36, 34], [4, 38], [-30, 36], [-58, 26], [-76, 8], [-86, -6]], SKIN, { sph: [-14, -12, 104, 60] }, 6);
  clip(K, id, [[-92, 8], [-70, 16], [-40, 22], [0, 24], [38, 20], [70, 8], [96, -4], [92, 50], [-92, 50]], BELLY, { bias: -0.04 });
  clip(K, id, [[-92, 22], [-50, 32], [0, 33], [46, 30], [90, 14], [90, 60], [-92, 60]], BELLY, { bias: -0.32 });
  spots(K, id, [[-52, -26, 9], [-28, -32, 10, 0.6], [0, -30, 11, 0.6], [30, -28, 10, 0.7], [54, -20, 9], [-62, -6, 7], [-40, -10, 9], [-12, -14, 10], [16, -8, 10], [42, -6, 7], [-24, 6, 5], [4, 8, 5], [30, 10, 5], [66, -2, 5], [-76, -16, 5], [-52, 10, 4], [54, 12, 4], [20, -20, 5], [-20, -20, 4]]);
  for (const l of [[[-34, 12], [-24, 15], [-14, 13]], [[-2, 16], [10, 18], [22, 15]], [[-46, -2], [-42, 4], [-42, 10]], [[34, 2], [38, 8], [36, 14]]]) K.crease(l, 0.9, -0.3, [id]);
  for (let i = 0; i < 6; i++) K.crease([[-40 + i * 16, 27], [-39 + i * 16, 33]], 0.7, -0.24, [id]);
  // せなかの こけと 花（小さな 野原を せおう）
  K.part({ cast: true }); const mo = K.cv.cur; for (let i = 0; i < 22; i++) { const x = -56 + i * 5.2, y = -36.4 - Math.sin((i + 2) / 25 * Math.PI) * 9.4; K.cv.ell(x, y, 5 + R(i, 3) * 1.8, 3.4 + R(i, 4) * 1.6, MOSS, { bulge: 0.8 }); }
  for (let i = 0; i < 15; i++) { const x = -53 + i * 7.4, y = -32.6 - Math.sin((i + 1.4) / 17 * Math.PI) * 9; K.poly([[x - 2.6, y - 2], [x + 2.6, y - 2], [x + 1.4, y + 2.6 + R(i, 7) * 4], [x - 1, y + 2 + R(i, 8) * 2.6]], MOSS, { ol: 'soft', cast: false, bias: -0.08 }, 3); }
  for (let i = 0; i < 9; i++) { const x = -50 + i * 12 + R(i, 9) * 5, y = -40 - Math.sin((x + 62) / 120 * Math.PI) * 8.4; K.lock([x, y], [x + 1, y - 3], [x + (R(i, 11) - 0.5) * 9, y - 6 - R(i, 10) * 3], 1.4, LEAFD); }
  void mo; for (const [x, y, r, m] of [[-42, -46, 3.4, 0], [-20, -52, 4, 1], [-27, -49, 2.4, 2], [-8, -51.6, 3.2, 0], [22, -49, 3.4, 2], [38, -43.6, 2.6, 0]]) flower(K, x, y, r, FLW[m]);
}
// ───── 足（もも・すねと 足）。原点は 上の 関節 ─────
const thigh = (hind) => (cv) => {
  const K = kOf(cv), w = hind ? 27 : 23, id = K.poly([[-w * 0.86, -24], [-w * 0.3, -30], [w * 0.4, -29], [w * 0.92, -18], [w * 0.9, 4], [w * 0.66, 26], [w * 0.52, 46], [w * 0.34, 57], [0, 60], [-w * 0.36, 57], [-w * 0.52, 46], [-w * 0.72, 24], [-w * 1, 0]], SKIN, { sph: [-4, 2, 34, 52] }, 6);
  spots(K, id, [[-9, -6, 6], [8, 4, 6.6], [-5, 18, 5], [9, 26, 4], [-9, 36, 4], [2, -20, 6]]); K.crease([[-w * 0.4, 44], [0, 46.6], [w * 0.4, 44]], 0.8, -0.24, [id]);
};
function shin(cv) {
  const K = kOf(cv), id = K.poly([[-13.6, -9], [0, -14], [13.6, -9], [12.4, 8], [11, 24], [12.4, 38], [15, 48], [12, 51], [-15, 51], [-18, 48], [-15, 37], [-12.4, 22], [-13, 6]], SKIN, { sph: [-3, -4, 22, 66], bias: -0.05 }, 5);
  spots(K, id, [[-6, 4, 4], [5, 14, 4.4], [-5, 26, 3.4], [6, 34, 3.6]]); for (const y of [20, 29, 37]) K.crease([[-9, y], [-2, y + 1.6], [5, y]], 0.7, -0.22, [id]);
  for (const [x, r] of [[-13.6, 4.4], [-5.4, 4.8], [3, 4.4]]) K.ball(x, 48, r, 3.6, NAIL, { cast: false });
}
// ───── くび（x 0 … ねもと、128 … 頭の つけね）・しっぽ（x 0 … ねもと、150 … 先）─────
function neck(cv) {
  const K = kOf(cv), n = 24, w = (u) => mix(23, 9.4, 1 - (1 - u) ** 1.6), up = [], dn = []; for (let i = 0; i <= n; i++) { const u = i / n; up.push([u * 132 - 2, -w(u)]); dn.push([u * 132 - 2, w(u) * 0.94]); }
  for (let i = 0; i < 17; i++) { const u = 0.1 + i * 0.053, x = u * 132, y = -w(u); K.poly([[x - 5, y + 3], [x - 3.4, y - 3], [x + 2.6, y - 6.4], [x + 4.4, y - 2], [x + 4.6, y + 3]], CORAL, { cast: false }, 3); }
  const id = K.poly([...up, ...dn.reverse()], SKIN, { sph: [54, -8, 96, 26] }, 0); clip(K, id, [[-6, 12], [20, 10], [60, 6.4], [100, 3.6], [140, 2.4], [140, 30], [-6, 34]], BELLY); clip(K, id, [[-6, 18], [30, 15], [70, 10], [140, 6.6], [140, 30], [-6, 34]], BELLY, { bias: -0.24 });
  spots(K, id, [[16, -9, 7], [34, -5, 6], [30, -15, 4], [50, -9, 6], [66, -4, 4.4], [72, -10, 4.4], [88, -5, 4], [100, -8, 3.4], [114, -4, 3], [18, 4, 4], [48, 2, 3.4], [84, 1, 2.4]]);
  for (let i = 0; i < 9; i++) { const x = 14 + i * 12.6; K.crease([[x, w(x / 132) * 0.5], [x + 1.4, w(x / 132) * 0.8]], 0.6, -0.24, [id]); }
}
function tail(cv) {
  const K = kOf(cv), n = 26, w = (u) => mix(17, 1.8, 1 - (1 - u) ** 1.3) - 3 * Math.max(0, 1 - u * 6) ** 2, up = [], dn = []; for (let i = 0; i <= n; i++) { const u = i / n; up.push([u * 140 - 2, -w(u)]); dn.push([u * 140 - 2, w(u) * 0.9]); }
  for (const [a, b, r] of [[-0.5, 13, 3.4], [0.4, 14, 3.4], [0, 17, 3.6]]) { const T = K.sub(136, 0, a); T.poly([[0, -1.6], [b * 0.5, -r], [b, 0], [b * 0.5, r], [0, 1.6]], CORAL, { cast: false }, 4); }
  const id = K.poly([...up, ...dn.reverse()], SKIN, { sph: [40, -8, 110, 24] }, 0); clip(K, id, [[-6, 9], [20, 7], [60, 4], [100, 2.4], [140, 1], [140, 30], [-6, 34]], BELLY); spots(K, id, [[12, -9, 7], [30, -5, 6], [44, -10, 4.4], [56, -4, 5], [74, -5, 4], [90, -2, 3], [106, -2, 2.4], [24, 3, 3.4], [122, -1, 1.8]]);
}
// ───── 頭（原点 … くびの つけね。左むき）─────
const head = (mode) => (cv) => longHead(kOf(cv), mode);
export function longHead(K, mode = '') { // K … kit。第159回から c17c-npc-art.js（砂浜に 下ろした 頭）も つかう
  const chew = mode === 'chew', op = mode === 'leaf' ? 2.4 : chew ? 0.8 : 0;
  K.tube([[-9, -11], [-13, -18], [-9.6, -25], [-2.6, -25.6], [-0.4, -20], [-4.6, -17.6]], [4, 3.8, 3.6, 3.2, 2.8, 2.2], CORAL);
  if (op) K.poly([[-40, 5], [-22, 7], [-8, 8], [-14, 11 + op], [-30, 10 + op * 1.4], [-40, 8 + op]], MAW, { cast: false });
  K.poly([[-40, 6 + op], [-30, 9 + op * 1.2], [-16, 11 + op], [-2, 9], [2, 4], [-12, 5 + op], [-28, 5.6 + op], [-39, 4.4 + op * 0.8]], BELLY, {}, 4);
  if (mode === 'leaf' || chew) { for (const [x, y, a, L] of mode === 'leaf' ? [[-38, 7, -2.1, 16], [-39, 8, -2.7, 14], [-37, 9, -1.5, 12]] : [[-39, 7, -2.4, 8]]) { const T = K.sub(x, y, a); T.poly([[0, 0], [L * 0.24, -L * 0.36], [0.6, -L], [-L * 0.24, -L * 0.4]], LEAFD, { cast: false }); } }
  const id = K.poly([[-43, 3], [-42, -2.6], [-34, -5.4], [-25, -8], [-19, -13.6], [-9, -15.6], [2, -12.6], [9, -6], [9, 5], [2, 9.4], [-10, 8.4], [-24, 6.6], [-38, 5.8]], SKIN, { sph: [-14, -3, 30, 17] }, 5);
  clip(K, id, [[-46, 1.6], [-32, 2.4], [-18, 4], [-6, 6], [6, 8], [12, 6], [8, 16], [-46, 14]], BELLY); spots(K, id, [[1, -7, 3], [4, 0.6, 2.4], [-6, -12, 2.2], [-31, -3, 1.6], [-2, 3, 1.6]]);
  K.dot(-38.6, -1.4, 1.2, 0.8, LINE); K.ink([[-42, 3.4], [-34, 4.4], [-24, 5], [-14, 6.4], [-8, 4.6]], 2, LINE);
  if (mode === 'shut') K.ink([[-18.6, -4.6], [-14, -2.4], [-9.4, -4.6]], 3, LINE); else { K.ball(-14, -4.6, 6.6, 6.8, CORAL, { ol: 'soft', cast: false, bias: 0.1 }); K.eye(-14, -4.4, 10.6, 11.4, { side: 1, iris: ['#3a1c14', '#8a4a24', '#f0b060'], lid: 0.12, tilt: -0.04, pr: 0.6, ir: 0.96, look: [-0.12, 0.04], bold: true, rim: LINE }); for (const [a, b] of [[-0.4, 10], [0.1, 10.4]]) { const T = K.sub(-8.6, -7, a + 0.9); T.ink([[0, 0], [0, -b * 0.36]], 2, LINE, 0); } }
  K.glow(-6, 1.6, 4, 2.4, '#ff8a7a', 0.4);
}

// わく: w・h（ドット）、x・y … 原点。fade … つなぎ目を うすく きえさせる（t 上・l 左・r 右の [すける 所, 見える 所]）
const P = (w, h, x, y, paint, fade) => ({ w, h, x, y, paint, fade }), HF = { r: [9.6, 1] };
export const DINO_PARTS = {
  longneck: {
    body: P(190, 110, 96, 64, body), thighF: P(58, 102, 29, 33, thigh(0), { t: [-30, -4] }), thighH: P(66, 102, 33, 33, thigh(1), { t: [-30, -4] }), shin: P(42, 70, 23, 16, shin, { t: [-10, 15] }),
    neck: P(138, 60, 4, 32, neck, { l: [-2, 28] }), tail: P(162, 48, 4, 24, tail, { l: [-2, 24] }),
    head: P(76, 58, 60, 34, head(''), HF), head_shut: P(76, 58, 60, 34, head('shut'), HF), head_leaf: P(76, 58, 60, 34, head('leaf'), HF), head_chew: P(76, 58, 60, 34, head('chew'), HF),
  },
  king: KING_PARTS,
  scene: SCENE_PARTS,
};
export const CUT = { half: 2, full: 4 }; // 1ドットの 画素
export function paintDinoPart({ kind, part, half = false }) {
  const D = DINO_PARTS[kind][part], cv = new MonCanvas(D.w, D.h, D.h - D.y);
  cv.move(D.x - D.w / 2); if (D.z) cv.zoom(D.z, 0, 0); D.paint(cv);
  const m = thicken(cv.finish({ cast: 0.7 }));
  if (D.fade) { const { t, l, r } = D.fade, q = (a, v) => { const k = Math.max(0, Math.min(1, (v - a[0]) / (a[1] - a[0]))); return k * k * (3 - 2 * k); }; for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const X = x / 4 - D.x, Y = y / 4 - D.y; m.rgba[(y * m.w + x) * 4 + 3] *= (t ? q(t, Y) : 1) * (l ? q(l, X) : 1) * (r ? q(r, X) : 1); } }
  if (!half) return { w: m.w, h: m.h, res: 4, rgba: m.rgba };
  const w = m.w >> 1, h = m.h >> 1, o = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let r = 0, g = 0, b = 0, a = 0; for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const k = ((y * 2 + j) * m.w + x * 2 + i) * 4, q = m.rgba[k + 3]; r += m.rgba[k] * q; g += m.rgba[k + 1] * q; b += m.rgba[k + 2] * q; a += q; } const k = (y * w + x) * 4; if (a) { o[k] = r / a; o[k + 1] = g / a; o[k + 2] = b / a; o[k + 3] = a / 4; } }
  return { w, h, res: 2, rgba: o };
}

