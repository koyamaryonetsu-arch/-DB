// 第5部 第3章 第2幕「ねむる卵の船」（第159回）: 立って いる 物の こまかい 絵。c15-scene-parts.js の SCENE_PARTS に まざる（1マス = 16、原点は 根もとの まん中。光は ひだりうえ）
//   船の 庭: jvtree0・1（紫の 木）・jbed（花だん）・jtuft0・1（ゆれる 草。コマ）・jmoon・jbump（はって ある 空の 月と へこみ）・jslab（石の 板の 絵）
//   ゆりかごの 間: jcradle0〜3（からの 入った ゆりかご。4つの 絵を くり返して、1023）・jlamp（足もとの 灯り）・jdoor・jdooron（庭への 戸）
import { M6, at } from './mon-fine-kit.js';
import { hash2 } from '../../shared/rng.js';
import { kit } from './c15-buddy-art.js';
import { MOSS, CREAM, RUST } from './c17a-scene-parts.js';

export const so = (r, l) => M6(r, l, [-0.48, -0.16, 0.18, 0.54, 0.88]), TAU = Math.PI * 2, kOf = (cv) => kit(cv, at(0, 0, 0, 1)), R = (i, s) => hash2(i, s, 172);
export const oval = (x, y, a, b, n = 22, from = 0, to = TAU) => Array.from({ length: n }, (_, i) => { const q = from + (to - from) * i / (to - from > 6.2 ? n : n - 1); return [x + Math.cos(q) * a, y + Math.sin(q) * b]; });
export const TIN = so(['#5c6864', '#7c8a82', '#a0aca0', '#c8d0bc', '#ece8d4', '#ffffff'], '#36423f'), PIT = so(['#2c3a40', '#36464c', '#425458', '#506468', '#64787a', '#8c9c98'], '#1e282c'), WOOL = so(['#4c7050', '#668c60', '#88ac74', '#acc88c', '#d0e4ac', '#f4fcd8'], '#34503c'), BEDM = so(['#3c6450', '#4c7858', '#64906a', '#7ca878', '#a0c490', '#d0e8b4'], '#2c4c44'), OLD = so(['#c87830', '#e09838', '#f8b844', '#ffd05c', '#ffe48c', '#fff6cc'], '#6c4028'), EGG = so(['#a49cac', '#c4bcc4', '#e4dcdc', '#f8f2ec', '#ffffff', '#ffffff'], '#6c6478'), TAG = so(['#a88c5c', '#c4a870', '#dcc48c', '#f0dcac', '#fff4d4', '#ffffff'], '#5c4a34');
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
const CORAL = so(['#d0605c', '#ec8070', '#ff9c84', '#ffbca0', '#ffdcc8', '#fff4ec'], '#703844'), SKYB = so(['#4888c0', '#5ca4dc', '#78c0f4', '#a0dcff', '#d0f2ff', '#ffffff'], '#2c4c74');
const check = (K, V, H) => { for (const l of V) K.ink(l, 3, '#ec7c50', 0); for (const l of H) K.ink(l, 3, '#fff0c0', 0); }; // こうしじま
export const oldBlanket = (dent) => (K, c) => {
  const t = dent ? 2.4 : 4.6, id = K.poly([[-9.8, c + 1], [-9.2, c - 2], [-5, c - (dent ? 3 : 4.4)], [0.6, c - (dent ? 2 : 5)], [5.8, c - 4], [9.4, c - 1.4], [9.6, c + 1.4], [4, c + 3], [-3, c + 3.2]], OLD, { cast: false, sph: [-3, c - 2, 13, 8], bias: 0.16 }, 4);
  check(K, [-6, -2, 6.6].map((x) => [[x, c - t + 1.2], [x + 0.9, c - 0.4], [x + 0.5, c + 2.4]]), [[[-9, c - 0.8], [-3, c + 0.2], [3, c + 0.2], [9.2, c - 0.6]]]); if (dent) K.crease([[-3.6, c - 2.2], [0.8, c - 1], [4.4, c - 2.6]], 0.9, -0.3, [id]);
  K.crease([[-9, c + 0.9], [-3, c + 2.1], [4, c + 2], [9.4, c + 0.7]], 0.8, -0.34, [id]); // 二つに たたんだ 重なり
  K.poly([[0.8, c - 4], [5.4, c - 3.6], [5.2, c - 0.2], [0.6, c - 0.4]], SKYB, { cast: false, ol: 'soft', bias: -0.2 }, 0); for (const [x, y] of [[1.4, -3.4], [4.7, -3], [1.3, -1.1], [4.5, -0.9]]) K.dot(x, c + y, 0.4, 0.4, '#ffffff');
};
// ふちの 外へ たれる 端: 左の 前へ 大きく 1まい（つぎあて つき）。下は 白い ふさ
export const oldCorner = (K, c) => {
  for (let k = 0; k < 7; k++) K.ball(-14 + k * 1.5, c + 6.2 + k * 0.42, 0.95, 1.3, CREAM, { cast: false, ol: 'soft', bias: 0.4 });
  const id = K.poly([[-13.4, c - 1.6], [-9.6, c + 0.8], [-4.8, c + 2], [-4.8, c + 8], [-9, c + 7.6], [-14.4, c + 5.6], [-14.8, c + 2]], OLD, { cast: true, sph: [-10, c + 3, 10, 9], bias: 0.14 }, 0); check(K, [[[-6.6, c + 1.8], [-6.4, c + 7.6]]], [[[-14.2, c + 4.6], [-9.4, c + 6.4], [-5, c + 6.8]]]); K.crease([[-9.4, c + 0.9], [-9.9, c + 7]], 0.7, -0.24, [id]);
  K.poly([[-13.4, c + 0.4], [-9.2, c + 2], [-9.4, c + 5.2], [-13.4, c + 3.8]], CORAL, { cast: false, ol: 'soft', bias: -0.35 }, 0); for (const [x, y] of [[-12.8, 1.3], [-9.9, 2.5], [-12.8, 3.3], [-10, 4.4]]) K.dot(x, c + y, 0.4, 0.4, '#ffffff');
};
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

