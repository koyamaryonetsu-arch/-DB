// 船大工の オルカじいさん（第6部で 描き直し。今までの c12a_orca も この 絵）: 青い 頭きん・白い ひげ・白い 前かけ
//   c12a_orca・c18a_orca … 立つ・歩く（2コマ）。c18a_orca の 場面の 形:
//   _sea 海を 見る 後ろ姿（手は せなかで 組む。顔は 画面の 右上）・_sit あぐら・_sitsea 後ろ姿で すわり 外を 見る・_nade ひざの 布の ぬい目を 親指で なでる（コマ 0 → 1 が 右から 左）・_tome 手を 止める
//   _musubi 結び目を 指で 押さえる・_mochi 布を 手に 取って 見る・_nuno 布を 返す・_hari 針の ケースを わたす・_te 手を 出す
//   1たんい = 半ドット。原点は 足もとの まん中。左むきが もと。骨組みの 考え方は c18a-npc-art.js（ハルカ）と おなじ
import { kit, renderNpc } from './c15-buddy-art.js';
import { M6, at } from './mon-fine-kit.js';
import { backStitch, SAILC } from './c18a-stitch.js';

const so = (r, l) => M6(r, l, [-0.48, -0.16, 0.18, 0.54, 0.88]);
export const OSKIN = so(['#8a4c38', '#aa6a4c', '#ca8c62', '#e0aa7e', '#f2caa0', '#ffe6c6'], '#4c2822');
const HAIR = so(['#8a8aa0', '#a8a8bc', '#c6c6d4', '#dedee8', '#f2f2f8', '#ffffff'], '#4a4860'), BLUE = so(['#1e3458', '#274772', '#305c90', '#4274a8', '#6496c0', '#9cc4dc'], '#141e38'), BRN = so(['#3c2820', '#543a2a', '#6e4e36', '#886444', '#a68060', '#c8a684'], '#241816');
const APR = so(['#8c8a90', '#b0aeae', '#d2cfc8', '#e8e6de', '#f8f7f0', '#ffffff'], '#48444e'), TRO = so(['#2c2628', '#3e3432', '#54463e', '#6a5a4c', '#867462', '#a89880'], '#1c181c'), BOOT = so(['#38241c', '#523626', '#6e4a32', '#8a6040', '#ac805a', '#d4ac84'], '#20141a'), WOOD = so(['#4a3024', '#684430', '#8a5e3e', '#aa7c52', '#c89e70', '#e8c89c'], '#2a1a18');
const LINE = '#33201f', { cos, sin } = Math, lerp = (a, b, t) => a + (b - a) * t;

