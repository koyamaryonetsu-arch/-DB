// 第5部 第3章 第2幕（第159回 絵の 係）: 役者として 出る 物の こまかい 絵。c17bx-npc-art.js（仮の 形）より 先に 見る。名前は おなじ c17bx_…
//   bed・bed_on … 一番 奥の、1024番の ゆりかご。からは 入って いない。小さな 古い 毛布が たたんで ある（on … 札の 灯りと、あごの あとの へこみ）
//     ほかの ゆりかごより 1わり あまり 大きく、毛布の 端を ふちから たらす（スマホの 大きさでも 毛布と 分かる ように）
//   try_… … その ゆりかごに 入ろうと する 相棒。ゆりかごの「おく」と「手前」の 間に、相棒の 絵を はさむ
import { Painter } from './pixel.js';
import { renderNpc, kit, paintC15Buddy } from './c15-buddy-art.js';
import { cradleArt, oldBlanket, oldCorner, so, oval, TIN, GARDEN_INK } from './c17b-scene-parts.js';
import { MOSS, CREAM, RUST, DARK } from './c17a-scene-parts.js';

const memo = new Map(), once = (k, fn) => { if (!memo.has(k)) memo.set(k, fn()); return memo.get(k); };
const bed = (layer, on, dent) => once(`${layer}|${on}|${dent}`, () => renderNpc([36, 28], 2, (cv, F) => cradleArt(kit(cv, F).sub(0, -5, 0, 2.3), layer, { on, in: oldBlanket(dent), over: oldCorner })));
// 絵 s を、こまかさを そろえて p に かさねる。(x, y) … まん中の 下・k … 大きさ
export function lay(p, s, x, y, k = 1) { const z = p.res / s.res * k, w = Math.round(s.w * z), h = Math.round(s.h * z), X = Math.round(x * p.res - w / 2), Y = Math.round(y * p.res - h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = s.px[Math.floor(j / z) * s.w + Math.floor(i / z)]; if (c) p.set(X + i, Y + j, c); } }
// もとの 仮の 絵と おなじ 大きさの 紙・おなじ 足もと。buddy(p) が 相棒を おす
export function tryLayers(p, k, x, y, buddy) { const chin = k === 'chin'; lay(p, bed('back', 0, chin), x, y); if (!chin) buddy(); lay(p, bed('front', 0, 0), x, y); if (chin) buddy(); }

