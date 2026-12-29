// 第6部 第1章 第2幕の 人（歩く 絵・場面の 形・大きい 顔）※ ネタバレ注意。頭は c18b-heads.js・大きい 顔は c18b-face-art.js
//   名前: c18b_ + 人（kuga クガ・seto セト・homori_a 若い 帆守り・homori_b 年上の 帆守り・chichi 父イサキ・nakama メバル・gyosho 行商ツギ・ko 旗を 持った 子・haha その 母）+ 形 + 気もち（_warau・_odoroku・_tojiru 目を 閉じる・_nayamu・_kuchi 口を 開ける）
//   どの 人も: なし（立つ・歩く。4方向 × 2コマ）・_sit（こしかける。行商は なし）・_face（大きい 顔 40×40）
//   kuga（耳に 筆）: _te 筆なし・_nameru 筆を なめる・_fuda 札に 書く・_tome 手を 止める・_shimau 札を ふところへ しまう・_suri 薬草を する（後ろ姿）・_chomen すわって 帳面を 開く・_yunomi すわって 湯のみ・_tana たなへ びんを 置く（後ろ姿）・_hi 灯を 右手に（歩ける）・_kie その 灯を 消した 所（歩ける）
//   seto・homori_a・homori_b: _hi 灯を 右手に（歩ける）・_hidari 灯を 左手に・_kakage 灯を かかげる・_rei 礼・_reihi 灯を 持った 礼（コマ 0 → 1 で 深く なる）
//   chichi（つえなし・片足を かばう）: _uwagi 上着を かたに・_tsue つえ・_ne 寝台で ねる・_okiru 寝台で 体を 起こす・_hata 小さい 旗を 手の 中に・_tako 空へ 手を 放す。_sit は 上着を かけて 足を のばす
//   nakama: _mado 窓の 外を 見あげる（後ろ姿）・_yuka 床に すわる ／ haha: _nomae 前かけなし・_uwagi 上着を 持つ・_fuku 手を ふく・_yuka・_hata 子の 旗を 持って 立つ（歩ける）
//   ko（旗を 持つ）: _nashi 旗なし・_ryote 旗を 両手で・_furu ふる・_sage 旗を さげて うつむく・_watasu 旗を 突き出す・_tako・_yuka 旗を ひざに 置いて すわる
//   1たんい = 半ドット。原点は 足もとの まん中。左むきが もと。こしが -20、かたが -33
import { kit, renderNpc } from './c15-buddy-art.js';
import { at } from './mon-fine-kit.js';
import { backStitch } from './c18a-stitch.js';
import { HEADS18B, so, SK, CANV, CANVD, BLUEC, PAPR, GOLD, GRN, pencil } from './c18b-heads.js';
import { faces18b } from './c18b-face-art.js';

const { cos, sin, atan2, PI } = Math, lerp = (a, b, t) => a + (b - a) * t;
export const COAT = so(['#2c3a40', '#3c4d52', '#526468', '#6c7f80', '#90a09c', '#c0cac0'], '#1a2228'), SHIRT = so(['#8a8274', '#aaa290', '#c8c0aa', '#e0d9c4', '#f2eddc', '#ffffff'], '#48423e'), VEST = so(['#3a2a26', '#513a32', '#6c5042', '#886a56', '#a88a70', '#d0b494'], '#201618'), TROU = so(['#24262e', '#32363e', '#444a52', '#5a626a', '#788086', '#a4aaa8'], '#16171e'), TROB = so(['#30281f', '#453a2c', '#5f503c', '#7a6850', '#9a866a', '#c4b090'], '#1c1614'), BOOT = so(['#241c1c', '#382a28', '#503c36', '#6c5248', '#8c6e5e', '#b89a82'], '#141012'), BOOTB = so(['#38241c', '#523626', '#6e4a32', '#8a6040', '#ac805a', '#d4ac84'], '#20141a');
export const NAVY = so(['#1c2438', '#28344e', '#374868', '#4b6084', '#6a82a4', '#9cb0c8'], '#111726'), KNITC = so(['#7c7262', '#9c9280', '#bcb29c', '#d6cdb6', '#eae3d0', '#fffaec'], '#40383a'), IRON = so(['#30343e', '#4c525e', '#747c88', '#a4acb4', '#d4dadc', '#ffffff'], '#1c1e28'), WOOD = so(['#4a3024', '#684430', '#8a5e3e', '#aa7c52', '#c89e70', '#e8c89c'], '#2a1a18'), ROPE = so(['#6c5a40', '#8c7652', '#ac946a', '#c8b288', '#e2d0a8', '#f8ecd0'], '#382c20'), FLAME = so(['#b89a54', '#d8be78', '#f0dc9c', '#faeec0', '#fffbe6', '#ffffff'], '#6a5630'), WRAP = so(['#8c867c', '#aca698', '#ccc6b4', '#e4dfce', '#f6f3e8', '#ffffff'], '#4a4644'), PLUM = so(['#3c2838', '#54384c', '#704e64', '#8c6a7e', '#ac8e9c', '#d4bcc4'], '#221622');

// ───── 小物 ─────
export const FLAGC = so(['#234a6c', '#32628a', '#477fa8', '#6a9ec2', '#9cc4da', '#d2e6ee'], '#16304a'); // 旗と 凧: 青い 帆の 残り布
const GLAS = so(['#2c5a58', '#3e7672', '#5a9690', '#80b6ac', '#aed4c8', '#e4f6ee'], '#1a3436');
const tag = (K, x, y, a = 0, s = 1) => { const T = K.sub(x, y, a, s); T.poly([[-1.4, 0.8], [0, 0], [1.4, 0.8], [1.5, 5], [-1.5, 5]], PAPR, { cast: true, ol: 'soft' }, 0); T.dot(0, 1.1, 0.36, 0.36, '#5a4634'); T.ink([[-0.8, 2.6], [0.9, 2.5]], 2, '#6a5a50', 0); T.ink([[-0.8, 3.8], [0.4, 3.8]], 2, '#6a5a50', 0); };
const DIMG = so(['#262c38', '#343c4a', '#464f5e', '#5c6674', '#7a8690', '#a8b2b6'], '#141822'); // 消えた 灯の ガラス
function lantern(K, x, y, w = 0, k = 1, off = 0) { // 取っ手が 原点
  const T = K.sub(x, y, w * 0.07, k); T.tube([[-2.6, 4.2], [-2.4, 0.6], [0, -0.6], [2.4, 0.6], [2.6, 4.2]], 0.5, IRON, { cast: false }); T.poly([[-1.6, 2.8], [1.6, 2.8], [3.6, 5], [-3.6, 5]], IRON, { cast: false }, 2);
  T.poly([[-2.9, 5], [2.9, 5], [3.3, 9], [2.8, 12.4], [-2.8, 12.4], [-3.3, 9]], off ? DIMG : FLAME, { cast: false, sph: [0, 9, 4, 5] }, 2); if (off) { T.tube([[0, 12], [0.2, 10.4], [0.8, 9.6]], 0.34, IRON, { cast: false, ol: 'none' }); T.ink([[-2, 6.2], [-2.2, 9.4]], 2, '#8c98a4', 0); } else T.lock([0, 11.6], [-1.2, 9.4], [0.3 + w * 0.3, 6.6], 1.3, so(['#fff0b0', '#fff6cc', '#fffbe4', '#ffffff', '#ffffff', '#ffffff'], '#e0b860')); for (const d of [-1, 0, 1]) T.tube([[d * 2.8, 5], [d * 3.3, 9], [d * 2.8, 12.4]], 0.34, IRON, { cast: false, ol: 'none' }); T.poly([[-3.4, 12.2], [3.4, 12.2], [3.8, 14.2], [-3.8, 14.2]], IRON, { cast: false }, 2); if (!off) T.glow(0, 9, 11, 11, '#fff0b8', 0.3);
}
// 旗: 手ぬいの 小さい 布。棒の にぎる 所が 原点。a … 棒の むき・f … はためき・droop … たれる・m = -1 左へ なびく
function flag(K, x, y, a, f = 0, k = 1, droop = 0, m = 1) {
  const T = m < 0 ? kit(K.cv, at(...K.F([x, y]), K.F.rot - a, K.s * k, -1)) : K.sub(x, y, a, k), u = f ? 1 : -1; T.tube([[0, 5], [0, -15]], 0.62, WOOD, { cast: false }); T.ball(0, -15.4, 0.9, 0.9, GOLD, { cast: false });
  const id = droop ? T.poly([[0, -14.8, 1], [4.4, -12.6], [6, -8 + u * 0.4], [5, -3.4], [3.2, -4.4], [2, -2.6, 1], [0.4, -6.4]], FLAGC, { cast: true }, 3) : T.poly([[0, -14.8, 1], [4, -15.8 - u * 0.5], [8, -13.8 + u * 0.5], [12.6, -15 - u * 0.4, 1], [11.6, -10.6 + u * 0.4], [12.4, -6.4, 1], [8, -5.4 + u * 0.5], [4, -7.4 - u * 0.4], [0, -6.4, 1]], FLAGC, { cast: true }, 4);
  if (!droop) { T.crease([[3.6, -15], [4.2, -11], [3.6, -7]], 0.8, -0.24, [id]); T.crease([[8.4, -13.4], [8, -10], [8.6, -6]], 0.8, 0.22, [id]); T.poly([[5, -12.6], [8, -12.2], [7.8, -9], [4.9, -9.4]], WRAP, { clip: id, cast: false, ol: 'soft' }, 0); backStitch(T, [[1, -7.2], [4, -8], [8, -6.4], [11.6, -7.2]], 7, { t: 2, c: '#dfe8ea' }); } else { T.crease([[1.6, -13], [2.6, -8], [2, -4]], 0.8, -0.3, [id]); T.crease([[3.6, -12.4], [4.6, -8], [3.6, -4.6]], 0.7, 0.2, [id]); }
}
// びん（底が 原点）
function bottle(K, x, y, a = 0, k = 1) { const T = K.sub(x, y, a, k), b = T.poly([[-2.4, 0], [2.4, 0], [2.7, -1], [2.6, -6], [1.1, -8.4], [1, -10.4], [-1, -10.4], [-1.1, -8.4], [-2.6, -6], [-2.7, -1]], GLAS, { cast: true }, 2); T.poly([[-1.3, -5.6], [1.2, -5.8], [1.4, -1.4], [-1.2, -1.2]], PAPR, { clip: b, cast: false, ol: 'none' }, 2); T.ink([[-1.7, -5.6], [-1.8, -1.8]], 2, '#dff0ea', 0); T.poly([[-0.9, -10.2], [0.9, -10.2], [1.1, -12], [-1.1, -12]], WOOD, { cast: false }, 0); }
function crutch(K, x, y0, y1, a = 0) { const T = K.sub(x, y0, a), L = y1 - y0; T.tube([[0, 0], [0, L]], [0.95, 0.8], WOOD, { cast: true }); T.tube([[-3.4, -0.2], [0, 0.5], [3.4, -0.2]], [1.1, 1.3, 1.1], WRAP, { cast: false }); T.tube([[-1.2, L * 0.36], [1.4, L * 0.4]], 0.9, ROPE, { cast: false, ol: 'soft' }); T.poly([[-1.2, L - 1.6], [1.2, L - 1.6], [1.3, L], [-1.3, L]], IRON, { cast: false }, 0); }

