// 第5部 第1章 第3幕「ドンドコ村」の 人と 太鼓の 合図（第153回）。人の 作り方は 第1幕の ドンドコ族（c15a-npc-art.js）と おなじ
//   c15c_oodon … 長 オオドン（大きな 体・ふたえの 葉の かぶり物・おなかの 太鼓）/ c15c_doko … 子ども ドコ（葉の ずきん。第2幕の さいごに 会う 子 ＝ c15_dondoko_3 と おなじ 子）
//   村の 人 10人: c15c_master 太鼓名人・_cook 料理・_watch 木の 上の 見はり・_rope つり橋を 編む 人・_garden 花と 木の 実・_horn 花ラッパ・_herb 薬草・_keeper 恐竜の 世話・_fisher 川の 人・_nurse 子守り
//     ぼうしは 1人ずつ ちがう 草木（どんぐり・きのこ・つりがね花・ぜんまい・松ぼっくり・巻き貝 など）。色ちがい …b（c15c_cookb）
//     ※ 現実の どこかの 人々に 似せない（顔の もよう・羽の かんむり・こしみの・首かざりは つかわない）
//   人は どれも <ID>_odoroku / _warau / _sabishii / _gaman、顔は <ID>_face・<ID>_face_<気もち>
//   c15c_sig_1〜5 … 太鼓の 合図の 絵（1 こんにちは・2 ありがとう・3 こっち・4 あぶない・5 食べよう）。下の 丸が たたき方（C15C_SIG_BEAT）。…_say は ふきだしつき（頭の 上に 出す）
import { vineRope } from './c15c-scene-parts.js';
import { M6, shape, at, curve, dot, ink, starPts, lock } from './mon-fine-kit.js';
import { folkArt, folk, HAT, ITEM, ram, kit } from './c14b-npc-art.js';
import { render, C14A_MOODS } from './c14a-npc-art.js';
import { stomp } from './c15a-npc-art.js';

const LINE = '#4a2630', WOODC = '#a8703c', CREAMC = '#fff2dc', S1 = M6(['#ffffff', '#ffffff', '#ffffff', '#ffffff', '#ffffff', '#ffffff'], '#ffffff');
const sub = (cv, K, x, y, rot = 0, s = 1) => kit(cv, at(...K.F([x, y]), (K.F.rot || 0) + rot, K.s * s));
let FLIP = 1; // よこ向きの 時の 持ち物の むき（1 右・−1 左）
const X = (l) => l.map(([x, y, c]) => [x * FLIP, y, c]);
const mir = (l) => [...l, ...l.slice().reverse().filter(([x]) => x).map(([x, y, c]) => [-x, y, c])];
const flower = (K, x, y, r, c, m = '#ffd048') => { for (let i = 0; i < 5; i++) K.ball(x + Math.cos(i * 1.257 - 1.57) * r, y + Math.sin(i * 1.257 - 1.57) * r, r * 0.74, r * 0.74, ram(c, 0.06), { ol: 'soft', cast: false }); K.dot(x, y, r * 0.5, r * 0.5, m); };
const curl = (K, x, y, d, s, c) => { const P = curve([[x, y], [x + d * 1.4 * s, y - 5 * s], [x + d * 6 * s, y - 7.4 * s], [x + d * 8.6 * s, y - 4 * s], [x + d * 6 * s, y - 2 * s], [x + d * 4.6 * s, y - 4.2 * s]], 6), n = P.length - 1; K.limb(P, P.map((_, i) => (1.9 - i / n * 1.1) * s), ram(c)); };