// ───── 船の 庭と 広間の 小物 ─────  P[名前] = [よこ, たて, (K, f)]。原点は 足もとの まん中
const { VL, VB, BARK } = GARDEN_INK, TAU = Math.PI * 2;
const STRAW = so(['#b08848', '#c8a05c', '#e0bc78', '#f4d898', '#fff0c4', '#ffffff'], '#5c4430'), PINK = so(['#c0709c', '#d88cb4', '#f0a8cc', '#ffc8e0', '#ffe4f0', '#ffffff'], '#5c3458'), WING = so(['#a8b8e0', '#c0d0f0', '#d8e4fc', '#ecf4ff', '#ffffff', '#ffffff'], '#6c7cac'), WATER = so(['#5c9cd0', '#78b8e8', '#a0d8f8', '#ccf0ff', '#f0fcff', '#ffffff'], '#345c88');
const LEAFD = so(['#3c6c54', '#548868', '#74a880', '#9cc89c', '#c8e8bc', '#f4ffe0'], '#24443c'), RK = so(['#4c5468', '#667088', '#848ea6', '#a8b0c4', '#d0d6e2', '#ffffff'], '#2c3246'), STARY = so(['#e0a040', '#f4c050', '#ffdc70', '#fff0a4', '#fffce0', '#ffffff'], '#6c4c30'), SOIL = so(['#6c5444', '#846852', '#a08264', '#bc9e7c', '#d8bc98', '#f4e4c8'], '#40302c');
const eye = (K, x, y, r = 1.2, up = 0) => { K.glow(x, y, r * 2.4, r * 2.4, '#ffb040', 0.4); K.dot(x, y, r, r * 1.2, '#ffb84c'); K.dot(x - r * 0.24, y - r * 0.4 - up, r * 0.42, r * 0.42, '#fffbe0'); };
export const gardenBig = (K, f) => PIC.garden[2](K, f);
const PIC = {
  // 庭師の ロボ: 麦わらの ぼうし・じょうろ。水を やりながら、花と いっしょに おじぎを する
  garden: [50, 32, (K0, f) => {
    const q = f ? 0.07 : 0, K = K0.sub(-3, 0, q); for (const x of [-4, 3.4]) K0.poly([[x - 5, 0.4], [x - 4.6, -3.4], [x - 1, -3.4], [x - 0.4, 0.4]], DARK, { cast: false }, 3);
    K.poly([[-9, -3], [-9.6, -13], [-7.4, -16.8], [7.4, -16.8], [9.6, -13], [9, -3], [5, -1.8], [-5, -1.8]], TIN, { sph: [-2, -9, 14, 11] }, 4); K.poly([[-6.6, -14], [6.6, -14], [7, -8.4], [-7, -8.4]], DARK, { cast: false, bias: -0.2 }, 3); eye(K, -3, -11, 1.3); eye(K, 3.4, -11, 1.3); K.ink([[-1, -9.4], [0.2, -8.9], [1.4, -9.4]], 3, '#ffb84c', 0);
    for (const x of [-7, 7]) K.dot(x, -5, 0.7, 0.7, '#5c6864'); K.ball(-2, -4.6, 2.2, 1.6, MOSS, { cast: false, ol: 'soft' }); K.ball(-7.4, -3.4, 2.4, 1.4, MOSS, { cast: false, ol: 'soft' });
    K.poly(oval(0, -17, 13, 3.4, 20), STRAW, {}, 0); K.poly([[-6.6, -17.6], [-5.4, -22], [0, -23.6], [5.4, -22], [6.6, -17.6], [0, -16.2]], STRAW, { cast: false, sph: [-2, -20, 8, 6] }, 4); K.ink([[-6.4, -18.2], [0, -17], [6.4, -18.2]], 5, '#a878c8', 0); K.ink([[-11, -17.2], [0, -14.9], [11, -17.2]], 2, '#fff0c4', 0);
    const A = K0.sub(8, -8 + q * 14, 0.2 + q * 3); K.tube([[7.6, -8], [10, -6], [12.6, -7]], [1.6, 1.4, 1.4], TIN, { cast: false }); A.poly([[1.6, -4], [8, -4], [8.6, 3], [1.2, 3]], VB, {}, 3); A.tube([[8, 1.4], [11, -2], [13, -3.4]], [0.9, 0.7, 0.9], VB, { cast: false }); A.ink([[2.4, -4.4], [4.8, -6.6], [7.4, -4.4]], 5, '#4a60a0', 0);
    if (f) for (const [x, y] of [[17.4, -5], [18.6, -2.4], [17, -1], [19.2, 0.4]]) K0.ball(x - 1, y, 0.7, 0.9, WATER, { cast: false, ol: 'soft' });
  }],
  // 羽虫: 花びらを だいじに かかえて とぶ
  bug: [22, 26, (K, f) => { const y = -17 + (f ? 1 : 0); for (const d of [-1, 1]) for (const [a, b, r] of [[6, -3.6, 3.8], [5, 0.4, 2.6]]) K.poly(oval(d * a, y + b + (f ? 1.4 : -0.6), r, r * (f ? 0.42 : 0.66), 14), WING, { cast: false, ol: 'soft' }, 0);
    K.ball(0, y, 4, 3.6, PINK, { bulge: 0.9 }); for (const d of [-1, 1]) { K.ink([[d * 1.2, y - 3.2], [d * 2.6, y - 6.2]], 3, '#5c3458', 0); K.dot(d * 2.7, y - 6.4, 0.7, 0.7, '#ffe08c'); K.dot(d * 1.6, y - 0.4, 0.8, 1.1, '#3c2448'); K.dot(d * 1.6 - 0.2, y - 0.8, 0.3, 0.35, '#ffffff'); K.dot(d * 2.8, y + 0.9, 0.7, 0.45, '#ff9cb8'); } K.ink([[-0.6, y + 1], [0, y + 1.4], [0.6, y + 1]], 3, '#3c2448', 0);
    for (let k = 0; k < 5; k++) { const a = k / 5 * TAU - 1.57; K.ball(Math.cos(a) * 2, y + 6.4 + Math.sin(a) * 1.8, 1.5, 1.4, STRAW, { cast: false, ol: 'soft', bias: 0.3 }); } K.dot(0, y + 6.4, 1, 0.9, '#e89850'); for (const d of [-1, 1]) K.ink([[d * 2.4, y + 2.6], [d * 1.8, y + 5]], 3, '#a85c88', 0); }],
  // ほこりを 集める 小さな まるい ロボ
  dust: [20, 18, (K, f) => { for (const x of [-3.4, 3.4]) K.ball(x, -0.9, 1.8, 1.3, DARK, { cast: false }); K.ball(0, -5.4, 6.2, 5, TIN, { bulge: 0.8 }); K.crease([[-6, -3.6], [0, -2], [6, -3.6]], 0.7, -0.3, [K.cv.cur]); for (const x of [-2.2, 1.8]) eye(K, x, -5.8, 0.9); K.ball(-3.6, -9, 2.2, 1.3, MOSS, { cast: false, ol: 'soft' }); const y = -11.4 - (f ? 0.7 : 0); for (const [a, b, r] of [[0, 0, 1.8], [-1.5, 0.5, 1.2], [1.5, 0.5, 1.2]]) K.ball(1 + a, y + b, r, r * 0.8, CREAM, { cast: false, ol: 'soft' }); }],
  // 木の ふりを した 数え係: 葉の かたまりは ぜんぶ 腕。指さきが、こっそり 数を 数えて いる。幹に ねむそうな 目
  armtree: [60, 74, (K, f) => {
    K.tube([[0, 1], [1, -10], [-0.6, -22], [0, -33]], [6, 5, 4.6, 4], BARK); for (const d of [-1, 1]) K.tube([[d * 2.4, -0.6], [d * 7.6, 1.6]], [2.4, 1.3], BARK, { cast: false });
    for (const d of [-1, 1]) K.ink([[d * 2.6 - 1.3, -17], [d * 2.6, -16.4], [d * 2.6 + 1.3, -17]], 4, '#382c40', 0); K.ink([[-0.8, -13.4], [0, -13], [0.8, -13.4]], 3, '#382c40', 0);
    const L = []; for (let i = 0; i < 30; i++) { const a = i * 2.4, r = Math.sqrt((i + 0.5) / 30); L.push([Math.cos(a) * r * 21, -45 + Math.sin(a) * r * 17, a, i]); } L.sort((p, q) => q[1] * 0 + Math.hypot(q[0], q[1] + 45) - Math.hypot(p[0], p[1] + 45));
    for (const [x, y, , i] of L) { // 腕は まん中から のびて、先は まるい 手（指 3つ と 親指）
      const m = i % 3 ? VL : VB, g = f && i % 3 === 0 ? 0.7 : 0, D = Math.hypot(x, y + 45) || 1, H = K.sub(x, y - g, Math.atan2(x, -(y + 45) + 6) * 0.72, 1.02); K.tube([[x * 0.3, -40 + (y + 45) * 0.3], [x * 0.7, -42 + (y + 45) * 0.7 - g], [x, y + 1 - g]], [2, 1.9, 1.9], m, { cast: false, bias: -0.2 }); void D;
      const up = i % 4 === 0 && f; for (const [d, h] of [[-2.1, 3.6], [0, up ? 6 : 4.6], [2.1, 3.8]]) H.ball(d, -h, 1.35, 2, m, { cast: false, ol: 'soft', bias: 0.1 }); H.ball(0, -0.8, 3.7, 3.2, m, { cast: false, ol: 'soft', bulge: 0.8 }); H.ball(3.5, -1.4, 1.2, 1.6, m, { cast: false, ol: 'soft', bias: 0.1 });
    }
  }],
  // ───── 昔の 夜の 海岸・走る 道 ─────
  // 葉の 船: 大きな 葉が 1まい、ふちを まるめて うかぶ（back 中・front 手前の かべ）。水ぎわに 白い 波の 線
  leafB: [68, 34, (K) => { const id = K.poly([[-31, -15], [-25, -13], [-14, -16], [2, -17.4], [16, -16], [25, -13], [31, -17], [28, -8], [18, -3], [-18, -3], [-28, -7]], LEAFD, { cast: false, bias: -0.2 }, 4); K.crease([[-29, -12], [0, -9], [29, -14]], 0.9, -0.3, [id]); for (const x of [-18, -9, 9, 18]) K.crease([[x, -10], [x * 1.16, -14.6]], 0.6, -0.26, [id]); }],
  leafF: [68, 34, (K, f) => { const id = K.poly([[-31, -15], [-27, -9.6], [-15, -6.6], [0, -5.8], [15, -6.8], [26, -10], [31, -17], [29.4, -7], [21, 0], [9, 3], [-9, 3], [-21, 0], [-29, -6]], LEAFD, { cast: true, sph: [-8, -4, 40, 18] }, 4); K.ink([[-30.4, -13.6], [-26.4, -8.8], [-14.6, -5.6], [0, -4.8], [15, -5.8], [25.8, -9], [30.6, -15.4]], 5, '#e4f4d0', 0); for (const x of [-20, -11, 0, 11, 20]) K.crease([[x, -5.2 - Math.abs(x) * 0.08], [x * 0.92, -1.4], [x * 0.8, 2]], 0.7, -0.3, [id]); K.tube([[30, -16], [33, -20], [32, -23]], [1.2, 0.9, 0.7], LEAFD, { cast: false }); }],
  // 岩: 上が 平ら。月あかりが 左上から
  rock: [46, 32, (K) => { const id = K.poly([[-20.6, 1], [-19.4, -8], [-14, -14.6], [-6, -16], [6, -16.4], [14, -14], [18.6, -7], [20.6, 1], [10, 2.6], [-10, 2.6]], RK, { sph: [-6, -10, 30, 20] }, 0); K.poly([[-14, -13.8], [-6, -15.4], [6, -15.8], [13, -13.6], [6, -11.4], [-7, -11]], RK, { cast: false, ol: 'none', bias: -0.1, n: 'flat' }, 4); for (const l of [[[-12, -10.6], [-14, -5], [-11, 1]], [[4, -11], [7, -6], [5, -1]], [[13, -11], [14.6, -6]]]) K.crease(l, 0.9, -0.44, [id]);
    for (const [x, y] of [[-16, -2.4], [-14, -1], [11, -1.6], [13.4, -0.6], [15, -2.6]]) { K.dot(x, y, 1, 0.8, '#d8dce4'); K.dot(x, y, 0.45, 0.35, '#6c7488'); } K.cv.part({ cast: false, ol: 'soft' }); for (const [x, y, r] of [[-9, 1.4, 3], [2, 2, 2.4]]) K.cv.ell(...K.F([x, y]), r * K.s, r * 0.5 * K.s, LEAFD, { bulge: 0.7 }); }],
  // こつんと した 時の 星
  star: [30, 22, (K, f) => { for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + (f ? 0.7 : 0.1), x = Math.cos(a) * 9, y = -9 + Math.sin(a) * 4.4, l = []; for (let k = 0; k < 10; k++) { const r = k % 2 ? 1.5 : 3.3, b = k * Math.PI / 5 - 1.57; l.push([x + Math.cos(b) * r, y + Math.sin(b) * r]); } K.poly(l, i % 2 ? STARY : CREAM, { bias: 0.2 }, 0); } }],
  // 上から 落ちて くる 土: 丸い かたまり。小さな 芽が ついて いる
  clod: [20, 18, (K, f) => { K.ball(-0.4, -6, 6.6, 5, SOIL, { bulge: 0.9 }); for (const [x, y, r] of [[-4.6, -2.8, 2], [3.6, -2.4, 2.2], [0.4, -1.8, 1.8]]) K.ball(x, y, r, r * 0.8, SOIL, { cast: false, ol: 'soft', bias: -0.1 }); K.crease([[-4.6, -7.4], [-1.6, -6], [1.4, -6.8]], 0.6, -0.3, [K.cv.cur]); K.ball(6.4 - (f ? 1 : 0), -9.6, 1.6, 1.3, SOIL, { cast: false }); K.ball(-7.4, -10 + (f ? 0.8 : 0), 1.1, 1, SOIL, { cast: false }); K.ball(1.4, -10.2, 3.2, 1.6, MOSS, { cast: false, ol: 'soft' }); for (const d of [-1, 1]) K.lock([1.4, -11], [1.4 + d * 1.6, -14], [1.4 + d * 3.6, -13.6], 1.5, MOSS, { cast: false, ol: 'soft' }); }],
};
const pic = (k, f) => { const [w, h, fn] = PIC[k]; return once(`${k}|${f}`, () => renderNpc([w, h], 2, (cv, F) => fn(kit(cv, F).sub(0, /leaf|rock/.test(k) ? -4.6 : k === 'armtree' ? -3 : -1.6, 0, 2), f))); };