// ═════ 船の 庭 ═════
const VL = so(['#40346c', '#5a4a90', '#7662b0', '#967fcc', '#bca8e6', '#ecdfff'], '#2a2150'), VB = so(['#34447c', '#4a60a0', '#647fc0', '#88a4dc', '#b4ccf2', '#e8f4ff'], '#222e5c'), BARK = so(['#544458', '#6c5a6c', '#887484', '#a8949c', '#c8b8b8', '#ece0dc'], '#382c40'), STONE = so(['#6c6884', '#86829e', '#a4a0b8', '#c4c0d2', '#e0dcea', '#ffffff'], '#3c3854'), SK = so(['#282060', '#342b72', '#413786', '#54489c', '#7468b8', '#a89ce0'], '#17123c');
export const GARDEN_INK = { VL, VB, BARK, STONE };
// 木: 紫の 葉の かたまり。むこうの 星の 木なので、葉の 先が 丸い
const jvtree = (i) => (cv) => {
  const K = kOf(cv), w = i ? -1 : 1; K.tube([[0, 2], [w * 1.4, -9], [-w * 1, -20], [w * 1, -30]], [5, 3.8, 3.2, 2.4], BARK); for (const d of [-1, 1]) { K.tube([[d * 2, 0], [d * 6.4, 2.4]], [2.4, 1.2], BARK, { cast: false }); K.tube([[0, -20], [d * 8, -27], [d * 12, -33]], [2.2, 1.6, 1.2], BARK, { cast: false }); }
  const M = i ? [VB, VL] : [VL, VB], L = [[-14, -33, 10], [14, -34, 10], [0, -31, 9], [-9, -44, 10.6], [10, -45, 10.6], [0, -52, 10], [0, -41, 11]]; L.forEach(([x, y, r], k) => K.ball(x * w, y, r, r * 0.86, k === 1 || k === 3 ? M[1] : M[0], { cast: k > 2, bulge: 0.8 }));
  L.forEach(([x, y, r], n) => { for (let k = 0; k < 7; k++) { const a = 0.2 + k * 0.46 + R(k, n) * 0.2, q = r * (0.5 + R(k, n + 40) * 0.42); K.ball(x * w + Math.cos(a) * q, y + Math.sin(a) * q * 0.9, 2.5, 1.9, (n + k) % 4 ? (n === 1 || n === 3 ? M[1] : M[0]) : M[1], { cast: false, ol: 'soft' }); } }); // 丸い 葉
  for (let k = 0; k < 7; k++) { const a = R(k, 21) * TAU, q = R(k, 22) * 0.9, x = Math.cos(a) * q * 19, y = -42 + Math.sin(a) * q * 14; K.glow(x, y, 2.6, 2.6, '#fff0b0', 0.4); K.dot(x, y, 0.9, 0.9, '#fff6cc'); }
};
// 花の かだん: ひくい 石の わくに、ぽっと 明るい 花
const PETAL = [so(['#c890d0', '#e0acdc', '#f4c8ec', '#ffe4f8', '#ffffff', '#ffffff'], '#6c4884'), so(['#e0a860', '#f4c878', '#ffe098', '#fff0c0', '#ffffff', '#ffffff'], '#80583c'), so(['#80a8e0', '#9cc4f0', '#bce0ff', '#dcf4ff', '#ffffff', '#ffffff'], '#445c94')], STEM = so(['#3c6c6c', '#4c8878', '#68a48c', '#90c4a4', '#bce4c0', '#f0fff0'], '#284c50');
const jbed = (i) => (cv) => {
  const K = kOf(cv); K.poly([[-8.6, 2.4], [-8.8, -2.6], [8.8, -2.6], [8.6, 2.4]], STONE, {}, 0); K.ink([[-8.2, -1.8], [8.2, -1.8]], 4, '#f4f0fa', 0); for (const x of [-3, 3]) K.crease([[x, -1], [x, 2.4]], 0.6, -0.3, [K.cv.cur]);
  for (let k = 0; k < 7; k++) K.ball(-7 + k * 2.35, -3.6 - (k % 2), 2.4, 1.9, STEM, { cast: false, ol: 'soft' });
  for (let k = 0; k < 4; k++) { const x = -6.2 + k * 4.1, y = -9.4 - R(k, 31 + i) * 5, m = PETAL[(k + i) % 3]; K.tube([[x * 0.94, -3.4], [x + 0.6, y + 4], [x, y]], [0.6, 0.55, 0.5], STEM, { cast: false, ol: 'soft' }); K.glow(x, y, 5, 5, '#fff0c8', 0.22); for (let a = 0; a < 5; a++) K.ball(x + Math.cos(a / 5 * TAU - 1.57) * 1.9, y + Math.sin(a / 5 * TAU - 1.57) * 1.7, 1.4, 1.3, m, { cast: false, ol: 'soft' }); K.dot(x, y, 1, 0.9, '#fff8c8'); K.dot(x, y + 0.3, 0.6, 0.5, '#e8a850'); }
};
// 草の たば（2コマで ゆれる）
const jtuft = (f) => (cv) => { const K = kOf(cv); for (let k = 0; k < 9; k++) { const x = -5 + k * 1.25, h = 6 + R(k, 41) * 5, s = (f ? 1.5 : -0.3) + (R(k, 42) - 0.5) * 2; K.lock([x, 0.6], [x + s * 0.4, -h * 0.55], [x + s * 1.5, -h], 1.5, k % 3 === 1 ? VB : VL, { cast: false, ol: 'soft' }); } if (f >= 0) { const s = f ? 2 : 0; K.dot(1.6 + s, -10.6, 0.9, 1.3, '#f0e4ff'); K.dot(-2.4 + s * 0.8, -9, 0.8, 1.1, '#d8c4f8'); } };
// 夜空の 板: かべと おなじ 色の 1まい。月と へこみの 台に する（近くで 見ると、紙の ように はって ある）
const board = (K, w, h) => { const id = K.poly([[-w, 1], [-w, -h], [w, -h], [w, 1]], SK, { n: 'flat', ol: 'soft', bias: -0.42 }, 0); for (const x of [-w + 2, w - 2]) for (const y of [-h + 2.4, -1.6]) { K.dot(x + 0.3, y + 0.5, 1, 0.9, '#6c5438'); K.dot(x, y, 0.9, 0.9, '#ffe8a8'); } return id; };
const stars = (K, l) => { for (const [x, y, b] of l) { if (b) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) K.dot(x + dx, y + dy, 0.5, 0.5, '#b4a8f0'); K.dot(x, y, 0.6, 0.6, '#ffffff'); } };
const MOONC = so(['#c8a478', '#e0c08c', '#f4d8a4', '#fff0c8', '#fffae8', '#ffffff'], '#6c5074');
function jmoon(cv) { // 月の 絵の 板。右上の かどが めくれて、うらの 板が 見える
  const K = kOf(cv); board(K, 21, 40); stars(K, [[-17, -30, 1], [16, -8], [-15, -9], [17, -24, 1], [-9, -37]]); K.glow(0, -21, 24, 22, '#ffeab0', 0.42); const id = K.ball(0, -21, 14.6, 14.6, MOONC, { cast: false, bulge: 0.7 });
  for (const [x, y, r] of [[-5, -26, 3], [5, -18, 3.8], [-3.6, -14, 2.2], [6.4, -28, 1.8], [-9, -20, 1.5]]) { K.dot(x, y, r, r * 0.86, '#e4c890'); K.dot(x + 0.5, y + 0.5, r * 0.78, r * 0.66, '#f0d8a4'); } K.crease([[0, -35.6], [0, -6.4]], 0.7, -0.34, [id]); // 2まいの 紙の つぎ目
  K.poly([[21, -32], [13, -40.4], [21.2, -40.4]], RUST, { cast: false, ol: 'none', n: 'flat' }, 0); K.poly([[21, -32], [13, -40.4], [14.6, -33.4]], STONE, { cast: true, n: 'flat', bias: 0.2 }, 0);
}
function jbump(cv) { // ノクトが 頭を ぶつけた へこみ: 紙が くしゃっと なって、まん中から しわが のびる
  const K = kOf(cv), Y = -17, C = 9; board(K, 9.4, 32); stars(K, [[-5, -27, 1], [5.4, -5], [-5.6, -6.4]]); // となりに 立つ 人を かくさない はば
  const P = Array.from({ length: C * 2 }, (_, i) => { const a = i / C * Math.PI + 0.2, q = i % 2 ? 3.2 + R(i, 51) * 1 : 6 + R(i, 52) * 1.9; return [Math.cos(a) * q, Y + Math.sin(a) * q * 1.1]; });
  for (let i = 0; i < P.length; i++) K.poly([[0.6, Y + 0.8], P[i], P[(i + 1) % P.length]], SK, { cast: false, ol: 'none', n: 'flat', bias: [-0.75, 0.2][i % 2] + (P[i][1] > Y ? 0.14 : -0.14) }, 0);
  for (let i = 0; i < P.length; i += 2) K.ink([P[i], [P[i][0] * 1.12, Y + (P[i][1] - Y) * 1.24]], 2, '#8c80d0', 0);
}
// 石の 板の 絵: すとんと すわる 大きな 竜と、足もとに もたれる 小さな 人が 三人。ほった 線に 色が のこる
const CARVE = so(['#54407c', '#685494', '#806cac', '#9c88c4', '#bcaadc', '#e4d8f4'], '#443860'), MANS = [so(['#c87c6c', '#dc9880', '#f0b498', '#ffd0b4', '#ffe8d4', '#ffffff'], '#5c3c50'), so(['#5c94a8', '#78b0c0', '#98ccd4', '#bce4e8', '#e0f8f8', '#ffffff'], '#304c64'), so(['#c0a05c', '#d8b870', '#ecd08c', '#ffe8ac', '#fff8d8', '#ffffff'], '#5c4c3c')];
function jslab(cv) {
  const K = kOf(cv); K.poly([[-25, 3], [-24, -1.4], [24, -1.4], [25, 3]], STONE, { bias: -0.2 }, 0); const id = K.poly([[-22, 0], [-22.6, -26], [-19, -34], [-8, -39], [6, -39.6], [18, -35], [22.4, -27], [22, 0]], STONE, { sph: [-6, -24, 34, 34] }, 4);
  K.ink([[-19.6, -2.4], [-20, -25], [-17, -31.8], [-7.4, -36.4], [5.8, -37], [16.6, -32.8], [19.8, -26], [19.6, -2.4]], 4, '#8c88a6', 0); const o = { cast: false, ol: 'soft', clip: id };
  // 竜: まるい せなか・長い しっぽ・ふりむいた 顔
  K.tube([[10, -6], [16, -5], [18, -9], [16, -12]], [3.4, 2.4, 1.6, 0.8], CARVE, o); K.poly([[-6, -3.4], [-7, -12], [-5, -20], [0, -23.4], [7, -20], [12, -12], [12.6, -5], [9, -3.4]], CARVE, { ...o, sph: [-1, -14, 14, 14] }, 4); K.ball(7, -7.4, 5, 4.4, CARVE, o); K.poly([[-6, -18], [-7.4, -25], [-5, -30.4], [0.6, -32.4], [5, -29.6], [5.4, -24], [2.6, -18]], CARVE, { ...o, sph: [-2, -26, 9, 9] }, 4); K.ball(-6.6, -25.4, 3.6, 2.6, CARVE, o); K.lock([-1, -31], [2, -35], [5.4, -36], 1.8, CARVE, o); K.lock([3, -30], [6.4, -32.6], [9.6, -32], 1.6, CARVE, o);
  K.ink([[-4.4, -27.4], [-3.2, -28.2], [-2, -27.4]], 4, '#443860', 0); K.ink([[-9.2, -24.4], [-7, -23.4], [-4.4, -24]], 3, '#443860', 0); for (const [x, y] of [[-3.4, -15], [-3, -11], [-2.4, -7.4]]) K.ink([[x - 2, y], [x + 2.4, y + 0.4]], 2, '#d4c8e0', 0);
  delete o.clip; [[-14.4, 1], [-8, 1.16], [-1.4, 0.96]].forEach(([x, z], k) => { const T = K.sub(x, -2.8, k ? 0.05 : 0.14, z), m = MANS[k]; T.poly([[-2.6, 0.4], [-2.2, -5.4], [0, -6.8], [2.2, -5.4], [2.6, 0.4]], m, o, 3); T.ball(0.2, -9, 2.5, 2.5, MANS[0], { ...o, bias: 0.3 }); T.poly([[-2.6, -9], [-2, -12], [1, -12.2], [2.9, -9.6], [0.4, -10.4]], k === 1 ? CARVE : BARK, o, 3); T.ink([[-1, -8.8], [-0.4, -9.2], [0.1, -8.8]], 3, '#443860', 0); T.ink([[-1.4, -7.8], [-0.4, -7.3], [0.6, -7.7]], 3, '#443860', 0); });
  for (const l of [[[-22, -10], [-18, -13], [-17, -17]], [[14, -38], [12, -33], [14.4, -30]]]) K.crease(l, 0.7, -0.5, [id]); K.cv.part({ cast: false, ol: 'soft' }); for (const [x, y, r] of [[-21, -1, 3.4], [20, -0.4, 3.8], [15, -36, 3], [-13, -37, 2.6]]) K.cv.ell(x, y, r, r * 0.6, STEM, { bulge: 0.8 });
}

const S = (w, h, paint, o = {}) => ({ w, h: h + 6, x: w / 2, y: h - 6, paint, c: 1, ...o }), set = (n, k, w, h, fn, o) => Object.fromEntries(Array.from({ length: k }, (_, f) => [`${n}${f}`, S(w, h, fn(f), o)]));
export const SCENE_PARTS_17B = { ...set('jcradle', 4, 34, 32, jcradle), jlamp: S(44, 40, jlamp), jdoor: S(60, 52, jdoor(0)), jdooron: S(72, 58, jdoor(1)), ...set('jvtree', 2, 60, 72, jvtree), ...set('jbed', 2, 24, 28, jbed), ...set('jtuft', 2, 20, 20, jtuft), jmoon: S(50, 48, jmoon), jbump: S(24, 40, jbump), jslab: S(56, 48, jslab) };