const HATS = {
  // 長: 大きな 葉を 2だんに 重ねた、ひさしの ような かぶり物。左右に くるりと 巻いた 芽、まん中に 卵の から
  chief15: (cv, K, side, back, o, w) => {
    for (const d of side ? [1] : [-1, 1]) curl(K, side ? 5 : d * 6.6, -15, d, 1.12, '#58b04a'); if (side) curl(K, -4, -15.6, -1, 1, '#4a9c44');
    const low = K.poly(side ? [[-18.6, -3.4, 1], [-15, -9.6], [-5, -14], [6, -13], [14, -7], [18, 1.6, 1], [12, -2.4], [6, -4.6], [0, -6], [-8, -6]] : mir([[0, -14.6], [8, -13.6], [15, -9], [20, -0.6 + w * 0.4, 1], [15.6, -2.6], [12, -4.2, 1], [8, -4.8], [4, -6.8, 1], [0, -6.8]]), ram('#2f8a5a'));
    for (const x of side ? [-11, -4, 4, 11] : [-13, -8, 8, 13]) cv.crease(curve(K.F.all([[x * 0.3, -13], [x * 0.8, -8], [x * 1.16, -3.4]]), 4), 0.5 * K.s, 0.24, { parts: [low] });
    const up = K.poly(side ? [[-13, -8.6, 1], [-10.6, -14.6], [-3, -19.4], [5, -18.8], [11, -13], [13.6, -6.4, 1], [7, -9.4], [1, -10.4], [-6, -10]] : mir([[0, -20], [6, -18.8], [11.4, -14], [14.6, -7.4, 1], [9, -9.6], [4.6, -11.4, 1], [0, -10.6]]), ram('#6cc050'));
    K.on(up, curve([[0, -19.6], [0, -11]], 3), 0.7, ram('#c8ec8c')); for (const x of [-7, 7]) cv.crease(curve(K.F.all([[x * 0.2, -18], [x * 0.8, -13], [x * 1.2, -9.4]]), 4), 0.46 * K.s, 0.26, { parts: [up] });
    if (!back) { const x = side ? -6 : 0, id = K.poly([[x - 4, -9.4], [x - 3.4, -14], [x, -17], [x + 3.4, -14], [x + 4, -9.4], [x + 2, -10.6, 1], [x, -8.6, 1], [x - 2, -10.6, 1]], ram(CREAMC)); for (const [a, b, c] of [[-1.6, -12, '#e8604a'], [1.4, -14, '#f0a040'], [1.8, -11, '#58c0a8']]) K.ball(x + a, b, 0.9, 0.8, ram(c), { ol: 'none', clip: id, cast: false }); }
  },
  // ドコ: 葉の ずきん。耳の ように 2まい 立つ。てんとう虫つき
  doko15: (cv, K, side, back, o, w) => {
    for (const d of side ? [1, -1] : [-1, 1]) { const x = side ? d * 4 + 1 : d * 8, id = K.poly([[x - 2.6, -11], [x + d * 0.4 - 3, -16], [x + d * 4 + w * 0.5, -21.4, 1], [x + d * 3 + 2.4, -15], [x + 2.6, -10.6]], ram(d > 0 ? '#7ccc58' : '#6cc050')); cv.crease(K.F.all([[x + d * 3.4, -19.6], [x, -11.6]]), 0.5 * K.s, 0.3, { parts: [id] }); }
    const id = K.poly(side ? [[-12.4, -4, 1], [-10.6, -11], [-3, -15.8], [7, -14], [13, -6], [14.4, 3], [12, 9.4, 1], [8.4, 4], [4.4, -4.6], [-4, -6]] : back ? mir([[0, -16], [7, -14.6], [12.6, -8], [14.4, 1], [11, 8.4], [4, 10.6], [0, 9]]) : mir([[0, -15.8], [7, -14.6], [12.8, -8], [15.2, 1], [13.6, 6.4, 1], [11.4, 0], [9, -4.4], [4.4, -7.6], [0, -5.4, 1]]), ram(o.hatC || '#4fae4c'));
    for (const x of side ? [-6, 1, 8] : [-9, -4.6, 4.6, 9]) cv.crease(curve(K.F.all([[x * 0.14, -15], [x * 0.8, -11], [x * 1.24, back ? 3 : -4]]), 5), 0.44 * K.s, 0.24, { parts: [id] }); K.on(id, curve([[side ? 1 : 0, -15.6], [side ? 0 : 0, back ? 8 : -7]], 3), 0.6, ram('#c8ec8c'));
    if (!back) { const x = side ? -5 : -7.4; K.ball(x, -9.4, 2.1, 1.8, ram('#e84a3a')); K.ball(x - 1.6, -8.8, 0.9, 0.9, ram('#3a2a34'), { cast: false }); for (const [a, b] of [[0.2, -0.7], [1, 0.4], [-0.3, 0.7]]) K.dot(x + a, -9.4 + b, 0.36, 0.36, LINE); }
  },
  // どんぐりの かさ
  acorn15: (cv, K, side, back, o) => { K.limb(curve([[0, -14], [0.6, -18], [3, -19.4]], 4), [1.5, 1.4, 1.2, 1.2, 1.2, 1, 1, 1, 1], ram('#7a5030')); const id = K.poly(side ? [[-12.4, -4.6], [-11, -11], [-4, -15.6], [5, -15.4], [12, -10], [13, -4], [6, -3.6], [-6, -4]] : mir([[0, -16], [7, -14.8], [12.4, -9.6], [13.6, -4], [8, -4.4], [0, -5.4]]), ram(o.hatC || '#b8804a'));
    for (let i = -3; i <= 3; i++) { cv.crease(curve(K.F.all([[i * 1.2, -15.6], [i * 3.2, -10], [i * 4.4, -4.6]]), 4), 0.34 * K.s, -0.26, { parts: [id] }); } for (const y of [-12.6, -9.4, -6.6]) cv.crease(curve(K.F.all([[-13, y + 2], [0, y - 0.6], [13, y + 2]]), 5), 0.34 * K.s, -0.24, { parts: [id] }); K.limb(curve([[-13, -4], [0, -5], [13, -4]], 5), 1.2, ram('#8a5a34')); },
  // きのこ
  mush15: (cv, K, side, back, o) => { const id = K.poly(mir([[0, -19], [7, -17.4], [13, -11.6], [16.6, -4.6], [13, -3], [6, -5], [0, -5.6]]), ram(o.hatC || '#f0b848'), { sph: [K.F([-3, -13])[0], K.F([-3, -13])[1], 16 * K.s, 13 * K.s] }); for (const [x, y, r] of [[-8, -9.4, 2.4], [0.6, -14.6, 2.8], [8, -8.6, 2.2], [3, -7.6, 1.3], [-3.6, -7.6, 1.2]]) K.ball(x, y, r, r * 0.8, ram('#fff8ea'), { ol: 'none', clip: id, cast: false }); K.limb(curve([[-15, -3.8], [0, -5.4], [15, -3.8]], 5), 0.9, ram('#ffe8d0')); void side; void back; },
  // さかさの つりがね花
  bell15: (cv, K, side, back, o, w) => { K.limb(curve([[0, -16], [-0.6, -20], [2.6, -21.6]], 4), 0.9, ram('#58b04a')); const c = o.hatC || '#8a9af0', id = K.poly(mir([[0, -17.4], [6, -16], [9.6, -10.6], [13.4, -5], [17, -2.4 + w * 0.3, 1], [11.6, -3], [9.4, -0.8, 1], [5.6, -4.4], [0, -3, 1]]), ram(c)); for (const x of [-6, 0, 6]) cv.crease(curve(K.F.all([[x * 0.4, -16], [x, -10], [x * 1.5, -4]]), 4), 0.44 * K.s, 0.24, { parts: [id] }); for (const a of [-1, 0, 1]) lock(cv, K.F([a * 1.6, -17.6]), K.F([a * 5, -15]), K.F([a * 6.4, -11.6]), 1.5 * K.s, ram('#58b04a'), { ol: 'soft', tip: 0.2, root: false }); void side; void back; },
  // ぜんまいの 芽が 3本 立つ 葉の はちまき
  fern15: (cv, K, side, back, o, w) => { for (const [x, d, s] of side ? [[4, 1, 1], [-3, -1, 0.9]] : [[6, 1, 1], [-6, -1, 1], [0.4, 1, 1.2]]) curl(K, x, -11.4, d, s + w * 0.02, o.hatC || '#5cb450'); for (const x of side ? [-9, -3.4, 3, 8.6] : [-10.4, -5.4, 0, 5.4, 10.4]) K.poly([[x - 2.6, -9.6 + Math.abs(x) * 0.26], [x, -13.6 + Math.abs(x) * 0.26, 1], [x + 2.6, -9.6 + Math.abs(x) * 0.26], [x, -6.4 + Math.abs(x) * 0.26, 1]], ram(x % 2 ? '#8ad05a' : '#4fae4c'), { cast: false }); if (!back) flower(K, side ? -6 : 7.6, -9, 1.7, '#ff9ab8'); },
  // 松ぼっくり
  cone15: (cv, K, side, back, o) => { const c = o.hatC || '#b87a48'; for (let r = 4; r >= 0; r--) { const y = -5.4 - (4 - r) * 3, n = r + 2, hw = 2.6 + r * 2.7; for (let i = 0; i < n; i++) { const x = -hw + (i + 0.5) * 2 * hw / n; K.poly([[x - hw / n - 0.7, y - 2.8], [x + hw / n + 0.7, y - 2.8], [x + hw / n + 0.3, y + 0.2], [x, y + 2, 1], [x - hw / n - 0.3, y + 0.2]], ram(c), { cast: true }); K.dot(x, y + 0.6, 0.7, 0.5, '#f4d8a8'); } } K.poly([[-2.4, -18.6], [0, -22.4, 1], [2.4, -18.6], [0, -16.6]], ram(c)); void side; void back; },
  // 巻き貝
  shell15: (cv, K, side, back, o) => { const c = o.hatC || '#f0a090'; for (const [x, y, a, b] of [[0, -8, 12.6, 5], [1.4, -12.4, 9.4, 4.2], [2.8, -16.2, 6.4, 3.4], [4, -19.2, 3.6, 2.6]]) { const id = K.ball(x, y, a, b, ram(c), { rot: 0.12 }); K.on(id, curve([[x - a, y + 0.4], [x, y + b * 0.62], [x + a, y - 0.6]], 5), 0.7, ram(CREAMC)); } K.ball(5, -21.4, 1.5, 1.7, ram(CREAMC)); void side; void back; },
  // かぼちゃの へたの ふた
  gourd15: (cv, K, side, back, o) => { K.limb(curve([[0, -14], [-0.6, -18], [-3.4, -20]], 4), [2, 1.8, 1.6, 1.5, 1.4, 1.3, 1.3, 1.3, 1.3], ram('#6a9a3c')); const id = K.poly(side ? [[-13, -4.6], [-11.6, -10.6], [-5, -14.8], [5, -14.8], [12, -10.4], [13, -4, 1], [0, -5.6]] : mir([[0, -14], [6, -15], [12, -10.8], [14, -4.6, 1], [9.6, -6.6, 1], [5.4, -4, 1], [2, -7, 1], [0, -5.4]]), ram(o.hatC || '#f0a03c')); for (const x of [-7, -2.6, 2.6, 7]) cv.crease(curve(K.F.all([[x * 0.2, -14.4], [x, -10], [x * 1.3, -5]]), 4), 0.5 * K.s, -0.22, { parts: [id] }); void back; },
  // こけの まるい ぼうし（小さな 芽と 花）
  moss15: (cv, K, side, back, o, w) => { const c = o.hatC || '#7ab850'; for (const [x, y, r] of [[-9.4, -7, 5], [9.4, -7, 5], [-5, -12, 5.6], [5, -12, 5.6], [0, -14, 5.6], [0, -8.6, 6]]) K.ball(x, y, r, r * 0.86, ram(c), { ol: 'soft' }); for (const d of [-1, 1]) K.poly([[0, -18.6], [d * 1.4, -22 + w * 0.3], [d * 5.4, -23.4, 1], [d * 4, -19.6]], ram('#a8e06a')); for (const [x, y, q] of side ? [[-5, -8, '#ffffff'], [6, -11, '#ffe070']] : [[-7, -8, '#ffffff'], [7.6, -10, '#ff9ab8'], [1.4, -13, '#ffe070']]) flower(K, x, y, 1.2, q, '#f0a040'); void back; },
};
Object.assign(HAT, HATS);

