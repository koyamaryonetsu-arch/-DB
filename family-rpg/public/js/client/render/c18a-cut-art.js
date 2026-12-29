// 第6部 第1章 第1幕の 大写し（画面 いっぱいの 絵）※ ネタバレ注意。どれも (W, H) → { base, tick(g, 秒) }（頂上の 鳥の 絵 c18-birds.js と おなじ 約束）
//   nest からの 巣と 羽 1枚・map 地図の 東の はしの 丸い しみ・seam 布の ぬい目・nade オルカの 手が ぬい目を なでる（右から 左へ → 止まる → 少し もどる → もう一度）
//   knot 裏の 結び目を 押さえる・case 針の ケースを 開けた 所（太い 針 3本）・sew 羽を ぬう ハルカの 手元・sewstop その 手が 止まる・eyes 振り向いた ハルカの 目に 火が 映る
//   短い ほうの 辺が 100たんい、まん中が 原点。大事な 物は まん中の 90たんいに 入れる（たて長でも よこ長でも 切れない）
import { MonCanvas, M6, at } from './mon-fine-kit.js';
import { kit } from './paint-kit.js';
import { makeCanvas } from './pixel.js';
import { backStitch, SAILC } from './c18a-stitch.js';
import { harukaFace } from './c18a-face-art.js';

const so = (r, l) => M6(r, l, [-0.48, -0.16, 0.18, 0.54, 0.88]), TAU = Math.PI * 2, { sin, cos, min, max } = Math;
const mix = (a, b, t) => a + (b - a) * t, cl = (v, a = 0, b = 1) => max(a, min(b, v)), sm = (a, b, v) => { const u = cl((v - a) / (b - a)); return u * u * (3 - 2 * u); }, rnd = (i, s = 0) => { const v = sin(i * 127.1 + s * 311.7 + 1.7) * 43758.5453; return v - Math.floor(v); };
const OLD = so(['#7e4836', '#a06448', '#c4865c', '#dca67a', '#f0c89e', '#ffe6c8'], '#442420'), TROU = so(['#1e1a20', '#2c2628', '#3e3430', '#54463c', '#6e5e4e', '#94826c'], '#140f16'), OLDN = so(['#b07c68', '#cc9c84', '#e2bca2', '#f0d6c0', '#fbeadc', '#ffffff'], '#6a3c30'), YOUNG = so(['#8a4a34', '#ac6444', '#cc845a', '#e2a274', '#f2c094', '#ffe0bc'], '#4c2420'), YNAIL = so(['#a8664c', '#c88a6c', '#e4b092', '#f4ccb0', '#fde2cc', '#ffffff'], '#5c3024');
const BRN = so(['#33221c', '#4a3226', '#644632', '#7e5c40', '#9c785a', '#c09c7c'], '#1e1412'), APR = so(['#8c8a90', '#b0aeae', '#d2cfc8', '#e8e6de', '#f8f7f0', '#ffffff'], '#48444e'), THR = so(['#22364e', '#304c6a', '#426488', '#5c80a2', '#86a6c0', '#bcd2de'], '#16233a'), IRON = so(['#30343e', '#4c525e', '#747c88', '#a4acb4', '#d4dadc', '#ffffff'], '#1c1e28'), WOOD = so(['#3c241a', '#573624', '#785034', '#98694a', '#ba8c66', '#dcb890'], '#22130f'), FELT = so(['#241e2c', '#322a3a', '#43394a', '#564a5c', '#6e6074', '#8e8094'], '#17131d');
const RED = so(['#782c30', '#9c3c38', '#c05444', '#d87454', '#eca078', '#ffd0ac'], '#421a24'), SAIL = so(['#746c60', '#928a78', '#b2a890', '#cec4a8', '#e8dfc6', '#fbf6e4'], '#3a343a'), IND = so(['#1f2838', '#28344a', '#36465e', '#4a5e76', '#688096', '#9cb4c0'], '#141826'), BAND = so(['#a09890', '#beb6a8', '#d8d2c2', '#ece8da', '#fbf8ee', '#ffffff'], '#544c4c'), GLOVE = so(['#38281f', '#503a2a', '#6c5038', '#8a6a4a', '#ac8c66', '#d4b890'], '#20151a'), RIB = so(['#343a46', '#4a525e', '#666f7a', '#8a939a', '#b8c0c2', '#e8ecea'], '#20232e');
const MOSS = so(['#1f3a2a', '#2c5236', '#3f6e42', '#5a8c50', '#84ae68', '#bcd494'], '#14261e'), TWIG = so(['#3a2a22', '#54402f', '#745a42', '#967858', '#b89c78', '#dcc8a4'], '#211714'), METAL = so(['#2c4044', '#3e585a', '#567472', '#74948c', '#9cb8aa', '#d0e0d0'], '#1a282c'), FEA = so(['#8b9bac', '#b3c0cc', '#d6dfe5', '#edf2f4', '#ffffff', '#ffffff'], '#3b465c'), PAPER = so(['#8c744e', '#b09668', '#d0b888', '#e4d0a4', '#f2e4c4', '#fff8e4'], '#4a3822');

