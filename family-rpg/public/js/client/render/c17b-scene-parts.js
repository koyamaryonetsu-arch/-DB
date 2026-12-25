// 第5部 第3章 第2幕「ねむる卵の船」（第159回）: 立って いる 物の こまかい 絵。c15-scene-parts.js の SCENE_PARTS に まざる（1マス = 16、原点は 根もとの まん中。光は ひだりうえ）
//   ゆりかごの 間: jcradle0〜3（からの 入った ゆりかご。4つの 絵を くり返して、1023）・jlamp（足もとの 灯り）・jdoor・jdooron（庭への 戸）
import { M6, at } from './mon-fine-kit.js';
import { hash2 } from '../../shared/rng.js';
import { kit } from './c15-buddy-art.js';
import { MOSS, CREAM, RUST } from './c17a-scene-parts.js';

const so = (r, l) => M6(r, l, [-0.48, -0.16, 0.18, 0.54, 0.88]), TAU = Math.PI * 2, kOf = (cv) => kit(cv, at(0, 0, 0, 1)), R = (i, s) => hash2(i, s, 172);
const oval = (x, y, a, b, n = 22, from = 0, to = TAU) => Array.from({ length: n }, (_, i) => { const q = from + (to - from) * i / (to - from > 6.2 ? n : n - 1); return [x + Math.cos(q) * a, y + Math.sin(q) * b]; });
const TIN = so(['#5c6864', '#7c8a82', '#a0aca0', '#c8d0bc', '#ece8d4', '#ffffff'], '#36423f'), PIT = so(['#2c3a40', '#36464c', '#425458', '#506468', '#64787a', '#8c9c98'], '#1e282c'), WOOL = so(['#4c7050', '#668c60', '#88ac74', '#acc88c', '#d0e4ac', '#f4fcd8'], '#34503c'), BEDM = so(['#3c6450', '#4c7858', '#64906a', '#7ca878', '#a0c490', '#d0e8b4'], '#2c4c44'), OLD = so(['#7c5c5c', '#9c7870', '#bc988c', '#d8b8a4', '#f0d8c0', '#fff4e4'], '#503c40'), EGG = so(['#a49cac', '#c4bcc4', '#e4dcdc', '#f8f2ec', '#ffffff', '#ffffff'], '#6c6478'), TAG = so(['#a88c5c', '#c4a870', '#dcc48c', '#f0dcac', '#fff4d4', '#ffffff'], '#5c4a34');
// からの 内がわ: うすい 虹色（桃・黄・水色・紫が とけあう）
const pearl = (K, x, y, a, b) => { for (const [d, e, c] of [[-0.5, 0.1, '#ffb4d0'], [0.05, -0.3, '#ffeca0'], [0.45, 0.15, '#a4e4f8'], [0, 0.45, '#ccb4ff']]) K.glow(x + d * a, y + e * b, a * 0.62, b * 0.66, c, 0.6); };
// われた から: (x, y) 底・w 半分の はば・h 高さ・a かたむき。口が 上を むき、内がわが 見える
const cup = (K, x, y, w, h, a, s) => {
  const T = K.sub(x, y, a), n = 9, Z = Array.from({ length: n }, (_, i) => { const u = i / (n - 1) * 2 - 1; return [u * w, -h + (i % 2 ? -1.5 : 0.7) + R(i, s) * 0.9]; });
  T.poly([...oval(0, -h, w, w * 0.4, 14)], EGG, { cast: false, bias: -0.36, ol: 'soft' }, 0); pearl(T, 0, -h, w, w * 0.42); T.poly([...Z.map(([u, v]) => [u, v + 1.6 + (1 - (u / w) ** 2) * w * 0.34]), [w * 0.86, -h * 0.36], [w * 0.4, -0.2], [-w * 0.4, -0.2], [-w * 0.86, -h * 0.36]], EGG, { cast: false, sph: [-w * 0.3, -h * 0.6, w * 1.2, h] }, 0);
  for (const [u, v, c] of [[-0.4, 0.42, '#a8d8c4'], [0.3, 0.3, '#f4c0b4'], [0.1, 0.62, '#a8d8c4']]) T.dot(u * w, -h * (1 - v), 0.8, 0.65, c);
};
const chip = (K, x, y, r, a, i) => { const T = K.sub(x, y, a); T.poly([[-r, 0.4], [-r * 0.4, -r * 0.7], [r * 0.5, -r * 0.5], [r, 0.3], [0, r * 0.6]], EGG, { cast: false, ol: 'soft' }, 0); T.glow(0, 0, r * 0.8, r * 0.5, ['#ffb4d0', '#a4e4f8', '#ffeca0', '#ccb4ff'][i % 4], 0.7); };
// 丸めた・たたんだ 毛布
const fold = (K, x, y, w, m) => { for (let i = 0; i < 3; i++) K.poly([[x - w, y - i * 1.7], [x - w + 0.7, y - 1.9 - i * 1.7], [x + w - 0.7, y - 2.1 - i * 1.7], [x + w, y - 0.2 - i * 1.7], [x + w * 0.4, y + 0.7 - i * 1.7], [x - w * 0.5, y + 0.6 - i * 1.7]], m, { cast: false, ol: 'soft', bias: i * 0.08 }, 3); K.ink([[x - w * 0.5, y - 5], [x + w * 0.2, y - 5.2]], 2, '#fffdf0', 0); };
// ゆりかご（よこ 26・たて 13）: まるい あさい うつわ。下に ゆれる ための 弓の 足・前に 番号札
//   layer 'back' … 奥の ふちと 中・'front' … 手前の かべ・なし … ぜんぶ。o: on 札の 灯り・in 中みを かく 関数
export function cradleArt(K, layer = '', o = {}) {
  const c = -8.6, A = 13, B = 5.2;
  if (layer !== 'front') {
    K.poly([[-13.4, -6], [-10.4, -1.6], [-5, 1.6], [0, 2.4], [5, 1.6], [10.4, -1.6], [13.4, -6], [11.4, -6.4], [7, -3], [0, -1.4], [-7, -3], [-11.4, -6.4]], RUST, { bias: 0.1 }, 3); // ゆれる ための 弓の 足
    K.poly(oval(0, c, A, B), CREAM, { cast: true, bias: -0.1 }, 0); K.poly(oval(0, c + 0.2, A - 1.7, B - 1.2), PIT, { cast: false, ol: 'none', bias: -0.1 }, 0); K.part({ cast: false, ol: 'none' });
    for (const [x, y, r] of [[-7, 0.8, 3.6], [-3, -0.6, 4], [2.4, -0.8, 4], [7, 0.6, 3.6], [0, 1.6, 5]]) K.cv.ell(...K.F([x, c + y]), r * K.s, r * 0.62 * K.s, BEDM, { bulge: 0.7 });
    o.in?.(K, c);
  }
  if (layer !== 'back') {
    const lip = oval(0, c, A, B, 15, Math.PI, 0), id = K.poly([...lip, [12, -5], [9, -1.8], [4, -0.2], [0, 0.1], [-4, -0.2], [-9, -1.8], [-12, -5]], CREAM, { cast: false, sph: [-4, -6, 17, 12], bias: -0.16 }, 0);
    K.ink(oval(0, c - 0.1, A - 0.5, B - 0.3, 13, Math.PI - 0.1, 0.1), 4, '#fffdf0', 0); K.crease(oval(0, c + 1.7, A - 0.6, B - 0.1, 13, Math.PI - 0.12, 0.12), 0.7, -0.34, [id]); for (const x of [-9.6, 9.6]) { K.dot(x + 0.3, c + 5, 0.9, 0.9, '#8c8068'); K.dot(x, c + 4.7, 0.7, 0.7, '#fffdf0'); }
    if (o.on) K.glow(0, -0.4, 9, 6, '#ffd080', 0.6); K.poly([[-4.6, -4.4], [4.6, -4.4], [4.6, 0.8], [-4.6, 0.8]], TAG, { cast: false, bias: o.on ? 0.5 : -0.06, n: 'flat' }, 0); for (const [x, w] of [[-3.2, 0], [-1.7, 1], [-0.2, 0]]) K.ink([[x, -3], [x + (w ? 0.5 : 0), -0.8]], 2, '#6c5438', 0); K.ink(oval(2.7, -1.9, 1.05, 1, 9), 2, o.on ? '#e07828' : '#6c5438', 0); o.over?.(K, c);
  }
}
const IN = [
  (K, c) => { cup(K, -4.4, c + 3, 6, 9.6, -0.2, 1); chip(K, 5.4, c - 0.2, 3.6, 0.3, 0); chip(K, 7.6, c + 1.6, 2.2, -0.4, 1); },
  (K, c) => { chip(K, -7.4, c + 0.6, 2.4, 0.5, 2); cup(K, 3.6, c + 3.2, 6.6, 7.4, 0.2, 4); chip(K, -5, c + 1.6, 3.2, -0.2, 3); },
  (K, c) => { cup(K, -5, c + 3, 5, 6.4, -0.14, 7); cup(K, 5.2, c + 2.8, 5.4, 8.6, 0.24, 12); },
  (K, c) => { chip(K, -6.6, c, 4, 0.3, 0); fold(K, 5, c + 2, 5, WOOL); chip(K, -1.6, c + 1.4, 3.4, -0.3, 1); chip(K, -7, c + 2, 2.2, -0.2, 2); },
];
// 小さな 古い 毛布: ふんわり 二つに たたんで、かどが 1つ ふちに かかる。つぎあてが 1つ（dent … あごの あとの へこみ）
export const oldBlanket = (dent) => (K, c) => {
  const id = K.poly([[-8.6, c + 1], [-8, c - 2], [-4.6, c - (dent ? 3 : 4.2)], [0.6, c - (dent ? 2 : 4.8)], [5.4, c - 3.8], [8.2, c - 1.4], [8.4, c + 1.4], [4, c + 3], [-3, c + 3.2]], OLD, { cast: false, sph: [-3, c - 2, 12, 7] }, 4);
  K.crease([[-8, c - 0.6], [-2, c + 0.8], [4, c + 0.4], [8, c - 0.6]], 0.8, -0.4, [id]); K.ink([[-6.4, c - 1.8], [-2, c - 0.6], [3, c - 0.8], [6.6, c - 1.8]], 2, '#fff4e4', 0); if (dent) K.crease([[-3.6, c - 2.2], [0.8, c - 1], [4.4, c - 2.6]], 0.9, -0.3, [id]);
  K.poly([[2.4, c - 3], [5.2, c - 2.8], [5, c - 0.9], [2.2, c - 1]], WOOL, { cast: false, ol: 'soft' }, 0);
};
export const oldCorner = (K, c) => { const id = K.poly([[-9, c + 2.6], [-6.4, c + 3.6], [-4.6, c + 4.2], [-5.6, c + 7], [-7.4, c + 9], [-9.4, c + 6]], OLD, { cast: false, sph: [-8, c + 4, 6, 6] }, 0); K.crease([[-6.4, c + 3.6], [-7.2, c + 7.6]], 0.6, -0.3, [id]); for (const [x, y] of [[-8.6, 6.4], [-7.4, 7.8], [-6, 6.8]]) K.dot(x, c + y, 0.45, 0.45, '#fff4e4'); };
const jcradle = (i) => (cv) => cradleArt(kOf(cv), '', { in: IN[i] });
// 足もとの 灯り: ひざの 高さ。まるい 紙の かさの ような 灯り
const AMBER = so(['#e09450', '#f4b060', '#ffcc80', '#ffe4ac', '#fff6d8', '#ffffff'], '#7c5434');
function jlamp(cv) { const K = kOf(cv); K.glow(0, -13, 20, 18, '#ffb060', 0.36); K.poly([[-7, 1.6], [-5, -3], [5, -3], [7, 1.6], [0, 3]], TIN, {}, 3); K.ball(0, -13, 8.6, 9.4, AMBER, { sph: [-2, -16, 11, 12] }); K.glow(0, -12, 7, 7.6, '#fffbe4', 0.5); for (const y of [-18, -13.4, -8.8]) K.crease([[-8, y], [0, y + 1.6], [8, y]], 0.6, -0.2, [K.cv.cur]); K.poly([[-4, -21.6], [4, -21.6], [3, -23.8], [-3, -23.8]], TIN, { cast: false }, 0); }
// 庭への 戸: 奥の 戸と おなじ 形。まん中に、星と 月の しるし。あくと、紫の 草と 空が 見える
const VIO = so(['#3c3478', '#54489c', '#7060b8', '#9080d0', '#b8a8e8', '#e4dcff'], '#241c50'), GR = so(['#4c4484', '#6c5ca4', '#8c78c4', '#b09cdc', '#d4c4f4', '#f8f0ff'], '#302860');
const jdoor = (on) => (cv) => {
  const K = kOf(cv), Y = -19; if (on) K.glow(0, Y, 34, 30, '#c8b4ff', 0.3); K.poly([[-25, 2], [-26, -21], [-19, -37], [0, -43], [19, -37], [26, -21], [25, 2]], TIN, { bias: -0.2 }, 4); K.poly(oval(0, Y, 18.6, 18.6, 28), RUST, { bias: -0.2 }, 0); const id = K.poly(oval(0, Y, 16.6, 16.6, 28), on ? VIO : CREAM, { cast: false, bias: on ? -0.16 : -0.14, ...(on ? { n: 'flat' } : {}) }, 0);
  if (on) { for (const [x, y] of [[-9, -10], [-3, -13], [6, -12], [11, -6], [2, -8], [-12, -4]]) K.dot(x, Y + y, 0.7, 0.7, '#fff8e0'); K.ball(6, Y - 4, 3.2, 3.2, CREAM, { cast: false, ol: 'soft' }); K.poly([[-18, 4], [-17, Y + 7], [-8, Y + 4], [2, Y + 7], [10, Y + 5], [18, Y + 8], [18, 4]], GR, { cast: false, clip: id, ol: 'none' }, 3); K.poly([[-7, 4], [-3, Y + 8], [3, Y + 8], [7, 4]], CREAM, { cast: false, clip: id, ol: 'none', bias: -0.1 }, 0); }
  else { K.crease([[0, Y - 16], [0, Y + 16]], 1, -0.36, [id]); K.ball(0, Y, 7, 7, VIO, { cast: false }); K.poly(oval(-0.4, Y, 4, 4.4, 16), TAG, { cast: false, ol: 'none', bias: 0.3 }, 0); K.poly(oval(1.7, Y - 0.7, 3.4, 3.8, 16), VIO, { cast: false, ol: 'none' }, 0); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.39; K.dot(Math.cos(a) * 13.6, Y + Math.sin(a) * 13.6, 0.9, 0.9, '#a89c78'); } }
  K.cv.part({ cast: false }); for (const [x, y, r] of [[-20, 2.4, 5], [19, 2.8, 5], [-14, -39, 5], [-5, -42, 5.4], [6, -41.6, 4.6]]) K.cv.ell(x, y, r, r * 0.6, MOSS, { bulge: 0.8 });
};

const S = (w, h, paint, o = {}) => ({ w, h: h + 6, x: w / 2, y: h - 6, paint, c: 1, ...o }), set = (n, k, w, h, fn, o) => Object.fromEntries(Array.from({ length: k }, (_, f) => [`${n}${f}`, S(w, h, fn(f), o)]));
export const SCENE_PARTS_17B = { ...set('jcradle', 4, 34, 32, jcradle), jlamp: S(44, 40, jlamp), jdoor: S(60, 52, jdoor(0)), jdooron: S(72, 58, jdoor(1)) };