// ───── 体の 部品 ─────
const hand = (K, e, h, C, th = 1, o = {}) => { const r = C.hr || 1.9, m = C.glove || C.skin, T = K.sub(h[0], h[1], o.a ?? atan2(h[1] - e[1], h[0] - e[0])); T.ball(0.7, 0, r * 1.14, r, m, { cast: false }); const g = o.grip; for (const q of [-0.5, 0.05, 0.58]) T.tube(g ? [[r * 0.7, q * r], [r * 1.5, q * r * 0.9], [r * 0.9, q * r * 0.7]] : [[r * 0.8, q * r], [r * 1.75, q * r * 0.86]], [r * 0.38, r * 0.3], m, { cast: false, ol: 'soft' }); T.tube([[0, -r * 0.7 * th], [r * 0.95, -r * 1.12 * th]], [r * 0.42, r * 0.33], m, { cast: false, ol: 'soft' }); if (C.old) for (const q of [-0.4, 0.2]) T.crease([[r * 0.1, q * r], [r * 0.8, q * r]], 0.4, -0.3); };
// そで: roll … ひじまで まくる
function arm(K, s, e, h, C, far, th, o) {
  const b = far ? -0.24 : 0, [r0, r1, r2] = C.ar || [2.6, 2.3, 1.9];
  if (C.roll) { K.tube([s, e, h], [r0 * 0.86, r1 * 0.84, r2 * 0.84], C.skin, { bias: b }); const c = [lerp(e[0], h[0], 0.16), lerp(e[1], h[1], 0.16)]; K.tube([s, e, c], [r0, r1, r1], C.slv, { cast: false, bias: b }); const T = K.sub(c[0], c[1], atan2(h[1] - e[1], h[0] - e[0])); T.tube([[0, -r1 * 0.95], [0.5, 0], [0, r1 * 0.95]], 0.95, C.slv, { cast: false, bias: b + 0.14 }); }
  else { K.tube([s, e, h], [r0, r1, r2], C.slv, { bias: b }); K.crease([[lerp(s[0], e[0], 0.9) - 1, lerp(s[1], e[1], 0.9)], [e[0] + 1, e[1] + 0.4]], 0.6, -0.26); if (C.cuff) { const T = K.sub(lerp(e[0], h[0], 0.84), lerp(e[1], h[1], 0.84), atan2(h[1] - e[1], h[0] - e[0])); T.poly([[-1.3, -r2 * 1.12], [1.5, -r2 * 1.16], [1.5, r2 * 1.16], [-1.3, r2 * 1.12]], C.cuff, { cast: false, bias: b }, 2); } }
  hand(K, e, h, C, th, o);
}
function leg(K, h, k, f, t, C, far, p = 0, splint = 0) {
  const b = far ? -0.26 : 0, a = [f[0], f[1] - 3], [r0, r1, r2] = C.lr || [3.2, 2.7, 2.2], T = K.sub(a[0], a[1] + 3 * (1 - (C.bs || 1)), p, C.bs || 1); K.tube([h, k, a], [r0, r1, r2], C.trou, { bias: b }); K.crease([[k[0] - 1.6, k[1] - 0.4], [k[0] + 1.4, k[1] + 0.4]], 0.6, -0.26);
  if (splint) { const d = [a[0] - k[0], a[1] - k[1]], P = (u, q) => [k[0] + d[0] * u - d[1] * q * 0.12, k[1] + d[1] * u + d[0] * q * 0.12]; K.tube([P(-0.32, 0), P(0.4, 0), P(1.02, 0)], [r1 * 1.06, r1 * 1.12, r2 * 1.2], WRAP, { cast: false, bias: b }); for (const q of [-3.2, 3.2]) K.tube([P(-0.46, q), P(1.12, q)], 0.86, WOOD, { cast: false, bias: b }); for (const u of [-0.24, 0.24, 0.7]) K.tube([P(u, -3.8), P(u + 0.06, 0), P(u, 3.8)], 0.7, ROPE, { cast: false, ol: 'soft', bias: b }); }
  T.poly(t ? [[-t * 2.4, -2.8], [t * 1.8, -2.8], [t * 2.4, -0.2], [t * 5.2, 1.1], [t * 5.2, 3], [-t * 2.5, 3]] : [[-2.3, -2.8], [2.3, -2.8], [2.8, 0.8], [2.6, 3.1], [-2.6, 3.1], [-2.8, 0.8]], C.boot, { cast: false, bias: b }); T.tube([[t ? -t * 2.4 : -2.3, -2.4], [t ? t * 1.8 : 2.3, -2.4]], 0.6, C.boot, { cast: false, ol: 'soft', bias: b + 0.16 });
}

