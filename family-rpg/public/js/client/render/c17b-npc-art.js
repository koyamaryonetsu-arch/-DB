// 第5部 第3章 第2幕（第159回 絵の 係）: 役者として 出る 物の こまかい 絵。c17bx-npc-art.js（仮の 形）より 先に 見る。名前は おなじ c17bx_…
//   bed・bed_on … 一番 奥の、1024番の ゆりかご。からは 入って いない。小さな 古い 毛布が たたんで ある（on … 札の 灯りと、あごの あとの へこみ）
//     ほかの ゆりかごより 1わり あまり 大きく、毛布の 端を ふちから たらす（スマホの 大きさでも 毛布と 分かる ように）
//   try_… … その ゆりかごに 入ろうと する 相棒。ゆりかごの「おく」と「手前」の 間に、相棒の 絵を はさむ
import { renderNpc, kit } from './c15-buddy-art.js';
import { cradleArt, oldBlanket, oldCorner, so, oval, TIN, GARDEN_INK } from './c17b-scene-parts.js';
import { MOSS, CREAM, RUST, DARK } from './c17a-scene-parts.js';

const memo = new Map(), once = (k, fn) => { if (!memo.has(k)) memo.set(k, fn()); return memo.get(k); };
const bed = (layer, on, dent) => once(`${layer}|${on}|${dent}`, () => renderNpc([36, 28], 2, (cv, F) => cradleArt(kit(cv, F).sub(0, -5, 0, 2.3), layer, { on, in: oldBlanket(dent), over: oldCorner })));
// 絵 s を、こまかさを そろえて p に かさねる。(x, y) … まん中の 下
export function lay(p, s, x, y) { const z = p.res / s.res, w = Math.round(s.w * z), h = Math.round(s.h * z), X = Math.round(x * p.res - w / 2), Y = Math.round(y * p.res - h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = s.px[Math.floor(j / z) * s.w + Math.floor(i / z)]; if (c) p.set(X + i, Y + j, c); } }
// もとの 仮の 絵と おなじ 大きさの 紙・おなじ 足もと。buddy(p) が 相棒を おす
export function tryLayers(p, k, x, y, buddy) { const chin = k === 'chin'; lay(p, bed('back', 0, chin), x, y); if (!chin) buddy(); lay(p, bed('front', 0, 0), x, y); if (chin) buddy(); }

// ───── 船の 庭と 広間の 小物 ─────  P[名前] = [よこ, たて, (K, f)]。原点は 足もとの まん中
const { VL, VB, BARK } = GARDEN_INK, TAU = Math.PI * 2;
const STRAW = so(['#b08848', '#c8a05c', '#e0bc78', '#f4d898', '#fff0c4', '#ffffff'], '#5c4430'), PINK = so(['#c0709c', '#d88cb4', '#f0a8cc', '#ffc8e0', '#ffe4f0', '#ffffff'], '#5c3458'), WING = so(['#a8b8e0', '#c0d0f0', '#d8e4fc', '#ecf4ff', '#ffffff', '#ffffff'], '#6c7cac'), WATER = so(['#5c9cd0', '#78b8e8', '#a0d8f8', '#ccf0ff', '#f0fcff', '#ffffff'], '#345c88');
const eye = (K, x, y, r = 1.2, up = 0) => { K.glow(x, y, r * 2.4, r * 2.4, '#ffb040', 0.4); K.dot(x, y, r, r * 1.2, '#ffb84c'); K.dot(x - r * 0.24, y - r * 0.4 - up, r * 0.42, r * 0.42, '#fffbe0'); };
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
};
const pic = (k, f) => { const [w, h, fn] = PIC[k]; return once(`${k}|${f}`, () => renderNpc([w, h], 2, (cv, F) => fn(kit(cv, F).sub(0, k === 'armtree' ? -3 : -1.6, 0, 2), f))); };

const ART = { bed: () => bed('', 0, 0), bed_on: () => bed('', 1, 1) };
// f … コマ（0・1）
export function paintC17bFine(k, f = 0) { return ART[k] ? { done: ART[k]() } : PIC[k] ? { done: pic(k, f % 2) } : null; }
