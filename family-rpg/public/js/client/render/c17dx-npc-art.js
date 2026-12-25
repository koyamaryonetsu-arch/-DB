// 第5部 第3章 第4幕（第159回 土地の 絵の 係）: 星の 甲板に 立てて おく 物の こまかい 絵。役者・人の 絵の 名前は c17dx_…
//   bed … 大きく なった 1024番の ゆりかご（ふかふかの 布団だけ）/ bed_sleep … 中で 相棒が ねむって いる。はな先に だけ、古い 小さな 毛布（2コマめ … 息で すこし ふくらむ）
import { Painter } from './pixel.js';
import { renderNpc, kit, paintC15Buddy } from './c15-buddy-art.js';
import { so, oval } from './c17b-scene-parts.js';
import { CREAM, RUST } from './c17a-scene-parts.js';
import { lay } from './c17b-npc-art.js';

const memo = new Map(), once = (k, fn) => { if (!memo.has(k)) memo.set(k, fn()); return memo.get(k); };
const PUFF = so(['#54785c', '#6c9068', '#8cb07c', '#b0cc90', '#d8e8b4', '#f8fcdc'], '#34503c'), OLD = so(['#c87830', '#e09838', '#f8b844', '#ffd05c', '#ffe48c', '#fff6cc'], '#6c4028'), PATCH = so(['#4888c0', '#5ca4dc', '#78c0f4', '#a0dcff', '#d0f2ff', '#ffffff'], '#2c4c74'), FRINGE = so(['#c8ac84', '#e8d0a8', '#fcecd0', '#fff8ea', '#ffffff', '#ffffff'], '#6a4a34');
const PIT17 = so(['#2c3a40', '#36464c', '#425458', '#506468', '#64787a', '#8c9c98'], '#1e282c'), PLATE = so(['#a88c5c', '#c4a870', '#dcc48c', '#f0dcac', '#fff4d4', '#ffffff'], '#5c4a34'), STARY = so(['#e0a040', '#f4c050', '#ffdc70', '#fff0a4', '#fffce0', '#ffffff'], '#6c4c30');
const INK17 = so(Array(6).fill('#b05420'), '#b05420'), RX = 35, RY = 12.4, CY = -25, arcP = (x, y, a, b, u0, u1, n = 17) => Array.from({ length: n }, (_, i) => { const q = (u0 + (u1 - u0) * i / (n - 1)) * Math.PI; return [x + Math.cos(q) * a, y + Math.sin(q) * b]; });
const DIG = { 1: [[[0, -2], [1.1, -3], [1.1, 3]]], 0: [[[1.5, -3], [3, -1.6], [3, 1.6], [1.5, 3], [0, 1.6], [0, -1.6], [1.5, -3]]], 2: [[[0, -2], [1.4, -3], [2.9, -1.8], [2.4, 0], [0, 3], [3, 3]]], 4: [[[2.3, 3], [2.3, -3], [0, 1.2], [3.2, 1.2]]] };
const layer = (k) => once(k, () => renderNpc([80, 52], 2, (cv, F) => {
  const K = kit(cv, F).sub(0, -1.2, 0, 2);
  if (k === 'back') {
    K.poly([[-37, -17], [-32, -8], [-20, -1.6], [0, 1], [20, -1.6], [32, -8], [37, -17], [32, -18], [18, -8], [0, -5], [-18, -8], [-32, -18]], RUST, { bias: 0.1 }, 5); // ゆれる ための 弓の 足
    K.poly(oval(0, CY, RX, RY, 40), CREAM, { bias: -0.1 }, 0); K.poly(oval(0, CY + 0.6, RX - 3.4, RY - 2.4, 40), PIT17, { cast: false, ol: 'none' }, 0);
    const id = K.poly([[-31, CY + 1], [-29, CY - 5], [-20, CY - 8.6], [-8, CY - 10], [6, CY - 10], [20, CY - 8.4], [29, CY - 5], [31, CY + 1], [24, CY + 9], [0, CY + 11], [-24, CY + 9]], PUFF, { cast: false, sph: [-8, CY - 6, 44, 24] }, 6); // 1まいの ふかふかの 布団（ぬい目 つき）
    for (const l of [[[-24, CY - 7], [-20, CY], [-22, CY + 8]], [[-9, CY - 9.8], [-7, CY], [-8, CY + 10]], [[8, CY - 9.8], [7, CY], [8, CY + 10]], [[23, CY - 7.4], [20, CY], [22, CY + 8]], [[-30, CY - 2.4], [0, CY - 5], [30, CY - 2.4]]]) K.crease(l, 1.3, -0.24, [id]);
    for (const x of [-21, -7.4, 7.6, 21]) K.ball(x, CY - 3.6 - (Math.abs(x) < 10 ? 1 : 0), 1, 0.8, STARY, { cast: false, ol: 'soft' });
  } else {
    const r = arcP(0, CY + 1.4, RX - 4.6, RY - 1.2, 0.97, 0.03), roll = K.tube(r, r.map(() => 3.3), PUFF, { cast: false }); for (let i = 1; i < 9; i++) { const [x, y] = arcP(0, CY + 1.4, RX - 4.6, RY - 1.2, 0.97, 0.03, 10)[i]; K.crease([[x - 0.9, y - 3], [x, y], [x + 0.6, y + 3]], 1, -0.24, [roll]); } // 手前の ふちに そった 布団の まくら
    const id = K.poly([...arcP(0, CY, RX, RY, 1, 0, 25), [33.4, -16], [27, -8.4], [14, -3.8], [0, -2.6], [-14, -3.8], [-27, -8.4], [-33.4, -16]], CREAM, { cast: false, sph: [-10, -18, 46, 26], bias: -0.1 }, 0);
    K.ink(arcP(0, CY + 0.2, RX - 0.8, RY - 0.4, 0.99, 0.01, 25), 7, '#fffdf0', 0); K.crease(arcP(0, CY + 3.4, RX - 1.4, RY - 0.4, 0.96, 0.04, 25), 1, -0.3, [id]); K.crease(arcP(0, CY + 10, RX - 6, RY - 2, 0.9, 0.1, 25), 0.8, -0.24, [id]);
    for (const x of [-26, -17.4, 17.4, 26]) { const y = CY + 5.4 + Math.sqrt(1 - (x / RX) ** 2) * RY; K.poly(Array.from({ length: 10 }, (_, i) => { const q = i & 1 ? 1.1 : 2.4, a = i * Math.PI / 5; return [x + Math.sin(a) * q, y - Math.cos(a) * q]; }), STARY, { cast: false, ol: 'soft' }, 0); }
    K.glow(0, -9, 17, 8, '#ffd080', 0.4); K.poly([[-9, -14.2], [9, -14.2], [9.4, -5], [-9.4, -5]], PLATE, { cast: false, bias: 0.24, n: 'flat' }, 2); [1, 0, 2, 4].forEach((d, i) => { const at = ([x, y]) => [-7.6 + i * 4.2 + (d === 1 ? 0.8 : 0) + x * 0.9, -9.6 + y * 0.94]; for (const l of DIG[d]) for (let j = 1; j < l.length; j++) { const [x, y] = at(l[j - 1]), [u, v] = at(l[j]), n = Math.hypot(u - x, v - y), p = (u - x) / n * 0.52, q = (v - y) / n * 0.52; K.poly([[x - p + q, y - q - p], [u + p + q, v + q - p], [u + p - q, v + q + p], [x - p - q, y - q + p]], INK17, { cast: false, ol: 'none' }, 0); } });
  }
}));
// 毛布: はな先に ちょこんと かかる。こうしじま・つぎあて・白い ふさ
const nose = () => once('nose', () => renderNpc([18, 14], 2, (cv, F) => {
  const K = kit(cv, F).sub(0, -1.6, 0, 2); for (let i = 0; i < 6; i++) K.ball(-6 + i * 2.4, -0.4 + (i % 2) * 0.3, 0.9, 1.1, FRINGE, { cast: false, ol: 'soft' });
  K.poly([[-8, 0], [-7, -3.6], [-5.6, -7], [-1.4, -8.8], [3, -8.2], [6, -5.4], [7.6, -1.6], [7.8, 0.4], [5, -0.9], [2.4, 0.5], [-0.4, -0.8], [-3.2, 0.6], [-5.6, -0.7]], OLD, { sph: [-1, -6, 10, 8] }, 3); K.ball(7.4, -0.6, 1.7, 1.5, OLD, { cast: false, ol: 'soft', bias: 0.3 });
  for (const l of [[[-3.4, -8.2], [-3.8, -1.2]], [[4.4, -7.6], [5, -1.4]]]) K.ink(l, 4, '#ec7c50', 0); K.ink([[-6.6, -3.6], [0, -2.9], [6.6, -3.6]], 4, '#fff0c0', 0);
  K.poly([[-1.8, -7.6], [2.4, -7.8], [2.6, -4.2], [-1.6, -4]], PATCH, { cast: false, ol: 'soft' }, 0); for (const [x, y] of [[-1.1, -6.9], [1.8, -7], [-1, -4.7], [1.9, -4.9]]) K.dot(x, y, 0.36, 0.36, '#ffffff');
}));