// ───── 服（こしが 原点、かたが -13、えりが -16）─────
// 長い 上着（クガ。元の 船医の 上着。ひざまで。札の ひも）
function kugaBody(K, v, S) {
  const w = S.w || 0, sit = S.sit;
  if (v === 's') {
    K.poly([[-3.4, -15], [-5.2, -10.6], [-4.8, -4], [-4.4, 1], [4.4, 1], [4.8, -5], [5.4, -10.4], [3.4, -15.4], [-0.6, -16]], VEST); const c = K.poly([[-1.4, -15.8], [-3.6, -11], [-3.2, -4], [-3.8, sit ? 1.6 : 11 + w * 0.2], [5.6, sit ? 2 : 11.4], [5.4, 0], [5, -5], [5.9, -10.6], [3.6, -15.8]], COAT, { cast: false }); K.crease([[3, -8], [3, 0], [4, 9]], 0.8, -0.3, [c]); K.crease([[0.4, 0], [0, 5], [0.6, 10]], 0.7, -0.24, [c]);
    K.poly([[-3.6, -15], [-1.2, -16.6], [3.2, -16], [1.6, -13.4], [-1.8, -11.4]], COAT, { cast: true, bias: 0.12 }, 3); K.tube([[0.8, -15], [-2.4, -9], [-2.8, -3]], 0.5, ROPE, { cast: false }); K.tube([[-3.4, -2.4], [0.4, -1.6], [5, -2.2]], 0.8, ROPE, { cast: false }); if (!sit) for (const [x, y, a] of [[-2.8, -1.8, 0.1], [0.2, -1.4, -0.08], [-1.6, -7, 0.14]]) tag(K, x, y, a + w * 0.05); return;
  }
  if (v === 'b') {
    const c = K.poly([[-3, -16], [-7, -14], [-7, -8], [-5.8, -2], [-6.8, sit ? 1 : 11.4], [0, sit ? 1.6 : 12], [6.8, sit ? 1 : 11.4], [5.8, -2], [7, -8], [7, -14], [3, -16]], COAT); K.crease([[0, -13], [0.4, -6], [0, 0]], 0.7, -0.26, [c]); if (!sit) K.tube([[0, 1], [0.4, 6], [0, 11.6]], 0.7, COAT, { cast: false, ol: 'soft', bias: -0.4 }); for (const d of [-1, 1]) K.crease([[d * 4, -1], [d * 4.6, 5], [d * 5, 10.6]], 0.7, -0.24, [c]);
    K.poly([[-3.8, -16.4], [0, -15.4], [3.8, -16.4], [4.4, -13.8], [0, -12.4], [-4.4, -13.8]], COAT, { cast: true, bias: 0.12 }, 3); K.tube([[-5.6, -2.6], [0, -1.8], [5.6, -2.6]], 0.8, ROPE, { cast: false }); K.ball(0, -2, 1.1, 0.9, ROPE, { cast: false }); return;
  }
  K.poly([[-4.6, -14.6], [4.6, -14.6], [4.4, 1.4], [-4.4, 1.4]], VEST, {}, 2); K.poly([[-2.4, -15.6], [2.4, -15.6], [0, -9.8, 1]], SHIRT, { cast: false }, 2); for (const y of [-8.4, -5.8]) K.dot(0, y, 0.5, 0.5, '#d8b050'); K.crease([[0, -9.6], [0.1, 0]], 0.5, -0.4);
  for (const d of [-1, 1]) { const c = K.poly([[d * 2.6, -16.2], [d * 7, -14.2], [d * 7.2, -8], [d * 6.2, -2], [d * 7, sit ? 1 : 11.4 + (d > 0 ? w : -w) * 0.2], [d * 2, sit ? 1.6 : 11.8], [d * 2.6, 0], [d * 2.8, -7], [d * 1.8, -12]], COAT, { cast: true }); K.crease([[d * 5, -6], [d * 5, 2], [d * 5.4, 10]], 0.7, -0.26, [c]); K.poly([[d * 2, -16.6], [d * 4.6, -15.8], [d * 5, -11.4], [d * 1.7, -8.6]], COAT, { cast: true, bias: 0.12 }, 2); if (!sit) K.poly([[d * 3.4, 2.4], [d * 6.4, 2.2], [d * 6.6, 6], [d * 3.6, 6.4]], COAT, { cast: false, ol: 'soft', bias: 0.06 }, 0); }
  K.tube([[-5, -14.6], [-0.6, -7.4], [4.8, -3.4]], 0.5, ROPE, { cast: false }); K.tube([[-5.4, -2.2], [0, -1.6], [5.4, -2.2]], 0.8, ROPE, { cast: false }); for (const [x, y, a] of [[-3, -11.6, 0.12], [0.6, -6.6, -0.1], [3.4, -4.4, 0.1], ...(sit ? [] : [[-4.2, -1.6, 0.06], [-1.8, -1.2, -0.06], [4.4, -1.6, -0.08]])]) tag(K, x, y, a + w * 0.05, 0.95);
}
// 帆布の 上着。セト … えりまで とめる・紺の ふち・ぬい目が そろう。ほかは つぎはぎ
function sailCoat(o) {
  return (K, v, S) => {
    const w = S.w || 0, M = o.m, sit = S.sit, L = sit ? 1 : o.len, E = o.edge, r = o.wide || 1;
    if (v === 's') {
      const c = K.poly([[-3.2, -14.8], [-4.8 * r, -10], [-4 * r, -4], [-4.8 * r, L], [4.8 * r, L + 0.4], [4.2 * r, -4], [5.2 * r, -10.4], [3.2, -15.4], [-0.4, -16]], M); K.crease([[2, -11], [2.4, -5], [2.4, L - 1]], 0.7, -0.26, [c]); K.crease([[-1, 0], [-1.4, L - 0.6]], 0.6, -0.24, [c]); K.tube([[-3.2, -15], [-4.7 * r, -10], [-4 * r, -4], [-4.8 * r, L]], 0.5, E, { cast: false, ol: 'soft' }); backStitch(K, [[-4.4 * r, L - 1.3], [0, L - 1], [4.4 * r, L - 0.9]], 6);
      K.tube([[-4 * r, -3.4], [0, -2.8], [4.2 * r, -3.4]], 0.95, o.belt, { cast: false }); for (const y of [-12.4, -9.4, -6.4]) K.dot(-4.2 * r + 0.8, y, 0.55, 0.6, o.btn); K.poly([[-3.8, -14.4], [-3.6, -18.2], [-0.4, -17.8], [3.4, -17], [3.4, -14], [0, -13.4]], M, { cast: true, bias: 0.1 }, 3); K.tube([[-3.6, -18.2], [-0.4, -17.8], [3.4, -17]], 0.45, E, { cast: false, ol: 'soft' });
      if (o.patch) K.poly([[0.4, -9.8], [3.6, -9.4], [3.4, -6.4], [0.3, -6.8]], o.patch, { cast: false, ol: 'soft' }, 0); if (o.scarf) K.tube([[-3.8, -15], [0, -14.4], [3.6, -15.4]], 1.7, o.scarf, { cast: true }); return;
    }
    const c = K.poly([[-3, -15.8], [-6.6 * r, -13.8], [-6.4 * r, -8], [-5.2 * r, -3.4], [-6.2 * r, L], [0, L + 0.5], [6.2 * r, L], [5.2 * r, -3.4], [6.4 * r, -8], [6.6 * r, -13.8], [3, -15.8]], M);
    for (const d of [-1, 1]) { K.crease([[d * 4 * r, -9], [d * 3.4 * r, -4]], 0.7, -0.22, [c]); K.crease([[d * 3.2 * r, -1.6], [d * 3.8 * r, L - 0.8]], 0.7, -0.24, [c]); } backStitch(K, [[-5.8 * r, L - 1.3], [0, L - 0.8], [5.8 * r, L - 1.3]], 10); K.tube([[-5.2 * r, -3], [0, -2.4], [5.2 * r, -3]], 1, o.belt, { cast: false });
    if (v === 'b') { K.crease([[0, -13.4], [0.3, -8], [0, -4]], 0.6, -0.3, [c]); if (o.mark) { K.poly([[-3, -11.8], [3, -11.8], [0, -5.6]], E, { cast: false, ol: 'soft' }, 0); K.poly([[-1.6, -11], [1.6, -11], [0, -7.6]], M, { cast: false, ol: 'none' }, 0); } K.poly([[-3.6, -17.8], [3.6, -17.8], [4, -14.4], [0, -13.8], [-4, -14.4]], M, { cast: true, bias: 0.1 }, 2); if (o.scarf) K.tube([[-3.8, -15], [0, -14.4], [3.8, -15]], 1.7, o.scarf, { cast: true }); if (o.patch) K.poly([[1.6, -10.6], [5, -10.2], [4.6, -6.8], [1.4, -7.2]], o.patch, { cast: false, ol: 'soft' }, 0); return; }
    K.tube([[0.5, -15], [0.5, L]], 0.5, E, { cast: false, ol: 'soft' }); for (const y of [-12.8, -9.8, -6.8, ...(sit ? [] : [0, 3.4].filter((q) => q < L - 1))]) { K.tube([[-1.2, y], [2.2, y]], 0.46, E, { cast: false, ol: 'none' }); K.tube([[-0.5, y], [1.3, y]], 0.62, o.wood ? WOOD : GOLD, { cast: false }); }
    K.poly([[-3.5, -18], [-0.2, -17.2], [0.4, -13.8], [-3.7, -14.4]], M, { cast: true, bias: 0.1 }, 2); K.poly([[3.5, -18], [0.2, -17.2], [0.4, -13.8], [3.7, -14.4]], M, { cast: true, bias: 0.06 }, 2); K.tube([[-3.5, -18], [0, -17.1], [3.5, -18]], 0.45, E, { cast: false, ol: 'soft' });
    if (o.patch) { K.poly([[-5, -10.4], [-2, -10.8], [-1.8, -7.4], [-4.8, -7.2]], o.patch, { cast: false, ol: 'soft' }, 0); for (const y of [-9.8, -8]) K.ink([[-5.6, y], [-4.4, y]], 2, '#e8e0cc', 0); } if (o.scarf) { K.tube([[-3.6, -15], [0, -13.6], [3.6, -15]], 1.7, o.scarf, { cast: true }); K.lock([1.8, -14.2], [3, -10.6], [2.4 + w * 0.4, -7], 1.5, o.scarf); }
  };
}
// 父: 紺の シャツ・ズボンつり・青い 首ぬの（上着は ない。S.uwagi … かたに かけて もらった 上着）。仲間: 太い 糸の セーター
function chichiBody(K, v, S) {
  const s = v === 's', c = s ? K.poly([[-3.4, -14.6], [-5, -10], [-4.4, -4], [-4.6, 1.4], [4.6, 1.6], [4.6, -4], [5.4, -10.4], [3.2, -15.2], [-0.6, -15.8]], NAVY) : K.poly([[-6.6, -13.6], [-6.4, -8], [-5.2, -3], [-5.4, 1.6], [5.4, 1.6], [5.2, -3], [6.4, -8], [6.6, -13.6], [2.8, -15.6], [-2.8, -15.6]], NAVY);
  for (const x of s ? [1.6] : [-4, 4]) K.crease([[x, -10], [x * 0.8, -6], [x, -2]], 0.7, -0.26, [c]);
  if (s) K.tube([[0.4, -15], [-1.6, -8], [-2.4, -1]], 0.72, BOOTB, { cast: false }); else if (v === 'b') for (const d of [-1, 1]) K.tube([[d * 3.4, -15], [0, -7], [-d * 0.6, -4], [-d * 3.6, -0.8]], 0.72, BOOTB, { cast: false }); else { for (const d of [-1, 1]) K.tube([[d * 3.8, -15], [d * 3.6, -8], [d * 3, -1]], 0.72, BOOTB, { cast: false }); K.tube([[0, -12], [0, -1]], 0.36, NAVY, { cast: false, ol: 'soft', bias: 0.2 }); }
  K.tube(s ? [[-4.4, -0.6], [0, 0], [4.6, -0.4]] : [[-5.4, -0.4], [0, 0.3], [5.4, -0.4]], 1, BOOTB, { cast: false }); if (v === 'f') K.poly([[-1.3, -1.2], [1.3, -1.2], [1.3, 1.2], [-1.3, 1.2]], GOLD, { cast: false }, 0);
  if (s) K.poly([[-3.8, -15.6], [0, -17], [3.6, -15.8], [3, -13.4], [-0.6, -12.8], [-3.4, -11]], BLUEC, { cast: true }, 3); else if (v === 'b') K.poly([[-3.8, -16.4], [3.8, -16.4], [3.6, -13.6], [0, -10.4], [-3.6, -13.6]], BLUEC, { cast: true }, 3); else K.poly([[-4, -16.2], [0, -14.8], [4, -16.2], [3.6, -13.4], [0.6, -11.6], [1.4, -8], [-1, -8.4], [-0.6, -11.6], [-3.6, -13.4]], BLUEC, { cast: true }, 3);
}
// かたに かけた 上着（そでは 通して いない。ボタンを 1つ だけ）
function overCoat(K, v, sit) {
  const L = sit ? 1.4 : 7.4, M = VEST; if (v === 's') { const c = K.poly([[-2.6, -16], [-4.6, -13], [-3.4, -6], [-1.4, L], [6.4, L + 0.6], [6.8, -5], [6.4, -12], [3.4, -16.4]], M, { cast: true }); K.crease([[2, -12], [3, -4], [3, L - 1]], 0.9, -0.26, [c]); K.poly([[-3.4, -15.4], [0, -17.2], [4, -16.2], [3.4, -13.6], [-1, -13.4]], M, { cast: true, bias: 0.12 }, 3); return; }
  if (v === 'b') { const c = K.poly([[-3.4, -16.4], [-8.6, -13.4], [-9.4, -6], [-8.4, L], [0, L + 1], [8.4, L], [9.4, -6], [8.6, -13.4], [3.4, -16.4]], M, { cast: true }); for (const x of [-4, 0.4, 4.4]) K.crease([[x, -9], [x * 1.1, -2], [x, L - 1]], 0.9, -0.24, [c]); K.poly([[-4.2, -17], [4.2, -17], [4.6, -14], [0, -13], [-4.6, -14]], M, { cast: true, bias: 0.12 }, 3); return; }
  for (const d of [-1, 1]) { const c = K.poly([[d * 2.4, -16.4], [d * 8.4, -13.8], [d * 9.8, -6], [d * 9, L], [d * 4.2, L + 0.6], [d * 2.6, -4], [d * 0.6, -10.8]], M, { cast: true }); K.crease([[d * 6, -10], [d * 6.6, -3], [d * 6.6, L - 1]], 0.9, -0.24, [c]); K.poly([[d * 2.2, -16.8], [d * 5, -16], [d * 5, -12], [d * 1.2, -9.6]], M, { cast: true, bias: 0.12 }, 2); } K.dot(0, -10.2, 0.7, 0.7, '#e0c070');
}
function nakamaBody(K, v) {
  const M = KNITC, s = v === 's', c = s ? K.poly([[-3.6, -14.6], [-5.6, -9.6], [-5.4, -3], [-5, 2], [4.8, 2], [5, -4], [5.6, -10.4], [3.4, -15.2], [-0.6, -15.8]], M) : K.poly([[-7.2, -13.6], [-7.4, -8], [-6.4, -2], [-6.2, 2], [6.2, 2], [6.4, -2], [7.4, -8], [7.2, -13.6], [3, -15.6], [-3, -15.6]], M);
  for (const x of s ? [-2.6, 1.6] : [-3.8, 0, 3.8]) for (let y = -12.6; y < 0; y += 2.3) { K.crease([[x - 1, y], [x + 1, y + 1.5]], 0.55, -0.26, [c]); K.crease([[x + 1, y + 0.2], [x - 0.8, y + 1.6]], 0.4, 0.2, [c]); } K.tube(s ? [[-5, 0.8], [0, 1.4], [4.8, 0.8]] : [[-6.2, 0.8], [0, 1.4], [6.2, 0.8]], 1.3, M, { cast: false, bias: -0.08 }); K.tube(s ? [[-3.4, -15], [0, -14.4], [3.4, -15.2]] : [[-3.6, -15.6], [0, v === 'b' ? -15.6 : -14.2], [3.6, -15.6]], 1.6, M, { cast: true, bias: 0.06 });
}
function koBody(K, v) { const s = v === 's', c = s ? K.poly([[-3.4, -14.6], [-5, -9], [-5.2, 0], [-5, 3], [4.6, 3], [5, -4], [4.8, -10.4], [3, -15], [-0.6, -15.6]], NAVY) : K.poly([[-5.6, -13.6], [-6, -8], [-6, -1], [-6.2, 3], [6.2, 3], [6, -1], [6, -8], [5.6, -13.6], [2.6, -15.4], [-2.6, -15.4]], NAVY); for (const y of [-10.6, -6.4, -2.2]) K.tube(s ? [[-5, y], [0, y + 0.5], [4.9, y]] : [[-5.9, y], [0, y + 0.6], [5.9, y]], 0.8, SHIRT, { clip: c, cast: false, ol: 'none' }); K.poly(s ? [[-3.4, -15.4], [0, -16.6], [3.4, -15.4], [2.6, -13.4], [-2, -12.8]] : [[-3.4, -16], [0, -14.8], [3.4, -16], [3.2, -13.6], [0, -12.2], [-3.2, -13.6]], BLUEC, { cast: true }, 3); }
function hahaBody(K, v, S) {
  const w = S.w || 0, L = S.sit ? 2 : 14.6, s = v === 's', c = s ? K.poly([[-3, -14.4], [-4.6, -9.6], [-3.2, -3], [-5, 5], [-6.4 - w * 0.2, L], [6.6, L + 0.4], [5.4, 4], [3.4, -3], [4.2, -10], [2.8, -15]], PLUM) : K.poly([[-5.2, -13.4], [-4.8, -8], [-3.8, -3], [-6.4, 5], [-8 + w * 0.2, L], [0, L + 0.8], [8 + w * 0.2, L], [6.4, 5], [3.8, -3], [4.8, -8], [5.2, -13.4], [2.4, -15.2], [-2.4, -15.2]], PLUM); for (const x of s ? [-1.6, 2] : [-3.6, 0.4, 3.8]) K.crease([[x * 0.6, 0], [x, L * 0.4], [x * 1.4, L - 0.6]], 0.7, -0.26, [c]);
  const A = S.sit ? 1.6 : 9.6; if (S.nomae) K.tube(s ? [[-3.4, -3], [0, -2.4], [3.5, -3]] : [[-3.9, -3], [0, -2.4], [3.9, -3]], 0.7, PLUM, { cast: false, bias: 0.14 }); else { if (v !== 'b') K.poly(s ? [[-3.6, -3], [-1, -2.4], [-0.6, A], [-5.8, A], [-5, A * 0.3]] : [[-3.6, -3], [3.6, -3], [5, A], [0, A + 1], [-5, A]], SHIRT, { cast: false }, 2); K.tube(s ? [[-3.4, -3], [0, -2.4], [3.5, -3]] : [[-3.9, -3], [0, -2.4], [3.9, -3]], 0.8, SHIRT, { cast: false }); if (v === 'b') for (const d of [-1, 1]) K.lock([0, -2.4], [d * 2, -0.6], [d * 1.8 + w * 0.3, 3], 0.9, SHIRT); }
  K.poly(s ? [[-3.4, -15], [0, -16.6], [4, -15], [6, -9], [4, -6.4], [-1, -7.6], [-4.6, -9.4]] : v === 'b' ? [[-3, -16.4], [3, -16.4], [7, -12], [6, -8], [0, -3.4], [-6, -8], [-7, -12]] : [[-3, -16.4], [0, -13.2], [3, -16.4], [7, -12], [6.6, -7.6], [1.4, -8.4], [0, -6.4], [-1.4, -8.4], [-6.6, -7.6], [-7, -12]], GRN, { cast: true }, 3);
}
// 行商の 大きな 包み（せなか。帆布を 綱で しばる）
function packBody(jk) { return (K, v, S) => { const w = S.w || 0, big = (l, sp) => { const c = K.poly(l, CANV, { cast: true, sph: sp }, 5); return c; };
  if (v === 's') { const c = big([[3, -19], [9, -23], [16, -19], [18.4, -10], [16, -1 + w * 0.3], [8, 1.4], [3, -2]], [9, -13, 11, 14]); K.tube([[9, -22.6], [10, -10], [9, 1]], 0.8, ROPE, { cast: false }); K.tube([[3.4, -9], [11, -8], [18, -10]], 0.8, ROPE, { cast: false }); K.crease([[13, -20], [14.4, -14], [14, -11]], 0.8, -0.26, [c]); K.crease([[5, -5], [6, -2], [7, 0]], 0.8, -0.26, [c]); tag(K, 12.4, -8, 0.1); jk(K, v, S); K.tube([[2.6, -15.4], [-2.4, -11], [-1, -5], [3, -4]], 0.9, ROPE, { cast: false }); return; }
  if (v === 'b') { jk(K, v, S); const c = big([[-6, -22], [0, -25], [7, -22], [11, -13], [10, -2 + w * 0.3], [0, 1.6], [-10, -2 - w * 0.3], [-11, -13]], [-3, -14, 14, 15]); K.tube([[0.4, -24.6], [0, -11], [0, 1.4]], 0.85, ROPE, { cast: false }); K.tube([[-11, -11], [0, -9.4], [11, -11]], 0.85, ROPE, { cast: false }); K.ball(0, -10, 1.5, 1.3, ROPE, { cast: false }); for (const l of [[[-6, -20], [-7, -15], [-5, -12]], [[6, -20], [7, -15], [5, -12]], [[-6, -8], [-5, -4], [-6, 0]], [[6, -8], [5, -4], [6, 0]]]) K.crease(l, 0.8, -0.26, [c]); tag(K, 4, -9, -0.1); tag(K, -3.4, -8.6, 0.12); return; }
  big([[-8, -20], [-2, -24.6], [6, -23.6], [11, -17], [12, -8], [9, -2], [-9, -2], [-12, -9], [-11, -16]], [-3, -14, 14, 14]); jk(K, v, S); for (const d of [-1, 1]) K.tube([[d * 4.4, -15.4], [d * 4.2, -10], [d * 5.6, -5]], 0.95, ROPE, { cast: false }); }; }