// ───── 頭（原点は まん中。半けい 8）─────
// 目: 細く 小さい。まぶたが 重く、光は 小さく 1つ。下に たるみ、目じりに しわ
function eyeO(K, x, y, d, S, side) {
  const w = side ? 0.95 : 1.1, q = S.down ? 0.45 : 0;
  if (S.shut) K.ink([[x - 1.5, y + 0.2], [x, y + 0.7], [x + 1.5, y + 0.2]], 3, LINE); else {
    K.dot(x, y + 0.15, w * 1.42, 0.98, '#e6dcd0'); const lx = x + (S.look ? S.look[0] * 0.5 : side ? -0.24 : 0), ly = y + 0.1 + q; K.dot(lx, ly, 0.86, 0.9, '#2c5a90'); K.dot(lx, ly + 0.05, 0.42, 0.48, '#10203a'); K.dot(lx - 0.36, ly - 0.36, 0.22, 0.22, '#dcecf6');
    K.ink([[x - w * 1.6, y + (d < 0 ? 0.3 : -0.4)], [x - w * 0.3, y - 0.9 + q * 0.6], [x + w * 1.6, y + (d < 0 ? -0.4 : 0.3)]], 4, LINE); }
  K.ink([[x - 1.5, y + 1.7], [x, y + 2.1], [x + 1.6, y + 1.6]], 2, '#8e5440'); K.ink([[x - 0.9, y + 2.7], [x + 0.5, y + 2.9], [x + 1.7, y + 2.3]], 2, '#b87a5a'); for (const a of [-0.1, 0.8, 1.6]) K.ink([[x + d * 2.1, y + a * 0.7], [x + d * 3.4, y + a * 1.5 - 0.2]], 2, '#a4664a');
}
const browO = (K, x, y, d) => { K.tube([[x - d * 2, y + 1.3], [x + d * 0.2, y + 0.5], [x + d * 2.6, y + 1.3]], [1.15, 1.35, 0.9], HAIR, { cast: true, ol: 'soft' }); for (const [a, b] of [[0.2, 0.3], [1.6, 0.6]]) K.lock([x + d * a, y + b], [x + d * (a + 1.2), y + 0.1 + b], [x + d * (a + 2), y + 1.7 + b], 0.9, HAIR); };
function head(K, v, S = {}) {
  const w = S.w || 0;
  if (v === 's') {
    K.poly([[-6.6, -4], [-7.2, -1.2], [-9, 1.7], [-7.8, 2.9], [-7, 5], [-4, 8], [2, 7], [6, 4], [7.4, 0], [6.4, -5], [0, -8], [-5, -7]], OSKIN, { sph: [-1.4, -1, 10.6, 10.4] });
    K.poly([[2.6, -4], [7.6, -3.4], [7.8, 1.6], [6, 5.4], [3.2, 4.4], [4.4, 1], [3, -0.6]], HAIR, { cast: false }); for (const [a, b] of [[7.2, 3.4], [5.6, 6]]) K.lock([5, 1], [a, b - 2], [a + 0.6, b + 0.8 + w * 0.2], 1.4, HAIR);
    K.ball(2.8, 0.6, 1.7, 2.3, OSKIN, { ol: 'soft', cast: false }); K.ink([[2.6, -0.6], [3.5, 0.6], [2.6, 1.8]], 2, '#8a4c38');
    K.glow(-5, 2.4, 2, 1.1, '#b04830', 0.3); K.ink([[-6, 1.8], [-5, 3], [-4.6, 4.2]], 3, '#9a5c44'); K.ink([[-2.4, 2.2], [-1.8, 3.4]], 2, '#a4664a', 0); eyeO(K, -4.4, -0.8, -1, S, 1); browO(K, -4.2, -3.4, -1);
    K.poly([[2.4, 3], [0.6, 2.4], [-2.4, 3], [-5.4, 3.4], [-7.2, 4.4], [-7.6, 8], [-6.6, 12], [-4.6, 15.4 + w * 0.3, 1], [-1.6, 12.6], [1.8, 8.6], [3.4, 5]], HAIR, { cast: true }); for (const l of [[[-2, 5], [-4, 9], [-4.8, 13]], [[0.4, 4.6], [-1.4, 8.4], [-3, 12]], [[-4.6, 6], [-6, 9], [-6, 12]]]) K.crease(l, 0.7, -0.26);
    for (const [a, b, c] of [[[-6.8, 3.2], [-7.4, 5.4], [-5.4, 7.4]], [[-6.4, 3.2], [-4, 3.8], [-1.8, 6.6]]]) K.lock(a, b, c, 1.5, HAIR);
    K.poly([[-7.2, -3.6], [-6.8, -7], [-3, -10], [3, -10], [7, -7], [8.2, -2.6], [2, -3.2], [-4, -4]], BLUE, { sph: [-1, -3.6, 9.6, 8] }); K.tube([[-7, -4], [0, -3.9], [8, -2.8]], 0.9, BLUE, { cast: false }); for (const [x, y] of [[-3, -7], [1, -8], [4.4, -6], [0, -5.4]]) K.dot(x, y, 0.4, 0.4, '#a8c8e0');
    K.lock([7.6, -3], [10, -2.6 + w * 0.3], [11.4, 0.6 + w * 0.7], 1.5, BLUE); K.lock([7.6, -3], [9, -0.6], [9.2 + w * 0.3, 2.6], 1.4, BLUE); K.ball(7.8, -3, 1.3, 1.2, BLUE, { cast: false }); return;
  }
  if (v === 'b') {
    K.poly([[-7.8, -3], [-7.4, 3], [-4, 7.4], [4, 7.4], [7.4, 3], [7.8, -3]], OSKIN, { sph: [-1, 0, 10, 10] }); for (const d of [-1, 1]) K.ball(d * 8, 0.6, 1.3, 2.1, OSKIN, { ol: 'soft', cast: false });
    K.poly([[-7.8, -3.6], [-7.6, 2], [-5, 5.6], [0, 6.4], [5, 5.6], [7.6, 2], [7.8, -3.6]], HAIR, { sph: [-1, -1, 10, 9], cast: false }); for (const x of [-5, -2.4, 0, 2.4, 5]) K.crease([[x, -2], [x * 1.05, 2], [x * 0.9, 5.4]], 0.6, x < 0 ? 0.2 : -0.2);
    K.poly([[-8, -2.6], [-7.6, -6.6], [-4, -10], [4, -10], [7.6, -6.6], [8, -2.6], [0, -1.8]], BLUE, { sph: [-1.4, -4, 10, 8] }); K.tube([[-8, -3], [0, -2.2], [8, -3]], 0.9, BLUE, { cast: false }); for (const [x, y] of [[-4, -6], [0, -8], [4, -6.4], [1, -4.6]]) K.dot(x, y, 0.4, 0.4, '#a8c8e0'); for (const d of [-1, 1]) K.lock([0, -2.2], [d * 2, 0.4], [d * 2.6 + w * 0.4, 4], 1.5, BLUE); K.ball(0, -2.2, 1.5, 1.3, BLUE, { cast: false }); return;
  }
  for (const d of [-1, 1]) { K.poly([[d * 5, -3], [d * 8.4, -3], [d * 8.6, 2], [d * 7, 5.6], [d * 5, 5]], HAIR, { cast: false }); }
  K.poly([[-7.2, -3], [-7, 2], [-4.6, 6.6], [0, 8.4], [4.6, 6.6], [7, 2], [7.2, -3], [0, -8]], OSKIN, { sph: [-1.2, -0.6, 10.2, 10.4] }); for (const d of [-1, 1]) K.ball(d * 7.5, 0.8, 1.2, 2, OSKIN, { ol: 'soft', cast: false });
  K.glow(-4, 2.6, 2, 1, '#b04830', 0.3); K.glow(4, 2.6, 2, 1, '#b04830', 0.3); for (const d of [-1, 1]) { eyeO(K, d * 3.3, -0.4, d, S); browO(K, d * 3.1, -3, d); }
  K.poly([[-7, 2.4], [-4.4, 4], [-1.6, 3.4], [1.6, 3.4], [4.4, 4], [7, 2.4], [6.8, 7.6], [4.4, 12.4], [1.4, 15.2], [0, 17 + w * 0.3, 1], [-1.8, 15], [-4.6, 12.2], [-6.8, 7.6]], HAIR, { cast: true, sph: [-1.4, 6, 9, 11] }); for (const l of [[[-4.4, 6], [-4, 9.6], [-2.4, 13]], [[-1.8, 7.6], [-1.4, 11], [-0.4, 15]], [[2, 7.6], [2, 11], [0.8, 14.6]], [[4.6, 6], [4.4, 9.4], [2.8, 12.6]]]) K.crease(l, 0.7, -0.26);
  for (const d of [-1, 1]) { K.ink([[d * 2.2, 1.8], [d * 3.6, 3], [d * 4.6, 4.4]], 3, '#9a5c44'); K.ink([[d * 5.4, 2.6], [d * 5.8, 3.8]], 2, '#a4664a', 0); } K.ink([[-2.4, -3.9], [0, -3.6], [2.4, -3.9]], 2, '#a4664a'); K.ball(0, 2.2, 1.9, 1.7, OSKIN, { ol: 'soft', cast: false }); K.dot(-0.6, 1.6, 0.6, 0.45, '#ffe6c6'); for (const d of [-1, 1]) { K.lock([d * 0.3, 3.8], [d * 3, 4.2], [d * 5.4, 7.6], 1.7, HAIR); }
  K.poly([[-7.8, -2.4], [-7.6, -6.4], [-4, -9.8], [4, -9.8], [7.6, -6.4], [7.8, -2.4], [4, -4.2], [-4, -4.2]], BLUE, { sph: [-1.6, -4, 9.6, 8] }); K.tube([[-7.8, -2.8], [-4, -4.4], [0, -4.8], [4, -4.4], [7.8, -2.8]], 0.95, BLUE, { cast: false }); for (const [x, y] of [[-4.4, -6.8], [-1, -8], [2.6, -7.2], [5, -5.6], [0.4, -6]]) K.dot(x, y, 0.42, 0.42, '#a8c8e0');
}

