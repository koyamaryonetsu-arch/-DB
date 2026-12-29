// 第6部 第1章 第1幕の 人（大人びた 体つき。頭は 3つ半）: ハルカ c18a_haruka
//   場面の 形（名前の うしろに）: _open 羽を 広げる・_fall 落ちる・_land 着く（よろける）・_turn 振り向く・_out 外を 向く（顔は 画面の 右上）・_kaze おなじで 風を うける
//     _sit ひざを かかえて すわる・_crouch しゃがんで くつの どろを 見る・_sew 羽を ぬう・_sewlook 針を 持った まま 振り向く・_face 大きい 顔（40×40）。うしろに 気もち _warau _odoroku _sabishii _okoru
//   1たんい = 半ドット（4マス目）。原点は 足もとの まん中。左むきが もと、右は うらがえし。骨組み（こし・むね・ひじ・手・ひざ・足）を きめて、服を 着せる
import { kit, renderNpc } from './c15-buddy-art.js';
import { M6, MonCanvas, at } from './mon-fine-kit.js';
import { harukaFace } from './c18a-face-art.js';
import { paintOrca, ORCA_KINDS } from './c18a-orca-art.js';
import { backStitch } from './c18a-stitch.js';
import { paintC18aFuura, C18A_FUURA } from './c18a-fuura-art.js';

const so = (r, l) => M6(r, l, [-0.48, -0.16, 0.18, 0.54, 0.88]);
// 色: 日に 焼けた はだ・日に さらした 布。あざやかな 色は 凧の 赤だけ
export const SKIN = so(['#8a4a34', '#ac6444', '#cc845a', '#e2a274', '#f2c094', '#ffe0bc'], '#4c2420');
const HAIR = so(['#2a2432', '#3c3240', '#54444c', '#745c58', '#9c7c68', '#ccac8c'], '#1c1624'), SAIL = so(['#8c8474', '#aca48c', '#ccc4a8', '#e4dec4', '#f6f2de', '#ffffff'], '#443e40');
const INDI = so(['#28344c', '#344664', '#445c7e', '#587698', '#7898b4', '#a8c4d4'], '#1a2034'), REDK = so(['#782c30', '#9c3c38', '#c05444', '#d87454', '#eca078', '#ffd0ac'], '#421a24'), MUST = so(['#7c5c2c', '#a07c38', '#c49c48', '#dcbc68', '#f0d898', '#fff4cc'], '#443020');
const TROU = so(['#3c3834', '#504a42', '#686052', '#827864', '#a09680', '#c8c0a8'], '#241e22'), BOOT = so(['#38281f', '#503a2a', '#6c5038', '#8a6a4a', '#ac8c66', '#d4b890'], '#20151a'), WOOD = so(['#5c4434', '#7c6044', '#a08058', '#c0a074', '#dcc49c', '#f8e8cc'], '#33241f');
const ROPE = so(['#7c6848', '#9c865c', '#bca678', '#d8c498', '#eedcb8', '#fff6dc'], '#40321f'), BAND = so(['#a09890', '#beb6a8', '#d8d2c2', '#ece8da', '#fbf8ee', '#ffffff'], '#544c4c');
const LINE = '#2c1a22', IRIS = ['#5a2408', '#d07a14', '#ffd878'];
const cos = Math.cos, sin = Math.sin, lerp = (a, b, t) => a + (b - a) * t;