const mallet = (cv, K, rot = 0) => { const Q = sub(cv, K, 0, 0, rot); Q.limb([[0, 3.4], [0, -8]], 0.75, ram('#c88e52')); Q.ball(0, -9.4, 2.3, 2.1, ram('#f4e0c0')); };
Object.assign(ITEM, {
  belly15: (cv, K, f) => { // おなかの 太鼓（長）
    const id = K.poly([[-9.4, -4.4], [9.4, -4.4], [8, 7], [0, 8.6], [-8, 7]], ram('#d8683c'), { n: 3 }); for (const x of [-7, -3.4, 0, 3.4, 7]) { K.on(id, [[x - 1.7, -3], [x, 6.4], [x + 1.7, -3]], 0.42, ram(CREAMC)); } K.limb(curve([[-9.4, -3.4], [0, -0.6], [9.4, -3.4]], 5), 1.1, ram('#8ad05a')); K.ball(0, -5, 9.8, 3.2, ram('#fff4dc')); K.ball(0, -5, 4, 1.3, ram('#f0c890'), { ol: 'none', cast: false }); if (f) for (const [a, b, c, d] of [[-10, -9, -12.6, -11.4], [10, -9, 12.6, -11.4], [-6, -10, -7, -13], [6, -10, 7, -13]]) ink(cv, K.F.all([[a, b], [c, d]]), '#ffd860', 4); },
  sticks15: (cv, K, f) => mallet(cv, K, f ? -0.34 : 0.16),
  smalldrum15: (cv, K, f) => { const id = K.poly([[-4.4, -3.6], [4.4, -3.6], [3.4, 3.4], [-3.4, 3.4]], ram('#5a9ad0'), { n: 3 }); for (const x of [-2.4, 0.4]) K.on(id, [[x - 1, -2.8], [x + 0.8, 2.6]], 0.42, ram(CREAMC)); K.ball(0, -3.8, 4.7, 1.7, ram('#fff4dc')); if (f) ink(cv, K.F.all([[5.4, -6], [7.2, -7.6]]), '#ffd860', 4); },
  pot15: (cv, K, f) => { K.ball(0, -3.6, 8.4, 2.6, ram('#e8743c')); for (const [x, c] of [[-4.4, '#f8d048'], [0.4, '#6ab440'], [4.6, '#f0a0b0']]) K.ball(x, -4.4, 1.9, 1.4, ram(c), { ol: 'soft' }); const id = K.poly([[-8.6, -3.4, 1], [0, -1.6], [8.6, -3.4, 1], [6.8, 4], [0, 6], [-6.8, 4]], ram('#8a6a5a')); K.on(id, curve([[-7.4, 0.4], [0, 2.2], [7.4, 0.4]], 4), 0.8, ram('#58c0a8')); for (const d of [-2, 2]) { cv.part({ ol: 'none', cast: false }); cv.stroke(curve(K.F.all([[d, -7], [d + (f ? 1.4 : -1.4), -9.6], [d + (f ? -1 : 1), -12]]), 5), 0.6 * K.s, S1, { n: [0, 0] }); } },
  scope15: (cv, K) => { const Q = sub(cv, K, 0, 0, -0.9); Q.limb([[0, 3], [0, -4]], 1.6, ram('#8ab84a')); Q.limb([[0, -4], [0, -11]], 2.2, ram('#a8d05a')); Q.ball(0, -11.6, 2.8, 1.3, ram('#6a8a3a')); Q.ball(0, -11.8, 1.9, 0.8, ram('#a8e4f4'), { ol: 'none', cast: false }); for (const y of [-4, -8]) Q.limb([[-2.2, y], [2.2, y]], 0.5, ram('#6a8a3a'), { cast: false }); },
  rope15: (cv, K) => { for (const r of [5.4, 3.6]) K.limb(curve(Array.from({ length: 13 }, (_, i) => [Math.cos(i / 12 * 6.283) * r, -2.6 + Math.sin(i / 12 * 6.283) * r]), 2), 1.1, ram(r > 4 ? '#d8b070' : '#c89a58')); K.limb(curve([[4.6, 0.6], [7.4, 3], [6, 6.4]], 4), 0.9, ram('#d8b070')); },
  basket15: (cv, K) => { for (const [x, y, c] of [[-5, -4.4, '#ff8ab0'], [0, -6, '#ffd44a'], [5, -4.4, '#a88af4'], [-2.6, -3, '#ffffff'], [2.8, -3, '#ff9a5a']]) flower(K, x, y, 1.6, c, '#fff4b0'); const id = K.poly([[-7.4, -2.4], [7.4, -2.4], [5.4, 5], [-5.4, 5]], ram('#d8a860'), { n: 3 }); for (const x of [-4, -1.4, 1.4, 4]) cv.crease(K.F.all([[x * 1.2, -2], [x * 0.94, 4.6]]), 0.34 * K.s, -0.28, { parts: [id] }); for (const y of [0, 2.4]) cv.crease(K.F.all([[-7, y], [7, y]]), 0.34 * K.s, -0.22, { parts: [id] }); },
  horn15: (cv, K, f) => { const P = curve(X([[-6, 2], [-1, 1], [4, -3.4]]), 6), n = P.length - 1; K.limb(P, P.map((_, i) => 0.8 + i / n * 1.6), ram('#7cc050')); K.poly(X([[3, -5.6], [5.6, -10, 1], [7.8, -7.4], [11.6, -8, 1], [10, -4.4], [11.6, -0.6, 1], [7.4, -1], [5, -0.6]]), ram('#ffa83c')); K.ball(7.4 * FLIP, -4.6, 1.7, 2, ram('#c84a3a'), { ol: 'none', cast: false, rot: 0.6 * FLIP }); if (f) for (const [a, b] of [[13.4, -9], [14.4, -4.4]]) K.dot(a * FLIP, b, 0.9, 0.8, '#ffe070'); },
  mortar15: (cv, K, f) => { const Q = sub(cv, K, 1.6, -3, 0.5 + (f ? 0.16 : 0)); Q.limb([[0, 0], [0, -8.4]], 1.1, ram('#c88e52')); K.ball(0, -2.6, 5, 1.7, ram('#7ccc58')); const id = K.poly([[-5.2, -2.6, 1], [0, -1.4], [5.2, -2.6, 1], [4, 3], [0, 4.4], [-4, 3]], ram('#b4b0c0')); K.on(id, curve([[-4.6, 0.4], [0, 1.6], [4.6, 0.4]], 4), 0.6, ram('#8a86a0')); K.poly([[-4, -3.4], [-7, -7.4, 1], [-1.6, -5]], ram('#58b04a')); },
  brush15: (cv, K) => { K.limb([[0, 5], [0, -7]], 0.9, ram('#c88e52')); K.slab([[-4.6, -7], [4.6, -7], [4.6, -9.6], [-4.6, -9.6]], ram('#a8703c')); for (const x of [-3.6, -1.8, 0, 1.8, 3.6]) K.limb([[x, -9.4], [x * 1.1, -13]], 0.9, ram('#f4dca0'), { cast: false }); },
  rod15: (cv, K, f) => { K.limb(curve(X([[-1, 6], [1, -6], [8, -17]]), 5), 0.6, ram('#a8c050')); ink(cv, curve(K.F.all(X([[8, -17], [10.4, -10], [10 + (f ? 0.8 : -0.8), -4]])), 4), '#ffffff', 3); const x = FLIP * (10 + (f ? 0.8 : -0.8)), id = K.poly([[x - 2, -2.6], [x, -5.2], [x + 2, -2.6], [x + 0.8, 1.4], [x + 2.4, 4, 1], [x - 2.4, 4, 1], [x - 0.8, 1.4]], ram('#5ac0e0')); K.dot(x - 0.6, -3, 0.5, 0.6, LINE); void id; },
  gem15: (cv, K) => { K.ball(0, -3, 3.4, 3, ram('#e8506a')); K.poly([[0, -5.6], [2, -8.4, 1], [3.4, -5.6]], ram('#6ab440'), { cast: false }); },
});
if (!ITEM.nut15) ITEM.nut15 = (cv, K, f) => { // 木の実の からの ゆりかごと 赤んぼう
  K.poly([[-7.4, -3], [-6, 3.6], [0, 6], [6, 3.6], [7.4, -3], [0, -4.6]], ram('#b8804a')); K.ball(0, -4.4, 4.2, 3.9, ram('#f0c098')); K.poly([[-4.6, -4.4], [-3.4, -8.4], [0, -10], [3.4, -8.4], [4.6, -4.4], [0, -6.6]], ram('#8ad05a')); for (const d of [-1, 1]) ink(cv, curve(K.F.all([[d * 2.6, -4.2], [d * 1.7, -4.9], [d * 0.9, -4.2]]), 3), LINE, 5); for (const d of [-1, 1]) K.dot(d * 2.6, -2.8, 0.8, 0.5, '#f49a9c'); K.dot(0, -2.4 + (f ? 0.2 : 0), 0.7, 0.5, '#c84a5a'); K.poly([[-7.4, -2.6], [0, -0.4], [7.4, -2.6], [6, 3], [0, 4.4], [-6, 3]], ram('#fff0c8')); for (const x of [-3.6, 0, 3.6]) K.dot(x, 1.4, 0.8, 0.8, '#58c0a8'); };