const OILB = so(['#4e4a3a', '#686350', '#87806a', '#a69e84', '#c6bea2', '#e8e2ca'], '#2a2824');
// hk 背（1 で 26ドット）・hs 頭の 大きさ・st ねこぜ・hr 手の 大きさ
export const WHO18B = {
  kuga: { hk: 0.98, hs: 1.02, st: 0.2, hr: 2.75, ar: [2.9, 2.6, 2.2], slv: COAT, roll: 1, skin: SK.old, old: 1, trou: TROU, boot: BOOT, body: kugaBody, slow: 1 },
  seto: { hk: 1, hs: 0.93, nk: 1.9, bs: 0.86, st: -0.02, hr: 1.8, ar: [2.7, 2.3, 1.9], slv: CANV, cuff: BLUEC, skin: SK.pale, trou: TROU, boot: BOOT, body: sailCoat({ m: CANV, len: 7.6, edge: BLUEC, belt: BLUEC, btn: '#d8b050', mark: 1 }) },
  homori_a: { hk: 0.92, hs: 1.02, st: 0.02, hr: 1.85, ar: [2.6, 2.4, 2.1], slv: CANVD, cuff: CANV, skin: SK.ruddy, trou: TROB, boot: BOOTB, body: sailCoat({ m: CANVD, len: 5.6, edge: CANV, belt: ROPE, btn: '#8a5e3e', wood: 1, patch: COAT, scarf: BLUEC }) },
  homori_b: { hk: 0.91, hs: 1.02, st: 0.04, hr: 1.9, ar: [2.8, 2.6, 2.2], slv: OILB, cuff: CANV, skin: SK.tan, trou: TROU, boot: BOOTB, body: sailCoat({ m: OILB, len: 6.4, edge: CANV, belt: ROPE, btn: '#8a5e3e', wood: 1, wide: 1.1, patch: CANV }) },
  chichi: { hk: 0.97, hs: 1, st: 0.04, hr: 2.1, ar: [2.8, 2.5, 2.1], slv: NAVY, roll: 1, skin: SK.tan, trou: TROB, boot: BOOTB, body: chichiBody, splint: 1 },
  nakama: { hk: 0.94, hs: 1.04, st: 0.06, hr: 2.2, ar: [3.2, 2.9, 2.5], slv: KNITC, cuff: KNITC, skin: SK.ruddy, trou: NAVY, boot: BOOT, body: nakamaBody },
  gyosho: { hk: 0.93, hs: 1.01, st: 0.1, hr: 1.8, ar: [2.5, 2.3, 2], slv: CANVD, cuff: CANV, skin: SK.pale, trou: TROB, boot: BOOTB, body: packBody(sailCoat({ m: CANVD, len: 5.2, edge: CANV, belt: ROPE, btn: '#8a5e3e', wood: 1, patch: OILB })) },
  ko: { hk: 0.68, hs: 1.3, st: 0, hr: 2.1, ar: [2.6, 2.3, 2], slv: NAVY, roll: 1, skin: SK.tan, trou: TROB, boot: BOOTB, body: koBody },
  haha: { hk: 0.91, hs: 1, st: 0.02, hr: 1.7, ar: [2.3, 2, 1.7], slv: PLUM, cuff: SHIRT, skin: SK.ruddy, trou: PLUM, boot: BOOT, body: hahaBody, skirt: 1 },
};
const V = { left: 's', down: 'f', up: 'b' };
// P … { v, S, hip, lean, hd 頭の ずれ[x, y, かたむき], arms:[[ひじ, 手, {o}] ×2], legs:[[ひざ, 足, かたむき] ×2], pre・fa・lap・mid・top 小物を はさむ 所, hf 頭の あとに うで, up 後ろ姿で うでが 手前 }
function figure(K, C, who, P) {
  const { v, S } = P, hip = P.hip || [0, -20], lean = P.lean ?? (v === 's' ? -C.st : 0), T = K.sub(hip[0], hip[1], lean), g = (x, y) => { const c = cos(lean), s = sin(lean); return [hip[0] + x * c - y * s, hip[1] + x * s + y * c]; }, wd = C.ar[0] + 3.2;
  const sh = v === 's' ? [g(0, -12.8), g(1, -13)] : [g(-wd, -12.8), g(wd, -12.8)], stoop = v === 's' ? 0 : C.st * 11, b = g(v === 's' ? -1 - C.st * 14 : 0, -23.4 - (C.nk ?? 0.7) - (C.hs - 1) * 9 + stoop), q = P.hd || [0, 0, 0], hd = [b[0] + q[0], b[1] + q[1], q[2] || 0], hv = P.hv || v;
  const H = () => HEADS18B[who](P.flip ? kit(K.cv, at(...K.F([hd[0], hd[1]]), K.F.rot + hd[2], K.s * C.hs, -1)) : K.sub(hd[0], hd[1], hd[2], C.hs), hv, S), neck = () => K.tube([g(v === 's' ? -0.3 : 0, -14), [hd[0] + (v === 's' ? 0.8 : 0), hd[1] + 2]], [2.6, 2.4], C.skin);
  const L = (i, f) => P.legs && leg(K, g(v === 's' ? (i ? 0.8 : -0.6) : i ? 2.9 : -2.9, 0.4), P.legs[i][0], P.legs[i][1], v === 's' ? -1 : P.toe?.[i] || 0, C, f, P.legs[i][2], C.splint && i === (P.si ?? 1)), A = (i, f, th) => arm(K, sh[i], P.arms[i][0], P.arms[i][1], C, f, th, P.arms[i][2] || {});
  if (P.pre) P.pre(K);
  if (v === 's') { A(1, 1); if (P.fa) P.fa(K); L(1, 1); L(0, 0); neck(); C.body(T, v, S); if (P.lap) P.lap(K); H(); if (P.mid) P.mid(K); A(0, 0); if (S.uwagi) overCoat(T, v, S.sit); if (P.top) P.top(K); return; }
  if (v === 'f') { L(0); L(1); neck(); C.body(T, v, S); if (P.lap) P.lap(K); if (P.hf) H(); if (P.mid) P.mid(K); A(0, 0, 1); A(1, 0, -1); if (S.uwagi) overCoat(T, v, S.sit); if (!P.hf || S.uwagi) H(); if (P.top) P.top(K); return; }
  if (P.mid) P.mid(K); if (P.lap) P.lap(K); L(0); L(1); if (!P.up) { A(0, 0); A(1, 0, -1); } neck(); C.body(T, v, S); if (P.up) { A(0, 0); A(1, 0, -1); } if (S.uwagi) overCoat(T, v, S.sit); H(); if (P.top) P.top(K);
}
const LG = { s: [[[-1.9, -10.4], [-1.6, 0]], [[1.6, -10.6], [3, 0]]], f: [[[-3.1, -10.4], [-3.2, 0]], [[3.1, -10.4], [3.2, 0]]] };