// ───── 手づくりの 羽（かさの 骨と 凧の 布。色の ちがう 布を ぬい合わせて ある）─────
// R … せなかの 付け根、W … 節（ふし）、A … 骨の むき、L … 骨の 長さ、d … 外の むき、far … 向こうがわ、flip … 骨が うらがえる
const OLDS = so(['#746c60', '#928a78', '#b2a890', '#cec4a8', '#e8dfc6', '#fbf6e4'], '#3a343a'), UMBR = so(['#1f2838', '#28344a', '#36465e', '#4a5e76', '#688096', '#9cb4c0'], '#141826'), RIBS = so(['#343a46', '#4a525e', '#666f7a', '#8a939a', '#b8c0c2', '#e8ecea'], '#20232e'), CLOTHS = [REDK, OLDS, UMBR, MUST, OLDS];
function rigWing(K, R, W, A, L, d, o = {}) {
  const far = o.far ? -0.3 : 0, tips = A.map((a, i) => [W[0] + d * cos(a) * L[i], W[1] + sin(a) * L[i]]), n = tips.length, tight = Math.abs(A[1] - A[0]) < 0.24;
  const inner = o.inner || [lerp(R[0], tips[n - 1][0], 0.42), lerp(R[1], tips[n - 1][1], 0.42) + 3];
  // 布（下から 上へ かさねる）
  const pan = [];
  pan.push([K.poly([[...R, 1], [...W, 1], [...tips[n - 1], 1], inner], CLOTHS[n % 5], { cast: false, bias: far - 0.1 }, 3), W, tips[n - 1]]);
  for (let i = n - 2; i >= 0; i--) { const a = tips[i], b = tips[i + 1], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], k = o.flip ? -0.16 : Math.min(0.2, Math.hypot(a[0] - b[0], a[1] - b[1]) * 0.022), s = [lerp(m[0], W[0], k), lerp(m[1], W[1], k)]; pan.push([K.poly([[...W, 1], [...a, 1], s, [...b, 1]], CLOTHS[i % 5], { cast: false, bias: far + (i % 2 ? 0.06 : 0) }, 3), W, a, b, s, i]); }
  // しわ・ぬい目・つぎ
  for (const [id, w, a, b, s, i] of pan) { if (!b) continue; for (const t of [0.34, 0.66]) { const e = [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]; K.crease([[lerp(w[0], e[0], 0.25), lerp(w[1], e[1], 0.25)], [lerp(w[0], e[0], 0.8), lerp(w[1], e[1], 0.8)]], 0.6, t < 0.5 ? -0.24 : 0.16, [id]); }
    if (!o.far && !tight) for (let q = 0.28; q < 0.94; q += 0.14) { const x = lerp(w[0], b[0], q), y = lerp(w[1], b[1], q), u = lerp(x, lerp(w[0], s[0], q), 0.16), v = lerp(y, lerp(w[1], s[1], q), 0.16); K.ink([[x + (u - x) * 0.4, y + (v - y) * 0.4], [u, v]], 2, i % 2 ? '#8a5a44' : '#f0e4c4', 0); }
    if (i === (o.patch ?? 1) && !o.far && !tight) { const c = [lerp(w[0], s[0], 0.66), lerp(w[1], s[1], 0.66)], T = K.sub(c[0], c[1], Math.atan2(s[1] - w[1], s[0] - w[0])); T.poly([[-2, -1.7], [2, -1.9], [2.2, 1.6], [-1.8, 1.9]], REDK, { cast: false, ol: 'soft', bias: far }, 0); for (const [x, y] of [[-2, -1], [2, -1.2], [-1.8, 1.2], [2.2, 0.8]]) T.ink([[x - 0.7, y], [x + 0.7, y]], 2, '#f4ecd4', 0); } }
  // かさの 骨（うすい 鉄）と 先の 玉、太い 柄（竹）
  for (let i = 0; i < n; i++) { const p = tips[i], m = [lerp(W[0], p[0], 0.5) + (o.flip ? -d * 1.6 : 0), lerp(W[1], p[1], 0.5) - (o.flip ? 2 : 0.5)]; K.tube([W, m, p], [0.55, 0.42, 0.34], RIBS, { cast: false, bias: far, ol: 'soft' }); K.ball(p[0], p[1], 0.75, 0.75, MUST, { cast: false, bias: far }); }
  K.tube([R, [lerp(R[0], W[0], 0.5) + d * 0.6, lerp(R[1], W[1], 0.5) - 0.4], W], [1.15, 1, 1.1], WOOD, { cast: false, bias: far });
  const T = K.sub(W[0], W[1], Math.atan2(W[1] - R[1], W[0] - R[0])); for (const x of [-1.8, -0.8, 0.2]) T.tube([[x, -1.5], [x + 0.3, 1.5]], 0.55, ROPE, { cast: false, ol: 'soft', bias: far });
}
// 凧の しっぽ（細い 布の ひもに、ちょう結び）。w … 風
function kiteTail(K, p, a, len, w, m = REDK) { const n = 9, P = Array.from({ length: n }, (_, i) => { const t = i / (n - 1); return [p[0] + cos(a) * len * t, p[1] + sin(a) * len * t + sin(t * 6 + w * 2.6) * 1.7 * t]; }); K.tube(P, [0.42, 0.36, 0.3], ROPE, { cast: false, ol: 'soft' }); for (const [i, c] of [[4, m], [6, MUST], [8, INDI]]) { const T = K.sub(P[i][0], P[i][1], a + 0.4 * sin(i + w * 2)); for (const d of [-1, 1]) T.poly([[0, 0], [d * 0.7 - 0.6, d * 2.1], [d * 0.7 + 1, d * 1.9]], c, { cast: false }, 0); } }

// 羽の 形。k … 0 たたむ・1 広げる
const FOLD = { A: [1.2, 1.36, 1.53, 1.7], L: [30, 33, 32, 26] }, OPEN = { A: [-0.62, -0.08, 0.5, 1.12], L: [25, 30, 29, 23] };
function wingPose(k, root, d, side, w = 0) { const A = FOLD.A.map((a, i) => lerp(a - (side ? 0.18 : 0.06), OPEN.A[i] + w * 0.05 * (i + 1) * 0.6, k)), L = FOLD.L.map((l, i) => lerp(l, OPEN.L[i], k)); return [root, [root[0] + d * lerp(side ? 6.4 : 6.2, 12, k), root[1] - lerp(12.6, 9.4, k) + w * k * 0.8], A, L, d]; }