// 卵の のった 葉の 船（n … 1 近い・2・3 遠い）・葉の 上の 卵
const egg = () => paintC15Buddy('c15_egg', 'down', 0).done, sheet = (w, h) => { const p = new Painter(w * 8, h * 8); p.res = 8; return p; };
const boat = (n, f) => once(`boat${n}|${f}`, () => { const k = [0, 0.9, 0.56, 0.32][n], p = sheet(72, 42), y = 41 - (f ? 0.5 : 0); lay(p, pic('leafB', 0), 36, y, k); lay(p, egg(), 35, y - 7 * k, k * 0.94); lay(p, pic('leafF', f), 36, y, k); return p; });
const ART = {
  boat: (f) => boat(1, f), boat2: (f) => boat(2, f), boat3: (f) => boat(3, f), nest: () => once('nest', () => { const p = sheet(40, 36); lay(p, pic('leafB', 0), 20, 36.4, 0.56); lay(p, egg(), 20, 32.6); lay(p, pic('leafF', 0), 20, 36, 0.56); return p; }), bed: () => bed('', 0, 0), bed_on: () => bed('', 1, 1) };
// f … コマ（0・1）
export function paintC17bFine(k, f = 0) { return ART[k] ? { done: ART[k](f % 2) } : PIC[k] ? { done: pic(k, f % 2) } : null; }