// 服の かざり: 葉を 重ねた 肩かけ・葉の 前かけ・肩から さげた なわ・木の 実の ボタン
const mantle = (a, b) => (cv, K, side, back, w, bust) => { const q = side ? [-6, -2, 2, 6] : [-10, -6, -2, 2, 6, 10]; for (const [row, y, c] of [[0, -17, a], [1, -20.4, b]]) for (const x of q) { const X = x * (row ? 0.86 : 1.06) * (side ? 0.9 : 1.1); K.poly([[X - 2.6, y - 4], [X + 2.6, y - 4], [X + 2.4, y], [X, y + 3.4 + (x % 4 ? 0.5 : 0), 1], [X - 2.4, y]], ram(c), { cast: row > 0 }); cv.crease(K.F.all([[X, y - 3], [X, y + 2.4]]), 0.34 * K.s, 0.24, { parts: [cv.cur] }); } if (!back && !bust) K.ball(side ? -4 : 0, -21.6, 1.8, 1.7, ram('#a8582c')); };
const leafApron = (c) => (cv, K, side, back) => { if (back) return; const x = side ? -2.4 : 0, id = K.poly([[x - 4, -20], [x + 4, -20], [x + 6.6, -13], [x + 5, -6.6], [x, -3, 1], [x - 5, -6.6], [x - 6.6, -13]], ram(c)); K.on(id, [[x, -19.4], [x, -4.4]], 0.5, ram('#e4f8b0')); for (const d of [-1, 1]) for (const y of [-15, -10.6]) K.on(id, [[x, y + 1.4], [x + d * 5.4, y - 1]], 0.36, ram('#e4f8b0')); };
const both = (...l) => (...a) => l.forEach((f) => f(...a));
const sling = (c) => (cv, K, side, back) => { K.limb(curve(side ? [[-3, -23], [0, -18], [3, -12]] : [[-6 * (back ? -1 : 1), -23.4], [0, -18], [7 * (back ? -1 : 1), -12]], 4), 1.3, ram(c)); };