// ───── わく ─────  U … 1たんいの ドット。fine(大きさ[たんい], かく) … 透明の 1まい（原点は まん中）
const SU = 4;
function frame(W, H) { const s = min(W, H), w = min(W / s, 2.4) * 100, h = min(H / s, 2.4) * 100; return { w, h, x0: -w / 2, x1: w / 2, y0: -h / 2, y1: h / 2, tall: H > W, wide: W >= H }; }
function fine(w, h, fn, cast = 0.7) { const cv = new MonCanvas(Math.ceil(w / 2) * 2, Math.ceil(h / 2) * 2, Math.ceil(h / 2)), m = (fn(kit(cv, at(0, 0, 0, 1))), cv.finish({ cast })), c = makeCanvas(m.w, m.h); c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(m.rgba.buffer, m.rgba.byteOffset, m.rgba.length), m.w, m.h), 0, 0); c.u = SU; return c; }
// なめらかに 光や かげを のせる（g … たんいの ざひょう）
const glow = (g, x, y, r, c, a = 1, ry = r) => { g.save(); g.translate(x, y); g.scale(1, ry / r); const q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(0.55, `rgba(${c},${a * 0.36})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); };
const vig = (g, f, c, a, r = 0.42) => { const R = Math.hypot(f.w, f.h) / 2, q = g.createRadialGradient(0, -4, 100 * r * 0.7, 0, 0, max(R, 60)); q.addColorStop(0, `rgba(${c},0)`); q.addColorStop(1, `rgba(${c},${a})`); g.fillStyle = q; g.fillRect(f.x0, f.y0, f.w, f.h); };
const tone = (g, f, c, op) => { g.save(); g.globalCompositeOperation = op; g.fillStyle = c; g.fillRect(f.x0, f.y0, f.w, f.h); g.restore(); };
// 1まいの 絵に まとめる。build(f) → { paint(g) 1回だけ, tick(g, 秒) }。紙は 短い 辺 400ドット（あらい まま のばす ＝ ほかの 絵と 目の あらさが そろう）
function scene(W, H, build) {
  const f = frame(W, H), pw = Math.round(f.w * SU), ph = Math.round(f.h * SU), base0 = makeCanvas(pw, ph), work = makeCanvas(pw, ph), on = (c, fn) => { const g = c.getContext('2d'); g.save(); g.setTransform(SU, 0, 0, SU, pw / 2, ph / 2); g.imageSmoothingEnabled = false; fn(g); g.restore(); }, S = build(f); on(base0, S.paint);
  const base = makeCanvas(W, H), b = base.getContext('2d'); b.imageSmoothingEnabled = W < pw; const put = (x, c) => { const k = max(W / pw, H / ph), w = pw * k, h = ph * k; x.imageSmoothingEnabled = k < 1.5; x.drawImage(c, (W - w) / 2, (H - h) / 2, w, h); }; put(b, base0);
  return { base, tick(x, s) { if (!S.tick) return; const g = work.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(base0, 0, 0); on(work, (q) => S.tick(q, s)); put(x, work); } };
}
const put = (g, c, x, y, a = 0, k = 1) => { g.save(); g.translate(x, y); if (a) g.rotate(a); g.drawImage(c, -c.width / SU / 2 * k, -c.height / SU / 2 * k, c.width / SU * k, c.height / SU * k); g.restore(); };
// たき火の ゆらぎ（0.8〜1）
const flick = (s) => 0.9 + 0.05 * sin(s * 7.3) + 0.03 * sin(s * 13.1 + 1) + 0.02 * sin(s * 23.7 + 2);
function fire(g, f, s, x, y, k = 1) { const q = flick(s) * k; g.save(); g.globalCompositeOperation = 'soft-light'; glow(g, x, y, 130, '255,150,60', q); g.globalCompositeOperation = 'screen'; glow(g, x, y, 90, '255,120,40', 0.2 * q); g.restore(); }

// ───── 帆布（織り目・しわ・ほつれ）─────
function weave(K, id, x0, y0, x1, y1, a = 0, st = 2) { const c = cos(a), s = sin(a); for (let y = y0; y < y1; y += st) for (let x = x0 + (Math.round((y - y0) / st) % 2) * st; x < x1; x += st * 2) { const r = rnd(x * 3.1, y * 1.7); if (r < 0.34) continue; const X = x * c - y * s, Y = x * s + y * c; K.crease([[X - st * 0.4, Y], [X + st * 0.5, Y]], 0.34, r > 0.72 ? 0.16 : -0.17, [id]); } }
const fray = (K, l, m, n = 3, L = 5) => { for (let i = 0; i < l.length; i++) { const [x, y, a] = l[i]; for (let j = 0; j < n; j++) { const b = a + (rnd(i, j) - 0.5) * 1.2, q = L * (0.5 + rnd(i, j + 9)); K.tube([[x, y], [x + cos(b) * q * 0.6, y + sin(b) * q * 0.6 + rnd(i, j + 4)], [x + cos(b + 0.4) * q, y + sin(b + 0.4) * q]], [0.42, 0.34, 0.2], m, { cast: false, ol: 'soft' }); } } };
// 切れ端。ぬい目は y = 0 の よこ一文字（上の 布が 下の 布に かさなる）
const PIECE = [[-43, -22, 1], [-30, -25], [-14, -23], [2, -26], [18, -23.6], [33, -26], [42, -21, 1], [40, -12], [44, -3], [41, 8], [45, 17, 1], [34, 20], [22, 18], [12, 22, 1], [4, 18], [-8, 21], [-20, 18.6], [-31, 23, 1], [-42, 18, 1], [-40, 8], [-44, -2], [-41, -12]];
function piece(K, back) {
  const lo = K.poly(PIECE, SAILC, { cast: true, n: [-0.1, -0.2] }, 3); weave(K, lo, -42, 4, 44, 21);
  const up = K.poly([[-43, -22, 1], [-30, -25], [-14, -23], [2, -26], [18, -23.6], [33, -26], [42, -21, 1], [40, -12], [43.6, -3], [42, 4.6, 1], [20, 5.2], [0, 4.6], [-20, 5.2], [-42, 4.4, 1], [-44, -2], [-41, -12]], SAILC, { cast: true, n: [-0.16, -0.3], bias: back ? -0.12 : 0.05 }, 3); weave(K, up, -42, -24, 43, 4);
  for (const [l, d] of [[[[-38, -16], [-20, -12], [-6, -14]], -0.3], [[[8, -20], [18, -13], [34, -11]], -0.26], [[[-30, 12], [-14, 10], [2, 13]], -0.3], [[[14, 12], [26, 14], [38, 9]], -0.26], [[[-36, -8], [-18, -6], [4, -8]], 0.2]]) K.crease(l, 1.5, d, [lo, up]);
  K.crease([[-42, 3], [0, 3.4], [42, 3]], 1, -0.24, [up]); fray(K, [[-43, -14, 3.3], [-43.4, -4, 3.1], [-42, 10, 3.2], [-34, 21, 1.9], [12, 21, 1.4], [44, 14, 0.2], [43, -8, -0.2], [40, -20, -0.6], [-38, -23, -2.2], [24, 18, 1.4]], SAILC);
  for (const [x, y, a, b] of [[-26, -17, 5, 2.6], [30, 13, 6, 2.6], [22, -17, 3, 1.6]]) K.glow(x, y, a, b, '#7a6a50', 0.3); // しみ
}
const SEAM = [[-40, 0], [-20, 0.2], [0, -0.1], [20, 0.2], [40, 0]], BIG = { big: 1.9, m: THR, pucker: 1 };

// ───── 手 ─────  親指の 先が 原点。右手（じぶんの 手を 上から 見た 形）。old … オルカ（しわ・しみ・節）
//   pose … 'lay' 指を のばして そっと のせる・'pinch' 親指と 人さし指で つまむ・'under' 人さし指は 布の 下。part … 'back' 親指より おく だけ・'thumb' 親指 だけ。glove … 指ぬき手袋
// old … 1 オルカ（節が 太く、しわ 3本）・2 トワ（節は 肌に 近く、しわ 2本まで）
const joint = (K, x, y, a, r, old, ids) => { const T = K.sub(x, y, a); if (old === 2) { for (const [q, l] of [[-0.8, 0.62], [0.9, 0.5]]) T.crease([[q, -r * l], [q * 1.3 + 0.2, 0], [q, r * l * 0.8]], 0.5, -0.2, ids); return; } if (old) { for (const [q, w, d] of [[-2.9, 0.62, -0.2], [3, 0.62, -0.22]]) T.crease([[q * 0.8, -r * 0.66], [q * 1.24, 0], [q * 0.8, r * 0.62]], w, d, ids); T.crease([[-1.4, -r * 0.36], [1.4, -r * 0.4]], 0.9, 0.2, ids); } for (const q of old ? [-1.7, 0, 1.7] : [-0.7, 0.8]) T.crease([[q, -r * 0.8], [q * 1.4 + 0.3, 0], [q, r * 0.7]], old ? 0.8 : 0.5, old ? -0.38 : -0.24, ids); };
const nail = (K, x, y, a, l, w, N, old) => { const T = K.sub(x, y, a), n = T.poly([[-l * 0.55, -w * 0.4], [-l * 0.35, -w * 0.52], [l * 0.32, -w * 0.48], [l * 0.45, 0], [l * 0.32, w * 0.46], [-l * 0.35, w * 0.5], [-l * 0.55, w * 0.36], [-l * 0.62, 0]], N, { cast: false, ol: 'soft', n: [-0.2, -0.36] }, 4); T.poly([[-l * 0.7, -w * 0.5], [-l * 0.42, -w * 0.5], [-l * 0.4, w * 0.5], [-l * 0.7, w * 0.5]], BAND, { clip: n, ol: 'none', cast: false, bias: -0.1 }, 0); if (old) for (const q of [-0.24, 0, 0.2]) T.crease([[-l * 0.4, q * w], [l * 0.3, q * w]], 0.3, -0.1, [n]); };
// one … 指を 1本の つながった 形で かく（節は うすい しわだけ。つけ根の 丸い 切り口を 出さない）
function finger1(K, P, R, M, N, old) { const n = P.length, id = K.tube(P, R.map((r, i) => r * (i ? 0.97 : 1)), M, { cast: true }); for (let i = 1; i < n - 1; i++) { const T = K.sub(...P[i], Math.atan2(P[i][1] - P[i + 1][1], P[i][0] - P[i + 1][0])), w = R[i]; for (const [q, l, d] of [[-0.7, 0.5, -0.13], [0.9, 0.4, -0.1]]) T.crease([[q, -w * l], [q * 1.4 + 0.2, 0], [q, w * l]], 0.5, d, [id]); T.crease([[-2.2, -w * 0.3], [0.2, -w * 0.38], [2.2, -w * 0.3]], 1.1, 0.12, [id]); } const e = P[n - 1], q = P[n - 2], a = Math.atan2(q[1] - e[1], q[0] - e[0]); if (N) nail(K, e[0] - cos(a) * 0.6, e[1] - sin(a) * 0.6, a, R[n - 1] * 1.9, R[n - 1] * 1.5, N, old); return id; }
function finger(K, P, R, M, N, old, G) { const ids = []; for (let i = 0; i < P.length - 1; i++) ids.push(K.tube([P[i], [mix(P[i][0], P[i + 1][0], 0.5), mix(P[i][1], P[i + 1][1], 0.5)], P[i + 1]], old === 2 ? [R[i], mix(R[i], R[i + 1], 0.5) * 0.94, R[i + 1] * (i < P.length - 2 ? 1.03 : 1)] : old ? [R[i] * (i ? 1.07 : 1), mix(R[i], R[i + 1], 0.5) * 0.9, R[i + 1] * (i < P.length - 2 ? 1.1 : 1)] : [R[i], mix(R[i], R[i + 1], 0.5) * 0.95, R[i + 1]], i ? M : G || M, { cast: i === 0, ol: i ? 'soft' : 'line' })); for (let i = 1; i < P.length - 1; i++) joint(K, ...P[i], Math.atan2(P[i][1] - P[i + 1][1], P[i][0] - P[i + 1][0]), R[i], old, ids); const e = P[P.length - 1], q = P[P.length - 2], a = Math.atan2(q[1] - e[1], q[0] - e[0]); if (N) nail(K, e[0] - cos(a) * 0.6, e[1] - sin(a) * 0.6, a, R[R.length - 1] * 1.9, R[R.length - 1] * 1.5, N, old); }
// つまむ 手の 奥で にぎった 中指・薬指・小指（甲の 向こうに 少し 見える）。手の ひらより 先に かく
export const foldFingers = (K, M, old, k = 1) => { for (const [P, w] of [[[[46, 25], [50.6, 13], [46, 4.6], [38, 6]], 5], [[[44, 17], [47.4, 3], [40.6, -5.4], [31, -2]], 5.6], [[[40, 9], [41.4, -6], [32.4, -13.6], [22, -9]], 6]]) { const id = K.tube(P, [w, w, w * 0.94, w * 0.8].map((v) => v * k), M, { cast: true }); for (const q of [1, 2]) { const T = K.sub(...P[q], Math.atan2(P[q][1] - P[q + 1][1], P[q][0] - P[q + 1][0])); T.crease([[0.6, -w * 0.5], [1, 0], [0.6, w * 0.4]], 0.5, old ? -0.2 : -0.13, [id]); } } };
function thumbHand(K, o = {}) {
  const old = o.old, M = o.skin || (old ? OLD : YOUNG), N = o.nails || (old ? OLDN : YNAIL), k = old ? 1 : 0.86, G = o.glove ? GLOVE : M, pose = o.pose || 'pinch', all = !o.part, one = o.one, fin = one ? finger1 : finger; // one … 指と うでを つなげて かく（うでは 長い。そでは 後で 上から）
  if (all || o.part === 'back') {
    if (o.sleeve) o.sleeve(K);
    if (one && pose === 'lay') finger1(K, [[45, 17], [50.6, 5], [50.4, -8], [47.6, -18]], [5.2, 4.9, 4.4, 3.8], M, N, old); // 小指（いちばん 外）
    if (pose === 'lay') { fin(K, [[45, 12], [45, -8], [40, -23], [36.4, -31]], [5.6, 5.3, 4.8, 4.2], M, N, old); fin(K, [[41, 6], [37, -15], [29, -31], [24.6, -38]], [6, 5.7, 5.2, 4.5], M, N, old); }
    if (one && pose !== 'lay') foldFingers(K, M, old, k);
    if (one) { if (pose === 'lay') finger1(K, [[34, 7], [26, -15], [17, -27], [11.6, -33]], [6.4, 6.1, 5.4, 4.7], M, N, old); K.tube([[84, 88], [62, 62], [46, 43], [34, 27]], [14 * k, 12.4 * k, 11 * k, 10.4 * k], G); } else K.tube([[62, 62], [46, 43], [35, 29]], [12.6 * k, 11 * k, 9.4 * k], G); // うで・手首
    const p = K.poly([[14, 13], [16, 4], [23, -3], [33, -3], [42, 2], [47, 16], [44, 33], [34, 38], [24, 32], [17, 23]], G, { sph: one ? [24, 10, 27, 44] : [26, 12, 25, 27], cast: false, ...(one ? { ol: 'none' } : {}) }, 5);
    if (one) { for (const [x, y] of [[34, 4], [41, 6]]) { K.crease([[x - 4, y + 1.6], [x, y - 0.4], [x + 3.6, y + 1.4]], 0.9, -0.14, [p]); K.crease([[x - 2.6, y + 3.4], [x + 0.4, y + 2], [x + 3, y + 3.4]], 1.2, 0.12, [p]); } if (pose !== 'lay') finger1(K, pose === 'under' ? [[37, 7], [34, -1], [26, -8], [14, -10], [2, -7]] : [[37, 7], [34, -1], [27, -8], [17, -11], [9, -8.4], [3.6, -5.8]], [7, 6.4, 6, 5.4, 4.9, 4.1].slice(0, pose === 'under' ? 5 : 6).map((v) => v * k), M, null, old); } else if (pose === 'lay') { finger(K, [[34, 3], [26, -15], [17, -27], [11.6, -33]], [6.5, 6.1, 5.4, 4.7], M, N, old); } else if (pose === 'under') { K.tube([[35, 1], [26, -8], [14, -10], [2, -7]], [6.3 * k, 5.8 * k, 5.2 * k, 4.4 * k], M, { cast: true }); joint(K, 25, -8, 0.4, 5.4, old); } else { K.tube([[35, 1], [27, -8], [17, -11]], [6.3 * k, 5.8 * k, 5.2 * k], G, { cast: true }); K.tube([[17, -11], [9, -8.4], [3.6, -5.8]], [5.2 * k, 4.8 * k, 4 * k], M, { cast: false }); joint(K, 17, -11, 0.3, 5, old); }
    if (o.glove) { K.tube([[20, -15.4], [18.4, -10.6], [16.4, -6]], 0.9, GLOVE, { cast: false, bias: 0.14 }); for (let i = 0; i < 6; i++) K.ink([[27 + i * 2.8, 5 + i * 2.2], [28.6 + i * 2.8, 6.2 + i * 2.2]], 3, '#c8a884', 0); K.crease([[24, 22], [34, 26], [44, 22]], 1.1, -0.3, [p]); }
    else { K.crease([[37, 5], [34, 13], [33, 21]], 1.2, -0.2, [p]); K.crease([[42, 12], [39, 20], [37, 27]], 1.1, -0.18, [p]); }
    if (old) { for (const l of [[[35, 2], [37.4, 11], [40, 24]], [[42, 5], [42, 14], [43, 26]], [[46, 12], [45.4, 19], [45.6, 28]]]) { K.crease(l.map(([x, y]) => [x + 1.6, y]), 1.3, -0.2, [p]); K.crease(l, 0.9, 0.2, [p]); } for (let i = 0; i < 9; i++) { const y = 6 + i * 2.7, x = 33 + rnd(i, 1) * 9; K.crease([[x, y], [x + 2, y + 0.8], [x + 4, y + 0.3]], 0.4, -0.22, [p]); } for (const [x, y] of [[50, 47], [52.4, 50], [47, 42]]) K.crease([[x - 5, y + 4.6], [x, y], [x + 4.4, y - 5]], 0.6, -0.24); K.crease([[43, 27], [46, 30], [47, 34]], 0.9, -0.3, [p]); K.crease([[43.6, 26.6], [46.6, 29.6], [47.6, 33.4]], 0.5, 0.3, [p]); } // 手の 甲: すじ・しわ・きず
    if (old) { for (const [x, y, q] of [[36, 12, 1.5], [40, 22, 1.8], [33, 24, 1.1], [45, 38, 1.6], [52, 46, 1.3], [30, 9, 0.9]]) K.glow(x, y, q, q * 0.8, '#8a4a30', 0.42); K.tube([[42, 10], [40, 23], [46, 38]], [0.8, 1, 0.8], M, { ol: 'none', cast: false, bias: 0.12 }); }
  }
  if (!all && o.part !== 'thumb') return;
  // 親指: 付け根 → 節 → 先
  if (one) { const r0 = old ? [4.6, 8, 7.3, 6.5, 6, 5] : [4, 7, 6.4, 5.5, 5.3, 4.3], id = K.tube([[41, 38], [30, 26], [21, 18.4], [13.4, 10.8], [8, 6.2], [2.4, 1.6]], r0, M, { cast: false, ol: 'soft' }), T = K.sub(13.6, 11, 0.72); for (const [q, d] of [[-0.8, -0.13], [0.9, -0.1]]) T.crease([[q, -3], [q * 1.4 + 0.3, 0], [q, 3]], 0.5, d, [id]); K.crease([[30, 19], [36, 27], [42, 35]], 1.4, -0.1, [id]); nail(K, 5, 3.4, 0.72, 8.6, 6.6, N, old); K.sub(5, 3.4, 0.72).crease([[4.2, -3], [5, 0], [4, 3.2]], 0.6, -0.2, [id]); } else {
  const t = K.tube([[30, 26], [21, 18.6], [13, 10.4]], [8.6 * k, 7.2 * k, (old ? 6.6 : 5.9) * k], G, { cast: true }), u = K.tube([[14, 11.4], [8, 6.2], [2.4, 1.6]], old ? [6.7, 5.7, 5] : [6.2 * k, 5.9 * k, 4.7 * k], M, { cast: true, ol: 'soft' });
  joint(K, 13.6, 11, 0.72, 5.8, old, [t, u]); nail(K, 5, 3.4, 0.72, 8.6, 6.6, N, old); { const T = K.sub(5, 3.4, 0.72); T.crease([[4.2, -3], [5, 0], [4, 3.2]], 0.7, -0.3, [u]); } }
  if (o.glove) K.tube([[16.6, 6.4], [13.4, 10.6], [9.6, 14.6]], 1, GLOVE, { cast: false, bias: 0.14 });
  if (old) { 
    // 古い きず（白く もり上がった すじと、ぬった あと）・親指の 付け根の しわ・たこ
    if (!o.part) for (const [l, n] of [[[[19, 21], [23.6, 17.4], [28, 17]], 4], [[[7.6, 9.2], [10.4, 7.2]], 0]]) { K.crease(l.map(([x, y]) => [x + 0.3, y + 0.8]), 0.8, -0.36); K.tube(l.length > 2 ? l : [l[0], l[0], l[1]], [0.3, 0.6, 0.25], OLDN, { cast: false, ol: 'none', bias: 0.1 }); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = mix(19.6, 27.4, t), y = 20.4 - sin(t * 1.9) * 3.6; K.ink([[x - 0.7, y - 1.3], [x + 0.5, y + 1.3]], 2, '#a86a54', 0); } }
    for (const l of [[[24, 30], [27, 25], [32, 22]], [[28, 32], [31, 28], [35, 26]], [[20, 24], [22.6, 21], [26, 20]]]) K.crease(l, 0.6, -0.24); K.glow(1.6, 4, 2.6, 1.8, '#f6d8b0', 0.3); }
}
// 左の 手: 布の ふちを おさえて いる だけ
const holdHand = (K, o) => thumbHand(kit(K.cv, at(...K.F([o.x, o.y]), K.F.rot + (o.a || 0), K.s * (o.k || 0.92), -1)), o);
const sleeveO = (K) => { K.tube([[84, 88], [66, 67], [55, 53]], [17, 16, 14.6], BRN); K.tube([[45, 60], [54, 53.4], [63, 44]], [3.8, 4.2, 3.8], BRN, { cast: true, bias: 0.12 }); K.crease([[70, 62], [66, 70], [68, 78]], 1.6, -0.3); K.crease([[60, 60], [66, 62], [74, 60]], 1.4, -0.26); };
const bandage = (K) => { for (let i = 0; i < 5; i++) { const x = 38 + i * 5.4, y = 33 + i * 6; K.tube([[x - 8.4, y + 6.4], [x, y + 1.4], [x + 8, y - 6.4]], 3.1, BAND, { cast: i === 0, ol: 'soft' }); } K.lock([40, 42], [36, 48], [38, 55], 1.6, BAND); };

// ═════ 1 巣 ═════
function nest(W, H) {
  return scene(W, H, (f) => {
    const st = fine(f.w, f.h, (K) => {
      const hd = K.poly([[-56, 60], [-54, 20], [-40, -8], [-14, -20], [14, -20], [40, -8], [54, 20], [56, 60], [40, 130], [-40, 130]], METAL, { sph: [-12, 14, 66, 74] }, 5); // ロボットの 頭
      for (const l of [[[-46, 38], [0, 50], [46, 38]], [[-50, 60], [0, 74], [50, 60]]]) K.crease(l, 1.4, -0.4, [hd]); for (let i = 0; i < 9; i++) K.ball(-42 + i * 10.5, 43 + 6 * (1 - ((i - 4) / 4) ** 2), 1.7, 1.6, METAL, { cast: false }); for (const [x, y, r] of [[-38, 26, 9], [36, 60, 11], [-30, 64, 8]]) for (let i = 0; i < 26; i++) { const X = x + (rnd(i, x) - 0.5) * r * 2, Y = y + (rnd(i, y) - 0.5) * r; for (let q = 0; q < 3; q++) { const a = -2.3 + q * 0.7 + rnd(i, q) * 0.4; K.tube([[X, Y], [X + cos(a) * 1.8, Y + sin(a) * 1.4], [X + cos(a) * 3.2, Y + sin(a) * 1.8]], [1.1, 0.8, 0.3], MOSS, { cast: false, ol: q ? 'none' : 'soft', bias: -0.12 + (rnd(i, 9) - 0.5) * 0.3 }); } }
      const rim = (y, a, b, n, z, bias) => { for (let i = 0; i < n; i++) { const t = i / n * TAU + rnd(i, z) * 0.4, l = 0.32 + rnd(i, z + 1) * 0.34, r = 0.92 + rnd(i, z + 2) * 0.16, P = [-1, 0, 1].map((q) => { const u = t + q * l; return [cos(u) * a * (r + (q ? 0.05 : 0)), y + sin(u) * b * (r + (q ? 0.05 : 0))]; }); if (rnd(i, z + 3) < 0.24) P[2] = [P[2][0] * 1.1, P[2][1] * 1.1 - 3]; K.tube(P, [0.7, 1.15 + rnd(i, z + 4) * 0.5, 0.5], TWIG, { cast: true, bias: bias + (rnd(i, z + 5) - 0.5) * 0.3 }); } };
      K.poly(Array.from({ length: 28 }, (_, i) => { const t = i / 28 * TAU, r = 1 + (rnd(i, 7) - 0.5) * 0.06; return [cos(t) * 43 * r, -2 + sin(t) * 27 * r]; }), TWIG, { bias: -0.3 }, 3); rim(3, 41, 26, 46, 20, -0.16); rim(-1, 38, 23, 46, 40, 0);
      const inn = K.poly(Array.from({ length: 26 }, (_, i) => { const t = i / 26 * TAU; return [cos(t) * 32, -3 + sin(t) * 18.6]; }), TWIG, { bias: -0.62, cast: false }, 3); // くぼみ
      const Q = Array.from({ length: 210 }, (_, i) => { const t = rnd(i, 60) * TAU, r = Math.sqrt(rnd(i, 61)); return [cos(t) * r * 29.5, sin(t) * r * 16.4 - 1, i, r]; }).sort((a, b) => a[1] - b[1]);
      for (const [x, y, i, r] of Q) { const b = -0.3 + y * 0.014 + (rnd(i, 64) - 0.5) * 0.34 - r * 0.1; for (let k = 0; k < 4; k++) { const a = -2.5 + k * 0.6 + rnd(i, 65 + k) * 0.5, l = 2 + rnd(i, 70 + k) * 2; K.tube([[x, y + 1], [x + cos(a) * l * 0.6, y + sin(a) * l * 0.5], [x + cos(a) * l * 1.3, y + sin(a) * l * 0.7]], [1.2, 0.86, 0.36], MOSS, { cast: false, ol: k ? 'none' : 'soft', bias: b + k * 0.03 }); } }
      for (let i = 0; i < 12; i++) { const t = PIr(i); K.tube([[cos(t) * 34, -1 + sin(t) * 20], [cos(t + 0.3) * 36, 1 + sin(t + 0.3) * 22], [cos(t + 0.7) * 33, 0 + sin(t + 0.7) * 20]], [0.6, 1.2, 0.5], TWIG, { cast: true, bias: 0.12 }); } void inn;
    }), feather = fine(60, 40, (K) => { const v = K.poly([[-19, 5, 1], [-12, -1], [-2, -5], [9, -6], [18, -3, 1], [12, 1.6], [2, 4.2], [-9, 5]], FEA, { cast: false, bias: -0.2 }, 5), q = [[-24, 7.4], [-12, 3], [2, -0.4], [18, -3]]; for (let i = 0; i < 15; i++) { const t = i / 15, x = mix(-13, 14, t), y = mix(3, -2, t); K.crease([[x, y], [x + 5, y - 3 - sin(t * 3) * 1.6]], 0.34, -0.2, [v]); K.crease([[x, y], [x + 5.4, y + 1.6 + sin(t * 3) * 1.2]], 0.34, -0.22, [v]); } for (const [x, y] of [[-6, -3.6], [6, 2.6]]) K.poly([[x, y], [x + 2.4, y - 2, 1], [x + 1, y + 1.6]], FEA, { bias: -0.5, clip: v, ol: 'none', cast: false }, 0); K.tube(q, [0.7, 0.62, 0.3], FEA, { cast: false, ol: 'soft' }); for (const [x, y] of [[-18, 6.4], [-20, 7], [-16, 7]]) K.ink([[x, y], [x + 1.4, y + 2.4]], 2, '#dfe6ea', 0); });
    return {
      paint(g) { const q = g.createLinearGradient(0, f.y0, 0, f.y1); q.addColorStop(0, '#8fa79a'); q.addColorStop(0.5, '#54706a'); q.addColorStop(1, '#2a3e40'); g.fillStyle = q; g.fillRect(f.x0, f.y0, f.w, f.h); for (let i = 0; i < 26; i++) glow(g, mix(f.x0, f.x1, rnd(i, 80)), mix(f.y0, 6, rnd(i, 81)), 10 + rnd(i, 82) * 20, rnd(i, 83) < 0.5 ? '196,216,180' : '34,62,56', 0.24); g.drawImage(st, -st.width / 8, -st.height / 8, st.width / 4, st.height / 4); glow(g, 6, 5, 20, '20,30,24', 0.4, 6); vig(g, f, '16,26,32', 0.6); },
      tick(g, s) { const u = s % 9, p = sm(2, 2.7, u) * (1 - sm(3, 4.6, u)); put(g, feather, 2, 0.6 - p * 0.5, -0.12 + 0.075 * p + 0.012 * sin(s * 1.7) * p); g.save(); g.globalCompositeOperation = 'screen'; glow(g, -22, -30, 60, '220,232,200', 0.12 + 0.03 * sin(s * 0.6)); g.restore(); },
    };
  });
}
const PIr = (i) => 0.3 + i / 12 * TAU * 0.5;

// ═════ 2 地図 ═════  東（右）の はしに、丸い 灰色の しみ。えんぴつの 丸が 三つ、いちばん 外は 紙から はみ出す
function map(W, H) {
  return scene(W, H, (f) => {
    const E = 33, CX = 14, CY = -2, R = [15, 20.4, 26.6], edge = (y) => E + sin(y * 0.13) * 0.8 + sin(y * 0.41) * 0.5;
    const st = fine(f.w, f.h, (K) => {
      const P = [[f.x0 - 10, f.y0 - 10, 1], [edge(f.y0) + 1, f.y0 - 10, 1]]; for (let y = f.y0; y <= f.y1 + 6; y += 5) P.push([edge(y), y]); P.push([f.x0 - 10, f.y1 + 10, 1]); const pg = K.poly(P, PAPER, { cast: true, n: [-0.12, -0.24] }, 2);
      for (const l of [[[-34, f.y0], [-34.6, 0], [-34, f.y1]], [[f.x0, 30], [0, 30.4], [E, 30]], [[f.x0, -36], [0, -36.4], [E, -36]]]) { K.crease(l, 1.1, -0.18, [pg]); K.crease(l.map(([x, y]) => [x + 0.9, y + 0.9]), 0.7, 0.14, [pg]); }
      // 海岸線・山・森・航路（チズの 手）
      const C = '#5c4630', coast = [[f.x0 - 4, -46], [-46, -40], [-38, -30], [-28, -27], [-27, -18], [-19, -14], [-21, -5], [-13, 1], [-16, 9], [-24, 13], [-21, 21], [-29, 28], [-26, 38], [-38, 44], [f.x0 - 4, 50]]; K.ink(coast, 4, C); K.ink(coast.map(([x, y]) => [x + 2.2, y + 0.4]), 2, '#9c8462'); K.ink(coast.map(([x, y]) => [x + 4.2, y + 0.8]), 2, '#b8a27c');
      for (const [x, y] of [[-40, -8], [-34, -4], [-44, 0], [-38, 22]]) { K.ink([[x - 3.4, y + 3], [x, y - 3], [x + 3.4, y + 3]], 3, C, 0); K.ink([[x + 0.4, y - 2], [x + 1, y + 1.6]], 2, '#9c8462', 0); } for (const [x, y] of [[-33, 12], [-37, 14], [-31, 16], [-46, 12]]) { K.ink([[x - 1.6, y], [x - 1, y - 2.6], [x + 1, y - 2.6], [x + 1.6, y], [x - 1.6, y]], 2, '#6a6a40', 4); K.ink([[x, y], [x, y + 1.8]], 2, C, 0); }
      K.ink([[-13, 1], [-6, 4], [0, 3]], 3, '#a0483c', 0); for (let i = 0; i < 4; i++) K.ink([[-11 + i * 3.4, 2 + i * 0.7], [-9.4 + i * 3.4, 2.3 + i * 0.7]], 3, '#a0483c', 0); K.poly([[-15, -1.4], [-11.6, -1.4], [-11.6, 2], [-15, 2]], RED, { cast: false, ol: 'soft' }, 0); // カモメ港
      { const T = K.sub(-2, 38, 0, 0.8); for (let i = 0; i < 8; i++) { const a = i * TAU / 8, l = i % 2 ? 4.4 : 9; T.poly([[0, 0], [cos(a + 0.3) * 2.2, sin(a + 0.3) * 2.2], [cos(a) * l, sin(a) * l, 1]], IND, { cast: false, ol: 'none', bias: 0.1 }, 0); T.poly([[0, 0], [cos(a - 0.3) * 2.2, sin(a - 0.3) * 2.2], [cos(a) * l, sin(a) * l, 1]], PAPER, { cast: false, ol: 'soft' }, 0); } }
      for (const [x, y] of [[2, -40], [24, 36], [-8, -30], [18, -36]]) for (const q of [0, 3.6]) K.ink([[x + q, y], [x + q + 1.2, y - 1], [x + q + 2.4, y]], 2, '#b8a27c'); // 波
    });
    const circ = (g, r, seed, w, a) => { g.strokeStyle = `rgba(58,54,62,${a})`; g.lineWidth = w; g.lineCap = 'round'; for (let k = 0; k < 2; k++) { g.beginPath(); for (let i = 0; i <= 80; i++) { const t = -1.9 + i / 80 * (TAU + 0.3), q = r + sin(t * 3 + seed + k) * 0.28 + (k ? 0.24 : 0) + i * 0.004; g[i ? 'lineTo' : 'moveTo'](CX + cos(t) * q, CY + sin(t) * q * 0.99); } g.stroke(); } };
    return { paint(g) {
      const q = g.createLinearGradient(0, f.y0, 0, f.y1); q.addColorStop(0, '#5a4636'); q.addColorStop(1, '#33261f'); g.fillStyle = q; g.fillRect(f.x0, f.y0, f.w, f.h); for (let i = 0; i < 9; i++) { const y = mix(f.y0, f.y1, i / 9); g.fillStyle = i % 2 ? 'rgba(20,12,10,0.12)' : 'rgba(255,220,180,0.03)'; g.fillRect(f.x0, y, f.w, f.h / 9 - 0.6); } for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(18,10,8,${0.1 + rnd(i, 3) * 0.16})`; g.fillRect(mix(f.x0, f.x1, rnd(i, 1)), mix(f.y0, f.y1, rnd(i, 2)), 6 + rnd(i, 4) * 22, 0.25); }
      g.drawImage(st, -st.width / 8, -st.height / 8, st.width / 4, st.height / 4);
      g.save(); g.beginPath(); g.moveTo(f.x0, f.y0); for (let y = f.y0; y <= f.y1; y += 2) g.lineTo(edge(y) - 0.3, y); g.lineTo(f.x0, f.y1); g.clip();
      // しみ: 雲を えんぴつの はらで ぬった 灰色。ふちまで まっすぐに 丸い
      g.save(); g.beginPath(); g.arc(CX, CY, R[0] - 0.8, 0, TAU); g.clip(); g.fillStyle = 'rgba(92,94,104,0.62)'; g.fillRect(CX - 20, CY - 20, 40, 40); for (let i = 0; i < 90; i++) { const y = CY - 16 + i * 0.36; g.strokeStyle = `rgba(${rnd(i, 5) < 0.5 ? '56,58,70' : '150,150,156'},${0.16 + rnd(i, 6) * 0.2})`; g.lineWidth = 0.4 + rnd(i, 7) * 0.4; g.beginPath(); g.moveTo(CX - 17, y + 5 + rnd(i, 8)); g.lineTo(CX + 17, y - 5); g.stroke(); } for (let i = 0; i < 5; i++) { g.strokeStyle = `rgba(48,50,62,${0.4 - i * 0.05})`; g.lineWidth = 0.7; g.beginPath(); for (let k = 0; k < 40; k++) { const t = k / 40 * 4.4 + i * 1.26, r = 1 + k / 40 * 13; g[k ? 'lineTo' : 'moveTo'](CX + cos(t) * r, CY + sin(t) * r); } g.stroke(); } g.restore();
      R.forEach((r, i) => circ(g, r, i * 2, 0.62, 0.86)); for (const [i, n] of [[0, 1], [1, 2], [2, 3]]) { const x = CX - R[i] * 0.72 - 3.2, y = CY - R[i] * 0.72 - 1.4; g.strokeStyle = 'rgba(58,54,62,0.9)'; g.lineWidth = 0.5; for (let k = 0; k < n; k++) { g.beginPath(); g.moveTo(x - 1, y - k * 1.2); g.lineTo(x + 1.3, y - 0.2 - k * 1.2); g.stroke(); } } // 日づけ（一・二・三）
      g.restore(); vig(g, f, '24,14,10', 0.55); }, tick(g, s) { g.save(); g.globalCompositeOperation = 'soft-light'; glow(g, -26 + sin(s * 0.2) * 3, -34, 90, '255,244,214', 0.5); g.restore(); } };
  });
}