// ───── 頭 ─────（原点は 頭の まん中。半けい 7）
// 目: 切れ長で つり目。ひとみは 日の 色
function eyeH(K, x, y, d, S, side) {
  const w = side ? 3 : 3.5, h = 3.7; if (S.shut) { K.ink([[x - w * 0.5, y + 0.5], [x, y + 1.1], [x + w * 0.5, y + 0.5]], 3, LINE); return; }
  K.eye(x, y, w, h, { side: d, iris: IRIS, lid: S.mood === 'odoroku' ? 0.02 : 0.2, tilt: S.mood === 'okoru' ? 0.2 : 0.12, pr: 0.42, ir: 0.8, look: S.look || (side ? [-0.4, 0] : [0, 0]), bold: true, rim: LINE, lash: true });
}
const browH = (K, x, y, d, S) => { const u = S.mood === 'odoroku' ? -0.9 : 0, q = S.mood === 'sabishii' ? -0.7 : S.mood === 'okoru' ? 0.7 : 0.12; K.tube([[x - d * 2, y + q + u + 0.1], [x + d * 0.2, y - 0.45 + u], [x + d * 2.3, y - 0.3 * q + 0.35 + u]], [0.62, 0.62, 0.3], HAIR, { ol: 'none', cast: false }); };
const scrape = (K, x, y) => { for (const [a, b] of [[0, 0], [0.9, 0.5], [-0.5, 0.9]]) K.ink([[x + a - 0.8, y + b + 0.4], [x + a + 0.7, y + b - 0.4]], 2, '#a83c34', 0); };
const plaster = (K, x, y, a) => { const T = K.sub(x, y, a); T.poly([[-1.9, -0.8], [1.9, -0.8], [1.9, 0.8], [-1.9, 0.8]], BAND, { cast: false, ol: 'soft' }, 0); T.dot(0, 0, 0.4, 0.4, '#b8a890'); };
function mouthH(K, x, y, S, side) { const m = S.mood; if (m === 'odoroku') { K.poly(side ? [[x - 0.6, y - 0.9], [x + 1.4, y - 0.7], [x + 1.2, y + 1.3], [x, y + 1.7]] : [[x - 1.3, y - 0.8], [x + 1.4, y - 1], [x + 1, y + 1.5], [x - 0.8, y + 1.6]], so(['#2c0c18', '#3c1420', '#4a1826', '#6a2834', '#8a3c44', '#a85858'], '#1c0810'), { cast: false, ol: 'soft', n: 'flat' }); return; } if (m === 'warau') { K.poly([[x - 2, y - 0.5], [x + 1.8, y - 0.7], [x + 0.6, y + 1.2], [x - 0.9, y + 1.1]], BAND, { cast: false }, 3); return; } K.ink(side ? [[x - 0.4, y], [x + 0.9, y + 0.1], [x + 1.6, y - 0.2]] : [[x - 1.6, y + 0.2], [x, y - 0.05], [x + 1.5, y - (m === 'sabishii' ? -0.5 : m === 'okoru' ? -0.4 : 0.15)]], 3, '#5c2424'); }
// えりあしの 短い 毛先（自分で 切った。むきは 風しだい）
function hairTail(K, x, y, a, w, back) { const s = back ? 0.62 : 0.72, T = K.sub(x, y, a + w * 0.12, s); for (const [b, l, r] of [[0.5, 6.6, 1.8], [-0.42, 7.4, 1.8], [0.04, 8.2, 2.1]]) T.lock([-2, 0], [cos(b * 1.5) * l * 0.5, sin(b * 1.5) * l * 0.5], [cos(b) * l, sin(b) * l + w * 0.7], r, HAIR); }
function head(K, v, S = {}) {
  const w = S.w || 0, wd = S.wind || 0; // wd … 前から 吹く 風の 強さ
  if (v === 's') {
    hairTail(K, 6, -1.6, lerp(0.95, 0.12, wd), w);
    K.poly([[5.4, -3], [7.4, 0.4], [6.2, 5], [3.4, 6.6], [1.4, 3]], HAIR, { cast: false }); // えりあし
    K.poly([[-6.4, -3.4], [-6.8, -0.6], [-7.7, 1.4], [-6.7, 2.2], [-6.6, 4], [-5.4, 6.4], [-3, 7], [0.8, 5.2], [3.6, 2.4], [4.6, -2], [1, -6.6], [-4, -6.4]], SKIN, { sph: [-2, -1, 9, 9] });
    K.ball(2.5, 0.9, 1.3, 1.9, SKIN, { ol: 'soft', cast: false }); K.ink([[2.3, 0], [2.9, 1], [2.2, 1.8]], 2, '#7c3c2c'); K.dot(2.4, 3.1, 0.55, 0.7, '#d8b050'); // 耳と 真ちゅうの 耳かざり
    K.glow(-4.8, 1.6, 2, 1, '#a83c28', 0.4); eyeH(K, -3.9, -0.1, -1, S, 1); browH(K, -4, -2.9, -1, S); plaster(K, -2.2, 3.1, -0.3); mouthH(K, -5.8, 4.5, S, 1);
    K.poly([[-6.4, -2.6, 1], [-6.6, -6], [-3.4, -8.9], [1.4, -9.4], [6, -7], [7.7, -2.4], [6.6, 2.4], [4.2, 3.2, 1], [3.5, -0.8], [1.4, -1, 1], [0.8, 1.8, 1], [-0.6, -2.6], [-2.6, -4.2], [-4.4, -3.8]], HAIR, { sph: [0, -3.4, 9.6, 8.4] });
    for (const [a, b, c, r] of [[[-3, -7.6], [-7, -7.2 + w * 0.3], [-8.4 + wd * 5, -3 - wd * 5], 1.6], [[-1, -8.4], [-3.4, -4.4], [-5.6 + wd * 5, -2 - wd * 5], 1.5], [[1, -8.8], [3, -11.4], [7 + wd * 2, -11 + w * 0.5], 1.5], [[4, -7.6], [7.6, -8.6], [10.4, -6.2 + w * 0.6], 1.4]]) K.lock(a, b, c, r, HAIR);
    K.crease([[-3, -7.6], [2, -7.4], [6, -3.6]], 0.6, 0.3); return;
  }
  if (v === 'b') {
    K.poly([[-7.2, -3], [-6.8, 3], [-3.8, 6.8], [3.8, 6.8], [6.8, 3], [7.2, -3], [4, -8.4], [-4, -8.4]], HAIR, { sph: [-1.4, -2.6, 9, 9.4] }); for (const d of [-1, 1]) { K.ball(d * 7, 1, 0.9, 1.7, SKIN, { ol: 'soft', cast: false }); K.lock([d * 4.6, 2], [d * 6.6, 5], [d * 5.6 + w * 0.4, 8.4], 1.4, HAIR); }
    for (const x of [-4.4, -2, 2.2, 4.6]) K.crease([[x * 0.4, -8], [x * 1.1, -4], [x * 0.5, 0.6]], 0.5, x < 0 ? 0.28 : -0.24); for (const [a, b, c] of [[[3.4, -7.8], [1.4, -11.2], [-3 + w * 0.4, -11.4]], [[-0.4, -8.8], [-4.4, -11], [-8.6 + w * 0.4, -8.4]], [[-3.6, -7.4], [-7.6, -7.8], [-9.8, -4.4 + w * 0.4]]]) K.lock(a, b, c, 1.4, HAIR);
    hairTail(K, 0.4, 1.4, lerp(1.35, -0.5, wd), w, 1); return;
  }
  // 前（むすんだ 毛先が 右の うしろに 見える）
  hairTail(K, 5.4, -2, lerp(0.75, 0.1, wd), w, 1); for (const d of [-1, 1]) K.poly([[d * 5, -2], [d * 7.4, 0], [d * 6.8, 5.4], [d * 4.4, 7.4], [d * 3.6, 3]], HAIR, { cast: false });
  K.poly([[-6.5, -2], [-6.3, 2], [-4.4, 5.4], [-1.4, 7.4], [1.4, 7.4], [4.4, 5.4], [6.3, 2], [6.5, -2], [3.6, -6.6], [-3.6, -6.6]], SKIN, { sph: [-1, -0.6, 9.4, 9.4] }); K.dot(6.5, 3.4, 0.55, 0.7, '#d8b050');
  K.glow(0, 1.4, 4.4, 1, '#a83c28', 0.34); for (const d of [-1, 1]) { eyeH(K, d * 3.1, 0.3, d, S); browH(K, d * 3.3, -2.5, d, S); } K.ink([[-0.3, 2.6], [0.4, 3]], 2, '#8a4430', 0); mouthH(K, 0, 5, S); scrape(K, -4.4, 3.4); plaster(K, 0.1, 1.7, 0.08);
  K.poly([[-7.2, 1.6, 1], [-7.6, -3.4], [-5.2, -7.8], [0, -9.3], [5.2, -7.8], [7.6, -3.4], [7.2, 1.6, 1], [5.9, -1.6], [4.9, -3.8, 1], [2.4, -4.8], [0.6, -2.4, 1], [-1, -4.4], [-3.4, -2.2, 1], [-5, -3.6], [-6, -1.4]], HAIR, { sph: [-1, -4, 9.4, 7.6] });
  for (const [a, b, c, r] of [[[-1.4, -8.6], [-4.8, -7], [-5.2 + w * 0.3, -1.6 - wd * 2], 1.7], [[0.4, -8.8], [1.6, -6], [-0.6 + w * 0.3, -1.4 - wd * 2], 1.5], [[2, -8.4], [5.4, -6.4], [6.8 + w * 0.3, -0.6 - wd * 2], 1.6], [[-3.4, -7.8], [-1.4, -11.2], [3 + w * 0.4, -11.4], 1.7], [[0.4, -8.8], [4.4, -11], [8.6 + w * 0.5, -8.4], 1.6], [[3.6, -7.4], [7.6, -7.8], [9.8 + w * 0.5, -4.4], 1.4]]) K.lock(a, b, c, r, HAIR);
}