// ───── 体 ─────
const hand = (K, e, h, th = 1) => { const T = K.sub(h[0], h[1], Math.atan2(h[1] - e[1], h[0] - e[0])); T.ball(0.6, 0, 2.6, 2.2, OSKIN, { cast: false }); for (const q of [-0.9, 0.1, 1.1]) T.tube([[1.6, q], [3.2, q * 0.9]], [0.75, 0.6], OSKIN, { cast: false, ol: 'soft' }); T.tube([[0, -1.6 * th], [2, -2.5 * th]], [0.95, 0.75], OSKIN, { cast: false, ol: 'soft' }); };
function arm(K, s, e, h, far, th) { const b = far ? -0.24 : 0; K.tube([s, e, h], [2.4, 2.15, 1.75], OSKIN, { bias: b }); for (const t of [0.4, 0.6]) K.crease([[lerp(e[0], h[0], t), lerp(e[1], h[1], t) - 0.6], [lerp(e[0], h[0], t + 0.1), lerp(e[1], h[1], t + 0.1) + 0.6]], 0.3, -0.24); K.tube([s, [lerp(s[0], e[0], 0.94), lerp(s[1], e[1], 0.94)]], [3.3, 2.9], BRN, { cast: false, bias: b }); const c = [lerp(s[0], e[0], 0.94), lerp(s[1], e[1], 0.94)], a = Math.atan2(e[1] - s[1], e[0] - s[0]), T = K.sub(c[0], c[1], a); T.tube([[0, -2.7], [0.5, 0], [0, 2.7]], 0.95, BRN, { cast: false, bias: b + 0.16 }); hand(K, e, h, th); }
function leg(K, h, k, f, t, far, p = 0) { const b = far ? -0.24 : 0, a = [f[0], f[1] - 2.8]; K.tube([h, k, a], [3.5, 2.9, 2.5], TRO, { bias: b }); const T = K.sub(a[0], a[1], p); T.poly(t ? [[-t * 2.4, -1.6], [t * 2, -1.6], [t * 3, 0.4], [t * 5.4, 1.2], [t * 5.4, 2.8], [-t * 2.6, 2.8]] : [[-2.4, -1.6], [2.4, -1.6], [3, 1], [2.7, 3], [-2.7, 3], [-3, 1]], BOOT, { cast: false, bias: b }); }
function torso(K, v, S) { // こしが 原点、上へ 15
  const w = S.w || 0; if (v === 's') {
    K.poly([[-4, -14], [-6.2, -9], [-6, -3], [-5, 2], [4.8, 2], [5, -4], [5.6, -10], [3.4, -14.8], [-1, -15.4]], BRN); K.crease([[3, -11], [2.6, -6], [3.4, -1]], 0.7, -0.24);
    if (S.sit) { K.poly([[-4.4, -11], [-6.6, -7], [-6.4, -1], [-3, 0.6], [-2, -5], [-2.6, -10]], APR, { cast: false }); } else { K.poly([[-4.6, -11.4], [-6.8, -7], [-6.6, 0], [-6.2 - w * 0.3, 9], [-1.4, 9.4], [-0.6, 1], [-1.6, -5], [-2.6, -10.6]], APR, { cast: false }); K.crease([[-3.6, 1], [-4, 8]], 0.6, -0.24); }
    K.tube([[-3, -11], [0.4, -14.4]], 0.7, APR, { cast: false }); K.tube([[-1, -1.6], [5, -1.8]], 0.7, APR, { cast: false }); return; }
  K.poly([[-7.4, -13], [-7.4, -8], [-6.4, -3], [-6.4, 2], [6.4, 2], [6.4, -3], [7.4, -8], [7.4, -13], [3, -15.4], [-3, -15.4]], BRN);
  if (v === 'b') { K.crease([[0, -13], [0.4, -8], [0, -3]], 0.6, -0.26); for (const d of [-1, 1]) K.tube([[d * 2.6, -15], [0, -8], [-d * 5.8, -2]], 0.75, APR, { cast: false }); K.tube([[-6.4, -1.4], [0, -0.6], [6.4, -1.4]], 0.85, APR, { cast: false }); for (const d of [-1, 1]) K.lock([0, -0.8], [d * 2.4, 0.6], [d * 2.2 + w * 0.3, 4], 0.9, APR); return; }
  K.poly([[-4.4, -11.4], [4.4, -11.4], [5.4, -4], [5.8, S.sit ? 0 : 9.2], [0, S.sit ? 1 : 10], [-5.8, S.sit ? 0 : 9.2], [-5.4, -4]], APR, { cast: false }, 2); for (const d of [-1, 1]) K.tube([[d * 4, -11], [d * 3.4, -14.8]], 0.75, APR, { cast: false }); if (!S.sit) { K.poly([[-2.6, 1.4], [2.6, 1.4], [2.4, 5], [-2.4, 5]], APR, { cast: false, ol: 'soft', bias: -0.1 }, 2); K.crease([[-3.6, 6], [-3.8, 9]], 0.5, -0.2); K.crease([[3.4, 5.6], [3.8, 9]], 0.5, -0.2); } K.tube([[-5.6, -1], [0, -0.4], [5.6, -1]], 0.6, APR, { cast: false, bias: -0.14 });
  K.poly([[-3.6, -9], [-1.8, -9], [-1.8, -6.6], [-3.6, -6.6]], APR, { cast: false, ol: 'soft', bias: -0.1 }, 0); K.tube([[-2.6, -10.8], [-2.8, -7.6]], 0.45, WOOD, { cast: false }); // むねの えんぴつ
}
function figure(K, P) {
  const { v, hip, lean = 0, S } = P, T = K.sub(hip[0], hip[1], lean), g = (x, y) => { const c = cos(lean), s = sin(lean); return [hip[0] + x * c - y * s, hip[1] + x * s + y * c]; }, sh = v === 's' ? [g(-0.4, -12), g(0.8, -12.4)] : [g(-7, -11.6), g(7, -11.6)], hd = P.head || [...g(v === 's' ? -2 : 0, -22), 0], hv = P.hv || v;
  const H = () => head(P.flip ? kit(K.cv, at(...K.F([hd[0], hd[1]]), K.F.rot + (hd[2] || 0), K.s, -1)) : K.sub(hd[0], hd[1], hd[2] || 0), hv, S), neck = () => K.tube([g(v === 's' ? -0.4 : 0, -13), hd], [3, 2.8], OSKIN);
  if (v === 's') { arm(K, sh[1], ...P.arms[1], 1); if (P.legs) for (const i of [1, 0]) leg(K, g(i ? 1 : -0.6, 0.6), ...P.legs[i].slice(0, 2), -1, i, P.legs[i][2]); else P.lap(K, 0); neck(); torso(T, v, S); if (P.lap) P.lap(K, 1); H(); if (P.mid) P.mid(K); arm(K, sh[0], ...P.arms[0], 0); if (P.top) P.top(K); return; }
  if (v === 'f') { if (P.legs) for (const i of [0, 1]) leg(K, g(i ? 3 : -3, 0.6), ...P.legs[i].slice(0, 2), 0, 0); else P.lap(K, 0); neck(); torso(T, v, S); if (P.lap) P.lap(K, 1); if (P.mid) P.mid(K); arm(K, sh[0], ...P.arms[0], 0, 1); arm(K, sh[1], ...P.arms[1], 0, -1); if (P.top) P.top(K); H(); return; }
  if (P.legs) for (const i of [0, 1]) leg(K, g(i ? 3 : -3, 0.6), ...P.legs[i].slice(0, 2), P.toe?.[i] || 0, 0); else P.lap(K, 0); if (!P.behind) for (const i of [0, 1]) arm(K, sh[i], ...P.arms[i], 0); neck(); torso(T, v, S); H(); if (P.behind) { arm(K, sh[0], ...P.arms[0], 0); arm(K, sh[1], ...P.arms[1], 0, -1); } if (P.top) P.top(K);
}
// 手の ひらに 乗る 帆布の 切れ端（返しぬい 1本。ふちは ほつれ）
function cloth(K, x, y, a = 0, s = 1, o = {}) {
  const T = K.sub(x, y, a, s), id = T.poly([[-6.4, -2.4, 1], [-2, -3], [3, -2.6], [6.8, -3, 1], [6, 0], [7.2, 2.6, 1], [3, 3], [0, 2.4, 1], [-3, 3.2], [-7, 2.4, 1], [-5.8, 0]], SAILC, { cast: true }, 2); T.crease([[-6, -1], [0, -1.2], [6, -1]], 0.5, -0.3, [id]); backStitch(T, [[-5.4, 0.3], [0, 0.1], [5.6, 0.3]], 8, { t: 2 });
  if (o.fold) T.poly([[-6, -2.6, 1], [0, -3.4], [0.6, 2.6], [-6.4, 2.6, 1]], SAILC, { cast: true, bias: -0.1 }, 2); for (const [p, q, r, u] of [[-6.6, 1.6, -8.4, 2.4], [6.8, -2.4, 8.4, -3.2], [6.8, 2.2, 8.2, 3.2], [-6.2, -2, -8, -2.8]]) T.ink([[p, q], [r, u]], 2, '#c8c0a8', 0);
}
function needleBox(K, x, y, a = 0) { const T = K.sub(x, y, a); T.poly([[-7, -1.8], [7, -1.8], [7.4, 0], [7, 2], [-7, 2], [-7.4, 0]], WOOD, { cast: true }, 3); T.crease([[-7, -0.2], [7, -0.2]], 0.5, -0.4); T.dot(0, 0, 0.7, 0.7, '#e8c878'); }