const OODON = { hair: '#d8643c', style: 'long', beard: 1, skin: 1, top: '#5a4aa8', low: '#3a7a94', slv: '#f8d890', trim: '#ffd860', hat: 'chief15', w: 1.5, b: 1.24, pose: 'hold', item: 'belly15', iris: 'gold', deco: both(mantle('#2f8a5a', '#6cc050'), stomp('#e8a03c', '#a8582c')) };
const DOKO = { kid: 1, hair: '#3aa8b8', style: 'spiky', skin: 1, top: '#f8c848', low: '#4a7ac0', trim: '#e8604a', hat: 'doko15', pose: 'hold', item: 'smalldrum15', iris: 'brown', deco: stomp('#8ad05a', '#e8604a') };
const V = {
  c15c_master: [{ hair: 'silver', style: 'long', beard: 1, old: 1, skin: 2, top: '#c8485a', low: '#5a4a7a', trim: '#ffe08a', slv: '#f4e4c0', hat: 'cone15', pose: 'up2', item: 'sticks15', item2: 'sticks15', iris: 'grey', w: 0.92, deco: stomp('#5a9ad0', '#fff0c0') }, { hair: '#7a9ad0', skin: 0, top: '#3a8a94', low: '#8a5a3a', hatC: '#8a7ab8', deco: stomp('#f0a040', '#ffffff') }],
  c15c_cook: [{ hair: '#f0a050', style: 'bun', rib: '#58b850', fem: 1, skin: 1, kind: 'skirt', top: '#e8704a', trim: '#fff0c0', slv: '#fff0d8', hat: 'gourd15', pose: 'hold', item: 'pot15', w: 1.26, iris: 'brown', deco: both(leafApron('#6cc050'), stomp('#c87ad0', '#fff0c0')) }, { hair: '#8a5ab0', style: 'short', mus: 1, fem: 0, kind: 'pants', skin: 2, top: '#4a9ad0', low: '#6a5a8a', hatC: '#7ab850', pose: 'up1', item: 'ladle', deco: both(leafApron('#f0c048'), stomp('#58b0a0', '#ffffff')) }],
  c15c_watch: [{ hair: '#5aa850', style: 'short', skin: 0, top: '#8a6ad0', low: '#4a6a4a', trim: '#ffe08a', slv: '#e8dcf8', hat: 'acorn15', pose: 'up1', item: 'scope15', iris: 'green', w: 0.94, deco: both(sling('#a8703c'), stomp('#f0c048', '#e8604a')) }, { hair: '#e86a8a', style: 'tails', rib: '#ffd860', fem: 1, skin: 2, top: '#f0a040', slv: '#fff0c8', low: '#3a7a8a', hatC: '#8a9a4a', deco: both(sling('#e8604a'), stomp('#8a7ad8', '#ffffff')) }],
  c15c_rope: [{ hair: '#6a6ac8', style: 'braid', rib: '#f0a040', fem: 1, skin: 1, top: '#58b8a0', low: '#a86a4a', trim: '#fff0c0', slv: '#ffe8c0', hat: 'fern15', pose: 'hold', item: 'rope15', iris: 'blue', deco: both(sling('#d8b070'), stomp('#e8708a', '#ffe08a')) }, { hair: '#c87a3a', style: 'curly', fem: 0, skin: 0, top: '#d85a7a', low: '#4a5a8a', hatC: '#d8a03c', deco: both(sling('#6cc050'), stomp('#58a8d8', '#fff0c0')) }],
  c15c_garden: [{ hair: '#f08ab0', style: 'bob', fem: 1, skin: 2, kind: 'skirt', top: '#f8d060', trim: '#e8604a', slv: '#fff8e0', hat: 'bell15', pose: 'hold', item: 'basket15', iris: 'green', deco: stomp('#6ac070', '#ffffff') }, { hair: '#4aa0a8', style: 'long', skin: 0, top: '#e88aa8', trim: '#fff0c0', hatC: '#f8a0a8', deco: stomp('#f0a040', '#ffffff') }],
  c15c_horn: [{ hair: '#f0c850', style: 'curly', skin: 1, top: '#4a8ad0', low: '#e8864a', trim: '#ffffff', slv: '#ffe0a0', hat: 'shell15', pose: 'up1', item: 'horn15', iris: 'blue', w: 1.1, deco: stomp('#a87ad8', '#ffe08a') }, { hair: '#9a5a8a', style: 'bun', rib: '#8ad05a', fem: 1, skin: 2, top: '#58b86a', low: '#7a5ab0', hatC: '#8ac8e0', deco: stomp('#f08a5a', '#ffffff') }],
  c15c_herb: [{ hair: '#c8a8e0', style: 'bun', rib: '#58b850', fem: 1, old: 1, glass: 1, skin: 1, kind: 'robe', top: '#5a9a7a', trim: '#e8f8b0', slv: '#d8f0c8', hat: 'moss15', pose: 'hold', item: 'mortar15', b: 0.84, iris: 'green', deco: mantle('#8a6ab0', '#b08ad0') }, { hair: 'silver', style: 'short', mus: 1, fem: 0, skin: 0, top: '#a8784a', trim: '#ffe0a0', hatC: '#e0a04a', deco: mantle('#3a8a94', '#6ac0b8') }],
  c15c_keeper: [{ hair: '#4a7ad0', style: 'spiky', skin: 2, top: '#8ac850', low: '#8a5a4a', trim: '#fff0c0', slv: '#f8f0c8', hat: null, pose: 'up1', item: 'brush15', iris: 'gold', w: 1.12, scarf: '#f0a040', deco: both(leafApron('#4aa878'), stomp('#e8604a', '#ffe08a')) }, { hair: '#e8a0c0', style: 'tails', rib: '#5ab0e8', fem: 1, skin: 0, top: '#f08a5a', low: '#5a6ab0', scarf: '#58c0a8', deco: both(leafApron('#a8d05a'), stomp('#5a9ad0', '#ffffff')) }],
  c15c_fisher: [{ hair: '#5a8a5a', style: 'short', beard: 1, skin: 1, top: '#50b0d0', low: '#f0c060', trim: '#ffffff', slv: '#e0f4f8', hat: 'mush15', pose: 'up1', item: 'rod15', iris: 'blue', w: 1.14, deco: stomp('#ff9a7a', '#fff0c0') }, { hair: '#e8c040', style: 'braid', rib: '#e8604a', beard: 0, fem: 1, skin: 2, top: '#e86a8a', low: '#4a8a9a', hatC: '#6a9ae0', deco: stomp('#8ad05a', '#ffffff') }],
  c15c_nurse: [{ hair: '#a86a4a', style: 'long', skin: 0, top: '#f0a8b8', low: '#5a8a9a', trim: '#ffffff', slv: '#fff0e0', hat: 'fern15', hatC: '#f0a040', pose: 'hold', item: 'nut15', iris: 'brown', w: 1.06, deco: stomp('#f8d060', '#e8604a') }, { hair: '#4a9a9a', style: 'short', skin: 2, top: '#a890e0', low: '#c87a4a', hatC: '#58b850', deco: stomp('#ff8ab0', '#ffffff') }],
};
// 長だけ 大きい
const big = (o) => ({ size: [46, 46], mood: 'warau', paint: (cv, dir, f, m) => folk(cv, at(0, 0, 0, o.b), at(dir === 'left' ? -1 : 0, -25 * o.b - 7 * 1.04 + (f ? 0.8 : 0), 0, 1.04), dir, f, m, o), bust: (cv, m) => folk(cv, at(0, 32, 0, 2.2), at(0, -21.5, m === 'warau' ? -0.04 : m === 'sabishii' ? 0.05 : 0, 1.62), 'down', 0, m, { ...o, pose: 'bust', item: null }, true) });
const WHO = { c15c_oodon: big(OODON), c15c_doko: folkArt('c15c_doko', DOKO) };
for (const [id, [o, q]] of Object.entries(V)) { WHO[id] = folkArt(id, o); WHO[`${id}b`] = folkArt(`${id}b`, { ...o, ...q }); }