// ───── 体 ─────
const hand = (K, e, h, m, r = 1.75) => { const a = Math.atan2(h[1] - e[1], h[0] - e[0]), T = K.sub(h[0], h[1], a); T.ball(0.7, 0, r * 1.12, r, m, { cast: false }); T.tube([[-0.2, -r * 0.5], [1.2, -r * 1.05]], [0.7, 0.5], m, { cast: false, ol: 'soft' }); T.crease([[1.2, 0.2], [2.2, 0.3]], 0.3, -0.4); };
// うで。glove … 手袋を した ほう（帆布の そでを ひじまで。もう かたほうは 日に 焼けた うで）
function arm(K, s, e, h, glove, far) { const b = far ? -0.24 : 0; if (glove) { K.tube([s, e, h], [2.4, 1.95, 1.6], INDI, { bias: b }); K.tube([[lerp(e[0], h[0], 0.55), lerp(e[1], h[1], 0.55)], h], [2.15, 1.9], BOOT, { cast: false, bias: b }); hand(K, e, h, BOOT, 1.9); }
  else { K.tube([s, e, h], [2, 1.65, 1.35], SKIN, { bias: b }); K.tube([s, [lerp(s[0], e[0], 0.62), lerp(s[1], e[1], 0.62)]], [2.5, 2.5], INDI, { cast: false, bias: b }); const q = K.sub(lerp(e[0], h[0], 0.62), lerp(e[1], h[1], 0.62), Math.atan2(h[1] - e[1], h[0] - e[0])); for (const x of [-1.5, 0, 1.5]) q.tube([[x - 0.3, -1.6], [x + 0.5, 1.6]], 0.72, BAND, { cast: false, ol: 'soft', bias: b }); hand(K, e, h, SKIN); if (!far) scrape(K, lerp(s[0], e[0], 0.9), lerp(s[1], e[1], 0.9)); } }
// あし。t … つま先の むき（-1 左・0 前・1 右）・p … 足首の かたむき
function leg(K, h, k, f, t, far, p = 0, o = {}) { const b = far ? -0.26 : 0, a = [f[0], f[1] - 2.6], c = [lerp(k[0], a[0], 0.34), lerp(k[1], a[1], 0.34)];
  K.tube([k, a], [1.75, 1.35], SKIN, { bias: b }); if (!far) scrape(K, lerp(k[0], a[0], 0.62), lerp(k[1], a[1], 0.62)); const T = K.sub(a[0], a[1], p);
  T.poly(t ? [[-t * 2.1, -2.4], [t * 1.7, -2.4], [t * 2.2, -0.2], [t * 4.8, 1], [t * 4.8, 2.5], [-t * 2.2, 2.6]] : [[-2, -2.4], [2, -2.4], [2.6, 0.8], [2.3, 2.8], [-2.3, 2.8], [-2.6, 0.8]], BOOT, { bias: b, cast: false }); T.tube([[-2, -1.8], [2, -1.6]], 0.6, ROPE, { cast: false, ol: 'soft', bias: b });
  K.tube([h, k, c], [2.9, 2.45, 2.5], TROU, { bias: b }); const U = K.sub(c[0], c[1], Math.atan2(a[1] - k[1], a[0] - k[0]) - Math.PI / 2); U.poly([[-2.7, -0.6], [2.7, -0.6], [2.9, 2], [0, 2.6], [-2.9, 2]], TROU, { cast: false, bias: b + 0.12 }, 2);
  if (o.patch) { K.poly([[k[0] - 1.9, k[1] - 1.8], [k[0] + 1.7, k[1] - 2], [k[0] + 1.9, k[1] + 1.4], [k[0] - 1.7, k[1] + 1.7]], MUST, { cast: false, ol: 'soft', bias: b }, 0); for (const q of [-1.2, 0.6]) K.ink([[k[0] - 2.4, k[1] + q], [k[0] - 1.4, k[1] + q]], 2, '#5c4030', 0); } }