// 立つ・歩く。o.hi 灯（'l' は 左手）・o.tsue つえ・o.flag 旗・o.uwagi・o.nomae・o.pen 筆なし
function stand(K, C, who, dir, f, S, o = {}) {
  const v = V[dir], y = f ? 0.7 : 0, w = f ? 1 : -1, a = f ? 1 : -1, s = { ...S, w }, z = C.st * 20, k = C.slow ? 0.6 : 1;
  if (o.uwagi) s.uwagi = 1; if (o.nomae) s.nomae = 1; if (o.pen) s.pen = 1;
  if (C.splint && !o.tsue) { // つえなし: 片方の 足を かばう（こつ・ずる）
    const q = f ? 0.9 : 0; if (v === 's') return figure(K, C, who, { v, S: s, hip: [-0.4, -20 + q], lean: f ? -0.13 : -0.05, arms: [[[-1.4, -26.4 + q], [-3, -20 + q]], [[3.4, -26.4 + q], [1.6, -20.4 + q]]], legs: f ? [[[-3.4, -10.6], [-4.4, 0]], [[2.6, -10], [6.4, -0.2], 0.1]] : [[[-1.4, -10.4], [-1.4, 0]], [[0.8, -10.2], [2.6, 0]]] });
    const d = v === 'f' ? 1 : -1, wd = C.ar[0] + 3.2; return figure(K, C, who, { v, S: s, hip: [-0.8 * d, -20 + q], hd: [-0.4 * d * q, 0, -0.03 * d * q], arms: [[[-wd - 2.6, -26.4 + q], [-wd - 2.4, -20 + q]], [[wd + 2, -26.4 + q], [wd + 1.6, -20 + q]]], legs: d > 0 ? [[[-3.4, -10.4], [-3.4, 0]], [[3.6, -10.4], [4.6, f ? 0 : -0.8]]] : [[[-3.6, -10.4], [-4.6, f ? 0 : -0.8]], [[3.4, -10.4], [3.4, 0]]], si: d > 0 ? 1 : 0 });
  }
  if (C.splint) { // つえを ついて、添え木の 足を 引く
    if (v === 's') return figure(K, C, who, { v, S: s, hip: [0, -20 + y * 0.6], lean: -0.1, arms: [[[-3.6, -28], [-7.4, -22.6 + y], { grip: 1 }], [[3.6, -27], [2.4, -21]]], legs: f ? [[[-2.6, -10.4], [-3.4, 0]], [[2.4, -10], [6, -0.6], 0.2]] : [[[-0.8, -10.4], [0.6, 0]], [[-1.4, -10.4], [-3.4, 0]]], mid: (Q) => crutch(Q, -7.6 - a * 0.6, -31.6, 0, a * 0.03) });
    const F = v === 'f', d = F ? 1 : -1; return figure(K, C, who, { v, S: s, hip: [-0.4 * d, -20 + y], arms: F ? [[[-10, -27 + y], [-10.6, -20.6 + y]], [[8.4, -26 + y], [7.8, -20 + y]]] : [[[-8.4, -26 + y], [-7.8, -20 + y]], [[10, -27 + y], [10.6, -20.6 + y]]], legs: F ? [[[-3.1, -10.4], [-3.2, f ? -1.2 : 0]], [[3.6, -10.4], [4.2, 0]]] : [[[-3.6, -10.4], [-4.2, 0]], [[3.1, -10.4], [3.2, f ? -1.2 : 0]]], si: F ? 1 : 0, ...(F ? { top: (Q) => { crutch(Q, -10.8, -31.4, 0, 0.03); hand(Q, [-10, -27 + y], [-10.6, -20.8 + y], C, 1, { grip: 1 }); } } : { mid: (Q) => crutch(Q, 10.8, -31.4, 0, -0.03) }) });
  }
  if (v === 's') {
    const ar = f ? [[[2.8 - z * 0.6, -26.4], [0.6 - z * 0.8, -20]], [[-4 - z * 0.6, -26.6], [-7 - z * 0.7, -21.2]]] : [[[-0.6 - z * 0.5, -26.4], [-3.4 - z * 0.7, -20.4]], [[3 - z * 0.5, -26.4], [2 - z * 0.7, -20]]], P = { v, S: s, hip: [0, -20 + y], arms: ar, legs: f ? [[[1.4 * k, -10.8], [5.6 * k, -0.9], 0.45 * k], [[-3.4 * k, -11], [-4.6 * k, 0]]] : LG.s };
    if (o.hi) { const near = (o.hi === 'l') === !S.right, h = near ? [-7.6, -23 + y] : [-8.6, -23.6 + y]; P.arms[near ? 0 : 1] = [[near ? -3 : -4, -26.8], h, { grip: 1 }]; if (!near) P.arms[0] = [[0.4, -26.4], [-0.6, -20 + y]]; P[near ? 'mid' : 'fa'] = (Q) => lantern(Q, h[0] - 1, h[1] + 1, w, 1, o.off); } if (o.flag) { const q = o.fk ? 4 : 0; P.arms[0] = [[-1.6 - q * 0.6, -26.6 + q * 0.4], [-6.4 - q, -25 + y + q * 0.7], { grip: 1 }]; P.mid = (Q) => flag(Q, -7.4 - q, -25.4 + y + q * 0.7, -0.12 - q * 0.03, f, o.fk || 1.45, 0, -1); } return figure(K, C, who, P);
  }
  const wd = C.ar[0] + 3.2, i = v === 'f' ? 0 : 1, d = i ? 1 : -1, P = { v, S: s, hip: [0, -20 + y], arms: [[[-wd - 2.4, -26.4 + y], [-wd - 2.1, -19.8 + y + a * 0.6]], [[wd + 2.4, -26.4 + y], [wd + 2.1, -19.8 + y - a * 0.6]]], legs: [[[-3, -10.4], [-3.2, f ? -1.6 * k : 0]], [[3, -10.4], [3.2, f ? 0 : -1.6 * k]]] };
  if (o.hi) { const j = o.hi === 'l' ? 1 - i : i, e = j ? 1 : -1, F = v === 'f', E = [e * (wd + 2.4), -26 + y], h = [e * (wd + 3.4), -21.4 + y]; P.arms[j] = [E, h, { grip: 1 }]; P[F ? 'top' : 'mid'] = (Q) => { lantern(Q, e * (wd + 3.8), -20.2 + y, w, 1, o.off); if (F) hand(Q, E, h, C, -e, { grip: 1 }); }; }
  if (o.flag) { P.arms[i] = [[d * (wd + 2.6), -26 + y], [d * (wd + 2), -24 + y], { grip: 1 }]; P[i ? 'mid' : 'top'] = (Q) => { flag(Q, d * (wd + 2.4), -23.6 + y, d * 0.12, f, o.fk || 1.45, 0, d); if (!i) hand(Q, [d * (wd + 2.6), -20 + y], [d * (wd + 2.2), -23.6 + y], C, 1, { grip: 1 }); }; }
  return figure(K, C, who, P);
}
const REST = (wd) => [[[-wd - 2.4, -26.4], [-wd - 2.1, -20]], [[wd + 2.4, -26.4], [wd + 2.1, -20]]];
// 灯を かかげる（目の 高さ）
function kakage(K, C, who, dir, f, S) {
  const v = V[dir], w = f ? 0.5 : -0.5, s = { ...S, w }; if (v === 's') return figure(K, C, who, { v, S: s, lean: -0.04, arms: [[[-6.6, -31.6], [-12.4, -36], { grip: 1 }], [[3, -26.4], [2, -20]]], legs: LG.s, mid: (Q) => lantern(Q, -13.4, -36.4, w) });
  const wd = C.ar[0] + 3.2, d = v === 'f' ? -1 : 1, h = [d * (wd + 5.6), -36.4], ar = REST(wd); ar[d < 0 ? 0 : 1] = [[d * (wd + 4.6), -28.4], h, { grip: 1 }]; return figure(K, C, who, { v, S: s, arms: ar, legs: LG.f, mid: (Q) => lantern(Q, h[0], h[1] - 0.6, w) });
}
// 礼: こしから ていねいに。手は むねの 前。o.hi 灯を さげた まま。コマ 0 → 1 で 深く なる
function rei(K, C, who, dir, f, S, o = {}) {
  if (o.e != null) f = o.e; const v = V[dir], a = 0.5 + f * 0.3, s = { ...S, w: 0, down: 1, mood: S.mood || 'tojiru' };
  if (v === 's') { const c = cos(a), q = sin(a), p = (x, y) => [1.6 + x * c + y * q, -20 - x * q + y * c]; return figure(K, C, who, { v, S: s, hip: [1.6, -20], lean: -a, hd: [-0.6, 1.4, -a * 0.8], arms: o.hi ? [[p(1.4, -6.4), p(-0.4, -0.4)], [[-7.4 - f * 2, -24], [-9 - f * 2, -18.4], { grip: 1 }]] : [[p(0, -5.6), p(-5.4, -7.4)], [p(2, -6), p(-5, -5)]], legs: [[[-0.6, -10.4], [-1, 0]], [[1.8, -10.4], [2, 0]]], ...(o.hi ? { fa: (Q) => lantern(Q, -9.6 - f * 2, -17.6, 0) } : {}) }); }
  const y = f ? 6 : 3.2, wd = C.ar[0] + 3.2, up = v === 'b'; return figure(K, C, who, { v, S: s, hd: [0, up ? y * 1.5 : y, 0], arms: o.hi ? [[[-wd - 2.2, -26], [-wd - 2.8, -19.6], { grip: 1 }], [[wd + 2, -26.4], [wd + 1.8, -19.8]]] : [[[-wd - 1.6, -26], up ? [-wd + 1, -22] : [-1.6, -24.4]], [[wd + 1.6, -26], up ? [wd - 1, -22] : [1.2, -25.6]]], legs: LG.f, ...(o.hi ? { [up ? 'mid' : 'top']: (Q) => lantern(Q, -wd - 3, -18.6, 0) } : {}) });
}
// こしかける（いすは 地図の ほう。すわる 所の 高さは 5ドット）
function sit(K, C, who, dir, f, S) {
  const v = V[dir], w = f ? 0.6 : -0.6, y = f ? 0.3 : 0, s = { ...S, w, sit: 1, uwagi: !!C.splint, pen: 1 }, sk = C.skirt ? (Q, side) => Q.poly(side ? [[3, -13], [-7, -12.4], [-9.4, -9.6], [-8.6, -2.6], [-2, -2.4], [0, -7.6], [3.4, -9]] : [[-5.4, -12.6], [5.4, -12.6], [6.6, -8], [6.2, -2.4], [0, -1.8], [-6.2, -2.4], [-6.6, -8]], PLUM, { cast: false }, 3) : null, z = C.st * 8;
  if (v === 's') return figure(K, C, who, { v, S: s, hip: [2, -11], hd: [0, y, 0], arms: [[[-z, -16.6], [-6, -13]], [[-2 - z, -17], [-7.4, -13.4]]], legs: [[[-7.4, -10.8], [-7.2, 0]], C.splint ? [[-7, -10], [-14, -2.4], 0.5] : [[-6, -11], [-5, 0]]], lap: sk && ((Q) => sk(Q, 1)) });
  const wd = C.ar[0] + 3.2, F = v === 'f'; return figure(K, C, who, { v, S: s, hip: [0, -11], hd: [0, y, 0], arms: F ? [[[-wd - 2, -17], [-4, -11.4]], [[wd + 2, -17], [4, -11.4]]] : [[[-wd - 2, -17], [-wd - 0.6, -11.4]], [[wd + 2, -17], [wd + 0.6, -11.4]]], legs: F ? [[[-3.8, -9], [-3.8, 0]], C.splint ? [[4.4, -8], [5.6, 0]] : [[3.8, -9], [3.8, 0]]] : [[[-3, -6], [-3, 0]], [[3, -6], [3, 0]]], lap: sk && ((Q) => sk(Q, 0)) });
}
// クガ: 札を 書く・止める・しまう
function fuda(K, C, who, dir, f, S, what) {
  const v = dir === 'up' ? 's' : V[dir], tm = what === 'tome', n = what === 'shimau', u = what === 'fuda' ? (f ? 0.9 : -0.5) : 0, y = tm ? -1.4 : 0, s = { ...S, w: 0, pen: !n, down: !tm, look: tm ? [-0.3, -0.3] : [-0.2, 0.8] }, big = (Q, a, b, c) => tag(Q, a, b, c, 1.55), pen = (Q, a, b, c) => pencil(Q.sub(a, b, c, 0.86), 0, 0, 0);
  if (v === 's') return figure(K, C, who, { v, S: s, lean: -0.22, hd: tm ? [-0.4, -1, 0.06] : [-0.8, 1.4, -0.24], arms: n ? [[[-2, -25], [-7.4, -28.4], { grip: 1 }], [[-4, -25.4], [-9, -22]]] : [[[-1.6, -24.4], [-10 + u, -26.4 + y], { grip: 1 }], [[-7, -24], [-13, -23.6]]], legs: LG.s, mid: (Q) => { if (n) big(Q, -8.4, -31, 0.3); else { big(Q, -15.4, -28.4, -0.5); pen(Q, -13.4 + u, -28.6 + y, 2.6); } } });
  return figure(K, C, who, { v, S: s, hd: [0, tm ? -0.4 : 1.4, 0], arms: n ? [[[-9.4, -25], [-2.4, -27.4], { grip: 1 }], [[8.6, -26], [8.2, -19.6]]] : [[[-9.6, -24.6], [-2.6 + u, -22 + y], { grip: 1 }], [[9.6, -24.6], [3.6, -20.4]]], legs: LG.f, hf: 1, mid: (Q) => (n ? big(Q, -1, -31, 0.2) : big(Q, 0.6, -26.6, 0.1)), top: (Q) => { if (!n) pen(Q, -0.6 + u, -24.4 + y, 0.7); } });
}
const tana = (K, C, who, dir, f, S) => figure(K, C, who, { v: 'b', S: { ...S, w: 0 }, up: 1, hd: [0, -1, 0], arms: [[[-9.8, -26], [-9.2, -19.6]], [[12.6, -36], [11 + (f ? 0.8 : 0), -47.6], { a: -2.2, grip: 1 }]], legs: LG.f, pre: (Q) => bottle(Q, 9.4 + (f ? 0.8 : 0), -44.6, 0.05) });
// 旗: ふる・さげる・わたす
function furu(K, C, who, dir, f, S) {
  const v = V[dir], s = { ...S, w: f ? 1 : -1 }, wd = C.ar[0] + 3.2, a = f ? 0.55 : -0.35; if (v === 's') return figure(K, C, who, { v, S: s, arms: [[[-4, -33], [-4 - a * 5, -40], { grip: 1 }], [[3, -26.4], [2, -20]]], legs: LG.s, pre: (Q) => flag(Q, -4 - a * 6, -41.6, -a, f, 1.6, 0, -1) });
  const d = v === 'f' ? -1 : 1, ar = REST(wd); ar[d < 0 ? 0 : 1] = [[d * (wd + 4), -33], [d * (wd + 5) + a * 4, -40], { grip: 1 }]; return figure(K, C, who, { v, S: s, arms: ar, legs: LG.f, up: 1, pre: (Q) => flag(Q, d * (wd + 5) + a * 5, -41.4, a, f, 1.6, 0, f ? -1 : 1) });
}
function sage(K, C, who, dir, f, S) {
  const v = V[dir], s = { ...S, w: 0, down: 1, look: [0, 0.8], mood: S.mood || 'nayamu' }, wd = C.ar[0] + 3.2, i = v === 'f' ? 0 : 1, d = i ? 1 : -1; if (v === 's') return figure(K, C, who, { v, S: s, lean: -0.08, hd: [-1, 2, -0.24], arms: [[[-0.4, -26.4], [-3.6, -20.4], { grip: 1 }], [[2.8, -26.4], [1.4, -20]]], legs: LG.s, mid: (Q) => flag(Q, -4.2, -19.6, PI + 0.34, 0, 1.3, 1) });
  const ar = REST(wd); ar[i][2] = { grip: 1 }; return figure(K, C, who, { v, S: s, hd: [0, 2, 0], arms: ar, legs: LG.f, [i ? 'mid' : 'top']: (Q) => { flag(Q, d * (wd + 2.2), -19.4, PI + d * 0.2, 0, 1.3, 1); if (!i) hand(Q, ar[i][0], ar[i][1], C, 1, { grip: 1 }); } });
}
function watasu(K, C, who, dir, f, S) { const v = dir === 'up' ? 's' : V[dir], s = { ...S, w: 0, look: [-0.3, -0.7] }; if (v === 's') return figure(K, C, who, { v, S: s, lean: -0.08, hd: [-0.4, -0.4, 0.14], arms: [[[-6.4, -29.6], [-13, -32], { grip: 1 }], [[-6, -29], [-11.6, -30], { grip: 1 }]], legs: LG.s, mid: (Q) => flag(Q, -13, -33, -0.2, f, 1.45, 0, -1) }); return figure(K, C, who, { v, S: s, hd: [0, -0.4, 0], arms: [[[-8, -25], [-1.6, -27], { grip: 1 }], [[8, -25], [1.8, -25], { grip: 1 }]], legs: LG.f, hf: 1, mid: (Q) => flag(Q, 0, -27, 0.4, f, 1.3) }); }
// 父: 小さい 旗を 手の 中に（子が 持つ 時と おなじ 大きさの 旗。父の 手では 小さい）
function hata(K, C, who, dir, f, S) {
  const v = dir === 'up' ? 's' : V[dir], s = { ...S, w: 0, down: 1, look: [-0.2, 0.7] }, k = 1.45 * 0.68 / C.hk; if (v === 's') return figure(K, C, who, { v, S: s, lean: -0.08, hd: [-0.8, 1.2, -0.2], arms: [[[-2.6, -25.6], [-9.4, -26.6], { grip: 1 }], [[-5.4, -25.4], [-10.4, -24.4]]], legs: [[[-1.6, -10.4], [-1.4, 0]], [[-3.4, -10.4], [-5.6, 0]]], mid: (Q) => flag(Q, -10.6, -27.4, -0.5, f, k, 1, -1) });
  return figure(K, C, who, { v, S: s, hd: [0, 1.4, 0], arms: [[[-9.2, -25], [-2, -22.6], { grip: 1 }], [[9.2, -25], [2.6, -21]]], legs: [[[-3, -10.4], [-3.2, 0]], [[3.6, -10.4], [4.2, 0]]], hf: 1, mid: (Q) => flag(Q, -1.6, -22, -0.16, f, k, 1, 1) });
}
// 空へ 手を 放す
function tako(K, C, who, dir, f, S) { const v = V[dir], y = f ? -1 : 0, s = { ...S, w: f ? 1 : -1, look: [-0.3, -0.8], uwagi: !!C.splint }, wd = C.ar[0] + 3.2; if (v === 's') return figure(K, C, who, { v, S: s, lean: 0.04, hd: [0.6, -0.4, 0.3], arms: [[[-6, -34], [-9.6, -43 + y], { a: -1.8 }], [[-7.4, -33], [-13, -40 + y], { a: -1.8 }]], legs: LG.s }); return figure(K, C, who, { v, S: s, up: 1, hf: 1, hd: [0, -0.8, 0], arms: [[[-wd - 4, -34], [-wd - 1.4, -44 + y]], [[wd + 4, -34], [wd + 1.4, -44 + y]]], legs: LG.f }); }
// 父: 寝台（まくらと 上がけは この 絵。寝台の 木わくは 地図。頭が 上）
function bed(K, C, who, f, S, up) {
  const y = f ? 0.4 : 0, s = { ...S, w: 0, mood: S.mood || (up ? '' : 'tojiru') }; const U = up ? 6 : 0; K.poly([[-10, -48], [10, -48], [11, -44], [10, -33], [-10, -33], [-11, -44]], SHIRT, { cast: true }, 4); K.crease([[-8, -40], [-6, -38], [-7, -35]], 0.8, -0.24);
  if (!up) { K.tube([[0, -31], [0, -38]], 2.6, C.skin); chichiBody(K.sub(0, -16), 'f', { ...s, sit: 1 }); for (const d of [-1, 1]) K.tube([[d * 5.6, -28], [d * 9, -22], [d * 7, -16]], [2.8, 2.5, 2.2], NAVY); HEADS18B[who](K.sub(0, -40, 0.04, C.hs), 'f', s); } else { K.tube([[0, -36], [0, -44]], 2.6, C.skin); chichiBody(K.sub(0, -18 - U), 'f', { ...s, sit: 1 }); }
  const b = K.poly([[-11, -22 - y], [-5, -23.4 - y], [0, -22.6 - y], [6, -23.6 - y], [11, -22 - y], [12, -10], [11.6, 0], [4, 1], [-4, 0.4], [-11.6, 0], [-12, -10]], COAT, { cast: true }, 4); K.tube([[-11, -22 - y], [-5, -23.2 - y], [0, -22.4 - y], [6, -23.4 - y], [11, -22 - y]], 1.4, SHIRT, { cast: false }); for (const l of [[[-8, -19], [-6, -12], [-8, -3]], [[-2, -20], [-1, -12], [-3, -2]], [[8, -20], [9, -12], [8, -8]]]) K.crease(l, 0.9, -0.24, [b]); K.poly([[-9, -17], [-4, -17.4], [-4, -12.4], [-8.8, -12]], CANV, { clip: b, cast: false, ol: 'soft' }, 0); backStitch(K, [[-10.6, -6], [-4, -5], [0, -5]], 6);
  leg(K, [4, -15], [4.6, -9.4], [5, 0.2], 0, C, 0, 0, 1); K.poly([[0.6, -21], [8.6, -21], [9, -13], [4.6, -11.6], [0.4, -13]], COAT, { cast: true }, 3); // 折れた 足は 上がけの 外
  if (up) { for (const [d, x, q] of [[-1, -2.2, -21], [1, 3, -20]]) arm(K, [d * 6, -31 - U], [d * 10.4, -27], [x, q], C, 0, -d, {}); HEADS18B[who](K.sub(0, -41.8 - U + y * 0.6, 0, C.hs), 'f', s); } else for (const d of [-1, 1]) hand(K, [d * 9, -24], [d * 3.4, -20.4], C, -d);
}
// 窓の 外を 見あげる（後ろ姿・顔は 画面の 右上）
const mado = (K, C, who, dir, f, S) => figure(K, C, who, { v: 'b', S: { ...S, w: 0, look: [-0.4, -0.5] }, hv: 's', flip: 1, hd: [0.8, -0.6, -0.22], up: 1, arms: [[[-10, -27], [-8.4, -20.4]], [[10.6, -33], [9.4, -39.6 + (f ? 0.3 : 0)]]], legs: LG.f });