// ───── 太鼓の 合図（1文字も つかわない 絵。わく 34×34）─────
// たたき方: D … ドン（大きく 1回）・d … ドコ（小さく 2回）
export const C15C_SIG_BEAT = { 1: 'DdD', 2: 'dD', 3: 'ddD', 4: 'DDDD', 5: 'dDd' }; // 1 は 第1幕からの あいさつ「ドン、ドコ、ドン」
const HANDC = '#f0bc90', hand = (cv, K, x, y, rot, s = 1, flip = 1) => { const Q = sub(cv, K, x, y, rot, s); for (const [a, L] of [[-0.42, 6.4], [-0.14, 7.6], [0.14, 7.4], [0.42, 6]]) Q.limb([[Math.sin(a) * 3, -Math.cos(a) * 3], [Math.sin(a) * L, -Math.cos(a) * L]], 1.35, ram(HANDC)); Q.limb([[flip * 2.6, 1], [flip * 6, -1.8]], 1.4, ram(HANDC)); Q.ball(0, 0, 3.9, 4, ram(HANDC), { ol: 'soft', cast: false }); return Q; };
const ICON = {
  1: (cv, K, f) => { // こんにちは: お日さまと、ふる 手
    for (let i = 0; i < 8; i++) { const a = i * 0.785 + (f ? 0.2 : 0); K.limb([[-7.6 + Math.cos(a) * 6, -25 + Math.sin(a) * 6], [-7.6 + Math.cos(a) * 8, -25 + Math.sin(a) * 8]], 0.8, ram('#ffb03c'), { cast: false }); } K.ball(-7.6, -25, 4.6, 4.6, ram('#ffd048')); for (const d of [-1, 1]) K.dot(-7.6 + d * 1.6, -25.4, 0.5, 0.8, LINE); ink(cv, curve(K.F.all([[-9, -23.6], [-7.6, -22.8], [-6.2, -23.6]]), 3), LINE, 4);
    K.limb([[6, -11], [5.4, -17]], 2.4, ram('#58b8a0')); hand(cv, K, 5.4, -20, f ? 0.3 : -0.12, 1.06, -1); for (const [x, d] of [[13.6, 1]]) ink(cv, curve(K.F.all([[x, -26], [x + d * 1.4, -23.4], [x, -20.8]]), 4), '#ff8a5a', 6); },
  2: (cv, K, f) => { // ありがとう: 両手に のせた 花（ハート形の 花びら）
    const y = f ? -0.8 : 0; K.limb(curve([[0, -14], [0.6, -18], [0, -21 + y]], 4), 0.9, ram('#58b04a')); K.poly([[0.4, -17], [4, -19.6], [6.4, -17.6, 1], [3, -15.8]], ram('#7ccc58')); for (let i = 0; i < 5; i++) { const Q = sub(cv, K, 0, -24 + y, i * 1.257); Q.poly([[0, 0], [-3, -3.4], [-2.2, -6.2], [0, -5, 1], [2.2, -6.2], [3, -3.4]], ram('#ff7a9a')); } K.ball(0, -24 + y, 2.1, 2, ram('#ffe070'));
    for (const d of [-1, 1]) { K.limb(curve([[d * 13, -11.4], [d * 9, -11], [d * 4.6, -13]], 4), 2.3, ram('#f0a040')); K.poly([[d * 0.4, -12.4], [d * 2, -15.4], [d * 7, -16.4, 1], [d * 7.6, -13], [d * 4, -10.6]], ram(HANDC)); } for (const [x, yy] of [[-11.6, -25], [11.6, -26], [9.4, -20]]) { cv.part({ ol: 'none', cast: false }); cv.poly(starPts(...K.F([x, yy]), 1.8 * K.s, 0.4, 0), ram('#ffd048'), { n: [0, 0] }); } },
  3: (cv, K, f) => { // こっち: ならんだ 足あとと、まねく 手
    const st = [[-12, -11.4, 0.9], [-8, -16.6, 0.7], [-2.6, -13.4, 1.1]]; st.forEach(([x, y, a], i) => { const Q = sub(cv, K, x, y, a, 0.86); const c = ram(i === 2 && f ? '#ff9a5a' : '#8a6ad0'); Q.ball(0, 0, 2.1, 2.9, c, { cast: false }); for (const d of [-1.9, 0, 1.9]) Q.ball(d, -3.8 + Math.abs(d) * 0.4, 0.95, 1.1, c, { cast: false }); });
    K.limb([[14, -13], [10.6, -18]], 2.4, ram('#e8604a')); hand(cv, K, 8.8, -20.6, f ? -0.95 : -0.55, 1.02, 1); const P = curve([[-13.4, -21.6], [-10, -27.6], [-2.4, -28]], 6); K.limb(P, 0.9, ram('#ffb03c')); K.poly([[-3.4, -31, 1], [1.8, -27.6, 1], [-3.6, -25, 1]], ram('#ffb03c'), { nn: 'bevel', n: 2 }); },
  4: (cv, K, f) => { // あぶない: ぎざぎざの 中の、大きな しるし
    const s = f ? 1.05 : 0.98, P = []; for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283 - 1.57, r = (i % 2 ? 9.6 : 14.6) * s; P.push([Math.cos(a) * r * 1.06, -20 + Math.sin(a) * r * 0.82, 1]); } K.poly(P, ram('#ff5a4a'), { n: 1 }); const Q = P.map(([x, y]) => [x * 0.76, -20 + (y + 20) * 0.76, 1]); K.poly(Q, ram('#ffe070'), { ol: 'none', cast: false, n: 1 });
    K.poly([[-2.6, -29], [2.6, -29], [1.5, -18.4], [-1.5, -18.4]], ram('#c83a3a')); K.ball(0, -14.6, 2.1, 2, ram('#c83a3a')); },
  5: (cv, K, f) => { // 食べよう: 湯気の 立つ 鉢と、骨つき肉・木の 実
    K.ball(-6, -20.4, 3.8, 3.6, ram('#f0506a')); K.poly([[-6, -23.6], [-3.4, -27, 1], [-2, -23.4]], ram('#7ccc58'), { cast: false }); { const Q = sub(cv, K, 5.6, -21, 0.5); Q.limb([[0, 2], [0, -7]], 1.1, ram('#fff4dc')); for (const d of [-1, 1]) Q.ball(d * 1.1, -7.6, 1.4, 1.3, ram('#fff4dc'), { cast: false }); Q.ball(0, 0, 4, 4.8, ram('#c8703c')); Q.ball(-1.2, -1.4, 1.3, 1.8, ram('#e8a060'), { ol: 'none', cast: false }); } K.ball(0, -18.6, 3.4, 2.8, ram('#ffc848'));
    const id = K.poly([[-13, -17, 1], [0, -14.6], [13, -17, 1], [10, -10.4], [0, -8.6], [-10, -10.4]], ram('#58a8c8')); K.on(id, curve([[-11, -13.4], [0, -11.2], [11, -13.4]], 5), 0.9, ram('#fff4dc')); for (const x of [-10.6, -0.4]) { cv.part({ ol: 'none', cast: false }); cv.stroke(curve(K.F.all([[x, -25], [x + (f ? 1.4 : -1.4), -28], [x + (f ? -1 : 1), -31]]), 5), 0.8 * K.s, ram('#c8d8e8'), { n: [0, 0] }); } },
};
function signal(cv, n, f, say) {
  const K0 = kit(cv, at(0, -0.4, 0, 1)); let K = K0;
  if (say) { K0.poly([[-3, -8.4], [3.6, -8.4], [-1.4, -0.4, 1]], ram('#fffdf4'), { nn: [-0.1, -0.2] }); K0.poly([[-18.6, -26], [-17, -40], [-8, -44.6], [8, -44.6], [17, -40], [18.6, -26], [17, -12.4], [8, -7.6], [-8, -7.6], [-17, -12.4]], ram('#fffdf4'), { nn: [-0.1, -0.2] }); K0.poly([[-2, -9.6], [2.6, -9.6], [0, -5]], ram('#fffdf4'), { nn: [-0.1, -0.2], ol: 'none', cast: false }); K = sub(cv, K0, 0, -9.6, 0, 0.96); }
  ICON[n](cv, K, f);
  const beat = C15C_SIG_BEAT[n], w = [...beat].map((c) => (c === 'D' ? 6.4 : 6.2)), W = w.reduce((a, b) => a + b, 0); let x = -W / 2; [...beat].forEach((c, i) => { const X = x + w[i] / 2, on = f && i === beat.length - 1; if (c === 'D') { K.ball(X, -3.8, 2.6, 2.6, ram(on ? '#ff9a5a' : '#c8643c')); K.ball(X, -4.2, 1.7, 1.5, ram('#fff4dc'), { ol: 'none', cast: false }); } else for (const d of [-1.45, 1.45]) K.ball(X + d, -3.2, 1.35, 1.35, ram('#5a9ad0'), { cast: false }); x += w[i]; });
}