// ───── ただいま号（外から 見た 船。左が 先。丘に すわる ＝ 相棒と おなじ すわり方: 前足を そろえ、うしろ足を おる）─────
//   ship … 灯りは やわらかい 白 / ship_on … だいだい色。足もとの 丘は 土地の 側（c17d-hill.js の hill17）。絵の 下に 10ドットの あき（丘の 上に のる 分）
const HULL = so(['#34525c', '#46686c', '#5e867c', '#80a690', '#aecaa8', '#e4f2d0'], '#22343c'), HULLD = so(['#2c4650', '#3a5a60', '#4e726c', '#6a8e7e', '#92b094', '#c8dcb8'], '#1e2e36'), DECKW = so(['#8c6448', '#a87c58', '#c49c6c', '#dcb884', '#f4d8a4', '#fff2d0'], '#4c3430'), GRASSY = so(['#3a6c40', '#4e8848', '#6ca854', '#90c868', '#bce48c', '#eefcc4'], '#28483c');
const LIT = { 0: { r: '#54587c', a: '#c4d0f0', b: '#eef4ff', c: '#ffffff', g: '#ccdcff', k: 0.3 }, 1: { r: '#7c4424', a: '#ffa43c', b: '#ffd070', c: '#fff4c8', g: '#ffa848', k: 0.55 } };
const deckY = (x) => { const u = x / 78; return -52 - (u < 0 ? 22 * Math.abs(u) ** 2.3 : 17 * u ** 2.4); }; // 甲板の ふちの 線（先が 高い）
const ship = (on) => once(`ship${on}`, () => renderNpc([184, 124], 1, (cv, F) => {
  const K = kit(cv, F).sub(0, -10, 0, 2), L = LIT[on], lamp = (x, y, r) => { K.glow(x, y, r * 4.4, r * 4.4, L.g, L.k); K.ball(x, y, r, r, so(Array(5).fill(L.a).concat(L.c), L.r), { cast: false }); K.dot(x, y, r * 0.66, r * 0.66, L.b); K.dot(x - r * 0.28, y - r * 0.3, r * 0.3, r * 0.3, L.c); };
  const N = 25, X0 = -76, X1 = 72, line = (d = 0, a = X0, b = X1, n = N) => Array.from({ length: n }, (_, i) => { const x = a + (b - a) * i / (n - 1); return [x, deckY(x) + d]; });
  // 後ろの しっぽ（葉の かたちの かじ）
  K.tube([[64, -40], [78, -46], [84, -60], [82, -72]], [9, 6.4, 4, 2.2], HULLD, { root: true }); for (const [a, b] of [[[88, -84], 3.6], [[76, -84], 3.2], [[91, -72], 2.8]]) K.lock([82.4, -69], [(82.4 + a[0]) / 2 + 1, (-69 + a[1]) / 2], a, b, GRASSY);
  // おくの 手すり（むこうがわ）・ゆりかごの 頭
  for (let i = 1; i < 10; i++) { const x = -66 + i * 13.4; K.tube([[x, deckY(x) - 1], [x, deckY(x) - 9]], [0.7, 0.7], DECKW, { cast: false, ol: 'soft' }); } K.tube(line(-9.4, -64, 60, 15), line(0, 0, 1, 15).map(() => 0.8), DECKW, { cast: false, ol: 'soft' });
  K.poly([...arcP(-14, -58, 19, 8, 1, 2, 15), [4, -50], [-32, -50]], CREAM, { cast: false, sph: [-20, -58, 24, 12] }, 0); K.ball(-14, -61.6, 15, 4.4, PUFF, { cast: false }); K.ball(-22, -64.4, 6, 3.2, PUFF, { cast: false });
  // うしろ足の おくの 足
  K.poly([[-34, -8], [-33, -16], [-20, -18], [-16, -6], [-18, 0], [-33, 0]], HULLD, { cast: false }, 4); K.poly([[26, -8], [30, -14], [44, -12], [46, -2], [44, 0], [27, 0]], HULLD, { cast: false }, 4);
  // 船の 体
  const body = K.poly([[-80, deckY(-78) - 1], ...line(0), [77, -62], [74, -46], [66, -28], [50, -13], [26, -6.4], [-6, -5], [-34, -8], [-55, -18], [-69, -36], [-78, -58]], HULL, { sph: [-10, -40, 84, 46] }, 0);
  const under = K.poly([[-72, -41], [-40, -27], [0, -22], [36, -25], [72, -42], [72, 0], [-70, 0]], CREAM, { ol: 'none', clip: body, cast: false, bias: -0.24 }, 5);
  K.crease([[-72, -41], [-40, -27], [0, -22], [36, -25], [72, -42]], 1.2, -0.4, [body, under]); for (const l of [[[-52, -30], [-48, -14]], [[-24, -24], [-22, -5]], [[4, -22], [4, -4]], [[32, -24], [30, -6]], [[54, -32], [50, -14]]]) K.crease(l, 1, -0.24, [under]); // おなかの 板
  for (const l of [[[-50, -58], [-47, -31]], [[-18, -52], [-17, -25]], [[16, -52], [16, -24]], [[48, -56], [46, -30]]]) K.crease(l, 0.9, -0.18, [body]);
  for (let i = 0; i < 17; i++) { const x = -68 + i * 8.4; K.dot(x, deckY(x) + 8.4, 0.66, 0.6, '#3a5a5c'); K.dot(x - 0.2, deckY(x) + 8.1, 0.36, 0.32, '#d8ecc8'); }
  // ふちの クリーム色の わく
  K.tube(line(1.4, -80, 76), line().map(() => 3), CREAM, { cast: true });
  // 丸い まど
  for (const [x, y, r] of [[-54, -46, 4.4], [-34, -39.6, 5], [-11, -37, 5.2], [12, -36.6, 5.2], [35, -39.4, 5], [55, -46, 4.4]]) { K.glow(x, y, r * 2.6, r * 2.6, L.g, L.k * 0.8); K.ball(x, y, r, r, RUST, { cast: false }); K.ball(x, y, r - 1.3, r - 1.3, so(Array(4).fill(L.a).concat(L.b, L.c), L.r), { cast: false, ol: 'soft' }); K.dot(x - r * 0.2, y - r * 0.24, r * 0.4, r * 0.34, L.b); K.ink([[x, y - r + 1.4], [x, y + r - 1.4]], 2, L.r, 0); K.ink([[x - r + 1.4, y], [x + r - 1.4, y]], 2, L.r, 0); }
  // 手前の 足: うしろは 大きな もも・前は そろえた 足（すわった 相棒の 形）
  const paw = (x, w) => { K.poly([[x - w, 0], [x - w - 0.6, -4], [x - w * 0.5, -7.4], [x + w * 0.7, -7], [x + w, -3], [x + w, 0]], HULL, { cast: false }, 4); for (const d of [-0.72, -0.2, 0.32]) K.ball(x + w * d, -1.7, 2, 1.9, CREAM, { cast: false }); };
  K.poly([[34, -4], [32, -15], [39, -25], [51, -27], [60, -19], [60, -7], [54, -1], [42, 0]], HULL, { sph: [44, -17, 16, 15] }, 5); paw(36, 9); K.tube([[-42, -22], [-45, -12], [-46, -4]], [8, 6.4, 5.6], HULL, { root: true }); paw(-48, 8.4);
  // 先の まき（しずかな 首の 形）と、いちばん 前の 灯り
  K.tube([[-74, deckY(-74) + 7], [-83, -80], [-86, -90], [-81, -96], [-76, -92]], [6, 4.6, 3.4, 2.6, 1.8], CREAM, { root: true, cast: false }); K.ink([[-79, -78], [-82.4, -88], [-80, -92.6]], 3, '#b8a47c', 5); lamp(-74.6, -88, 3.4);
  // 手前の 手すりと、柱の 灯り
  const P = [-62, -47, -32, -17, -2, 13, 28, 43, 58, 71]; for (const x of P) K.tube([[x, deckY(x)], [x, deckY(x) - 12]], [1.2, 1.1], DECKW, { cast: false });
  for (const d of [-6, -11.4]) K.tube(line(d, -66, 73, 21), line(0, 0, 1, 21).map(() => (d < -8 ? 1.25 : 0.8)), DECKW, { cast: false }); for (const x of P) lamp(x, deckY(x) - 15, 2.5);
  // こけと 花: ふちから たれる
  for (const [x, w, h] of [[-66, 7, 9], [-26, 9, 7], [22, 7, 6], [47, 10, 11], [66, 7, 12]]) { const y = deckY(x) + 1; K.poly([[x - w, y - 1.4], [x - w * 0.5, y - 4.4], [x + w * 0.4, y - 4.6], [x + w, y - 1.2], [x + w * 0.7, y + h * 0.5], [x + w * 0.3, y + h * 0.4], [x + w * 0.05, y + h], [x - w * 0.4, y + h * 0.4], [x - w * 0.7, y + h * 0.66]], GRASSY, { cast: false }, 4); for (let i = 0; i < 2; i++) { const a = x + (i ? w * 0.4 : -w * 0.4), b = y - 1 + i; for (let j = 0; j < 5; j++) K.dot(a + Math.cos(j * 1.257) * 1.3, b + Math.sin(j * 1.257) * 1.2, 0.95, 0.9, j < 9 && x % 2 ? '#ffd8e4' : '#ffffff'); K.dot(a, b, 0.8, 0.75, '#ffcc48'); } }
}));

