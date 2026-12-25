// 第5部 第3章 第1幕（第159回）の 人: 卵番 c17x_keeper（＋_fly _hand _knock _land _leaf _roll _hold _sit _sleep _tuck _cook）・葉の かさ c17x_umb
//   卵番 … 背は 子どもくらい。角の 丸い 四角い 体（うすい 緑の 古い 鉄）に、やわらかい こけの ぼうし。顔は 体の 上半分の まど、目は だいだい色の 灯り。足は 四角（広場の へこみと おなじ 形）
//   名前は 物語の 係の 仮の 絵（c17x-npc-art.js）と おなじ。そちらが 先に ここを 見る。1たんい = 1ドット（8倍で かく）。原点は 足もとの まん中。左むきが もと、右は うらがえし
import { kit, renderNpc } from './c15-buddy-art.js';
import { M6 } from './mon-fine-kit.js';

const so = (r, l) => M6(r, l, [-0.48, -0.16, 0.18, 0.54, 0.88]), TAU = Math.PI * 2;
export const MET = so(['#6c7c68', '#8a9a80', '#acb89a', '#ced4b4', '#eeeed2', '#ffffff'], '#364438'), LIMB = so(['#4c5a4e', '#64745f', '#839278', '#a6b294', '#ccd4b4', '#f0f0d8'], '#2a362e'), MOS = so(['#4c7c44', '#689c4c', '#8cbc5c', '#b4d878', '#dcf4a4', '#fcffdc'], '#30543c'), PANE = so(['#26342f', '#2e3e38', '#384a42', '#465a50', '#5e7466', '#8aa090'], '#1a2420');
const UMB = so(['#4a7c58', '#649c68', '#88bc7c', '#b0d898', '#d8f0bc', '#fcffe8'], '#2c5040'), LEAFM = so(['#4c7468', '#66907e', '#88b498', '#b0d6b4', '#dcf4d4', '#ffffff'], '#30504c'), PET = so(['#e8d8c0', '#f4e8d4', '#fffaf0', '#ffffff', '#ffffff', '#ffffff'], '#8c7058');
export { so, LEAFM, PET };
export const box = (w, y0, y1, c = 1.6) => [[-w + c, y1], [-w, y1 - c], [-w, y0 + c], [-w + c, y0], [w - c, y0], [w, y0 + c], [w, y1 - c], [w - c, y1]];
export const riv = (K, x, y) => { K.dot(x + 0.25, y + 0.3, 0.62, 0.62, '#5a6856'); K.dot(x, y, 0.5, 0.5, '#fbfbe4'); };
// 目: だいだい色の 灯り。open 1 … あく・0 … 閉じる（やさしい 弓）
const eye = (K, x, y, open, s = 1) => { if (!open) { K.ink([[x - 1.7 * s, y + 0.2], [x, y + 1.2], [x + 1.7 * s, y + 0.2]], 3, '#e8a868', 4); return; } K.glow(x, y, 3.4, 3.6, '#ff9c40', 0.5); K.dot(x, y, 1.45 * s, 2, '#ffac4c'); K.dot(x, y + 0.2, 1 * s, 1.5, '#ffdc90'); K.dot(x - 0.4 * s, y - 0.8, 0.5 * s, 0.6, '#ffffff'); };
export const moss = (K, l, ol = 'line') => { K.part({ cast: false, ol }); for (const [x, y, r, q = 0.62] of l) K.cv.ell(...K.F([x, y]), r * K.s, r * q * K.s, MOS, { bulge: 0.8 }); };
const foot = (K, x, y, w = 3.1) => { const T = K.sub(x, y); T.poly(box(w, -4.6, 0, 0.8), LIMB, { cast: false }, 2); T.ink([[-w + 0.8, -3.9], [w - 1, -3.9]], 2, '#d8dcc0', 0); };
const arm = (K, a, b, c) => { K.tube([a, b, c], [1.7, 1.6, 1.5], LIMB); const T = K.sub(c[0], c[1], Math.atan2(c[0] - b[0], b[1] - c[1]) + Math.PI); T.poly(box(2.2, -1, 3, 0.9), MET, {}, 2); };
// 頭の こけの 芽: 小さな 葉 2まいと 白い 花（ねると 花が とじる）
const sprout = (K, x, y, open, sw) => { const T = K.sub(x, y, sw); T.ink([[0, 1], [0.2, -3.4]], 3, '#5c8c48', 3); for (const d of [-1, 1]) T.poly([[0, -1.4], [d * 1.8, -3], [d * 3.6, -2.8], [d * 2, -1.2]], MOS, { cast: false }, 3); if (open) { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - 1.57; T.ball(0.2 + Math.cos(a) * 1.3, -4.4 + Math.sin(a) * 1.1, 0.95, 0.85, PET, { ol: 'soft', cast: false }); } T.dot(0.2, -4.4, 0.7, 0.6, '#ffc048'); } else T.ball(0.2, -4.2, 1, 1.4, PET, { cast: false }); };
// 体: v … 'f' 前・'b' 後ろ・'s' 左むき。y0 … 体の 下の はし・sq … つぶれ
function body(K0, v, { y = -3.6, sq = 0, open = 1, tilt = 0, sw = 0, bare = 0 }) {
  const K = K0.sub(0, y, tilt), w = v === 's' ? 9 : 10, h = 18.4 - sq, id = K.poly(box(w + sq * 0.3, -h, 0, 2.2), MET, { sph: [-3, -h * 0.6, w * 1.7, h * 0.95] }, 3);
  K.crease([[-w, -5.4], [0, -5], [w, -5.4]], 0.5, -0.4, [id]); K.crease([[-w, -4.8], [0, -4.4], [w, -4.8]], 0.4, 0.22, [id]); for (const x of v === 's' ? [-6.4, 6] : [-7.8, 7.8]) { riv(K, x, -2.6); }
  K.glow(w - 2, -1, 5, 2.6, '#b8704c', 0.4); K.glow(-w + 1, -6.4, 2, 3.4, '#b8704c', 0.34); // うすい さび
  if (v === 'b') { const p = K.poly(box(5.4, -h + 5, -7, 1.2), LIMB, { ol: 'soft', cast: false, clip: id }, 2); for (const q of [-10.6, -8.8]) K.crease([[-3.6, q], [3.6, q]], 0.5, -0.4, [p]); for (const x of [-4, 4]) riv(K, x, -h + 6.6); }
  else { const c = v === 's' ? -1.9 : 0, p = K.sub(c, 0), q = p.poly(box(v === 's' ? 6.4 : 7.4, -h + 3.6, -7.2, 1.9), PANE, { cast: false, clip: id, n: 'flat', bias: 0.1 }, 3); K.cv.cur = q; p.ink([[-4.4, -h + 4.6], [-1, -h + 4.4]], 2, '#a8c0b0', 0); for (const d of [-1, 1]) eye(p, d * (v === 's' ? 2.7 : 3.3) - (v === 's' ? 0.6 : 0), -h * 0.62 + 0.2, open, v === 's' && d < 0 ? 0.86 : 1); }
  if (bare) return K;
  // こけの ぼうし: 前は 目の 上まで、かたほうの かたへ たれる
  const T = -h; moss(K, v === 'b' ? [[-7, T + 1, 4.2], [7, T + 1, 4.2], [-3, T + 2.6, 4.6, 0.8], [3.4, T + 2.2, 4.4, 0.8], [0, T - 0.8, 6]] : v === 's' ? [[w - 1.4, T + 5, 2.4, 1], [-w + 2, T + 0.8, 3.4, 0.7], [w - 2.4, T + 1.6, 3.8, 0.8], [2.4, T + 0.4, 4.2, 0.62], [-2.4, T + 0.2, 4, 0.6], [0.6, T - 1, 5.2, 0.6]] : [[-w + 1.6, T + 4.6, 2.4, 1], [-w + 2.4, T + 1.4, 3.8, 0.8], [w - 2, T + 1, 3.4, 0.7], [3, T + 0.4, 4, 0.6], [-2, T + 0.6, 4.4, 0.62], [0.6, T - 1, 5.4, 0.6]]);
  for (const [x, q] of [[-5, T - 0.6], [2, T - 2.4], [6.6, T + 0.2], [v === 's' ? w - 2 : -w + 2, T + 3.6]]) K.dot(x, q, 0.5, 0.44, '#fbffd4'); moss(K, [[w - 1.4, -4, 1.9, 0.8]], 'soft'); sprout(K, 1.6, T - 3, open, sw); return K;
}
// 葉の かさ: 大きな 1まいの 葉。葉の すじ・まるまった ふち
function umb(K, a = 0) {
  const T = K.sub(0, 0, a), id = T.poly([[-21, 2.6], [-17, -5], [-8, -10.4], [2, -11.6], [12, -8.6], [19, -2.6], [23, 3.4], [16, 1.6], [10, 3.4], [4, 1.4], [-3, 3.4], [-9, 1.4], [-15, 3.6]], UMB, { sph: [-5, -4, 26, 13] }, 4);
  T.crease([[2, -11.4], [3, -5], [4, 1.4]], 0.8, -0.46, [id]); for (const l of [[[2, -11], [-4, -6], [-9, 1]], [[2, -11], [-9, -7.6], [-16, 0.6]], [[2, -11], [9, -5], [11, 2]], [[2, -11], [13, -5.4], [18, 0.6]]]) T.crease(l, 0.6, -0.34, [id]); T.ink([[-14, -5.4], [-7, -9.2], [0, -10.4]], 3, '#f4ffdc'); T.ink([[2, -11.4], [2.6, -13.6]], 4, '#4a7c58', 0);
}
const stem = (K, a, b) => K.tube([a, [(a[0] + b[0]) / 2 + 0.6, (a[1] + b[1]) / 2], b], [0.9, 0.8, 0.8], UMB, { cast: false });
const V = (dir) => (dir === 'up' ? 'b' : dir === 'down' || !dir ? 'f' : 's');
const legs = (K, v, l = 0, r = 0, wide = 0) => { const d = (v === 's' ? 4 : 5.2) + wide; foot(K, -d, -l); foot(K, d, -r); };
// ふつう: 4コマの 足ぶみ（1 … 左足・3 … 右足が すこし 上がる）
function stand(K, v, f, o = {}) {
  const l = f === 1 ? 1.5 : 0, r = f === 3 ? 1.5 : 0, y = -3.6 + (f % 2 ? 0.5 : 0), w = v === 's' ? 0 : 10.2, s = (l - r) * 0.5; legs(K, v, l, r);
  if (o.back) o.back(y); const far = v !== 's'; if (far && !o.noL) arm(K, [-w, y - 9], [-w - 2.6, y - 6.4 + s], [-w - 2, y - 2.6 + s]); if (far && !o.noR) arm(K, [w, y - 9], [w + 2.6, y - 6.4 - s], [w + 2, y - 2.6 - s]);
  body(K, v, { y, sw: (l - r) * 0.06, ...o }); if (!far && !o.noL) arm(K, [2, y - 7.6], [2.6 + s, y - 4.6], [1.6 + s * 1.6, y - 1.6]); if (o.front) o.front(y);
}
export const fold = (K, x, y) => { const id = K.poly([[x - 8, y], [x - 8.6, y - 2.6], [x - 7, y - 5.4], [x + 7, y - 5.4], [x + 8.6, y - 2.6], [x + 8, y]], MOS, {}, 3); K.crease([[x - 8, y - 3.4], [x + 8, y - 3.4]], 0.7, -0.5, [id]); K.crease([[x - 8, y - 2.8], [x + 8, y - 2.8]], 0.5, 0.3, [id]); for (const [a, b] of [[-5, -4.3], [0, -4.6], [5, -4], [-3, -1.4], [3, -1.6]]) K.dot(x + a, y + b, 0.5, 0.42, '#fbffd4'); };
const POT17 = so(['#38383e', '#4c4c54', '#66666e', '#888890', '#b8b8bc', '#f0f0f0'], '#222228'), STEW17 = so(['#b87838', '#d49448', '#ecb464', '#f8cc84', '#ffe4b0', '#fff8e0'], '#6c4424'), LADLE17 = so(['#a87848', '#c4945c', '#dcb078', '#f0cc9c', '#fce6c4', '#ffffff'], '#5c3c24');
const P = {
  '': [[36, 34], (K, v, f) => stand(K, v, f)],
  // 手を 上げる: 前・後ろは 絵の 右の 手、よこは 前の 手。ゆっくり ゆれる
  _hand: [[38, 36], (K, v, f) => stand(K, v, 0, v === 's' ? { noL: 1, front: (y) => arm(K, [-5, y - 8], [-10.6, y - 11], [-11.4 - (f % 2) * 0.7, y - 17]) } : { noR: 1, front: (y) => arm(K, [10, y - 10], [14, y - 13], [13.2 + (f % 2) * 0.8, y - 19]) })],
  // こつん: 手の 先が そっと さわる。小さな 光の しるし
  _knock: [[48, 34], (K, v, f) => stand(K, v, 0, { ...(v === 's' ? { noL: 1 } : { noR: 1 }), front: (y) => { const d = v === 's' ? -1 : 1, q = f % 2 ? 0.8 : 0; arm(K, [d * (v === 's' ? 5 : 10), y - 8], [d * 12, y - 8.4], [d * (15.4 + q), y - 7.4]); for (const [a, b, c, e] of [[20, -13, 21.6, -15], [21.4, -8.4, 23.6, -8.6], [20, -4, 21.6, -2.4]]) K.ink([[d * a, y + b + 1], [d * c, y + e + 1]], 4, '#fff0b8', 0); } })],
  // 葉で ふわり: 両手で 葉の じくを 持って ぶらさがる。足は ぶらん
  _fly: [[52, 62], (K0, v, f) => { const q = [0, 1, 0, -1][f], a = q * 0.05, K = K0.sub(0, 0, a); stem(K, [1.4, -20], [2.4, -48]); umb(K.sub(0.6, -47 + (f % 2) * 0.5, -a * 0.6)); const y = -4.6; foot(K, -5 + q * 0.6, 0.4 - Math.abs(q)); foot(K, 5 + q * 0.6, -0.2); if (v === 'b') { arm(K, [9.6, y - 13], [9, y - 21], [2.6, y - 23]); arm(K, [-9.6, y - 13], [-8, y - 20], [0.4, y - 25.4]); } body(K, v, { y, sw: -a * 3 }); if (v !== 'b') { arm(K, [9.4, y - 13], [9.4, y - 21], [3.2, y - 23.4]); arm(K, [-9.4, y - 13], [-8, y - 20.6], [0.2, y - 26]); } }],
  // どすん: ひざを まげて つぶれる。足の よこに 小さな 線
  _land: [[46, 32], (K, v, f) => { const q = f % 2 ? 0.8 : 0; foot(K, -7, 0, 3.4); foot(K, 7, 0, 3.4); arm(K, [-10, -11], [-14.4, -12.4 + q], [-17, -9.4 + q]); arm(K, [10, -11], [14.4, -12.4 + q], [17, -9.4 + q]); body(K, v, { y: -2, sq: 3.4 - q, sw: q * 0.1 }); for (const d of [-1, 1]) for (const [a, b] of [[13, -1], [15, -4]]) K.ink([[d * a, b], [d * (a + 3.4), b - 0.8]], 3, '#fff6d0', 0); }],
  // ごはんを つくる（第159回 第4幕）: 火に かけた なべと、おたま。前は なべが 手前・後ろは なべが 体の むこう。おたまは ゆっくり まわる。湯気
  _cook: [[52, 46], (K, v, f) => { const a = f * TAU / 4, q = [Math.cos(a) * 1.8 + (v === 's' ? 0 : 3.4), Math.sin(a) * 0.7], C = K.sub(v === 's' ? -11 : 0, v === 'b' ? -5.4 : 0.6), pot = () => { for (const x of [-5, 0, 5]) C.ink([[x, -1.6], [x * 1.3, 0.4]], 5, '#3c3a3c', 0); C.ball(0, -5.6, 9, 5.2, POT17); C.ball(0, -9.6, 8.6, 2.6, POT17, { cast: false, bias: 0.2 }); C.ball(0, -9.7, 7.2, 1.8, STEW17, { cast: false, ol: 'soft' }); for (const [x, y, c] of [[-3.4, -9.8, '#ff9c50'], [2.6, -9.2, '#8cc45c'], [4.2, -10.3, '#ff9c50'], [-0.6, -10.6, '#fff0b8']]) C.dot(x, y, 0.8, 0.55, c); for (const d of [-1, 1]) C.ink([[d * 8.6, -8], [d * 10.4, -7.4], [d * 8.8, -5.6]], 4, '#4c4a50', 3); },
    ladle = (h) => { C.tube([[q[0] + 1, -10], [(q[0] + h[0]) / 2 + 0.8, (h[1] - 10) / 2 - 0.6], h], [0.8, 0.7, 0.7], LADLE17, { cast: false }); C.ball(q[0] + 0.8, -10 + q[1], 1.9, 1.1, LADLE17, { cast: false }); }, puff = () => { for (const [x, y, r, o] of (v === 's' ? [[-5, -15, 2.6, 0], [-1, -19, 3, 2], [-7, -21, 2.4, 1]] : [[-12, -14, 2.6, 0], [-13.4, -21, 3, 2], [13.6, -19, 2.4, 1]])) { const u = ((f + o) % 4) / 4, X = x + Math.sin(a + o) * 0.8, Y = y - u * 3, z = r * (0.8 - u * 0.24); C.dot(X, Y, z, z * 0.9, '#d4e0e4'); C.dot(X - 0.2, Y - 0.3, z * 0.8, z * 0.7, '#ffffff'); C.dot(X + z * 0.8, Y + z * 0.7, z * 0.5, z * 0.44, '#f0f6f8'); } };
    if (v === 'b') { pot(); stand(K, v, 0, { noR: 1, front: (y) => { const X = 13.4 + Math.sin(a) * 0.8; K.tube([[12.6, y - 9], [13, y - 16], [X, y - 21]], [0.8, 0.8, 0.8], LADLE17, { cast: false }); K.ball(X + 0.4, y - 22.6, 2.8, 2.1, LADLE17, { cast: false }); K.ball(X + 0.4, y - 23, 1.9, 1.1, STEW17, { cast: false, ol: 'soft' }); arm(K, [10, y - 9], [14.6, y - 8.6], [12.8, y - 13]); } }); for (const [x, y, r, o] of [[-13.4, -21, 2.4, 0], [-10.6, -27, 1.8, 2]]) { const u = ((f + o) % 4) / 4, X = x + Math.sin(a + o) * 0.7, z = r * (0.84 - u * 0.24); K.dot(X, y - u * 3, z, z * 0.9, '#d4e0e4'); K.dot(X - 0.2, y - u * 3 - 0.3, z * 0.8, z * 0.7, '#ffffff'); } }
    else stand(K, v, 0, { noR: v !== 's', noL: v === 's', front: (y) => { pot(); ladle(v === 's' ? [4.4, y - 11.6] : [11.6, y - 9]); arm(K, v === 's' ? [3, y - 5.6] : [10, y - 7], v === 's' ? [-2, y - 4.4] : [14.4, y - 6], v === 's' ? [-6.4, y - 7] : [12, y - 9]); puff(); } }); }],
  _leaf: [[36, 38], (K, v, f) => stand(K, v, f, { front: (y) => { const T = K.sub(-3, y - 21.6, -1.2), id = T.poly([[0, -7], [3.4, -2], [2.6, 3.6], [0, 7], [-2.6, 3.6], [-3.4, -2]], LEAFM, {}, 3); T.crease([[0, -7], [0, 7]], 0.6, -0.4, [id]); } })],
  // ころがる: 4コマで 1しゅう
  _roll: [[34, 32], (K, v, f) => { const T = K.sub(0, -13, -f * Math.PI / 2), B = T.sub(0, 10.4); foot(B, -5, 2.2); foot(B, 5, 2.2); body(B, 'f', { y: 0 }); arm(B, [-9.6, -9], [-11, -5], [-7.4, -2.6]); arm(B, [9.6, -9], [11, -5], [7.4, -2.6]); }],
  _hold: [[38, 34], (K, v, f) => stand(K, v, f, { noL: 1, noR: 1, ...(v === 'b' ? { back: (y) => fold(K, 0, y - 2) } : { front: (y) => { const x = v === 's' ? -6 : 0; fold(K.sub(x, y + 1.6), 0, 0); fold(K.sub(x + 0.4, y - 3.2), 0, 0); for (const d of v === 's' ? [1] : [-1, 1]) arm(K, [v === 's' ? 5 : d * 10, y - 8], [v === 's' ? 4 : d * 11.6, y - 2], [v === 's' ? -1 : d * 7.4, y - 0.4]); } }) })],
  _sit: [[38, 32], (K, v, f) => { const q = f % 2 ? 0.3 : 0; arm(K, [-10, -9 + q], [-13, -6], [-12.4, -2]); arm(K, [10, -9 + q], [13, -6], [12.4, -2]); body(K, v, { y: -0.6 + q }); if (v !== 'b') { for (const d of [-1, 1]) { const T = K.sub(d * 5.6, 1.4); T.poly(box(3.6, -5, 0, 1), LIMB, {}, 2); T.poly(box(2.4, -4, -1, 0.8), MET, { ol: 'soft', cast: false }, 2); } } }],
  // ねむる: 目の 灯りが 消えて、首を かたむける。息で ゆっくり 上下
  _sleep: [[40, 34], (K, v, f) => { const q = f % 2 ? 0.7 : 0; arm(K, [-10, -8 + q], [-12.6, -4.6], [-10.6, -0.8]); arm(K, [10, -8 + q], [13, -5], [12, -1]); body(K, v, { y: -0.6, sq: q, open: 0, tilt: -0.09, sw: -0.12 }); for (const d of [-1, 1]) { const T = K.sub(d * 5.6, 1.4); T.poly(box(3.6, -5, 0, 1), LIMB, {}, 2); T.poly(box(2.4, -4, -1, 0.8), MET, { ol: 'soft', cast: false }, 2); } }],
  // こけの 毛布を かけて もらって ねむる
  _tuck: [[44, 34], (K, v, f) => { const q = f % 2 ? 0.7 : 0; body(K, 'f', { y: -0.6, sq: q, open: 0, tilt: -0.07, sw: -0.12 }); K = K.sub(0, 1.2); const id = K.poly([[-15, 1], [-14.6, -3], [-11.4, -7.6 + q], [0, -9 + q], [11.4, -7.6 + q], [14.6, -3], [15, 1], [8, 1.8], [0, 1.2], [-8, 1.8]], MOS, { sph: [-4, -4, 20, 12] }, 4); K.crease([[-11, -5.4 + q], [0, -6.6 + q], [11, -5.4 + q]], 0.7, -0.36, [id]); for (const [x, y, r] of [[-8, -7.6, 3], [-2.6, -8.6, 3.2], [3, -8.5, 3.2], [8.4, -7.4, 3]]) K.ball(x, y + q, r, 1.9, MOS, { cast: false }); for (const [x, y] of [[-9, -2], [-3, -4], [4, -1.6], [9, -3.4], [0, 0.4]]) { K.dot(x, y + q * 0.5, 0.6, 0.5, '#fbffd4'); } for (const x of [-10, -4, 3, 9]) K.crease([[x, -4 + q], [x + 0.8, 0.8]], 0.6, -0.2, [id]); }],
};
const SITS = new Set(['_sit', '_sleep', '_tuck']); // 足や 毛布が 前に 出る ぶん、上に おく
export function paintC17aSpecial(kind, dir, f0 = 0) {
  if (kind === 'c17x_umb') return { done: renderNpc([56, 32], 2, (cv, F) => { const K = kit(cv, F).sub(0, -1, 0, 2), T = K.sub(0, 0, 0.1); stem(T, [1, 0], [2.4, -15]); umb(T.sub(0.6, -14)); }) };
  if (!kind.startsWith('c17x_keeper')) return null; const p = P[kind.slice(11)]; if (!p) return null;
  const v = V(dir), d = renderNpc(p[0], 2, (cv, F) => p[1](kit(cv, F).sub(0, SITS.has(kind.slice(11)) ? -4.4 : -1.4, 0, 2), v, ((f0 % 4) + 4) % 4)); return { done: v === 's' && dir === 'right' ? d.flipX() : d };
}