const IDS = Object.keys(WHO).sort((a, b) => b.length - a.length);
export function paintC15cSpecial(kind, dir, f) {
  if (!kind.startsWith('c15c_')) return null;
  if (kind === 'c15c_vine') return { done: render([34, 80], 1, vineRope) };
  const s = /^c15c_sig_([1-5])(_say)?$/.exec(kind); if (s) return { done: render(s[2] ? [44, 50] : [36, 36], 1, (cv) => signal(cv, +s[1], f % 2, !!s[2])) };
  const id = IDS.find((k) => kind === k || kind.startsWith(`${k}_`)); if (!id) return null;
  const l = kind.slice(id.length + 1).split('_').filter(Boolean), face = l[0] === 'face', mood = (face ? l[1] : l[0]) || '', o = WHO[id];
  if (!C14A_MOODS.includes(mood) || l.length > (face ? 2 : 1)) return null;
  if (face) return { done: render([40, 40], 1, (cv) => o.bust(cv, mood)) };
  const d = dir === 'right' ? 'left' : dir, size = id === 'c15c_oodon' ? o.size : [o.size[0] + 10, o.size[1] + 10], p = render(size, 1, (cv) => { FLIP = d === 'left' ? -1 : 1; o.paint(cv, d, f % 2, mood || o.mood || ''); });
  return { done: dir === 'right' ? p.flipX() : p };
}
export const C15C_SPECIALS = ['c15c_vine', ...[1, 2, 3, 4, 5].flatMap((n) => [`c15c_sig_${n}`, `c15c_sig_${n}_say`]), ...Object.keys(WHO).flatMap((id) => C14A_MOODS.flatMap((m) => [m ? `${id}_${m}` : id, m ? `${id}_face_${m}` : `${id}_face`]))];