// ───── 小さな 物 ─────
const quilt = () => once('quilt', () => renderNpc([26, 14], 2, (cv, F) => { // 床に おちた 小さな 毛布（はな先の 毛布と おなじ 布）
  const K = kit(cv, F).sub(0, -1, 0, 2); for (let i = 0; i < 9; i++) K.ball(-9.6 + i * 2.4, -0.5 + (i % 2) * 0.3, 0.9, 1, FRINGE, { cast: false, ol: 'soft' });
  K.poly([[-11, -0.6], [-10, -4.6], [-6, -7.4], [-1, -6.4], [3, -8.6], [8, -6.6], [11, -2], [11, 0], [7, -1.2], [3, 0], [-2, -1], [-7, 0]], OLD, { sph: [-1, -4, 13, 7] }, 3); K.crease([[-6, -7], [-4.6, -4], [-6, -1]], 1, -0.34, []); for (const l of [[[-7.4, -6.4], [-8, -1]], [[4.6, -8], [6, -1.4]]]) K.ink(l, 4, '#ec7c50', 0); K.ink([[-10, -3.4], [0, -3], [10.4, -3.2]], 4, '#fff0c0', 0);
  K.poly([[-2.4, -6.2], [2.2, -6.8], [2.6, -3], [-2.2, -2.6]], PATCH, { cast: false, ol: 'soft' }, 0); for (const [x, y] of [[-1.7, -5.6], [1.7, -6], [-1.5, -3.3], [1.9, -3.7]]) K.dot(x, y, 0.36, 0.36, '#ffffff');
}));
// 1024番だった 相棒の ゆりかごの 札とは べつの、古い 番号札: 字が かすれて 読めない（きれぎれの 線・すりきず・かけた かど）
const WORN = so(['#94805c', '#ac966c', '#c4ae84', '#d8c49c', '#ecdcb8', '#fbf2d8'], '#5c4a34'), FADED = '#b89468';
function wornFace(K, h, hole = -h + 2.4) { // 札の 面（まん中の 下が 0,0。はば h*2・高さ 9）
  const id = K.poly([[-h, -1.2], [-h + 0.6, -5], [-h + 1.4, -9], [h - 3, -9], [h - 1.6, -7.8], [h - 0.6, -7.6], [h, -1], [h - 1, 0], [-h + 2.4, 0], [-h + 1.6, -0.8]], WORN, { bias: 0.04, n: 'flat' }, 0); K.dot(hole, -7.2, 0.8, 0.7, '#5c4a34');
  for (const l of [[[-0.62, -6.6], [-0.56, -5.2]], [[-0.3, -3], [-0.24, -2.4]], [[-0.1, -6.8], [0.02, -6.9]], [[0.1, -4.6], [0.06, -3.4]], [[0.34, -6.4], [0.36, -5.4]], [[0.3, -2.6], [0.46, -2.5]], [[0.66, -5.8], [0.62, -4.6]]]) K.ink(l.map(([x, y]) => [x * h, y]), 3, FADED, 0); // のこった 字の かけら
  for (const l of [[[-0.8, -4.4], [-0.1, -5.6], [0.8, -6]], [[-0.5, -1.4], [0.3, -2]], [[0.1, -8], [0.7, -3.4]]]) K.crease(l.map(([x, y]) => [x * h, y]), 0.7, -0.2, [id]); K.crease([[-h + 1.6, -4], [h - 1.4, -4.6]], 1.6, 0.14, [id]);
}
const wornTag = () => once('wornTag', () => renderNpc([30, 14], 2, (cv, F) => { const K = kit(cv, F).sub(0, -1.4, 0, 2), h = 12; K.tube([[-h + 1.6, -7.6], [-h - 1, -10], [-h + 3, -10.6], [-h + 5, -8]], [0.5, 0.5, 0.5, 0.5], RUST, { cast: false, ol: 'soft' }); wornFace(K, h); }));
const zeroFace = (K, h) => { K.poly([[-h, -1], [-h + 1, -9], [h - 1, -9], [h, -1], [h - 1, 0], [-h + 1, 0]], PLATE, { bias: 0.1, n: 'flat' }, 0); K.dot(0, -8, 0.7, 0.6, '#5c4a34'); const q = DIG[0][0]; for (let j = 1; j < q.length; j++) K.tube([q[j - 1], q[j]].map(([x, y]) => [-1.6 + x * 1.05, -4 + y * 0.9]), [0.56, 0.56], INK17, { ol: 'none', cast: false }); };
// 鉄の森の 若い 木の 枝に ならんで 下がる 2まい（0番と、かすれた 札）
const tags = () => once('tags', () => renderNpc([42, 42], 2, (cv, F) => {
  const K = kit(cv, F).sub(0, -1.6, 0, 2); K.tube([[15.4, 0], [15, -10], [16, -20], [13, -28], [4, -32], [-7, -32.4], [-16, -30]], [2.4, 2, 1.8, 1.6, 1.3, 1.1, 0.7], DECKW, { root: true }); K.tube([[15.8, -19], [18, -25], [17.4, -31]], [1.2, 1, 0.6], DECKW, { cast: false });
  for (const [x, y, u, v] of [[-16, -30, -19, -33.4], [-15.4, -30, -19.6, -28.4], [-3, -32.6, -5.4, -37], [6, -31.8, 4.6, -36.6], [13, -28.4, 9.6, -33], [17.4, -31, 14.6, -35.6], [17.6, -30, 20, -34.4], [15.4, -12, 19.4, -14.6], [14.8, -7, 11.2, -9.6]]) K.lock([x, y], [(x + u) / 2 + 0.9, (y + v) / 2 - 0.5], [u, v], 1.7, GRASSY);
  for (const [x, y] of [[-10, -32], [4, -32]]) K.tube([[x, y - 1], [x + 0.2, y + 4], [x, y + 8.6]], [0.45, 0.45, 0.45], RUST, { cast: false, ol: 'soft' });
  zeroFace(K.sub(-10, -15, -0.06, 1), 5); const W = K.sub(4, -14.6, 0.07, 1); wornFace(W, 7.4, 0); for (const x of [11.6, 18.4]) for (const d of [-1.6, 0, 1.6]) K.lock([x + d * 0.5, 0], [x + d, -2], [x + d * 1.5, -4], 0.9, GRASSY);
}));
// 風の大鳥の 大きな 羽が 1まい、草の 上に ふわりと（色は render/vehicle-fine-sky.js の フウラの 白・水色・みどり）
const FEATH = so(['#b4a8b4', '#dcd2cc', '#f0e8dc', '#fbf5ea', '#fffdf6', '#ffffff'], '#6c607c'), FTEAL = so(['#2c8a86', '#38a898', '#4cc4ac', '#78dcc4', '#a8f0dc', '#e0fff4'], '#2c6a70'), FSKY = so(['#5cb0d8', '#7ad2f4', '#98e0fa', '#bcecff', '#dcf8ff', '#ffffff'], '#4c7ca0');
const feather = () => once('feather', () => renderNpc([32, 20], 2, (cv, F) => {
  const K = kit(cv, F).sub(0, -1.6, 0, 2), Q = [[-13.4, -1.4], [-8.4, -3], [-2, -5.6], [4.6, -9], [10, -12.6], [13.6, -15.8]];
  for (const [x, y] of [[-8, 0], [1, 0.2], [8, -2.4]]) for (const d of [-1.4, 0, 1.6]) K.lock([x + d * 0.5, y], [x + d, y - 1.6], [x + d * 1.5, y - 3], 0.7, GRASSY); // 下の 草
  const v = K.poly([[-8.6, -3.4], [-7.4, -6.2], [-3.6, -9.2], [-1.8, -9], [-1.4, -10.4], [3.4, -13.2], [5, -12.9], [5.6, -14.2], [10.4, -16.6], [14.2, -17], [14.4, -13.4], [11.6, -8.6], [9.4, -8.2], [9.2, -6.6], [4.6, -3.4], [2.8, -3.7], [1.8, -2.4], [-3.4, -1.2], [-7, -1.8]], FEATH, { sph: [-1, -10, 16, 11] }, 4);
  K.poly([[10.4, -16.6], [14.2, -17], [14.4, -13.4], [12.6, -10], [10.6, -11.4], [9.2, -14]], FSKY, { clip: v, cast: false, ol: 'none' }, 2); K.poly([[12, -17], [14.4, -17.2], [14.6, -13.6], [13.4, -12], [12.4, -14]], FTEAL, { clip: v, cast: false, ol: 'none' }, 2);
  for (const [[a, b], [c, d]] of [[[-5, -4.4], [-5.8, -7.4]], [[-1.6, -5.8], [-2, -8.8]], [[2, -7.6], [1.8, -11.4]], [[5.6, -9.6], [5.4, -12.8]], [[-4, -4], [-1, -2]], [[0, -5.2], [2.8, -3.8]], [[3.4, -7.4], [6.8, -5.4]], [[6.8, -10], [9.4, -8.2]]]) K.crease([[a, b], [(a + c) / 2 + 0.3, (b + d) / 2 - 0.2], [c, d]], 0.7, -0.17, [v]);
  K.tube(Q, [0.75, 0.72, 0.62, 0.5, 0.36, 0.2], CREAM, { cast: false, ol: 'soft' }); for (const [x, y, u, w] of [[-9, -3.4, -11, -6.2], [-8.4, -2.4, -9.4, 0.2], [-7.6, -3.8, -8.8, -7.4]]) K.lock([x, y], [(x + u) / 2 - 0.4, (y + w) / 2], [u, w], 0.9, FEATH); // ねもとの ふわふわ
}));
const tag = (l, w) => once(`tag${l}`, () => renderNpc([w + 6, 14], 2, (cv, F) => { // 床に ねた 番号札（古い 板・ひもの 穴）
  const K = kit(cv, F).sub(0, -1.4, 0, 2), h = w / 2; K.tube([[-h + 1.6, -7.6], [-h - 1, -10], [-h + 3, -10.6], [-h + 5, -8]], [0.5, 0.5, 0.5, 0.5], RUST, { cast: false, ol: 'soft' }); K.poly([[-h, -1], [-h + 1.4, -9], [h - 1.4, -9], [h, -1], [h - 1, 0], [-h + 1, 0]], PLATE, { bias: 0.1, n: 'flat' }, 0); K.dot(-h + 2.4, -7.2, 0.8, 0.7, '#5c4a34');
  l.forEach((d, i) => { const ox = -(l.length * 4.4 - 1.2) / 2 + i * 4.4 + (d === 1 ? 0.9 : 0); for (const q of DIG[d]) for (let j = 1; j < q.length; j++) K.tube([q[j - 1], q[j]].map(([x, y]) => [ox + x * 1.05, -4.4 + y * 0.96]), [0.56, 0.56], INK17, { ol: 'none', cast: false }); });
}));
// ───── 相棒と 小さな 毛布 ─────  c15_buddy_5_hold … 毛布を 口に くわえる（4方向・歩く。うしろは かどが 少し 見える）/ c15_buddy_6_quilt … 朝の 大人の 顔つき、角の 先に 毛布
const hang = () => once('hang', () => renderNpc([18, 18], 2, (cv, F) => { // 口から たれた 毛布
  const K = kit(cv, F).sub(0, -1.4, 0, 2); for (let i = 0; i < 6; i++) K.ball(-6.4 + i * 2.4, -0.4 - (i % 2) * 0.5, 0.9, 1.1, FRINGE, { cast: false, ol: 'soft' });
  const id = K.poly([[-1.6, -14], [1.8, -14], [4.6, -9], [7.4, -1.4], [4, -0.4], [0.6, -1.6], [-3, -0.3], [-7, -1.6], [-4.6, -9]], OLD, { sph: [-1, -7, 10, 10] }, 3); K.crease([[0, -13], [-2.4, -7], [-3, -1]], 1, -0.34, [id]); K.crease([[0.8, -13], [3, -7], [4, -1.4]], 0.8, -0.26, [id]); K.ink([[-5.6, -4.4], [0, -4], [6.2, -4.6]], 4, '#fff0c0', 0);
  K.poly([[-1.2, -9.4], [2.4, -9.2], [2.8, -5.8], [-1.4, -5.8]], PATCH, { cast: false, ol: 'soft' }, 0); for (const [x, y] of [[-0.6, -8.7], [1.8, -8.5], [-0.8, -6.5], [2.1, -6.5]]) K.dot(x, y, 0.36, 0.36, '#ffffff');
}));
const WITH17 = { c15_buddy_5_hold: ['c15_buddy_5', hang, { s: [34.6, 81.4, 0.9], d: [57, 88.6, 0.86], u: [47, 74, 0.7] }], c15_buddy_6_quilt: ['c15_buddy_6', nose, { s: [30.4, 51.4, 0.8], d: [48.6, 49.4, 0.74], u: [67, 50, 0.7] }] };
function withQuilt(kind, dir, f) {
  const [b, pic, at] = WITH17[kind], v = dir === 'up' ? 'u' : dir === 'down' || !dir ? 'd' : 's', s = paintC15Buddy(b, v === 's' ? 'left' : dir || 'down', f).done, p = new Painter(s.w, s.h), [x, y, k] = at[v], up = f ? -0.8 : 0; p.res = s.res;
  if (v === 'u') lay(p, pic(), x, y + up, k); for (let i = 0; i < s.px.length; i++) if (s.px[i]) p.px[i] = s.px[i]; if (v !== 'u') lay(p, pic(), x, y + up, k); return dir === 'right' ? p.flipX() : p;
}
const W = 80, H = 58;
function bed(sleep, f) {
  const p = new Painter(W * 8, H * 8); p.res = 8; lay(p, layer('back'), W / 2, H);
  if (sleep) { const up = f ? 0.35 : 0; lay(p, paintC15Buddy('c15_buddy_5_sleep', 'left', f).done, W / 2 + 4, H - 18.3 - up, 1.04); lay(p, nose(), W / 2 - 19.4, H - 18.2 - up, 0.88); }
  lay(p, layer('front'), W / 2, H); return p;
}
const ART = { ship: () => ship(0), ship_on: () => ship(1), quilt, tag: wornTag, tags, feather, tag0: () => tag([0], 11), bed: () => bed(false, 0), bed_sleep: (f) => bed(true, f) };
export const C17DX_SPECIALS = [...Object.keys(ART).map((k) => `c17dx_${k}`), ...Object.keys(WITH17)];
export function paintC17dxSpecial(kind, dir, f) {
  if (WITH17[kind]) return { done: once(`${kind}|${dir}|${(f || 0) % 2}`, () => withQuilt(kind, dir, (f || 0) % 2)) };
  if (!kind.startsWith('c17dx_')) return null; const k = kind.slice(6), g = k === 'bed_sleep' ? (f || 0) % 2 : 0; if (!ART[k]) return null;
  return { done: once(`${k}|${g}`, () => ART[k](g)) };
}