// ───── すがた ─────
const V = { left: 's', down: 'f', up: 'b' }, LEGS = { s: [[[-1.8, -8.6], [-2.4, 0]], [[1.8, -8.8], [3.4, 0]]], f: [[[-3.4, -8.6], [-3.6, 0]], [[3.4, -8.6], [3.6, 0]]] };
function stand(K, dir, f, S = {}) {
  const v = V[dir], y = f ? 0.7 : 0, w = f ? 1 : -1, hip = [0, -16.4 + y];
  if (v === 's') return figure(K, { v, hip, lean: -0.1, S: { ...S, w }, arms: f ? [[[2.4, -20.6], [-0.4, -14.6]], [[-1.6, -20.6], [-5.6, -15.6]]] : [[[-0.4, -20], [-4, -15]], [[2.6, -20.6], [1.6, -14.6]]], legs: f ? [[[1.6, -8.6], [5, -0.8], 0.4], [[-3.6, -9], [-4.6, 0]]] : LEGS.s });
  const a = f ? 1 : -1; return figure(K, { v, hip, S: { ...S, w }, arms: [[[-9.6, -21.4 + y], [-9.2, -15 + y + a * 0.6]], [[9.6, -21.4 + y], [9.2, -15 + y - a * 0.6]]], legs: [[[-3.4, -8.6], [-3.6, f ? -1.5 : 0]], [[3.4, -8.6], [3.6, f ? 0 : -1.5]]] });
}
// 海を 見る 後ろ姿。風が 無ければ 動かない（_sea は 2コマとも おなじ）
const sea = (K) => figure(K, { v: 'b', hip: [0, -16.4], S: { w: 0, look: [-0.4, -0.2] }, hv: 's', flip: 1, head: [1.2, -38.4, -0.14], behind: 1, arms: [[[-10, -21.6], [-1.6, -16.6]], [[10, -21.6], [1.8, -17.6]]], legs: LEGS.f, toe: [0, 1] });
// あぐら
const lapF = (K, k) => { if (!k) return; for (const d of [-1, 1]) { K.tube([[d * 4, -5], [d * 12.4, -4.4], [d * 11, -2.6]], [3.6, 3.2, 2.8], TRO); } K.tube([[10.6, -2.8], [2, -2.6], [-5, -2.4]], [2.8, 2.5, 2.3], TRO, { cast: false }); K.tube([[-10.6, -2.8], [-2, -1.8], [4, -1.6]], [2.8, 2.4, 2.2], TRO, { cast: false }); K.poly([[4, -3.4], [8.6, -3.4], [9, -0.4], [4.4, 0]], BOOT, { cast: false }); K.poly([[-5, -4.2], [-9.4, -4], [-9.6, -0.6], [-5.2, -0.6]], BOOT, { cast: false }); K.poly([[-6, -6.6], [6, -6.6], [8, -4.6], [0, -3.4], [-8, -4.6]], APR, { cast: false }); };
const lapS = (K, k) => { if (!k) return; K.tube([[2, -4], [-8, -5.4], [-6, -2.6]], [3.8, 3.3, 2.8], TRO, { bias: -0.2 }); K.tube([[-9, -3], [-2, -2.4], [3, -2]], [3, 2.6, 2.4], TRO); K.poly([[-10.4, -4.6], [-13, -3], [-13.4, -0.2], [-7.6, -0.2], [-7.6, -3.4]], BOOT, { cast: false }); K.poly([[-5, -8], [-9.4, -7.6], [-11, -5.2], [-3, -4.4]], APR, { cast: false }); };
const lapB = (K) => { for (const d of [-1, 1]) K.tube([[d * 3, -4], [d * 11, -3.6], [d * 9, -2.4]], [3.6, 3.1, 2.8], TRO); K.poly([[-7, -5], [7, -5], [7.6, -1], [0, 0], [-7.6, -1]], TRO, { cast: false }); };
function sit(K, dir, f, S = {}, o = {}) {
  const v = o.sea ? 'b' : V[dir], w = o.still || o.sea ? 0 : f ? 1 : -1, s = { ...S, w: o.cloth ? 0 : w, sit: 1, down: !!o.cloth };
  if (v === 'b') return figure(K, { v, hip: [0, -5], S: { ...s, look: [-0.4, -0.2] }, ...(o.sea ? { hv: 's', flip: 1, head: [1.2, -26.6, -0.14] } : {}), arms: [[[-10, -10.6], [-9, -4.8]], [[10, -10.6], [9, -4.8]]], lap: lapB });
  const n = o.cloth === 'tome' || o.cloth === 'musubi' ? 1 : f; if (v === 's') { const hx = o.cloth ? (n ? -4.6 : -10.4) : -8; return figure(K, { v, hip: [2, -5], lean: o.cloth ? -0.24 : -0.12, S: s, head: o.cloth ? [-3.4, -25.6, -0.2] : null, arms: [[[1.6, -9], [hx, -9 + (o.cloth === 'musubi' ? 0.6 : 0)]], [[-4, -9.6], [-12, -7.6]]], lap: lapS, mid: o.cloth ? (Q) => cloth(Q, -8.6, -7.4, -0.06, 0.92) : null }); }
  const hx = o.cloth ? (o.cloth === 'musubi' ? -0.6 : n ? 0.4 : -5.4) : -8; figure(K, { v, hip: [0, -5], S: s, head: o.cloth ? [0, -25.4, 0] : [0, -26.6, 0], arms: [[[-10.4, -10.4], [hx, -7.4]], [[10.4, -10.4], [o.cloth ? 7.6 : 8, -6.6]]], lap: lapF, mid: o.cloth ? (Q) => cloth(Q, 0.6, -6.4, 0, 1.1) : null });
}
// 立って 布を 見る・手を 出す・布を 返す・ケースを わたす
function hold(K, dir, f, S, what) {
  const v = dir === 'up' ? 's' : V[dir], w = f ? 1 : -1, look = what === 'mochi', y = -26; const s = { ...S, w: w * 0.6, down: look };
  const item = (x, q, a) => (Q) => { if (what === 'mochi' || what === 'nuno') cloth(Q, x, q, a, 0.94, { fold: what === 'nuno' }); if (what === 'hari') needleBox(Q, x, q, a); };
  if (v === 's') return figure(K, { v, hip: [0, -16.4], lean: look ? -0.16 : -0.08, S: s, head: look ? [-4.4, -36.6, -0.2] : null, arms: look ? [[[0.4, -19.4], [-8.4, -22.6]], [[-3.4, -20], [-11.4, -23.4]]] : [[[-5.4, -21.4], [-13.4, -23.6]], [[2.8, -20.6], [2, -14.6]]], legs: LEGS.s, mid: look ? item(-10.6, -24.6, -0.2) : null, top: look ? null : item(-17, -25.4, 0) });
  figure(K, { v, hip: [0, -16.4], S: s, head: look ? [0, -37, 0] : null, arms: look ? [[[-10, -20], [-6, -14.6]], [[10, -20], [6.4, -14.6]]] : [[[-9, -20], [-3.4, -17.6]], [[9.6, -21.4], [9.2, -15]]], legs: LEGS.f, mid: look ? item(0, y + 10.6, 0) : null, top: look ? null : item(-1, -17, 0) });
}
const ACTS = { '': [stand, [36, 26]], sea: [sea, [30, 25]], sit: [sit, [34, 18]], sitsea: [(K, d, f, S) => sit(K, d, f, S, { sea: 1 }), [34, 18]], nade: [(K, d, f, S) => sit(K, d, f, S, { cloth: 'nade' }), [34, 18]], tome: [(K, d, f, S) => sit(K, d, f, S, { cloth: 'tome', still: 1 }), [34, 18]], musubi: [(K, d, f, S) => sit(K, d, f, S, { cloth: 'musubi', still: 1 }), [34, 18]] };
for (const a of ['mochi', 'nuno', 'hari', 'te']) ACTS[a] = [(K, d, f, S) => hold(K, d, f, S, a), [46, 25]];
const HK = 0.92, ONEWAY = new Set(['sea', 'sitsea']), memo = new Map();
export function paintOrca(kind, dir, f) {
  const m = /^(c12a|c18a)_orca(?:_([a-z]+))?$/.exec(kind); if (!m || !ACTS[m[2] || '']) return null; const a = m[2] || '', key = `${a}|${dir}|${f % 2}`; if (memo.has(key)) return { done: memo.get(key) };
  const [fn, size] = ACTS[a], d = dir === 'right' ? 'left' : dir, p = renderNpc(size, 2, (cv, F) => fn(kit(cv, F).sub(0, 0, 0, HK), d, f % 2, {})), q = dir === 'right' && !ONEWAY.has(a) ? p.flipX() : p; if (memo.size > 40) memo.clear(); memo.set(key, q); return { done: q };
}
export const ORCA_KINDS = ['c12a_orca', ...Object.keys(ACTS).map((a) => `c18a_orca${a && `_${a}`}`)];