// クガ: 筆を なめる・薬草を する（こちらに 背を 向けて）・帳面を 開いて 見せる・湯のみ
const nameru = (K, C, who, dir, f, S) => { const v = dir === 'up' ? 's' : V[dir], s = { ...S, w: 0, pen: 1, look: [-0.2, 0.6] }, u = f ? 0.5 : 0; if (v === 's') return figure(K, C, who, { v, S: s, lean: -0.2, hd: [-0.4, 0.4, -0.04], arms: [[[-4.6, -26], [-14.4, -33 - u], { grip: 1 }], [[-7, -24], [-13, -22.6]]], legs: LG.s, mid: (Q) => { tag(Q, -15.4, -27.6, -0.5, 1.55); pencil(Q.sub(-14.4, -36.4 - u, 0.5, 0.9), 0, 0, 0); } }); return figure(K, C, who, { v, S: s, hd: [0, 0.6, 0], arms: [[[-10, -27], [-4.6, -34 - u], { grip: 1 }], [[9.6, -24.6], [3.6, -20.4]]], legs: LG.f, hf: 1, mid: (Q) => tag(Q, 2.4, -26.6, 0.1, 1.55), top: (Q) => pencil(Q.sub(-3.8, -36.4 - u, -0.5, 0.9), 0, 0, 0) }); };
const suri = (K, C, who, dir, f, S) => figure(K, C, who, { v: 'b', S: { ...S, w: 0, pen: 1 }, hd: [f ? 0.3 : -0.3, 2.4, 0], arms: [[[-10.4 + (f ? 0.8 : 0), -26 + (f ? 0.6 : 0)], [-6, -23]], [[10.4 + (f ? 1 : -0.4), -27 + (f ? 1 : 0)], [6, -24]]], legs: LG.f });
function seated(K, C, who, dir, f, S, what) { // すわって 物を 持つ（chomen 帳面・yunomi 湯のみ）
  const v = dir === 'up' ? 's' : V[dir], y = f ? 0.3 : 0, s = { ...S, w: 0, sit: 1, pen: 1, down: what === 'chomen' }, z = C.st * 8, book = (Q, x, q, a) => { const T = Q.sub(x, q, a); for (const d of [-1, 1]) { T.poly([[0, -0.4], [d * 7.4, -1.6], [d * 7.8, 6.8], [0, 8]], VEST, { cast: d < 0 }, 0); const p = T.poly([[0, -0.8], [d * 3.4, -2], [d * 6.8, -1.6], [d * 7, 5.8], [d * 3.4, 5.8], [0, 7]], PAPR, { cast: false, bias: d > 0 ? -0.06 : 0.04 }, 2); for (let i = 0; i < 5; i++) { T.ink([[d * 1.4 + (d < 0 ? -4 : 0), i * 1.2 + 0.2], [d * 1.4 + (d < 0 ? 0 : 4), i * 1.2 + 0.1]], 2, '#8a7a6a', 0); if (i !== 3 || d < 0) T.dot(d < 0 ? -6 : 6, i * 1.2 + 0.1, 0.36, 0.36, '#a8483c'); } void p; } }, cup = (Q, x, q) => { Q.poly([[x - 2, q - 3.6], [x + 2, q - 3.6], [x + 1.7, q + 0.6], [x - 1.7, q + 0.6]], GLAS, { cast: true }, 2); for (const d of [-0.7, 0.7]) Q.ink([[x + d, q - 4.6], [x + d + 0.6, q - 6.4], [x + d - 0.2, q - 8.4 - y * 2]], 2, '#dfe6e6'); };
  if (v === 's') return figure(K, C, who, { v, S: s, hip: [2, -11], hd: [0, y, 0], arms: [[[-1 - z, -17], what === 'yunomi' ? [-7.6, -20.4 + y] : [-8, -15], { grip: 1 }], [[-3 - z, -17.4], [-10, -15.4]]], legs: [[[-7.4, -10.8], [-7.2, 0]], [[-6, -11], [-5, 0]]], mid: (Q) => (what === 'yunomi' ? cup(Q, -9.4, -20.6 + y) : book(Q, -10.4, -19, -0.5)) });
  const wd = C.ar[0] + 3.2; return figure(K, C, who, { v, S: s, hip: [0, -11], hd: [0, y, 0], arms: [[[-wd - 2, -17], what === 'yunomi' ? [-2.4, -18.6 + y] : [-7.6, -12]], [[wd + 2, -17], what === 'yunomi' ? [2.6, -18 + y] : [7.6, -12]]], legs: [[[-3.8, -9], [-3.8, 0]], [[3.8, -9], [3.8, 0]]], hf: 1, mid: (Q) => (what === 'yunomi' ? cup(Q, 0, -19.4 + y) : book(Q, 0, -17.4, 0)) });
}
// 床や 草に すわる。旗の 子は 旗を ひざに 横に 置く
function yuka(K, C, who, dir, f, S, o = {}) {
  const v = V[dir], y = f ? 0.4 : 0, s = { ...S, w: 0, sit: 1, nomae: 1, pen: 1, down: 1 }, wd = C.ar[0] + 3.2, M = C.trou, fl = (Q, x, q, a) => who === 'ko' && flag(Q, x, q, a, 0, 1.3, 1);
  const lap = (Q) => { if (v === 'b') { Q.poly([[-9.6, -5], [9.6, -5], [11, -1.4], [8, 0.2], [-8, 0.2], [-11, -1.4]], M, { cast: false }, 3); return; } if (C.skirt) { Q.poly(v === 's' ? [[4, -5], [-6, -6], [-13, -3.4], [-14, 0], [6, 0]] : [[-6, -5.4], [6, -5.4], [12, -2.4], [12.4, 0.2], [-12.4, 0.2], [-12, -2.4]], M, { cast: false }, 4); return; } if (v === 's') { Q.tube([[2, -3.6], [-8, -5], [-5, -2]], [3.6, 3.2, 2.6], M, { bias: -0.2 }); Q.tube([[-9, -2.8], [-2, -2.2], [3, -2]], [2.8, 2.5, 2.3], M); Q.poly([[-10, -4.4], [-12.6, -2.8], [-12.8, 0], [-7.4, 0], [-7.4, -3.2]], C.boot, { cast: false }); return; } for (const d of [-1, 1]) Q.tube([[d * 3.6, -4.6], [d * 11.4, -4.2], [d * 9.6, -2.4]], [3.4, 3, 2.6], M); Q.tube([[9.8, -2.4], [2, -2.2], [-5, -2.2]], [2.6, 2.4, 2.2], M, { cast: false }); Q.tube([[-9.8, -2.4], [-2, -1.6], [4, -1.6]], [2.6, 2.3, 2.1], M, { cast: false }); for (const d of [-1, 1]) Q.poly([[d * 4.6, -3.8], [d * 8.8, -3.6], [d * 9, -0.4], [d * 4.8, -0.2]], C.boot, { cast: false }); };
  if (v === 's') return figure(K, C, who, { v, S: s, hip: [2, -5], lean: -0.1 - C.st, hd: [-0.6, 0.8 + y, -0.14], arms: [[[-0.6, -10.4], [-6.4, -7.4]], [[-3, -11], [-8.4, -7.6]]], lap, mid: (Q) => fl(Q, -3, -6.6, -1.7) }); if (v === 'b') return figure(K, C, who, { v, S: s, hip: [0, -5], hd: [0, 2.4 + y, 0], arms: [[[-wd - 1.6, -11], [-wd + 0.4, -6.4]], [[wd + 1.6, -11], [wd - 0.4, -6.4]]], lap });
  return figure(K, C, who, { v, S: s, hip: [0, -5], hd: [0, 1 + y, 0], arms: [[[-wd - 2, -11], [-4.6, -7]], [[wd + 2, -11], [4.6, -7]]], lap, hf: 1, mid: (Q) => fl(Q, 3, -7, 1.62) }); void o;
}
// 母: 上着を うでに かけて 持つ・エプロンの 無い こしで 手を ふく
function mother(K, C, who, dir, f, S, what) {
  const v = V[dir], w = f ? 1 : -1, wd = C.ar[0] + 3.2, s = { ...S, w: w * 0.5, nomae: what === 'fuku' }, u = f ? 1.4 : 0, coat = (Q, x, y, k) => { const c = Q.poly([[x - 5 * k, y - 1.6], [x + 5 * k, y - 1.6], [x + 5.6 * k, y + 8], [x + 1, y + 9], [x - 5.4 * k, y + 8]], VEST, { cast: true }, 3); Q.crease([[x - 1, y], [x - 1.4, y + 4], [x - 1, y + 8]], 0.8, -0.3, [c]); Q.crease([[x + 2, y], [x + 2.6, y + 4], [x + 2.4, y + 8]], 0.7, 0.2, [c]); };
  if (what === 'fuku') return figure(K, C, who, { v, S: s, arms: v === 's' ? [[[0.6, -26.4], [-2.6, -21 + u]], [[-3, -26.4], [-4.6, -20.4 + u]]] : [[[-wd - 3.4, -26.4], [-wd + 1, -21 + u]], [[wd + 3.4, -26.4], [wd - 1, -21 + u]]], legs: v === 's' ? LG.s : LG.f, up: v === 'b' });
  if (v === 's') return figure(K, C, who, { v, S: s, arms: [[[-0.6, -26], [-7.4, -24.4]], [[-3, -26], [-9, -24.6]]], legs: LG.s, fa: (Q) => coat(Q, -7.4, -23.6, 0.7) }); return figure(K, C, who, { v, S: s, arms: [[[-wd - 2, -25], [v === 'f' ? 2.6 : -wd, -23]], [[wd + 2, -25], [v === 'f' ? -2.6 : wd, -22.4]]], legs: LG.f, hf: 1, ...(v === 'f' ? { lap: (Q) => coat(Q, 0, -22.6, 1.1) } : {}) });
}
// 旗の 子: 旗を 両手で 持って 背すじを のばす
const ryote = (K, C, who, dir, f, S) => { const v = V[dir], s = { ...S, w: f ? 1 : -1 }, q = f ? 0.05 : 0; if (v === 's') return figure(K, C, who, { v, S: s, lean: 0.03, arms: [[[-2.4, -26], [-7.4, -26.4], { grip: 1 }], [[-3, -27], [-7.6, -23.4], { grip: 1 }]], legs: LG.s, mid: (Q) => flag(Q, -8.4, -25.4, -0.05 + q, f, 1.45, 0, -1) }); const wd = C.ar[0] + 3.2; return figure(K, C, who, { v, S: s, arms: [[[-wd - 2, -25.4], [-1, -24.6], { grip: 1 }], [[wd + 2, -25.4], [1.4, -21.6], { grip: 1 }]], legs: LG.f, hf: 1, [v === 'f' ? 'pre' : 'mid']: (Q) => flag(Q, v === 'f' ? 0 : 0, -26, -0.5 + q, f, 1.45, 0, -1) }); };