// 胴（こしが 原点、上へ 15）
function torso(K, v, S) {
  const s = v === 's', w = S.w || 0;
  if (s) { K.poly([[-3.2, -13.8], [-4.2, -10], [-3.4, -5], [-3.6, 0.6], [3.4, 0.8], [3.2, -5], [4, -10], [2.8, -14]], INDI); K.poly([[-1.6, -14.6], [-3.6, -11], [-2.6, -4.6], [-1.4, -2.6], [3.9, -2], [3.6, -6], [4.4, -11], [2.6, -14.6]], SAIL, { cast: false }); K.crease([[2, -12], [2.4, -7], [1.6, -3]], 0.6, -0.3); for (let y = -11; y < -3; y += 1.7) K.ink([[-2.6, y], [-1.6, y + 0.2]], 2, '#a87850', 0); K.tube([[-2.6, -13.4], [0.4, -8.4], [3.8, -5]], 0.8, ROPE, { cast: false }); }
  else { K.poly([[-5.6, -13.4], [-5.2, -8.6], [-4, -4], [-4.6, 0.8], [4.6, 0.8], [4, -4], [5.2, -8.6], [5.6, -13.4], [2, -15], [-2, -15]], INDI);
    if (v === 'f') { K.poly([[-2, -11.4], [0, -13.6], [2, -11.4], [1.2, -14.8], [-1.2, -14.8]], SKIN, { ol: 'none', cast: false }, 3); for (const d of [-1, 1]) K.poly([[d * 1.8, -15], [d * 5.9, -13.4], [d * 5.6, -8], [d * 4.7, -2.6], [d * 1.5, -2], [d * 1.2, -7], [d * 2.1, -11]], SAIL, { cast: false }); for (let y = -10.4; y < -2.6; y += 1.9) for (const d of [-1, 1]) K.ink([[d * 1.6, y], [d * 2.7, y + 0.2]], 2, '#a87850', 0); K.poly([[2.6, -6.4], [4.6, -6.6], [4.5, -4], [2.8, -3.8]], REDK, { cast: false, ol: 'soft' }, 0); for (const d of [-1, 1]) K.tube([[d * 4, -14], [d * 2.6, -9.6], [d * 5, -5]], 0.75, ROPE, { cast: false }); }
    else { K.poly([[-2, -15], [-5.9, -13.4], [-5.6, -8], [-4.8, -2.4], [0, -1.6], [4.8, -2.4], [5.6, -8], [5.9, -13.4], [2, -15]], SAIL, { cast: false }); K.crease([[0, -14], [0.3, -8], [0, -2.4]], 0.5, -0.4); K.poly([[-4.4, -6.6], [-1.6, -6.8], [-1.4, -3.8], [-4, -3.6]], MUST, { cast: false, ol: 'soft' }, 0); } }
  K.tube([[s ? -3.7 : -4.7, -0.6], [0, 0.2], [s ? 3.6 : 4.7, -0.6]], 1, ROPE, { cast: false }); if (v !== 'b') { const x = s ? 1 : -3.4; K.tube([[x + 2, 0.2], [x + 2.6, 3 + w * 0.3], [x + 2.2, 5]], [0.6, 0.5, 0.4], ROPE, { cast: false }); K.poly([[x - 1.8, 0], [x + 1.6, 0], [x + 1.8, 3.8], [x - 1.7, 4]], BOOT, { cast: false }, 2); K.dot(x, 1.2, 0.5, 0.5, '#e8c878'); }
}
const neck = (K, a, b) => K.tube([a, b], [2, 1.9], SKIN, { cast: true });
// 体 ぜんぶ。P … 骨組み
function figure(K, P) {
  const { v, hip, lean = 0, S } = P, T = K.sub(hip[0], hip[1], lean), g = (x, y) => { const c = cos(lean), s = sin(lean); return [hip[0] + x * c - y * s, hip[1] + x * s + y * c]; };
  const sh = v === 's' ? [g(-0.4, -12.6), g(0.8, -12.8)] : [g(-5.4, -12.2), g(5.4, -12.2)], nk = g(v === 's' ? -0.4 : 0, -14), hd = P.head || [...g(v === 's' ? -1.6 : 0, -23), 0], hv = P.hv || v, Wg = P.wings;
  const wing = (i, o) => { if (!Wg) return; const [k, w = 0, more = {}] = Wg[i]; if (more.raw) return rigWing(K, g(...more.raw.R), more.raw.W, more.raw.A, more.raw.L, more.raw.d, { ...o, ...more }); const d = v === 's' ? 1 : i ? 1 : -1, root = g(v === 's' ? 3 : d * 3, -11.6); return rigWing(K, ...wingPose(k, root, d, v === 's', w), { ...o, ...more }); };
  if (P.pre) P.pre(K, g);
  const H = () => head(P.flip ? kit(K.cv, at(...K.F([hd[0], hd[1]]), K.F.rot + (hd[2] || 0), K.s, -1)) : K.sub(hd[0], hd[1], hd[2] || 0), hv, S);
  if (v === 's') { wing(1, { far: 1 }); arm(K, sh[1], ...P.arms[1], 1, 1); leg(K, g(0.8, 0.4), ...P.legs[1].slice(0, 2), -1, 1, P.legs[1][2]); leg(K, g(-0.4, 0.4), ...P.legs[0].slice(0, 2), -1, 0, P.legs[0][2], { patch: 1 }); if (!P.wingTop) wing(0, {}); neck(K, nk, hd); torso(T, v, S); if (P.wingTop) wing(0, {}); H(); if (P.mid) P.mid(); arm(K, sh[0], ...P.arms[0], 0); return; }
  if (v === 'f') { wing(0, {}); wing(1, {}); neck(K, nk, hd); if (!P.post) for (const i of [0, 1]) leg(K, g(i ? 2.4 : -2.4, 0.4), ...P.legs[i].slice(0, 2), P.toe?.[i] || 0, 0, P.legs[i][2], { patch: i }); torso(T, v, S); arm(K, sh[0], ...P.arms[0], 0); arm(K, sh[1], ...P.arms[1], 1); H(); if (P.post) { for (const i of [0, 1]) leg(K, g(i ? 2.4 : -2.4, 0.4), ...P.legs[i].slice(0, 2), 0, 0, 0, { patch: i }); P.post(K, g); } return; }
  for (const i of [0, 1]) leg(K, g(i ? 2.4 : -2.4, 0.4), ...P.legs[i].slice(0, 2), P.toe?.[i] || 0, 0, P.legs[i][2]); arm(K, sh[0], ...P.arms[0], 1); arm(K, sh[1], ...P.arms[1], 0); neck(K, nk, hd); torso(T, v, S); wing(0, {}); wing(1, {}); if (Wg) for (const d of [-1, 1]) K.tube([g(d * 4.4, -13.6), g(d * 1.6, -10), g(-d * 3.6, -4.6)], 0.75, ROPE, { cast: false }); H();
}