// ═════ 3 布の ぬい目 ═════
const folds = (K, L, ids) => { for (const [l, w = 1] of L) { K.crease(l.map(([x, y]) => [x + 0.6, y + 2]), 3 * w, -0.08, ids); K.crease(l, 1.3 * w, -0.3, ids); K.crease(l.map(([x, y]) => [x - 0.4, y - 1.5]), 0.8 * w, 0.14, ids); } };
// ひざ: 仕事の ズボン（こい 色）。まん中に 足の さかい
function lap(K, f) {
  const a = K.poly([[f.x0 - 6, f.y0 - 6], [f.x1 + 6, f.y0 - 6], [f.x1 + 6, f.y1 + 6], [f.x0 - 6, f.y1 + 6]], TROU, { n: [-0.08, -0.14], bias: -0.16 }, 0); for (const [x, r] of [[f.x0 * 0.52, 0.7], [f.x1 * 0.52, 0.7]]) K.glow(x, 0, f.w * 0.16 * r, f.h * 0.44, '#a08c76', 0.16);
  for (let i = 0; i < 12; i++) { const y = (v) => mix(f.y0, f.y1, v / 12), x = (v) => 2.4 + sin(v * 0.9) * 2; K.crease([[x(i), y(i)], [x(i + 1), y(i + 1)]], 1.5, -0.42, [a]); K.crease([[x(i) + 3.4, y(i)], [x(i + 1) + 3.4, y(i + 1)]], 2.6, -0.14, [a]); }
  folds(K, [[[[-72, -44], [-46, -38], [-14, -42]]], [[[16, -48], [40, -36], [78, -40]], 1.1], [[[-80, 34], [-48, 30], [-12, 40]]], [[[12, 44], [38, 36], [80, 44]], 1.1], [[[-100, -4], [-76, -8], [-52, 0]], 0.8], [[[-30, -78], [-14, -66], [2, -62]]], [[[30, 88], [14, 76], [4, 74]]], [[[-34, 74], [-18, 66], [-2, 66]]]], [a]);
}
const night = (g, f) => { tone(g, f, 'rgba(176,156,178,1)', 'multiply'); };
function seam(W, H) {
  return scene(W, H, (f) => { const st = fine(f.w, f.h, (K) => { lap(K, f); const T = K.sub(0, -2, -0.05, 1.12); piece(T); backStitch(T, SEAM, 15, BIG); }); return { paint(g) { g.drawImage(st, -st.width / 8, -st.height / 8, st.width / 4, st.height / 4); night(g, f); vig(g, f, '14,10,26', 0.72); }, tick(g, s) { fire(g, f, s, -34, -30, 1); } }; });
}
// ═════ 4 オルカの 手 ═════  t … はじめから 何びょう。右から 左へ 5びょう → 2.0 止まる → 少し もどって もう一度 → 止まった まま
export const NADE_MS = 12000;
const nadeX = (s) => (s < 0.8 ? 30 : s < 5.6 ? mix(30, -9, sm(0, 1, (s - 0.8) / 4.8)) : s < 7.4 ? -9 : s < 8.6 ? mix(-9, 4, sm(7.4, 8.6, s)) : s < 11 ? mix(4, -9, sm(8.8, 11, s)) : -9);
function nade(W, H) {
  return scene(W, H, (f) => {
    const st = fine(f.w, f.h, (K) => { lap(K, f); const T = K.sub(0, -2, -0.05, 1.06), L = { x: -36, y: 9, a: 0.34, k: 0.94, old: 1, pose: 'under', sleeve: sleeveO }; holdHand(K, { ...L, part: 'back' }); piece(T); backStitch(T, SEAM, 15, BIG); holdHand(K, { ...L, part: 'thumb' }); }), hd = fine(210, 210, (K) => thumbHand(K, { old: 1, pose: 'lay', sleeve: sleeveO }));
    return { paint(g) { g.drawImage(st, -st.width / 8, -st.height / 8, st.width / 4, st.height / 4); }, tick(g, s) { const x = nadeX(s), v = nadeX(s + 0.05) - x, y = -x * 0.05 - 1.2; g.save(); g.globalCompositeOperation = 'multiply'; glow(g, x + 9, y + 10, 22, '70,60,80', 0.55, 15); g.restore(); put(g, hd, x, y + sin(s * 2.1) * 0.12, v * 0.03); night(g, f); vig(g, f, '14,10,26', 0.72); fire(g, f, s, -30, -34, 1); } };
  });
}
// ═════ 5 裏の 結び目 ═════
function knot(W, H) {
  return scene(W, H, (f) => {
    const st = fine(f.w, f.h, (K) => { lap(K, f); const T = K.sub(0, -2, 0.04, 1.06), L = { x: -34, y: 10, a: 0.34, k: 0.94, old: 1, pose: 'under', sleeve: sleeveO }; holdHand(K, { ...L, part: 'back' }); piece(T, 1); // 裏は 長い ぬい目が かさなる
      for (let i = 0; i < 12; i++) { const a = -39 + i * 3.1; T.tube([[a, 0.8], [a + 2.6, 0.1], [a + 5.2, -0.6]], [1, 1.24, 1], THR, { cast: true, ol: 'soft' }); T.ink([[a + 1.6, 0.9], [a + 2.4, -0.6]], 2, '#2e4864', 0); }
      for (const [p, q, r] of [[[1, 0], [6, -3], [9.4, -8]], [[1, 0], [6.4, 2.4], [11, 1.6]]]) T.tube([p, q, r], [1.1, 1, 0.7], THR, { cast: true, ol: 'soft' }); T.ball(0, 0, 3, 2.7, THR, { cast: true }); T.tube([[-2, -1.8], [0.6, 0], [1.6, 2.2]], 1, THR, { cast: false, ol: 'soft', bias: 0.16 }); T.tube([[2, -1.6], [0, 0.8], [-1.8, 1.8]], 0.8, THR, { cast: false, ol: 'soft', bias: 0.06 });
      holdHand(K, { ...L, part: 'thumb' }); }), hd = fine(210, 210, (K) => thumbHand(K, { old: 1, pose: 'lay', sleeve: sleeveO }));
    return { paint(g) { g.drawImage(st, -st.width / 8, -st.height / 8, st.width / 4, st.height / 4); }, tick(g, s) { const q = sm(0.4, 2.2, s), x = mix(26, 5.4, q), y = mix(10, 0.4, q); g.save(); g.globalCompositeOperation = 'multiply'; glow(g, x + 9, y + 10, 22, '70,60,80', 0.55, 15); g.restore(); put(g, hd, x, y, 0); night(g, f); vig(g, f, '14,10,26', 0.72); fire(g, f, s, -30, -34, 1); } };
  });
}
// ═════ 6 針の ケース ═════
const rr = (a, b, c, d, r) => { const o = []; for (const [x, y, t] of [[c - r, b + r, -1], [c - r, d - r, 0], [a + r, d - r, 1], [a + r, b + r, 2]]) for (let i = 0; i <= 6; i++) { const u = (t + i / 6) * Math.PI / 2; o.push([x + cos(u) * r, y + sin(u) * r]); } return o; };
function needle(K, x0, x1, y, r) { K.poly([[x0, y - r], [x1 - 12, y - r * 0.96], [x1 - 3, y - r * 0.5], [x1, y, 1], [x1 - 3, y + r * 0.5], [x1 - 12, y + r * 0.96], [x0, y + r], [x0 - 2.4, y + r * 0.7], [x0 - 3, y], [x0 - 2.4, y - r * 0.7]], IRON, { cast: true, n: 'row' }, 3); K.poly(rr(x0 - 0.4, y - r * 0.36, x0 + 5.4, y + r * 0.36, r * 0.35), FELT, { cast: false, bias: -0.3, ol: 'soft' }, 0); K.ink([[x0 + 8, y - r * 0.5], [x1 - 10, y - r * 0.46]], 3, '#ffffff', 0); K.ink([[x0 + 8, y + r * 0.62], [x1 - 14, y + r * 0.56]], 2, '#5c6470', 0); }
function caseCut(W, H) {
  return scene(W, H, (f) => {
    const st = fine(f.w, f.h, (K0) => {
      K0.poly([[-58, 34], [-50, 10], [-30, -2], [30, -4], [52, 8], [60, 32], [70, 70], [60, 120], [-60, 120], [-70, 70]], APR, { bias: -0.4, sph: [-10, 40, 74, 60] }, 5); folds(K0, [[[[-50, 16], [-32, 34], [-36, 64]]], [[[48, 16], [32, 36], [38, 66]]], [[[-12, 40], [0, 54], [-4, 84]], 0.8]]); const K = K0.sub(0, 3, -0.07);
      // ふた（うしろへ 開いて いる）
      const b = K.poly(rr(-42, -31, 42, -8, 5), WOOD, { bias: -0.12 }, 0), bi = K.poly(rr(-37.6, -27.4, 37.6, -10.4, 3), WOOD, { bias: -0.42, cast: false, ol: 'soft', n: [0, 0.2] }, 0); for (let i = 0; i < 9; i++) K.crease([[-34, -25 + i * 1.7], [-4, -25.4 + i * 1.7 + sin(i) * 0.6], [34, -25 + i * 1.7]], 0.4, i % 3 ? -0.14 : 0.12, [bi]); for (const x of [-24, 24]) { K.poly([[x - 4, -11], [x + 4, -11], [x + 4, -6.4], [x - 4, -6.4]], IRON, { bias: -0.1 }, 0); K.tube([[x - 4.4, -8.8], [x + 4.4, -8.8]], 1.1, IRON); }
      // はこ（角は すりへって 丸い）
      const a = K.poly(rr(-46, -9.6, 46, 21, 6), WOOD, { n: 'bevel', bw: 3.4 }, 0); for (let i = 0; i < 4; i++) K.crease([[-40, 14.6 + i * 1.7], [-6, 14 + i * 1.8], [40, 14.8 + i * 1.6]], 0.45, i % 2 ? 0.14 : -0.24, [a]); for (const [x, y, r] of [[-43, 17, 4], [43, 17, 4], [-42, -6, 3], [42, -6, 3]]) K.glow(x, y, r, r * 0.8, '#ecc89c', 0.42); K.ink([[-30, 18], [-24, 17.4]], 2, '#4a2c1e', 0); K.ink([[16, 16], [27, 18.4]], 2, '#4a2c1e', 0);
      const fe = K.poly(rr(-40, -5.6, 40, 13, 2.4), FELT, { cast: false, bias: -0.14, n: [0.05, 0.1] }, 0); K.crease([[-39, -4.4], [0, -4.4], [39, -4.4]], 2.4, -0.4, [fe]); for (let i = 0; i < 60; i++) { const x = -37 + rnd(i, 1) * 74, y = -4 + rnd(i, 2) * 14; K.crease([[x, y], [x + 1.4, y + 0.6]], 0.3, rnd(i, 3) < 0.5 ? 0.16 : -0.16, [fe]); }
      needle(K, -33, 35, -1.8, 1.7); needle(K, -34, 33, 3.6, 1.9); needle(K, -32, 34, 8.8, 1.7); K.tube([[-30, -5], [-27, 3.6], [-29, 12]], 1.2, SAIL, { cast: true }); K.tube([[23, -5], [25, 3.6], [23, 12]], 1.2, SAIL, { cast: true });
    });
    return { paint(g) { const q = g.createLinearGradient(0, f.y0, 0, f.y1); q.addColorStop(0, '#5c6886'); q.addColorStop(0.45, '#8c7f8e'); q.addColorStop(0.62, '#4a5048'); q.addColorStop(1, '#232b2a'); g.fillStyle = q; g.fillRect(f.x0, f.y0, f.w, f.h); for (let i = 0; i < 120; i++) { const x = mix(f.x0, f.x1, rnd(i, 1)), y = mix(8, f.y1, rnd(i, 2)); g.strokeStyle = rnd(i, 3) < 0.5 ? 'rgba(110,128,96,0.34)' : 'rgba(20,28,26,0.4)'; g.lineWidth = 0.5; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 1, y - 5, x + (rnd(i, 4) - 0.5) * 7, y - 8 - rnd(i, 5) * 6); g.stroke(); } g.drawImage(st, -st.width / 8, -st.height / 8, st.width / 4, st.height / 4); tone(g, f, 'rgba(206,196,214,1)', 'multiply'); vig(g, f, '18,20,34', 0.6); },
      tick(g, s) { const u = (s % 6) / 1.8; g.save(); g.rotate(-0.07); g.translate(0, 3); g.globalCompositeOperation = 'screen'; if (u < 1) for (const [i, y] of [[0, -1.8], [1, 3.6], [2, 8.8]]) { const x = mix(-34, 40, cl(u * 1.2 - i * 0.08)), a = sin(cl(u * 1.2 - i * 0.08) * Math.PI); if (a > 0) glow(g, x, y - 0.4, 8, '255,250,236', 0.85 * a, 1.8); } g.restore(); } };
  });
}
// ═════ 7・8 羽を ぬう ハルカ ═════
const SW = 3.6; // 1針の びょう
function sewCut(W, H, stop) {
  return scene(W, H, (f) => {
    const st = fine(f.w, f.h, (K) => {
      K.poly([[f.x0 - 6, f.y0 - 6], [f.x1 + 6, f.y0 - 6], [f.x1 + 6, f.y1 + 6], [f.x0 - 6, f.y1 + 6]], IND, { n: [-0.05, -0.1], bias: -0.5 }, 0);
      const T = K.sub(0, 0, -0.1), a = T.poly([[-130, -140], [130, -140], [130, 1.4], [40, 1.6], [0, 1], [-40, 1.8], [-130, 1.4]], RED, { n: [-0.14, -0.26], cast: true }, 0), b = T.poly([[-130, -2], [-40, -2.4], [0, -2], [40, -2.6], [130, -2], [130, 140], [-130, 140]], SAIL, { n: [-0.1, -0.2], cast: true }, 0);
      weave(T, b, -64, 1, 74, 60, 0, 2.4); weave(T, a, -70, -56, 74, -4, 0, 2.4); folds(T, [[[[-60, 14], [-30, 10], [-8, 18]]], [[[10, 24], [34, 16], [60, 22]]], [[[-40, 40], [-10, 34], [20, 46]]], [[[26, 46], [50, 38], [84, 46]]]], [b]); folds(T, [[[[-50, -20], [-24, -14], [0, -22]]], [[[14, -26], [34, -16], [62, -20]]], [[[-80, -44], [-50, -36], [-30, -44]]]], [a]); T.crease([[-100, -1.4], [0, -1.2], [100, -1.6]], 1.2, 0.2, [b]);
      K.tube([[-70, -58], [-20, -34], [40, -30], [90, -44]], [2, 2.4, 2.2, 1.8], RIB, { cast: true }); for (const [x, y] of [[-20, -34], [18, -30.4]]) { for (const q of [-2, 0, 2]) K.tube([[x + q, y - 3.6], [x + q + 0.8, y + 3.6]], 0.9, SAIL, { cast: false }); }
      { const Q = T.sub(-26, -13, 0.1); Q.poly([[-8, -6], [8, -7], [9, 6], [-7, 7]], SAIL, { cast: true }, 0); for (const [x, y, u, v] of [[-8, -6, 8, -7], [8, -7, 9, 6], [9, 6, -7, 7], [-7, 7, -8, -6]]) for (let i = 0; i < 5; i++) { const t = (i + 0.5) / 5, X = mix(x, u, t), Y = mix(y, v, t); Q.ink([[X * 0.86, Y * 0.84], [X * 1.12, Y * 1.14]], 3, '#5c4438', 0); } }
      backStitch(T, [[-62, 0], [2, 0]], 13, { ...BIG, big: 1.8 });
      holdHand(K, { x: -25, y: 9, a: 0.44, k: 0.96, glove: 1 });
    }), hd = fine(210, 210, (K) => { thumbHand(K, {}); bandage(K); }), nd = fine(60, 20, (K) => { K.poly([[-22, 0, 1], [-14, -1], [14, -1.3], [18, -0.8], [18, 0.8], [14, 1.3], [-14, 1]], IRON, { cast: false }, 2); K.poly([[13, 0], [14, -0.6], [16.6, -0.6], [17, 0], [16.6, 0.6], [14, 0.6]], FELT, { cast: false, ol: 'none' }, 2); K.ink([[-14, -0.5], [10, -0.6]], 2, '#ffffff', 0); });
    const S0 = [2, -0.2], stay = (s) => (stop ? min(s, 0.5) : s), pose = (s) => { const u = (stay(s) % SW) / SW, d = sm(0.3, 0.44, u) * (1 - sm(0.44, 0.52, u)), up = sm(0.52, 0.86, u) * (1 - sm(0.93, 1, u)); return { x: mix(10, 6, d) + up * 25, y: mix(3, 1, d) - up * 26, a: up * -0.2, sink: d }; };
    return { paint(g) { g.drawImage(st, -st.width / 8, -st.height / 8, st.width / 4, st.height / 4); }, tick(g, s) {
      const p = pose(s), ex = p.x + 15, ey = p.y - 8.4; g.save(); g.lineCap = 'round'; g.strokeStyle = '#1c2c44'; g.lineWidth = 1.7; g.beginPath(); g.moveTo(...S0); g.quadraticCurveTo(mix(S0[0], ex, 0.5) - 4, mix(S0[1], ey, 0.5) + 13, ex, ey); g.stroke(); g.strokeStyle = '#5c80a2'; g.lineWidth = 0.9; g.stroke(); g.restore();
      g.save(); g.globalCompositeOperation = 'multiply'; glow(g, p.x + 12, p.y + 14, 24, '60,50,70', 0.5, 16); g.restore(); put(g, nd, p.x + 0.6, p.y - 0.4, -0.52 + p.a); put(g, hd, p.x + 5, p.y - 1, p.a); tone(g, f, 'rgba(112,104,146,1)', 'multiply'); vig(g, f, '12,10,28', 0.74); fire(g, f, s, 36, -40, 1.05); } };
  });
}
// ═════ 9 目に 火 ═════  顔の ほとんどは 夜の かげ。左から 火の 明かり
function eyes(W, H) {
  return scene(W, H, (f) => {
    const wide = f.wide, k = wide ? 2.5 : 2, fr = [0.2, 0.9, 0.5].map((q) => fine(f.w, f.h, (K) => harukaFace(K.sub(0, wide ? -4 : 4, -0.05, k * (wide ? 0.92 : 1)), { fire: q, look: [0.24, -0.16] })));
    return { paint(g) { g.fillStyle = '#10142a'; g.fillRect(f.x0, f.y0, f.w, f.h); }, tick(g, s) {
      const c = fr[[0, 1, 2, 1, 0, 2][Math.floor(s * 5) % 6]]; g.fillStyle = '#10142a'; g.fillRect(f.x0, f.y0, f.w, f.h); g.drawImage(c, -c.width / 8, -c.height / 8, c.width / 4, c.height / 4);
      g.save(); g.globalCompositeOperation = 'multiply'; const q = g.createLinearGradient(-60, 20, 60, -10); q.addColorStop(0, '#f0b48c'); q.addColorStop(0.4, '#a87a8c'); q.addColorStop(0.72, '#4c4a74'); q.addColorStop(1, '#262a50'); g.fillStyle = q; g.fillRect(f.x0, f.y0, f.w, f.h); g.restore();
      // 目の 高さだけ 明るく のこす
      const y0 = 0, b = g.createLinearGradient(0, f.y0, 0, f.y1), n = (v) => cl((v - f.y0) / f.h); b.addColorStop(0, 'rgba(8,8,22,0.94)'); b.addColorStop(n(y0 - 30), 'rgba(8,8,22,0.62)'); b.addColorStop(n(y0 - 13), 'rgba(8,8,22,0)'); b.addColorStop(n(y0 + 13), 'rgba(8,8,22,0)'); b.addColorStop(n(y0 + 34), 'rgba(8,8,22,0.72)'); b.addColorStop(1, 'rgba(8,8,22,0.95)'); g.fillStyle = b; g.fillRect(f.x0, f.y0, f.w, f.h);
      fire(g, f, s, -46, 26, 0.8); g.save(); g.globalCompositeOperation = 'screen'; const e = k * (wide ? 0.92 : 1), ox = 8.6 * e, oy = wide ? -2 : 7; for (const d of [-1, 1]) glow(g, d * ox - 0.6, oy - d * 0.8, 6 * e / 2.2, '255,150,50', 0.34 * flick(s * 1.3 + d)); g.restore(); } };
  });
}
const CUTS = { nest, map, seam, nade, knot, case: caseCut, sew: (w, h) => sewCut(w, h, 0), sewstop: (w, h) => sewCut(w, h, 1), eyes };
export const CUTS18 = Object.keys(CUTS);
export const paintCut18 = (id, W, H) => CUTS[id]?.(W, H) || null;
// 第2幕の 大写し（c18b-cut-art.js）でも おなじ どうぐを 使う
export { scene, fine, put, glow, vig, tone, weave, folds, joint, nail, SU, so, mix, sm, cl, rnd, OLD, YOUNG, YNAIL, WOOD };
export { thumbHand, holdHand, rr, THR, IRON, FELT, SAIL };
export { bandage, lap, piece, SEAM, BIG, nadeX, night, fire, fray }; // 第4幕の 大写し（c18d-cut-te.js）で つかう