const all = (fn, o) => (K, C, w, d, f, S) => fn(K, C, w, d, f, S, o), HI = { hi: [all(stand, { hi: 'r' }), [42, 34]], hidari: [all(stand, { hi: 'l' }), [42, 34]], kakage: [kakage, [48, 38]], rei: [rei, [48, 34]], reihi: [all(rei, { hi: 1 }), [52, 34]] }, B = { '': [stand, [36, 32]], sit: [sit, [40, 26]] }, FD = (a) => [all(fuda, a), [46, 30]];
const ACTS = {
  kuga: { ...B, te: [all(stand, { pen: 1 }), [36, 32]], nameru: [nameru, [46, 32]], fuda: FD('fuda'), tome: FD('tome'), shimau: FD('shimau'), suri: [suri, [40, 32]], chomen: [all(seated, 'chomen'), [44, 28]], yunomi: [all(seated, 'yunomi'), [42, 28]], tana: [tana, [38, 36]], hi: HI.hi, kie: [all(stand, { hi: 'r', off: 1 }), [42, 34]] }, seto: { ...B, ...HI }, homori_a: { ...B, ...HI }, homori_b: { ...B, ...HI }, gyosho: { '': [stand, [44, 32]] },
  chichi: { ...B, uwagi: [all(stand, { uwagi: 1 }), [40, 32]], tsue: [all(stand, { tsue: 1 }), [40, 32]], ne: [(K, C, w, d, f, S) => bed(K, C, w, f, S, 0), [36, 30]], okiru: [(K, C, w, d, f, S) => bed(K, C, w, f, S, 1), [36, 34]], hata: [hata, [40, 32]], tako: [tako, [40, 34]] },
  nakama: { ...B, mado: [mado, [36, 32]], yuka: [yuka, [40, 24]] }, ko: { ...B, '': [all(stand, { flag: 1 }), [46, 34]], nashi: [stand, [32, 24]], ryote: [ryote, [46, 36]], furu: [furu, [56, 42]], sage: [sage, [36, 26]], watasu: [watasu, [46, 36]], tako: [tako, [32, 28]], yuka: [yuka, [44, 22]] },
  haha: { ...B, nomae: [all(stand, { nomae: 1 }), [36, 32]], uwagi: [all(mother, 'uwagi'), [40, 32]], fuku: [all(mother, 'fuku'), [38, 32]], yuka: [yuka, [40, 24]], hata: [all(stand, { flag: 1, fk: 1.45 * 0.68 / 0.91 }), [50, 36]] },
};
const MOODS = ['', 'warau', 'odoroku', 'tojiru', 'nayamu', 'kuchi'], ONEWAY = new Set(['tana', 'mado', 'ne', 'okiru', 'suri']), memo = new Map();
function parse(kind) { const who = Object.keys(WHO18B).find((w) => kind === `c18b_${w}` || kind.startsWith(`c18b_${w}_`)); if (!who) return null; const l = kind.slice(6 + who.length).split('_').filter(Boolean), act = l[0] === 'face' || (l[0] && ACTS[who][l[0]]) ? l.shift() : '', mood = l.shift() || ''; return l.length || !MOODS.includes(mood) ? null : { who, act, mood }; }
export function paintC18bSpecial(kind, dir, f) {
  if (!kind.startsWith('c18b_')) return null; const p = parse(kind); if (!p) return null; const { who, act, mood } = p, key = `${kind}|${dir}|${f % 2}`; if (memo.has(key)) return { done: memo.get(key) };
  const C = WHO18B[who], d = dir === 'right' ? 'left' : dir, right = dir === 'right'; let q; if (act === 'face') q = renderNpc([40, 40], 2, (cv, F) => faces18b[who](kit(cv, F).sub(0, -39), { mood })); else { const [fn, size] = ACTS[who][act]; q = renderNpc(size, 2, (cv, F) => fn(kit(cv, F).sub(0, 0, 0, C.hk), C, who, d, f % 2, { mood, right })); if (dir === 'right' && !ONEWAY.has(act)) q = q.flipX(); }
  if (memo.size > 80) memo.clear(); memo.set(key, q); return { done: q };
}
export const C18B_SPECIALS = Object.keys(WHO18B).flatMap((w) => [...Object.keys(ACTS[w]), 'face'].flatMap((a) => MOODS.map((m) => ['c18b', w, a, m].filter(Boolean).join('_'))));
// 大写しの 中へ じかに かく（K の 原点が 足もと。1たんい = K の 1たんい）
export const drawC18b = (K, who, act, dir = 'left', f = 0, S = {}, o = null) => { const C = WHO18B[who], Q = K.sub(0, 0, 0, C.hk); return o ? rei(Q, C, who, dir, f, S, o) : ACTS[who][act][0](Q, C, who, dir, f, S); };
export { flag, lantern, tag, crutch, bottle };
// 第3幕の 人（c18c-towa-art.js など）も おなじ 体で かく
export { figure, stand, sit, sailCoat, V, LG, rei };