// ───── すがた ─────
const V = { left: 's', down: 'f', up: 'b' };
function stand(K, dir, f, S = {}) { // 歩く 2コマ
  const v = V[dir], y = f ? 0.7 : 0, w = f ? 1 : -1, h = [0, -20 + y];
  if (v === 's') return figure(K, { v, hip: h, lean: -0.05, S: { ...S, w }, wings: [[0, 0], [0.05, 0]], arms: f ? [[[3.4, -26], [1.6, -19.6]], [[-3.4, -26.6], [-6.4, -21]]] : [[[-0.6, -25.4], [-3.6, -19.8]], [[2.6, -26], [2.4, -19.6]]], legs: f ? [[[1.6, -11], [6.4, -0.9], 0.5], [[-3.8, -11.6], [-5, 0]]] : [[[-2.2, -10.6], [-0.8, 0]], [[-0.8, -11.4], [3.4, -1.2], 0.35]] });
  const a = f ? 1 : -1, arms = [[[-7.6, -26 + y], [-7.4 - a * 0.4, -19.8 + y + a * 0.6]], [[7.6, -26 + y], [7.4 - a * 0.4, -19.8 + y - a * 0.6]]];
  return figure(K, { v, hip: h, S: { ...S, w }, wings: [[0, 0], [0, 0]], arms, legs: [[[-2.9, -10.6 - (f ? 1 : 0)], [-2.8, f ? -1.6 : 0]], [[2.9, -10.6 - (f ? 0 : 1)], [2.8, f ? 0 : -1.6]]] });
}
// 羽を 広げる: 柄を 両手で にぎり、足を ふんばる
function open(K, dir, f, S = {}) {
  const v = V[dir], w = f ? 1 : -1, s = { ...S, w, wind: 0.5 };
  if (v === 's') { kiteTail(K, [4, -21], 0.12, 24, w); return figure(K, { v, hip: [0.6, -18], lean: -0.26, S: s, wings: [[0.94, w], [1, -w, {}]], wingTop: 1, arms: [[[-0.6, -31.4], [4.4, -36.4]], [[-7.4, -30], [-6.6, -36]]], legs: [[[-5, -10.6], [-6, 0]], [[3.8, -9.6], [9.4, -0.4], 0.24]] }); }
  return figure(K, { v, hip: [0, -18.6], S: s, wings: [[1, w], [1, w]], arms: [[[-9.4, -30.4], [-11, -36.4]], [[9.4, -30.4], [11, -36.4]]], legs: [[[-4.4, -9.8], [-5.6, 0]], [[4.4, -9.8], [5.6, 0]]], toe: [-1, 1], pre: (Q) => { for (const d of [-1, 1]) kiteTail(Q, [d * 4, -21], d > 0 ? 0.5 : Math.PI - 0.5, 19, w * d, d > 0 ? REDK : MUST); } });
}
// 落ちる: 頭が 下。かたほうの 骨が うらがえり、足が うく
function fall(K, dir, f, S = {}) {
  const w = f ? 1 : -1, Q = K.sub(0, -25 + w * 0.6, -1.02 + w * 0.05); kiteTail(Q, [3, 1], -0.1, 22, w);
  figure(Q, { v: 's', hip: [2, 5], lean: -0.5, S: { ...S, mood: 'odoroku', w, wind: 1 }, head: [-9.4, -16, -0.24], arms: [[[-10, -1.4], [-15.4, 2.6 + w]], [[-9, -13], [-17, -13 + w]]], legs: [[[-1, 13.6], [6.6, 18.6 + w], 0.5], [[8.6, 12.6], [15, 17 - w], 0.3]],
    wings: [[0, 0, { flip: 1, raw: { R: [3, -11.6], W: [7.6, -13 + w * 0.5], A: [-0.95, -0.5, 0, 0.5].map((a) => a + w * 0.05), L: [22, 25, 24, 19], d: 1 } }], [0, 0, { raw: { R: [3, -11.6], W: [2, -19], A: [-1.5, -1.1, -0.66, -0.3].map((a) => a - w * 0.05), L: [21, 23, 21, 16], d: 1 } }]], wingTop: 1 });
}
// 振り向く: 体は 向こうを 向いた まま、肩ごしに こちらを 見る
function turn(K, dir, f, S = {}) { const w = f ? 1 : -1; figure(K, { v: 'b', hip: [0, -20], S: { ...S, w, look: [-0.5, 0.1], wind: 0.35 }, hv: 's', flip: 1, head: [0.8, -43, -0.05], wings: [[0.04, 0], [0.1, w]], arms: [[[-8.2, -27], [-6.6, -21]], [[7.8, -26.4], [8, -20]]], legs: [[[-3, -10.4], [-3.4, 0]], [[2.8, -10.6], [3.2, 0]]], toe: [-1, 0] }); }
// 外を 向く: 体は 後ろ姿、顔は 画面の 右上（フウラ・鳥と おなじ むき）。_kaze … 向かい風に 髪と ひもが 流れる
function out(K, dir, f, S = {}, wd = 0) {
  const w = f ? 1 : -1, q = wd ? w : 0;
  figure(K, { v: 'b', hip: [0, -20], S: { ...S, w: q, wind: wd, look: [-0.4, -0.3] }, hv: 's', flip: 1, head: [1, -43.4, -0.24], wings: wd ? [[0.4 + w * 0.03, -w], [0.3, w]] : [[0, 0], [0, 0]], arms: wd ? [[[-9.4, -28], [-9.4, -35]], [[8, -26.2], [7.6, -19.8]]] : [[[-7.8, -26.4], [-7.6, -20]], [[7.8, -26.4], [7.6, -20]]], legs: [[[-3, -10.4], [-3.4, 0]], [[3, -10.4], [3.4, 0]]], toe: [0, 1], pre: wd ? (Q) => kiteTail(Q, [-3, -21], Math.PI - 0.12, 22, w) : null });
}
// 着く: ひざを まげて ふみとどまる（少し よろける）
function land(K, dir, f, S = {}) { const w = f ? 1 : -1, y = f ? 0 : 1.6; figure(K, { v: 's', hip: [1.6, -14 + y], lean: -0.42 + w * 0.06, S: { ...S, w, mood: S.mood || 'okoru', wind: 0.3 }, wings: [[0.62, w], [0.7, -w]], wingTop: 1, arms: [[[2.4, -22 + y], [6.4, -17 + y]], [[-11.4, -20 + y], [-16, -23 + y]]], legs: [[[-7.6, -11 + y], [-5.4, 0]], [[4.6, -7 + y * 0.6], [10.6, -0.6], 0.3]] }); }
// しゃがんで くつの どろを 見る
function crouch(K, dir, f, S = {}) { const w = f ? 1 : -1; figure(K, { v: 's', hip: [4, -8], lean: -0.46, S: { ...S, w: 0, look: [-0.4, 0.7] }, head: [-8, -26, -0.2], wings: [[0.02, 0], [0.06, 0]], arms: [[[-7.4, -12], [-14.4 + w * 0.5, -3.6]], [[-6, -12], [-8.4, -6]]], legs: [[[-7, -12.4], [-4.4, 0]], [[-3, -6], [7, -0.8], 0.5]] }); }
// 羽を ひざに のせて ぬう。look … 手を 止めて、声の した 方（画面の 右上）を 振り向く
function sew(K, dir, f, S = {}, look = 0) {
  const w = look ? 0 : f ? 1 : -1, hy = look ? -17.4 : f ? -20 : -13.6, hx = look ? -9 : f ? -10.4 : -8.6;
  const lap = () => { const id = K.poly([[-17, -2], [-19, -7], [-12, -10.4], [-2, -9], [5, -5], [10, -1.4], [6, 0.4], [-6, 0.6], [-14, 0.4]], OLDS, { cast: true }); K.poly([[-19.4, -7, 1], [-25, -3], [-22, 0.4, 1], [-15, -1], [-14, -8]], REDK, { cast: false }); K.poly([[-3, -9, 1], [5, -5], [10.4, -1.4, 1], [3, -1.6], [-4, -3.4, 1]], UMBR, { cast: false }); for (const l of [[[-13, -10], [-20, -3], [-25, 0]], [[-12, -10], [-9, -4], [-5, 0]], [[-11, -10], [0, -7], [11, -1]]]) K.tube(l, [0.6, 0.5, 0.4], RIBS, { cast: false, ol: 'soft' }); backStitch(K, [[-13.4, -6], [-5.6, -3]], 7, { t: 2 }); void id; };
  figure(K, { v: 's', hip: [3, -4], lean: -0.16, S: { ...S, w, look: look ? [-0.4, -0.3] : [-0.4, 0.8], mood: S.mood }, flip: look, head: look ? [0, -26.6, -0.16] : [-2.6, -25.4 + (f ? 0.2 : 0), -0.22], arms: [[[-0.6, -9.6], [hx, hy]], [[-5, -10], [-14.4, -8.4]]], legs: [[[-9.4, -7], [-1, -0.6]], [[-7.4, -6], [-10, -0.6]]], mid: lap });
  K.ink([[hx - 1.8, hy - 0.4], [hx - 4.8, hy - 1.6]], 3, '#e8eef2', 0); K.ink([[hx - 1.8, hy - 0.2], [mix2(hx, -11), mix2(hy, -5) + 1.6], [-11.4, -5.4]], 2, '#6a8aa8', 4); // 針と 糸
}
const mix2 = (a, b) => (a + b) / 2;
// ひざを かかえて すわる
function sit(K, dir, f, S = {}) {
  const v = V[dir], w = f ? 1 : -1, b = f ? 0.4 : 0, s = { ...S, w, mood: S.mood || 'sabishii' }, side = (d, x) => [0, 0, { raw: { R: [d * 3, -11.6], W: [d * x, -25], A: [0.8, 0.96, 1.12, 1.28], L: [21, 25, 25, 21], d } }];
  if (v === 's') return figure(K, { v, hip: [4, -3.4], lean: -0.2, S: { ...s, look: [-0.4, 0.3] }, head: [-1.4, -24.6 + b, -0.1], wings: [side(1, 15), side(1, 13)], arms: [[[-3.6, -9.6], [-10.4, -7.4]], [[-4, -11], [-10.6, -9]]], legs: [[[-7, -14], [-8.6, 0]], [[-6, -14.6], [-6.6, 0]]] });
  if (v === 'b') return figure(K, { v, hip: [0, -3.4], S: s, head: [0, -25.6 + b, 0], wings: [side(-1, 10.4), side(1, 10.4)], arms: [[[-7, -8.6], [-7.6, -5]], [[7, -8.6], [7.6, -5]]], legs: [[[-6, -8], [-5, 0]], [[6, -8], [5, 0]]] });
  return figure(K, { v, hip: [0, -4], S: { ...s, look: [0, 0.3] }, head: [0, -24.8 + b, 0], wings: [side(-1, 10.4), side(1, 10.4)], arms: [[[-7.4, -9.6], [-6.4, -8.6]], [[7.4, -9.6], [6.4, -8.6]]], legs: [[[-3.6, -13.4], [-3.4, 0]], [[3.6, -13.4], [3.4, 0]]],
    post: (Q) => { for (const [a, e, h, g] of [[[-5.6, -15.6], [-7.8, -10.4], [0.8, -8.4], 0], [[5.6, -15.6], [7.8, -10.4], [-1.4, -7.4], 1]]) arm(Q, a, e, h, g); } });
}
const ACTS = { open: [open, [66, 38]], fall: [fall, [62, 48]], turn: [turn, [38, 32]], out: [out, [40, 32]], kaze: [(K, d, f, S) => out(K, d, f, S, 1), [58, 34]], sit: [sit, [44, 25]], land: [land, [62, 34]], crouch: [crouch, [48, 26]], sew: [sew, [46, 26]], sewlook: [(K, d, f, S) => sew(K, d, f, S, 1), [46, 26]] }, MOODS = ['', 'warau', 'odoroku', 'sabishii', 'okoru'];
const HK = 0.9; // 背: 25ドット（人は 21）
const ONEWAY = new Set(['turn', 'out', 'kaze']); // むきが 1つだけの 形
const memo = new Map();
export function paintC18aSpecial(kind, dir, f) {
  if (!kind.startsWith('c18a_haruka')) return paintOrca(kind, dir, f) || paintC18aFuura(kind, dir, f); const l = kind.slice(12).split('_').filter(Boolean), act = ACTS[l[0]], big = l[0] === 'face', mood = act || big ? l[1] || '' : l[0] || ''; if (!MOODS.includes(mood)) return null;
  const d = dir === 'right' ? 'left' : dir, key = `${kind}|${dir}|${f % 2}`; if (memo.has(key)) return { done: memo.get(key) };
  const [fn, size] = act || [stand, [38, 32]], p = big ? renderNpc([40, 40], 2, (cv, F) => harukaFace(kit(cv, F).sub(0, -39), { mood })) : renderNpc(size, 2, (cv, F) => fn(kit(cv, F).sub(0, 0, 0, HK), d, f % 2, { mood })), q = !big && dir === 'right' && !ONEWAY.has(l[0]) ? p.flipX() : p; if (memo.size > 60) memo.clear(); memo.set(key, q); return { done: q };
}
export const C18A_SPECIALS = [...ORCA_KINDS, ...C18A_FUURA, ...['', ...Object.keys(ACTS), 'face'].flatMap((a) => MOODS.map((m) => ['c18a_haruka', a, m].filter(Boolean).join('_')))];
// 「フウラと飛ぶ」の 船の 列で、遠くを 飛ぶ 人（まだ だれだか 分からない）。後ろ姿で 羽を 広げる。look … こちらへ 顔を 向ける・u … 細かさ（絵は この 4ばい）→ { w, h, rgba }。足もとが 下の まん中
export function harukaSky(look, f = 0, u = 2) {
  const W = Math.round(35 * u) * 2, H = Math.round(48 * u), cv = new MonCanvas(W, H, u), K = kit(cv, at(0, 0, 0, u / 2)), w = f ? 1 : -1; for (const d of [-1, 1]) kiteTail(K, [d * 4, -21], d > 0 ? 0.9 : Math.PI - 0.9, 21, w * d, d > 0 ? REDK : MUST);
  figure(K, { v: 'b', hip: [0, -22], S: { w, wind: 0.8, look: [-0.7, 0.2] }, ...(look ? { hv: 's', flip: 1, head: [0.8, -45, -0.08] } : {}), wings: [[1, w], [1, w]], arms: [[[-9.4, -33.6], [-11, -39.6]], [[9.4, -33.6], [11, -39.6]]], legs: [[[-3.4, -13], [-2.4, -4]], [[2.6, -12.4], [3.4, -2.4]]], toe: [0, 0] });
  const m = cv.finish({ cast: 0.6 }); return { w: m.w, h: m.h, rgba: m.rgba };
}
export { figure as harukaFigure, HK as HARUKA_K, kiteTail }; // 第4幕の 動き（c18d-people.js）で つかう
