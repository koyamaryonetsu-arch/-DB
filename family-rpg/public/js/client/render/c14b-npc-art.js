// 第146回 第4部 第3章 第2幕「五つめの国」の 人の 絵（はじめから こまかい 絵 res 8。どうぐは c14a-npc-art.js と おなじ）
// ※ ネタバレ注意（docs/plan-part4.md の 17）
//   c14b_fair_1〜12 … 祭りの 人（四つの 国と 谷の 村。はじめから わらって いる）。色ちがいは うしろに b・c（c14b_fair_1b など。ぜんぶで 36人）
//   c14b_king_water / _bread / _lamp / _wind … 50年前の 4人（5〜7さい。かんむり なし）
//   c14b_giant_npc（若い）・c14b_giant_old（年より）。うしろに _sara … 大皿を かついだ すがた
//   c14b_grow_1〜5 … 豆の木が のびる 動き（役者で じゅんに 出す）→ c14b_stalk_new（のびたて）・c14b_stalk_old（50年）。はば 100・高さ 118ドット、まん中が 幹
//   人は どれも <ID>_odoroku / _warau / _sabishii / _gaman、顔は <ID>_face・<ID>_face_<気もち>（40×40）
import { M6, shape, at, curve, mirror, lock, ink, dot, blush, starPts, thicken } from './mon-fine-kit.js';
import { mix as mixc, Painter } from './pixel.js';
import { STALK_ACTOR, paintStalkActor } from './tiles-c14b.js';
import { soft, crisp, gold } from './mon-fine-d3.js';
import { slab, lump, limb, ball, folds, crack } from './mon-fine-d2-kit.js';
import { texture } from './mon-fine-nushi-kit.js';
import { faceBits, render, C14A_MOODS } from './c14a-npc-art.js';

const memo = new Map(), TH = [-0.46, -0.12, 0.26, 0.64, 0.92];
const ram = (c, k = 0) => { const key = c + k; if (!memo.has(key)) memo.set(key, soft([mixc(c, '#1a1038', 0.52), mixc(c, '#1e1440', 0.26), c, mixc(c, '#fff2d8', 0.2 + k), mixc(c, '#fffaf0', 0.44 + k), mixc(c, '#ffffff', 0.8)], mixc(c, '#120a24', 0.72), TH)); return memo.get(key); };
const SK = [['#c08468', '#dca488', '#f4c8a8', '#ffe2c8', '#fff4e4', '#ffffff', '#6a3c30'], ['#a06a4a', '#c08a64', '#e0b084', '#f4cca4', '#ffe4c8', '#fff4e4', '#54301e'], ['#7a4a30', '#986244', '#b98260', '#d6a47e', '#f0c8a4', '#ffe8d0', '#3c2014']].map((r) => soft(r.slice(0, 6), r[6], [-0.5, -0.18, 0.16, 0.54, 0.88]));
const WOOD = soft(['#7a4a24', '#a06a38', '#c88e52', '#e8b478', '#fbd8a4', '#fff4dc'], '#44260f'), CHINA = soft(['#8a90b4', '#b4bcd8', '#dce2f0', '#f6f8fc', '#ffffff', '#ffffff'], '#3c4468', [-0.5, -0.18, 0.16, 0.5, 0.84]), STRAW = soft(['#9a6c28', '#c4923e', '#e6bc62', '#f8dc90', '#fff2c4', '#fffce8'], '#543812'), WHITE = soft(['#a8a6b8', '#ccccd8', '#eceaf0', '#ffffff', '#ffffff', '#ffffff'], '#54506a', [-0.5, -0.18, 0.16, 0.5, 0.84]), BREAD = soft(['#8a4c1c', '#b4702e', '#dc9c4c', '#f4c47c', '#ffe4b0', '#fff8e0'], '#4a2810'), FRUIT = { r: ram('#e0403a'), g: ram('#6ab440'), y: ram('#f4c038'), o: ram('#f08a30'), p: ram('#a45cc8') }, LEATHER = ram('#7a4c30');
const LINE = '#4a2630', HAIRC = { black: '#352c3a', brown: '#7a4c2c', dark: '#54382c', gold: '#f0cc62', red: '#c0552e', silver: '#dcdeec', grey: '#b8b6c4', navy: '#2e3c62' };
const IR = { brown: ['#5a2e1c', '#a8643c', '#f0c08c'], blue: ['#1e4a8a', '#4a94dc', '#cfeaff'], green: ['#1e6a4a', '#48b484', '#d0ffe4'], gold: ['#7a4a10', '#d89a30', '#ffeaa8'], grey: ['#44506c', '#8898b8', '#e4ecf8'] };
// わくの 中で かく どうぐ（太さも いっしょに のびちぢみ）
const kit = (cv, F) => { const s = F.s, q = (r) => (Array.isArray(r) ? r.map((v) => v * s) : r * s); return { s, F, limb: (p, r, m, o) => limb(cv, F.all(p), q(r), m, o), ball: (x, y, a, b, m, o = {}) => ball(cv, F([x, y]), a * s, (b ?? a) * s, m, { ...o, rot: (o.rot || 0) + (F.rot || 0) }), lump: (p, m, o) => lump(cv, F.all(p), m, o), slab: (p, m, o = {}) => slab(cv, F.all(p), m, { ...o, r: (o.r ?? 1) * s, bw: (o.bw ?? 1) * s }), dot: (x, y, a, b, c) => { cv.part({ ol: 'none', cast: false }); dot(cv, ...F([x, y]), a * s, (b ?? a) * s, c); }, ink: (p, c, z = 3) => ink(cv, F.all(p), c, Math.max(3, Math.round(z * s))), poly: (p, m, o = {}) => { const id = cv.part({ ol: o.ol || 'line', cast: o.cast ?? true, clip: o.clip }); cv.poly(crisp(F.all(p).map((v, i) => [...v, p[i][2]]), o.n || 4), m, { n: o.nn || 'sphere' }); return id; }, on: (id, p, r, m) => { cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke(curve(F.all(p), 4), r * s, m, { n: [-0.1, -0.2] }); } }; };

// ───── 手に 持つ 物（T(0, 0) が 手。上が −）─────
const FOODS = (K, y = 0, big = 1) => { K.ball(-3.4 * big, y - 1.6, 2.3 * big, 2.1 * big, FRUIT.r); K.ball(3.6 * big, y - 1.4, 2.2 * big, 2 * big, FRUIT.y); K.ball(0.2, y - 2.6 * big, 3.2 * big, 2.5 * big, BREAD); K.ball(-1.2 * big, y - 0.4, 1.7 * big, 1.5 * big, FRUIT.g); K.ball(1.8 * big, y - 0.3, 1.8 * big, 1.5 * big, FRUIT.o); };
const steam = (cv, K, x, y, f) => { for (const d of [-1.6, 1.6]) { cv.part({ ol: 'none', cast: false }); cv.stroke(curve(K.F.all([[x + d, y], [x + d + (f ? 1.2 : -1.2), y - 2.4], [x + d + (f ? -0.8 : 0.8), y - 4.6], [x + d + (f ? 0.6 : -0.6), y - 6.6]]), 4), [0.3 * K.s, 0.7 * K.s, 0.2 * K.s], M6(['#ffffff', '#ffffff', '#ffffff', '#ffffff', '#ffffff', '#ffffff'], '#ffffff'), { n: [0, 0] }); } };
export const ITEM = {
  mug: (cv, K, f) => { K.slab([[-2.6, -5], [2.6, -5], [2.4, 1], [-2.4, 1]], WOOD, { r: 0.6 }); K.on(cv.cur, [[-2.6, -3.4], [2.6, -3.4]], 0.5, gold); K.on(cv.cur, [[-2.6, -0.4], [2.6, -0.4]], 0.5, gold); K.limb(curve([[2.4, -3.6], [5, -3], [4.8, -0.6], [2.4, -0.2]], 4), 0.7, WOOD); for (const [x, y, r] of [[-1.8, -5.6, 1.5], [1.6, -5.8, 1.6], [0, -6.6, 1.7]]) K.ball(x, y, r, r * 0.9, WHITE, { ol: 'soft' }); if (f) K.dot(3.4, -9, 0.6, 0.8, '#ffffff'); },
  fish: (cv, K, f) => { K.ball(0, 0.6, 8, 2.6, CHINA); K.on(cv.cur, [[-7, 1.8], [0, 2.8], [7, 1.8]], 0.4, ram('#5490e4')); const id = K.poly([[-6.4, -1.4], [-3, -4], [2, -3.8], [5, -1.8], [8.4, -4.2, 1], [7.8, 0.6, 1], [5, -0.6], [1, 0.8], [-4, 0.6]], ram('#5aa8dc')); K.on(id, [[-5, 0.2], [0, 0.4], [4, -0.8]], 0.8, WHITE); K.dot(-4.2, -2, 0.7, 0.7, '#24203a'); K.ball(-7, 0.4, 1.4, 1.2, FRUIT.y); K.ball(4, 1, 1.4, 1, FRUIT.g); steam(cv, K, 0, -4.6, f); },
  loaves: (cv, K) => { for (const [x, a] of [[-5, -0.5], [-1.8, -0.16], [1.8, 0.18], [5, 0.5]]) { K.ball(x, -4.2, 1.9, 5, BREAD, { rot: a }); for (const y of [-7, -5, -3]) K.on(cv.cur, [[x - 1.2 + a * -(y + 4) * -1, y + 0.6], [x + 1.4 + a * (y + 4) * -1, y - 0.4]], 0.36, WHITE); } const id = K.poly([[-8, -1.6], [8, -1.6], [6.4, 5, 0], [-6.4, 5, 0]], STRAW, { n: 3 }); for (const x of [-5, -2.5, 0, 2.5, 5]) cv.crease(K.F.all([[x * 1.1, -1.4], [x * 0.9, 4.8]]), 0.3 * K.s, -0.3, { parts: [id] }); cv.crease(K.F.all([[-7, 1.8], [7, 1.8]]), 0.3 * K.s, -0.24, { parts: [id] }); },
  apple: (cv, K) => { K.limb([[0, 1], [0, -4]], 0.55, WOOD); K.ball(0, -6.8, 3.1, 3, FRUIT.r); K.dot(-1.2, -8, 0.8, 0.6, '#ffffff'); K.ball(0, -4.6, 1.8, 0.9, ram('#f8b0a0'), { ol: 'soft' }); },
  lantern: (cv, K, f) => { K.limb([[0, 6], [0, -9]], 0.7, WOOD); K.limb(curve([[0, -9], [3, -11], [6, -10]], 4), 0.6, WOOD); const L = kit(cv, at(...K.F([6, -5.4]), f ? 0.08 : -0.06, K.s)); const id = L.ball(0, 0, 3.7, 4.2, ram('#ffb040', 0.1)); for (const y of [-2, 0, 2]) cv.crease(curve(L.F.all([[-3.6, y - 0.4], [0, y + 0.4], [3.6, y - 0.4]]), 4), 0.28 * K.s, -0.24, { parts: [id] }); L.dot(-0.8, -0.4, 1.4, 1.8, '#fffbd8'); L.slab([[-1.8, -4.6], [1.8, -4.6], [1.6, -3.4], [-1.6, -3.4]], LEATHER, { r: 0.3 }); L.slab([[-1.6, 3.4], [1.6, 3.4], [1.4, 4.4], [-1.4, 4.4]], LEATHER, { r: 0.3 }); },
  bowl: (cv, K, f) => { K.ball(0, -1, 5.8, 1.9, ram('#f09a40')); K.ball(-2, -1.4, 1.2, 0.8, FRUIT.g, { ol: 'soft' }); K.ball(1.6, -1.6, 1.4, 0.9, FRUIT.r, { ol: 'soft' }); const id = K.poly([[-6, -1, 1], [0, 0.4], [6, -1, 1], [4, 3.6], [0, 4.8], [-4, 3.6]], CHINA); K.on(id, [[-5, 1.4], [0, 2.6], [5, 1.4]], 0.5, ram('#5490e4')); steam(cv, K, 0, -2.6, f); },
  pinwheel: (cv, K, f) => { K.limb([[0, 5], [0, -7]], 0.5, WOOD); ['#f05a50', '#f8d048', '#5ab4f0', '#6ad090'].forEach((c, i) => { const a = i * 1.571 + (f ? 0.78 : 0.1), P = kit(cv, at(...K.F([0, -8]), a, K.s)); P.poly([[0, 0, 1], [1, -4, 1], [5.4, -4.6, 1], [3, -1.4]], ram(c, 0.06), { nn: 'bevel', cast: false, n: 3 }); }); K.ball(0, -8, 0.9, null, gold); },
  tray: (cv, K, f) => { K.ball(0, 1.2, 11, 3, WOOD); K.on(cv.cur, [[-9, 1.8], [0, 3.2], [9, 1.8]], 0.4, gold); K.ball(-6.4, -0.6, 2.6, 2.2, BREAD); K.ball(6.4, -0.6, 2.6, 2.2, BREAD); FOODS(K, 0, 1.12); steam(cv, K, 0, -6, f); },
  flag: (cv, K, f) => { K.limb([[0, 6], [0, -11]], 0.6, WOOD); K.ball(0, -11.6, 0.9, null, gold); const w = f ? 0.9 : -0.6, id = K.poly([[0.4, -10.8, 1], [4, -11.4 + w], [8, -10.4 - w], [11, -10.8 + w, 1], [10.4, -4.4 + w, 1], [7, -4.8 - w], [3.6, -4 + w], [0.4, -4.4, 1]], WHITE, { n: 3 }); ['#4a9ae0', '#e8a030', '#f4d648', '#58ccaa'].forEach((c, i) => K.on(id, [[1 + i * 2.6, -10 + w * 0.3], [1 + i * 2.6, -5]], 1.3, ram(c))); },
  tamb: (cv, K, f) => { const id = K.ball(0, -3, 4.8, 4.8, WOOD); K.ball(-0.2, -3.2, 3.9, 3.9, WHITE, { ol: 'soft', cast: false }); void id; for (let i = 0; i < 6; i++) { const a = i * 1.047 + (f ? 0.3 : 0); K.ball(Math.cos(a) * 4.6, -3 + Math.sin(a) * 4.6, 1, null, gold, { cast: false }); } },
  boat: (cv, K) => { K.poly([[-5, 0, 1], [5, 0, 1], [3.4, 3.2], [-3.4, 3.2]], WOOD, { n: 3 }); K.limb([[0, 0], [0, -7]], 0.5, WOOD); K.poly([[0.6, -7, 1], [4.6, -1, 1], [0.6, -1, 1]], WHITE, { nn: 'bevel' }); K.poly([[-0.6, -6, 1], [-3.6, -1, 1], [-0.6, -1, 1]], ram('#4a9ae0'), { nn: 'bevel' }); },
  bun: (cv, K) => { K.ball(0, -1.4, 4.4, 3.8, BREAD); for (const d of [-1.6, 0.2, 2]) K.dot(d, -3.6 + Math.abs(d) * 0.4, 0.45, 0.6, '#fff4d0'); K.ball(3.4, -2.6, 1.6, 1.6, ram('#f4e0b0'), { ol: 'none', cast: false }); },
  star: (cv, K, f) => { K.limb([[0, 5], [0, -4]], 0.6, WOOD); cv.part({ ol: 'line', cast: true }); cv.poly(starPts(...K.F([0, -7]), 5 * K.s, 0.54, f ? 0.12 : -0.08), ram('#ffd048', 0.08), { n: 'bevel', bw: 1.4 * K.s }); K.dot(-0.6, -7.6, 1.1, 1.1, '#fffce0'); },
  bird: (cv, K, f) => { const w = f ? -1.4 : 0.8; K.poly([[0, -2, 1], [6, -7 + w, 1], [2, -1, 1]], WHITE, { nn: 'bevel', n: 3 }); K.poly([[-6, 0, 1], [0, -2.6], [6, -0.6, 1], [0, 1.6]], ram('#bfe4f4'), { nn: 'bevel', n: 3 }); K.poly([[0.6, -2, 1], [-3.4, -8 + w, 1], [-2.6, -1.6, 1]], ram('#8ed0ec'), { nn: 'bevel', n: 3 }); },
  ladle: (cv, K) => { K.limb([[0, 4], [0, -9]], 0.8, WOOD); K.ball(0, -11.4, 2.8, 3.2, WOOD); K.ball(-0.2, -11.2, 1.7, 2.1, ram('#a86a34'), { ol: 'none', cast: false }); },
};

// ───── あたま（わくの まん中が 顔の まん中。はんけい 12）─────
const FACE = mirror([[0, -9], [7, -8], [10, -1], [9.2, 4.4], [5, 8.6], [0, 9.8]]), SIDEF = [[-9.6, -4], [-10, 1], [-10.8, 2.6], [-9.4, 3.8], [-8, 7.6], [-3, 9.4], [3, 7.6], [5, 0], [3, -8], [-6, -9]];
const HB = { // うしろの かみ [まえ, よこ]
  short: [[[0, -12.6], [8, -11], [12, -4], [11.4, 3], [8, 5], [-8, 5], [-11.4, 3], [-12, -4], [-8, -11]], [[-5, -11.6], [3, -12.8], [10, -9], [12, -1], [10.6, 5.4], [6, 8], [0, 6]]],
  bob: [[[0, -12.8], [8, -11], [12.6, -3], [13, 7, 1], [8, 9], [-8, 9], [-13, 7, 1], [-12.6, -3], [-8, -11]], [[-5, -11.6], [3, -12.8], [10, -9], [12.8, 0], [12.6, 8, 1], [6, 9.4], [0, 7]]],
  spiky: [[[-12, -4], [-15, -7, 1], [-10.4, -8.4], [-11, -14, 1], [-5, -11.8], [-1, -17, 1], [2, -12.8], [8, -15.6, 1], [9, -10], [14.6, -9, 1], [11.8, -4], [14.6, 1, 1], [10.6, 2], [11.4, 8, 1], [6, 5.4], [3, 10, 1], [0, 6], [-4, 10, 1], [-6, 5.4], [-11, 8, 1], [-10.6, 2], [-14.6, 1, 1]], [[-5, -11.6], [3, -12.8], [10, -9], [12, -3], [15.4, 0, 1], [11, 2], [13, 7.6, 1], [7, 5.6], [5, 9, 1], [0, 6]]],
  long: [[[0, -12.8], [8, -11], [12.6, -3], [13.6, 8], [14.4, 19, 1], [8, 17], [0, 15], [-8, 17], [-14.4, 19, 1], [-13.6, 8], [-12.6, -3], [-8, -11]], [[-5, -11.6], [3, -12.8], [10, -9], [13, 0], [14, 10], [15, 19, 1], [7, 17], [2, 7]]],
};
const HF = { // まえがみ
  short: [[[-11.8, 2, 1], [-12.2, -4], [-8, -11.4], [0, -13.2], [8, -11.4], [12.2, -4], [11.8, 2, 1], [9.8, -1.4], [8, -4.8, 1], [5, -2.4, 1], [3, -5.4], [-0.4, -3, 1], [-3, -6], [-6.6, -2.6, 1], [-8.4, -4.6], [-9.8, -1]], [[-10.4, -3, 1], [-11, -7], [-7, -11.6], [2, -13], [9, -9.4], [11.6, -2], [9.6, 4, 1], [6, 2.6], [5, -2], [2, -4, 1], [-1, -2.8, 1], [-3, -5], [-6.6, -3, 1], [-8, -5]]],
  side: [[[-12.4, 5, 1], [-12.4, -3], [-8, -11.2], [0, -13.2], [8, -11.2], [12.4, -3], [12.4, 5, 1], [10, 1], [8.6, -3.6], [2, -8], [-3, -4], [-8.6, -1.2], [-10, 2]], [[-10, -2.4, 1], [-10.8, -7], [-7, -11.6], [2, -13], [9, -9], [12, 0], [10, 7, 1], [5, 7], [4, 0], [1, -5], [-4, -5.4]]],
  bang: [[[-12.6, 6, 1], [-12.2, -3], [-8, -11], [0, -13], [8, -11], [12.2, -3], [12.6, 6, 1], [9.8, 4, 1], [9.2, -2.6, 1], [5, -2.4, 1], [4.4, -3.8], [0.4, -2.2, 1], [-4.4, -3.8], [-5, -2.4, 1], [-9.2, -2.6, 1], [-9.8, 4, 1]], [[-10.6, -2.8, 1], [-10.8, -7], [-7, -11.6], [2, -12.9], [9, -9], [11.6, -1], [9.6, 7, 1], [5, 7, 1], [4, 0], [2, -3, 1], [-3, -3.6], [-7, -2.8, 1]]],
  spiky: [[[-12, 1, 1], [-14.4, -5, 1], [-10.4, -7], [-12, -13.4, 1], [-5.4, -11.6], [-3, -17.4, 1], [2, -12.8], [7.6, -16, 1], [8.6, -10], [14, -10, 1], [11.6, -5], [13.4, 0, 1], [10, -1], [8, -5, 1], [5, -2, 1], [2, -5.4], [-1.4, -2, 1], [-4, -5.6], [-7, -2.4, 1], [-9.6, -3.6]], [[-10.6, -3, 1], [-13, -8, 1], [-8.4, -9.4], [-8, -15, 1], [-2, -12], [2.4, -16.6, 1], [5, -12], [11.6, -13, 1], [10, -7], [15, -4, 1], [11, -1], [12, 5, 1], [7, 3.6], [5, -1], [2, -4, 1], [-2, -2.4, 1], [-4, -5], [-7, -2.8, 1]]],
};
function head(cv, H, dir, f, mood, o) {
  const side = dir === 'left', back = dir === 'up', K = kit(cv, H), h = ram(HAIRC[o.hair] || o.hair), skin = SK[o.skin || 0], st = o.style || 'short', w = f ? 0.3 : -0.3, sp = H([-3, -4]), S0 = { n: 'sphere', sph: [sp[0], sp[1], 14 * H.s, 13 * H.s] };
  const hair = (l, ol = 'line') => { const id = cv.part({ ol, cast: true }); cv.poly(crisp(l.map(([x, y, c]) => [...H([x + (y > 6 ? w : 0), y]), c]), 4), h, S0); if (H.s > 1.6) texture(cv, id, 'fur', 0.18, { s: 2.4 / H.s }); return id; };
  const bk = { bob: 'bob', bang: 'bob', tails: 'short', long: 'long', bun: 'short', braid: 'bob', spiky: 'spiky' }[st] || 'short', fr = { short: 'short', bob: 'bang', bang: 'bang', tails: 'bang', long: 'side', bun: 'side', spiky: 'spiky', curly: 'curly', braid: 'side' }[st];
  // うしろに 見える 物（おだんご・ふたつむすび・みつあみ）
  const tail = (d, x, y) => { lock(cv, H([x, y]), H([x + d * 6, y + 3]), H([x + d * (5 + w), y + 13]), 3.2 * H.s, h, { ol: 'line', tip: 0.2, cast: true }); K.ball(x + d * 0.6, y, 1.7, null, ram(o.rib || '#e8506a')); };
  const bun = () => { K.ball(side ? 7 : 0, side ? -10.6 : back ? -9 : -13.4, 4.6, 4.2, h); if (o.rib) K.on(cv.cur, side ? [[3.4, -8], [8.4, -6.4]] : [[-3.4, back ? -5.6 : -10.6], [3.4, back ? -5.6 : -10.6]], 0.9, ram(o.rib)); };
  if (st === 'bun' && !back) bun(); if (st === 'tails' && !back) for (const d of side ? [1] : [-1, 1]) tail(d, side ? 9 : d * 11, side ? -4 : -3);
  if (st === 'curly') for (const [x, y, r] of side ? [[-4, -11, 4.4], [2, -12, 5], [8, -9, 5], [11, -3, 4.6], [10, 3, 4]] : [[-10, 0, 4.4], [10, 0, 4.4], [-11, -5, 4.6], [11, -5, 4.6], [-7, -10, 5], [7, -10, 5], [0, -12, 5.2]]) K.ball(x, y, r, null, h);
  if (st !== 'bald' && st !== 'curly') { const id = hair(HB[bk][side ? 1 : 0]); if (back) { for (const x of [-7, -2.4, 2.4, 7]) cv.crease(curve(H.all([[x * 0.4, -10], [x, -1], [x * 1.16, bk === 'long' ? 15 : bk === 'bob' ? 8 : 5]]), 4), 0.4 * H.s, -0.24, { parts: [id] }); } }
  if (back) {
    if (st === 'bald') { K.ball(0, -1.4, 11, 11, skin); hair([[-11.6, -1, 1], [-8, 1], [0, 2], [8, 1], [11.6, -1, 1], [10.6, 6], [5, 9], [-5, 9], [-10.6, 6]]); }
    if (st === 'curly') for (const [x, y, r] of [[-7, 4, 4.4], [7, 4, 4.4], [0, 5, 4.6], [-5, -3, 5.4], [5, -3, 5.4], [0, -8, 5]]) K.ball(x, y, r, null, h);
    if (st === 'bun') bun(); if (st === 'tails') for (const d of [-1, 1]) tail(d, d * 11, -3); if (st === 'braid') for (let i = 0; i < 5; i++) K.ball(i % 2 ? 0.7 : -0.7, 7 + i * 3.4, 3 - i * 0.3, 2.4, h);
  } else {
    for (const d of side ? [1] : [-1, 1]) if (['short', 'bald', 'spiky', 'curly', 'bun'].includes(st)) K.ball(side ? 2.6 : d * 10.4, 1.4, 1.7, 2.3, skin); // 耳
    { const c = H([-2, 0]), id = cv.part({ ol: 'soft', cast: true }); cv.poly(shape(H.all(side ? SIDEF : FACE), 4), skin, { n: 'sphere', sph: [c[0], c[1], 13 * H.s, 12 * H.s] }); if (st === 'bald') { K.ball(side ? 0 : 0, -5, 10.4, 7.6, skin, { ol: 'soft', cast: false }); } void id; }
    if (st === 'bald') for (const d of side ? [1] : [-1, 1]) K.lump(side ? [[4, -4], [8, -6], [10.6, -1], [9, 5], [5, 5], [6, 0]] : [[d * 9, -4], [d * 11.6, -4], [d * 12, 2], [d * 9.6, 4]], h);
    const old = o.old; faceBits(cv, H, side, mood, { ex: 4.6, ey: 0.4, ew: old ? 4.6 : o.kid ? 5.4 : 4.9, eh: old ? 4.4 : o.kid ? 6.8 : o.fem ? 6 : 5.4, spark: true, lid: old ? 0.3 : 0.1, tilt: o.fem ? 0.06 : 0, iris: IR[o.iris || 'brown'], line: LINE, brow: mixc(HAIRC[o.hair] || o.hair, '#2a1a28', st === 'bald' || old ? 0.1 : 0.4), by: -4.2, bt: 0.2, my: 5.6 });
    if (H.s > 1.2 && !side) ink(cv, H.all([[-0.7, 2.8], [0.5, 3.1]]), '#b87a5c', 5);
    if (old && H.s > 1.2) for (const d of [-1, 1]) ink(cv, curve(H.all([[d * 8.4, 2.4], [d * 9, 1.4]]), 3), '#c88a6c', 4);
    if (o.fem && !old && H.s > 1.2) for (const d of side ? [-1] : [-1, 1]) if (mood !== 'warau') ink(cv, H.all([[(side ? -4.6 : d * 4.6) + d * 2.6, -1.4], [(side ? -4.6 : d * 4.6) + d * 3.6, -2.2]]), LINE, 6);
    if (o.beard) { const id = K.poly(side ? [[-9, 3, 1], [-10.4, 6], [-7, 9.6], [-4, 13, 1], [1, 9], [4.4, 2, 1], [0, 4.4], [-5, 4]] : [[-9.6, 1, 1], [-9, 7], [-5, 12], [0, 14.6], [5, 12], [9, 7], [9.6, 1, 1], [6, 4.6], [2.6, 3.8], [0, 4.6], [-2.6, 3.8], [-6, 4.6]], h); for (const x of [-4, 0, 4]) if (!side) cv.crease(H.all([[x, 6.6], [x * 0.8, 11]]), 0.34 * H.s, -0.24, { parts: [id] }); faceMouth(cv, H, side, mood); }
    if (o.mus) for (const d of side ? [-1] : [-1, 1]) lock(cv, H([side ? -9.4 : d * 0.4, side ? 3.4 : 4]), H([side ? -7 : d * 3, side ? 3 : 3.4]), H([side ? -3.4 : d * 6.4, side ? 5.6 : 5.4]), (side ? 1.5 : 1.3) * H.s, h, { ol: 'line', tip: 0.1 });
    if (o.glass) for (const d of side ? [-1] : [-1, 1]) { const p = H([side ? -4.6 : d * 4.6, 0.8]); ink(cv, curve(Array.from({ length: 13 }, (_, i) => [p[0] + Math.cos(i / 12 * 6.283) * 3.7 * H.s, p[1] + Math.sin(i / 12 * 6.283) * 3.4 * H.s]), 2), '#c89a30', Math.max(3, 2.4 * H.s)); }
    if (fr === 'curly') for (const [x, y, r] of side ? [[-7, -8, 3.6], [-2, -9.4, 4.2], [4, -8, 4.4], [7, -2, 4]] : [[-8.6, -7, 3.8], [-3.6, -9, 4.2], [2, -9.2, 4.4], [7.4, -7.6, 4]]) K.ball(x, y, r, null, h, { ol: 'soft' });
    else if (fr) { const id = hair(HF[fr][side ? 1 : 0]); if (fr !== 'spiky') { const P = curve(H.all(side ? [[-7, -8.4], [-2, -10], [4, -9.4]] : [[-7.6, -7.4], [-3.4, -9.4], [2.6, -9.8]]), 5); cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke(P, P.map((_, i) => 0.8 * H.s * Math.sin((i + 0.6) / P.length * Math.PI)), ram(mixc(HAIRC[o.hair] || o.hair, '#ffffff', 0.5)), { n: [-0.3, -0.4] }); } }
    if (st === 'braid') { const x = side ? 6 : -11; for (let i = 0; i < 4; i++) K.ball(x + (i % 2 ? 0.6 : -0.4), 5.4 + i * 3.3, 2.7 - i * 0.24, 2.3, h); K.ball(x, 18, 1.4, null, ram(o.rib || '#e8506a')); }
  }
  if (o.kuse === 'ne') for (const [x, y, X, Y] of side ? [[6, -11, 13, -19], [8, -9, 16, -13]] : back ? [[-5, -11, -10, -19], [-7, -9, -15, -13]] : [[5, -11, 10, -19], [7, -9, 15, -13]]) lock(cv, H([x, y]), H([(x + X) / 2 - (back ? -1 : 1), y - 6]), H([X + w, Y]), 1.8 * H.s, h, { ol: 'line', tip: 0.1, root: false }); // 寝ぐせ
  if (o.kuse === 'pan' && !back) for (const [x, y, r] of side ? [[-7.4, 3.4, 0.9], [-6, 4.8, 0.7], [-8, 5.2, 0.6]] : [[6.2, 4.2, 1], [8, 5.4, 0.8], [5.6, 6, 0.7]]) { cv.part({ ol: 'soft', cast: false }); cv.ell(...H([x, y]), r * H.s, r * 0.85 * H.s, BREAD); } // ほっぺの パンくず
  if (o.hat) HAT[o.hat](cv, K, side, back, o, w);
}
function faceMouth(cv, H, side, mood) { const s = H.s, x = side ? -6.6 : 0, z = Math.max(3, Math.round(2.8 * s)); if (mood === 'warau') { cv.part({ ol: 'soft', cast: false }); cv.poly(shape(H.all([[x - 2.4, 5], [x, 5.4], [x + 2.4, 5], [x, 8]]), 3), M6(['#5a1828', '#7a2438', '#a03a4c', '#c85a68', '#e88890', '#ffc0c0'], '#3a0c18'), { n: [0, 0] }); } else if (mood === 'odoroku') { cv.part({ ol: 'soft', cast: false }); cv.ell(...H([x, 6.6]), 1.2 * s, 1.7 * s, M6(['#5a1828', '#7a2438', '#a03a4c', '#c85a68', '#e88890', '#ffc0c0'], '#3a0c18'), { n: [0, 0] }); } else ink(cv, curve(H.all(mood === 'gaman' ? [[x - 2, 6.4], [x - 1, 5.6], [x, 6.2], [x + 1, 5.6], [x + 2, 6.4]] : mood === 'sabishii' ? [[x - 1.6, 6.4], [x, 5.8], [x + 1.6, 6.4]] : [[x - 1.6, 5.8], [x, 6.6], [x + 1.6, 5.8]]), 4), LINE, z); }
const HAT = {
  straw: (cv, K, side, back, o) => { const id = K.ball(side ? 0 : 0, -7.4, 16, 5, STRAW); K.poly([[-9, -7.6], [-8.4, -13], [-4, -16.6], [4, -16.6], [8.4, -13], [9, -7.6], [0, -5.8]], STRAW); const c = cv.cur; for (const y of [-14, -12]) cv.crease(curve(K.F.all([[-8, y], [0, y + 1.4], [8, y]]), 4), 0.26 * K.s, -0.2, { parts: [c] }); K.on(c, [[-9, -8.6], [0, -6.8], [9, -8.6]], 1.2, ram(o.rib || '#d8483c')); for (const x of [-12, -7, 7, 12]) cv.crease(K.F.all([[x * 0.8, -6], [x, -4]]), 0.24 * K.s, -0.2, { parts: [id] }); },
  kerchief: (cv, K, side, back, o) => { const m = ram(o.hatC || '#e2584a'), id = K.poly(side ? [[-9.6, -6.4, 1], [-7, -12], [2, -14.4], [10, -10.4], [12.4, -3], [11, 1, 1], [5, -3], [-2, -7]] : back ? [[-12, -4], [-8, -12.4], [0, -14.4], [8, -12.4], [12, -4], [9, 4], [0, 9, 1], [-9, 4]] : [[-12.2, -3, 1], [-8, -12.4], [0, -14.4], [8, -12.4], [12.2, -3, 1], [7, -7], [0, -8.2], [-7, -7]], m); for (const [x, y] of side ? [[-3, -11], [4, -11], [9, -5]] : back ? [[-6, -7], [5, -8], [0, -1], [-4, 3], [5, 2]] : [[-7, -9.4], [0, -11.4], [7, -9.4]]) { cv.part({ ol: 'none', clip: id, cast: false }); dot(cv, ...K.F([x, y]), 1.1 * K.s, 1 * K.s, '#fff6e4'); } },
  band: (cv, K, side, back, o, w) => { const m = ram(o.hatC || '#4a90d8'); K.limb(curve(side ? [[-10.6, -5.4], [0, -8], [11.4, -4.6]] : [[-12, -4.8], [0, -7.6], [12, -4.8]], 5), 1.7, m); if (side || back) for (const d of [0, 1]) lock(cv, K.F([side ? 11.4 : 0, -4.6]), K.F([side ? 15 : 4 + d, -3 + d]), K.F([(side ? 17 : 5) + w * 2 + d, 1 + d * 3]), 1.8 * K.s, m, { ol: 'line', tip: 0.5 }); },
  chef: (cv, K, side) => { for (const [x, y, r] of [[-6.4, -15.4, 5.4], [6.4, -15.4, 5.4], [0, -18, 6.4]]) K.ball(x + (side ? 1 : 0), y, r, r * 0.9, WHITE); const id = K.slab([[-9.4, -14.4], [9.4, -14.4], [10, -7], [-10, -7]], WHITE, { r: 1.4 }); for (const x of [-5, 0, 5]) cv.crease(K.F.all([[x, -14], [x, -8]]), 0.3 * K.s, -0.16, { parts: [id] }); },
  feather: (cv, K, side, back, o, w) => { const m = ram(o.hatC || '#3aa898'); lock(cv, K.F([side ? 6 : 8, -9]), K.F([side ? 12 : 13, -16]), K.F([(side ? 17 : 14) + w, -22]), 2.6 * K.s, WHITE, { ol: 'line', tip: 0.3 }); const id = K.poly([[-12.6, -5.4], [-11, -11], [-4, -15.4], [6, -15], [12, -10], [12.8, -5.4], [6, -7.4], [0, -8], [-6, -7.4]], m); K.on(id, [[-12, -6.6], [0, -9], [12, -6.6]], 0.9, gold); },
  cap: (cv, K, side, back, o) => { const m = ram(o.hatC || '#4a90d8'), id = K.poly([[-12, -5], [-9, -12.6], [0, -15], [9, -12.6], [12, -5], [0, -7.6]], m); cv.crease(K.F.all([[0, -14.6], [0, -8]]), 0.34 * K.s, -0.24, { parts: [id] }); if (!back) K.poly(side ? [[-8, -8], [-15.4, -5.4], [-14, -3.6], [-6, -5]] : [[-9, -7.4], [0, -9.4], [9, -7.4], [8, -3.6], [0, -4.8], [-8, -3.6]], m); K.ball(0, -15, 1.4, null, gold); },
  // 王の かんむり（tilt … ずれた かんむり）
  crown: (cv, K0, side, back, o) => { const F = K0.F, t = o.tilt || 0, c = F([t * 9, -9.4 + Math.abs(t) * 3]), K = kit(cv, at(c[0], c[1], (F.rot || 0) + t, F.s)), id = K.poly(side ? [[-10.6, 2, 1], [-11.6, -6.4, 1], [-7.4, -2.4], [-4.6, -8.4, 1], [-0.6, -3], [2.4, -8.6, 1], [5.6, -2.6], [9.6, -6.6, 1], [11.6, 2, 1], [0, 4]] : [[-11.8, 1.4, 1], [-13, -6.8, 1], [-8.6, -2.6], [-6, -8.6, 1], [-2.8, -3], [0, -10, 1], [2.8, -3], [6, -8.6, 1], [8.6, -2.6], [13, -6.8, 1], [11.8, 1.4, 1], [0, 4]], gold, { n: 3 }); K.on(id, side ? [[-11, 0.4], [0, 2.6], [11.6, 0.4]] : [[-12, 0], [0, 2.4], [12, 0]], 0.9, ram('#c8862a')); for (const [x, y] of side ? [[-11.6, -7], [-4.6, -9], [2.4, -9.2], [9.6, -7.2]] : [[-13, -7.4], [-6, -9.2], [0, -10.6], [6, -9.2], [13, -7.4]]) K.ball(x, y, 1.1, null, gold, { ol: 'soft', cast: false }); if (!back) { K.ball(side ? -6 : 0, side ? 0.6 : 0.2, 1.9, 1.7, ram('#d8344a')); for (const x of side ? [2] : [-6.4, 6.4]) K.ball(x, side ? 1.6 : -0.6, 1.2, 1.1, ram('#4a90e0'), { cast: false }); } },
  tiara: (cv, K0, side, back, o) => { const F = K0.F, t = o.tilt || 0, c = F([t * 9, -7 + Math.abs(t) * 3]), K = kit(cv, at(c[0], c[1], (F.rot || 0) + t, F.s)); K.limb(curve(side ? [[-9.6, 1.4], [0, -2.4], [10, 1]] : [[-11.6, 1.8], [0, -2.4], [11.6, 1.8]], 5), 1.2, gold); if (!back) { const x = side ? -5 : 0; K.poly([[x - 5, -1.4, 1], [x - 2.4, -4.6], [x, -8.6, 1], [x + 2.4, -4.6], [x + 5, -1.4, 1], [x, 0]], gold, { n: 3 }); K.ball(x, -3.6, 1.6, 1.9, ram('#ff9a3a')); } },
  flower: (cv, K, side, back) => { for (const [x, y, c] of side ? [[-7, -9.6, '#ff8aa8'], [-1, -11.6, '#ffffff'], [5, -11.4, '#f8d048'], [10, -8, '#8ab8ff']] : [[-10, -7, '#ff8aa8'], [-5, -10.6, '#ffffff'], [0.6, -11.8, '#f8d048'], [6, -10.4, '#ff8aa8'], [10.6, -6.6, '#8ab8ff']]) { for (let i = 0; i < 5; i++) K.ball(x + Math.cos(i * 1.257) * 1.7, y + Math.sin(i * 1.257) * 1.7, 1.3, null, ram(c, 0.1), { ol: 'soft', cast: false }); K.dot(x, y, 0.8, 0.8, c === '#f8d048' ? '#fff8d8' : '#f0a830'); } void back; },
};

// ───── からだ（足もと 0、くび −25）─────
export function folk(cv, B, H, dir, f, mood, o, bust) {
  const side = dir === 'left', back = dir === 'up', K = kit(cv, B), w = f ? 1 : -1, b = f ? 0.7 : 0, q = o.w || 1, top = ram(o.top), low = ram(o.low || '#6a5a4a'), trim = o.trim ? ram(o.trim) : gold, skin = SK[o.skin || 0], slv = o.slv ? ram(o.slv) : top, y = (v) => v + b * Math.min(1, -v / 24), kind = o.kind || 'pants';
  if (!bust) for (const d of [1, -1]) { // 足
    const x = side ? d * w * 3 : d * 3.5 * q, up = side ? 0 : Math.max(0, d * w) * 1.4; if (kind === 'pants') K.limb([[x * 0.7, -12], [x, -4 - up]], [2.9, 2.3], low); else K.limb([[x * 0.7, -7], [x, -3 - up]], 1.7, skin);
    K.lump([[x - (side ? 4 : 2.9), 0 - up], [x - (side ? 3.8 : 2.6), -2.4 - up], [x, -3.8 - up], [x + 2.6, -3 - up], [x + 2.9, 0 - up]], o.shoe ? ram(o.shoe) : LEATHER, { k: 3 });
  }
  const arm = (d, h, m = slv) => { const sx = side ? 0.4 : d * 5.4 * q, sy = y(-22.4), e = [(sx + h[0]) / 2 + (side ? 1.6 : d * 2.4), (sy + h[1]) / 2 + (h[1] < -22 ? -0.4 : 1.8)]; K.limb(curve([[sx, sy], e, h], 4), [2.7, 2.6, 2.4, 2.2, 2.1, 2, 1.9, 1.9, 1.8], m); K.ball(h[0], h[1], 1.9, null, skin); };
  const P = o.pose || 'side', bob = f ? -1 : 0.4, it = o.item, put = (x, yy, rot = 0) => it && ITEM[it](cv, kit(cv, at(...B([x, yy]), (B.rot || 0) + rot, B.s)), f);
  // 手の いち: [右（絵の 左）, 左]
  const hands = side ? { side: [[-7.4, -14.4 + bob]], hold: [[-8.6, -15 + b]], up1: [[o.kid ? -19 : -13, -21 + bob]], up2: [[o.kid ? -19 : -12, -26 + bob]], clap: [[-7, -18 + bob]] }[P] : { side: [[-8.6 * q, -13], [8.8 * q, -14 + bob]], hold: [[-5.4, -14 + b], [5.4, -14 + b]], up1: [[-8.6 * q, -13], o.kid ? [18.5, -28 + bob * 1.6] : [11 * q, -27 + bob * 1.6]], up2: (o.kid ? [-19, 19] : [-11.6 * q, 11.6 * q]).map((x, i) => [x, -28 + bob * (i ? -1.6 : 1.6)]), clap: [[-1.8 - (f ? 1.4 : 0), -18], [1.8 + (f ? 1.4 : 0), -18]], bust: [[-9.8 * q, -6], [9.8 * q, -6]] }[P];
  const behind = back || (side && false); if (behind) { hands.forEach((h, i) => arm(i ? -1 : 1, [-h[0], h[1]])); if (it && (P === 'up1' || P === 'up2' || ['lantern', 'flag'].includes(it))) put(-hands[hands.length - 1][0], hands[hands.length - 1][1]); }
  if (P === 'bust') hands.forEach((h, i) => arm(i ? 1 : -1, h));
  if (side && hands.length) arm(1, P === 'up2' || P === 'hold' || P === 'clap' ? [hands[0][0] + 1.4, hands[0][1] - 0.8] : [3.4 + w * 1.4, -13]);
  if (o.cape && !back) { const k = side ? 0.6 : 1, x = side ? 5 : 0; K.poly([[x - 6 * k, y(-24)], [x - 11 * k + w * 0.4, -12], [x - 12.4 * k + w, -1.6, 1], [x + 12.4 * k + w, -1.6, 1], [x + 11 * k + w * 0.4, -12], [x + 6 * k, y(-24)]], ram(o.cape)); }
  { // 服
    const L = { pants: -9, skirt: -4.6, robe: -2.6 }[kind], hw = { pants: 7, skirt: 9.4, robe: 9 }[kind] * q, k = side ? 0.8 : 1, sw = kind === 'pants' ? 0 : w * 0.5, id = K.poly([[-4.4 * k * q, y(-25)], [-7 * k * q, y(-21.6)], [-6.4 * k * q, y(-15)], [-hw * k + sw, L - 1], [-hw * k * 0.9 + sw, L + 0.8], [0, L + 1.6], [hw * k * 0.9 + sw, L + 0.8], [hw * k + sw, L - 1], [6.4 * k * q, y(-15)], [7 * k * q, y(-21.6)], [4.4 * k * q, y(-25)]], top);
    if (kind !== 'pants') folds(cv, id, [[[-3 * k, -12], [-5 * k, L]], [[2 * k, -12], [3.6 * k, L]]].map((l) => B.all(l)), 0.42 * B.s);
    K.on(id, [[-hw * k + sw, L - 1.2], [0, L + 0.2], [hw * k + sw, L - 1.2]], 0.8, trim);
    if (o.mark === 'wave') K.on(id, Array.from({ length: 13 }, (_, i) => [(-hw + i * hw / 6) * k, L - 3.6 + (i % 2) * 1.2]), 0.42, WHITE); if (o.mark === 'star' || o.mark === 'wheat' || o.mark === 'wind') for (const x of [-4.8, 0, 4.8]) { cv.part({ ol: 'none', clip: id, cast: false }); const c = B([x * k * q, L - 4.2]); if (o.mark === 'star') cv.poly(starPts(c[0], c[1], 1.5 * B.s, 0.45, 0), gold, { n: [-0.2, -0.3] }); else if (o.mark === 'wheat') for (const e of [-1, 0, 1]) dot(cv, c[0] + e * 0.9 * B.s, c[1] - (e ? 0 : 1) * B.s, 0.55 * B.s, 0.9 * B.s, '#ffe08a'); else cv.stroke(curve([[c[0] - 1.8 * B.s, c[1]], [c[0], c[1] - B.s], [c[0] + 1.6 * B.s, c[1]], [c[0] + 0.6 * B.s, c[1] + B.s]], 4), 0.4 * B.s, WHITE, { n: [0, 0] }); }
    if (o.vest && !back) for (const d of side ? [1] : [-1, 1]) K.poly(side ? [[-1.6, y(-24.4)], [4, y(-24)], [5.6, y(-16)], [5.4, -9.4], [0.6, -9]] : [[d * 2, y(-24.6)], [d * 5.6 * q, y(-24)], [d * 7 * q, y(-16)], [d * 6.8 * q, -9.2], [d * 3, -9]], ram(o.vest)); if (o.vest && back) K.poly([[-5.6 * q, y(-24)], [-7 * q, -9.2], [7 * q, -9.2], [5.6 * q, y(-24)]], ram(o.vest));
    if (kind !== 'robe') K.limb(curve([[-6.4 * k * q, y(-14.2)], [0, y(-13.4)], [6.4 * k * q, y(-14.2)]], 4), 1.1, o.belt ? ram(o.belt) : LEATHER);
    if (o.apron) { const a = ram(o.apron); if (back) { for (const d of [-1, 1]) lock(cv, B([0, y(-14)]), B([d * 3.4, y(-16)]), B([d * 5, y(-13)]), 1.7 * B.s, a, { ol: 'line', tip: 0.5, root: false }); } else { const id2 = K.poly(side ? [[-5.4 * q, y(-20)], [-1, y(-20)], [0.4, y(-14)], [1.6, L + 0.4], [-7.4 * q, L + 0.4], [-6 * q, y(-14)]] : [[-3.6 * q, y(-21)], [3.6 * q, y(-21)], [5 * q, y(-14)], [6.4 * q, L + 0.6], [0, L + 1.4], [-6.4 * q, L + 0.6], [-5 * q, y(-14)]], a, { n: 3 }); K.on(id2, side ? [[-7, L - 0.8], [1.4, L - 0.8]] : [[-6.4 * q, L - 0.6], [0, L + 0.2], [6.4 * q, L - 0.6]], 0.5, trim); if (bust) for (const d of [-1, 1]) K.limb([[d * 3.4 * q, y(-20.6)], [d * 4 * q, y(-24.4)]], 0.8, a); } }
    if (o.scarf) { K.limb(curve([[-5 * k * q, y(-24.6)], [0, y(-23)], [5 * k * q, y(-24.6)]], 4), 1.9, ram(o.scarf)); if (!back || o.long) lock(cv, B([side ? 3 : 4, y(-24)]), B([side ? 7 : 7, y(-21)]), B([(side ? 10 : 8.4) + w * 0.7, y(-15)]), 1.9 * B.s, ram(o.scarf), { ol: 'line', tip: 0.6 }); } else if (!back) K.limb(curve([[-4 * k * q, y(-24.8)], [0, y(-23.4)], [4 * k * q, y(-24.8)]], 4), 0.8, trim);
  }
  if (o.cape && back) { // 裏返しの マント: ぬい目と しるしの 布が 外に 見える
    const id = K.poly([[-6, y(-25)], [-9.4, -14], [-11.6 + w, -1.4, 1], [11.6 + w, -1.4, 1], [9.4, -14], [6, y(-25)]], ram(o.cape)); for (const [p, r] of [[[-9.4, -5], [9.6, -5]], [[-5, -22], [-8.6, -5]], [[5, -22], [8.8, -5]]]) for (let i = 0; i < 7; i++) { const q = (u) => B([p[0] + (r[0] - p[0]) * u, p[1] + (r[1] - p[1]) * u]); cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke([q((i + 0.3) / 7), q((i + 0.8) / 7)], 0.4 * B.s, ram('#8a6a3a')); } K.slab([[-1.8, -20], [1.8, -20], [1.8, -16.4], [-1.8, -16.4]], WHITE, { r: 0.3 }); }
  if (o.cape && !back) { const k = side ? 0.8 : 1; K.limb(curve([[-5 * k, y(-24.4)], [0, y(-22.6)], [5 * k, y(-24.4)]], 4), 1.3, ram(o.cape)); K.slab([[5.4 * k, y(-23.8)], [8 * k, y(-23.2)], [7.6 * k, y(-20)], [5 * k, y(-20.6)]], WHITE, { r: 0.3 }); }
  o.deco?.(cv, K, side, back, w, bust); // 服の 上の かざり（第150回: 恐竜の 足の 靴 など）
  head(cv, H, dir, f, mood, o);
  // まえの 手
  if (!back) {
    if (side) { arm(-1, hands[0]); if (it) put(hands[0][0] - (P === 'hold' ? 1.6 : it === 'flag' ? 9 : 0.6), hands[0][1] - (P === 'hold' ? 1 : 0), P === 'side' ? -0.1 : 0); }
    else if (P === 'hold') { hands.forEach((h, i) => arm(i ? 1 : -1, h)); put(0, -15 + b); for (const h of hands) K.ball(h[0], h[1] + 0.8, 1.7, null, skin); }
    else if (P !== 'bust') { const n = hands.length - 1; hands.forEach((h, i) => { if (i === n && it && !bust) { put(h[0], h[1], P === 'up1' ? 0.1 : 0); } arm(i ? 1 : -1, h); if (i === n && it && bust) put(h[0], h[1]); }); if (it2(o)) { const h = hands[0]; ITEM[o.item2](cv, kit(cv, at(...B([h[0], h[1]]), 0, B.s)), f); K.ball(h[0], h[1], 1.7, null, skin); } }
  }
}
const it2 = (o) => o.item2;

// 祭りの 人。水 … 青・実り … だいだい・明かり … クリーム・風 … うすい 青みどり・谷の 村 … 青と 白
const FOLK = {
  c14b_fair_1: { hair: 'silver', style: 'short', beard: 1, old: 1, skin: 1, hat: 'straw', rib: '#3a78c8', top: '#3a6cb0', low: '#4a5a78', trim: '#e8f4ff', mark: 'wave', pose: 'up1', item: 'mug', w: 1.08, iris: 'blue' },
  c14b_fair_2: { hair: 'navy', style: 'long', fem: 1, kind: 'skirt', top: '#4a9ad8', trim: '#e8f8ff', mark: 'wave', apron: '#f4f8ff', pose: 'hold', item: 'fish', iris: 'blue', hat: 'flower' },
  c14b_fair_3: { hair: 'brown', style: 'short', mus: 1, skin: 1, hat: 'chef', top: '#e08a34', low: '#7a5236', apron: '#fff6e4', trim: '#e0a030', pose: 'hold', item: 'loaves', w: 1.24, iris: 'brown' },
  c14b_fair_4: { kid: 1, hair: 'red', style: 'tails', rib: '#58b848', fem: 1, kind: 'skirt', top: '#f0a040', trim: '#fff0c0', mark: 'wheat', pose: 'up1', item: 'apple', iris: 'green' },
  c14b_fair_5: { hair: 'gold', style: 'braid', rib: '#f08a30', fem: 1, kind: 'robe', top: '#f4e4b0', trim: '#e0a030', mark: 'star', scarf: '#f0b848', pose: 'side', item: 'lantern', iris: 'gold' },
  c14b_fair_6: { hair: 'grey', style: 'bun', rib: '#e0a030', fem: 1, old: 1, glass: 1, kind: 'robe', top: '#e8c888', trim: '#c07a30', scarf: '#c8783c', pose: 'hold', item: 'bowl', b: 0.86, iris: 'brown' },
  c14b_fair_7: { hair: 'silver', style: 'short', hat: 'feather', hatC: '#38a898', top: '#8ad4cc', low: '#4a7a88', trim: '#fff8e0', vest: '#3a9a94', pose: 'up2', scarf: '#f4f0e0', long: 1, iris: 'green' },
  c14b_fair_8: { kid: 1, hair: 'dark', style: 'spiky', top: '#58c0b0', low: '#6a5a8a', trim: '#ffffff', mark: 'wind', scarf: '#f0e070', long: 1, pose: 'up1', item: 'pinwheel', iris: 'green', skin: 1 },
  c14b_fair_9: { hair: 'black', style: 'short', hat: 'band', hatC: '#f4f4fc', skin: 2, top: '#f0ece4', low: '#3e5a82', slv: '#f0ece4', vest: '#4a7ab8', trim: '#4a7ab8', pose: 'hold', item: 'tray', w: 1.12, iris: 'brown' },
  c14b_fair_10: { hair: 'brown', style: 'bun', fem: 1, hat: 'kerchief', hatC: '#e2584a', kind: 'skirt', top: '#5a8ec0', apron: '#fffaf0', trim: '#e2584a', pose: 'up1', item: 'ladle', w: 1.12, iris: 'brown' },
  c14b_fair_11: { kid: 1, hair: 'black', style: 'bob', fem: 1, hat: 'flower', kind: 'skirt', top: '#e87a94', trim: '#ffffff', apron: '#fff4f0', pose: 'up2', item: 'flag', iris: 'brown' },
  c14b_fair_12: { hair: 'dark', style: 'curly', skin: 2, mus: 1, top: '#b04a7a', low: '#4a3a5a', trim: '#f4c848', vest: '#5a3a7a', pose: 'up1', item: 'tamb', iris: 'gold', scarf: '#f4c848' },
};
// 色ちがい（かみ・服・持ち物）: 名前の うしろに b・c（c14b_fair_3b・c14b_fair_3c）。12人 × 3 ＝ 36人に 見える
const ALT = {
  1: [{ hair: 'grey', rib: '#e0a030', top: '#7a5a3a', trim: '#f4e0b0', low: '#4a4038', mark: 'wheat', item: 'fish', pose: 'hold', skin: 0 }, { hair: 'silver', hat: 'band', hatC: '#f0ece0', top: '#3a8a7a', trim: '#e8fff4', mark: 'wind', item: 'bun', skin: 2 }],
  2: [{ hair: 'red', style: 'braid', rib: '#4a90d8', top: '#e08a34', trim: '#fff0c0', mark: 'wheat', apron: '#fff6e0', item: 'loaves', hat: null, iris: 'green' }, { hair: 'gold', style: 'bob', top: '#5ab8a8', trim: '#ffffff', mark: 'wind', apron: '#f4fff8', item: 'bowl', hat: 'kerchief', hatC: '#f0b040', iris: 'blue' }],
  3: [{ hair: 'black', hat: 'kerchief', hatC: '#4a7ab8', top: '#4a7ab8', trim: '#e8f4ff', apron: '#f0f6ff', item: 'fish', mus: 0, beard: 1, skin: 2 }, { hair: 'red', hat: 'cap', hatC: '#7a9a3a', top: '#8aa84a', trim: '#fff0c0', apron: '#e8d8b0', item: 'tray', skin: 0 }],
  4: [{ hair: 'black', style: 'bob', top: '#4a9ad8', trim: '#e8f8ff', mark: 'wave', item: 'pinwheel', iris: 'brown' }, { hair: 'gold', style: 'tails', rib: '#e2584a', top: '#d86a8a', trim: '#ffe8f0', mark: 'star', item: 'bun', iris: 'blue' }],
  5: [{ hair: 'dark', style: 'long', top: '#e0a84a', trim: '#fff0c0', mark: 'wheat', scarf: '#b8543a', item: 'apple', pose: 'up1', iris: 'brown', skin: 1 }, { hair: 'silver', style: 'bun', rib: '#4ab0a0', top: '#a8dcd4', trim: '#ffffff', mark: 'wind', scarf: '#4a9a94', item: 'flag', pose: 'up1', iris: 'grey' }],
  6: [{ hair: 'silver', rib: '#4a7ab8', top: '#7a9ac8', trim: '#e8f4ff', scarf: '#3a5a8a', item: 'mug', pose: 'side', glass: 0, hat: 'kerchief', hatC: '#5a7ab0' }, { hair: 'grey', rib: '#c84a5a', top: '#8a6a9a', trim: '#f0d8f0', scarf: '#5a4070', item: 'apple', pose: 'side' }],
  7: [{ hair: 'brown', hatC: '#c8783a', top: '#f0c060', low: '#6a4a30', vest: '#a85a2a', trim: '#fff0c0', scarf: '#e8f0d0', iris: 'brown', skin: 1 }, { hair: 'gold', hatC: '#4a62b0', top: '#90b0e8', low: '#3a4468', vest: '#4a62b0', trim: '#fff4d0', scarf: '#f0d060', iris: 'blue' }],
  8: [{ hair: 'red', style: 'short', top: '#e8a040', trim: '#fff0c0', mark: 'wheat', low: '#6a4a30', scarf: '#d84a3a', item: 'flag', skin: 0 }, { hair: 'black', style: 'curly', top: '#5a8ad8', trim: '#e8f8ff', mark: 'wave', low: '#4a4a68', scarf: '#ffffff', item: 'apple', skin: 2, iris: 'brown' }],
  9: [{ hair: 'gold', hatC: '#e0903a', skin: 0, top: '#fff0d8', slv: '#fff0d8', vest: '#c87a34', trim: '#c87a34', low: '#6a5040', item: 'loaves', iris: 'blue' }, { hair: 'brown', hatC: '#4aa890', skin: 1, top: '#e8f4ec', slv: '#e8f4ec', vest: '#4a9a80', trim: '#4a9a80', low: '#4a5a58', item: 'bowl', iris: 'green' }],
  10: [{ hair: 'black', hatC: '#4a90d0', top: '#d8784a', trim: '#4a90d0', apron: '#fff4e0', item: 'mug', skin: 2 }, { hair: 'red', hatC: '#6aa84a', top: '#a87ab8', trim: '#6aa84a', apron: '#fbf4ff', item: 'apple', style: 'tails', rib: '#6aa84a' }],
  11: [{ hair: 'red', style: 'tails', rib: '#f0d050', hat: null, top: '#6ab870', trim: '#ffffff', apron: '#f6fff0', item: 'flag', iris: 'green' }, { hair: 'gold', style: 'bob', top: '#8a80d0', trim: '#ffffff', apron: '#f8f6ff', item: 'apple', iris: 'blue' }],
  12: [{ hair: 'red', skin: 1, top: '#4a8a5a', low: '#5a4a34', trim: '#f4e0a0', vest: '#c89a3a', scarf: '#e86a3a', item: 'mug', iris: 'green' }, { hair: 'black', skin: 0, style: 'short', top: '#4a6ab0', low: '#3a3a50', trim: '#f0f4ff', vest: '#8a3a4a', scarf: '#f0f4ff', iris: 'blue' }],
};
for (const [n, l] of Object.entries(ALT)) l.forEach((o, i) => { FOLK[`c14b_fair_${n}${'bc'[i]}`] = { ...FOLK[`c14b_fair_${n}`], ...o }; });
const KINGS = { // 5〜7さい。服の 色は 今の 王と おなじ
  c14b_king_water: { kid: 1, hair: 'navy', style: 'short', skin: 1, kind: 'robe', top: '#2a5a9a', trim: '#f2c14e', mark: 'wave', pose: 'hold', item: 'boat', iris: 'blue', kuse: 'ne' },
  c14b_king_bread: { kid: 1, hair: 'brown', style: 'short', skin: 1, kind: 'robe', top: '#d8782a', trim: '#f2c14e', mark: 'wheat', pose: 'hold', item: 'bun', w: 1.16, iris: 'brown', kuse: 'pan' },
  c14b_king_lamp: { kid: 1, hair: '#f0d070', style: 'long', fem: 1, kind: 'robe', top: '#f4e6a8', trim: '#ffd040', mark: 'star', pose: 'hold', item: 'star', iris: 'gold' },
  c14b_king_wind: { kid: 1, hair: '#e8e8f0', style: 'spiky', kind: 'robe', top: '#4a8ac8', trim: '#f4f0e0', mark: 'wind', cape: '#e8d8a8', pose: 'up1', item: 'bird', iris: 'grey' },
};
const small = new Set(Object.keys(KINGS));
const dims = (id, o) => { const b = small.has(id) ? 0.6 : o.kid ? 0.68 : o.b || 0.96, hs = small.has(id) ? 0.84 : o.kid ? 0.86 : 0.84; return [b, hs]; };
const folkArt = (id, o) => { const [b, hs] = dims(id, o); return {
  size: [o.pose === 'up2' || o.pose === 'up1' || o.item === 'tray' || o.item === 'lantern' || o.item === 'loaves' ? 28 : 22, o.kid ? 23 : 30], mood: small.has(id) ? '' : 'warau',
  paint: (cv, dir, f, m) => folk(cv, at(0, 0, 0, b), at(dir === 'left' ? -0.8 : 0, -25 * b - 7.6 * hs + (f ? 0.7 : 0), 0, hs), dir, f, m, o),
  bust: (cv, m) => { const k = o.kid ? 2.36 : o.hat === 'chef' ? 1.84 : o.hat ? 2 : 2.2, B = o.kid ? 2 : 2.2; folk(cv, at(0, 25 * B - 21, 0, B), at(0, -21 - 7.6 * k * 1.02, m === 'warau' ? -0.04 : m === 'sabishii' ? 0.05 : 0, k), 'down', 0, m, { ...o, pose: 'bust', item: null }, true); },
}; };

// ───── ドン・ガリガン: なべの かぶと（持ち手が つのに 見える）・太い まゆ・もじゃもじゃの ひげ。目は まるくて やさしい。むねの つぎはぎは 自分で ぬった
export const GI = { iron: soft(['#2c3244', '#444c62', '#636d86', '#8a94ac', '#bcc6d8', '#f0f6ff'], '#161a28'), rust: soft(['#4a3a3c', '#6c5450', '#8a7068', '#ac968a', '#d0c0b4', '#f8f0e8'], '#2a1e20'), red: ram('#a8442e'), green: ram('#5c7a3c'), knit: ram('#8a6a9a'), pants: ram('#4a4460'), beard: ram('#4c2c22'), white: soft(['#9c9cb2', '#c4c4d4', '#e6e6f0', '#fafaff', '#ffffff', '#ffffff'], '#4c4a64', [-0.5, -0.18, 0.16, 0.5, 0.84]), skin: soft(['#a45e44', '#c8825e', '#e6a880', '#f6c8a2', '#ffe2c8', '#fff4e6'], '#54281c', [-0.5, -0.18, 0.16, 0.54, 0.88]), nose: soft(['#b45a48', '#d47e66', '#ee9c84', '#fcbca6', '#ffdccc', '#fff0e8'], '#5c2a20'), wood: WOOD, leather: LEATHER, china: CHINA, paper: WHITE };
export { kit, ram };
// あたま: H の まん中が 顔の まん中。はばは ±17。o: old・mood・look・open（口）・shut・ouch・brow
export function giantHead(cv, H, side, back, o = {}) {
  const K = kit(cv, H), old = o.old, hr = old ? GI.white : GI.beard, pot = old ? GI.rust : GI.iron, mood = o.mood || '', tex = (id) => { if (H.s > 0.9) texture(cv, id, 'fur', 0.2, { s: 3 / H.s }); return id; };
  // うしろの かみ
  tex(K.poly(side ? [[-2, -10], [10, -12], [16, -4], [18, 6, 1], [14, 5], [13, 11, 1], [8, 8], [2, 10]] : [[-14, -10], [14, -10], [18, 0], [19.6, 8, 1], [15, 7], [14, 13, 1], [8, 10], [-8, 10], [-14, 13, 1], [-15, 7], [-19.6, 8, 1], [-18, 0]], hr));
  if (!back) {
    for (const d of side ? [1] : [-1, 1]) K.ball(side ? 5 : d * 15.4, 1.4, 2.8, 3.6, GI.skin);
    { const c = H([-3, -1]); cv.part({ ol: 'line', cast: true }); cv.poly(shape(H.all(side ? [[-12, -8], [-13.4, 0], [-13, 8], [-8, 14], [2, 13], [8, 4], [7, -9]] : mirror([[0, -11], [10, -10], [14.4, -2], [14.4, 7], [9, 14], [0, 16]])), 4), GI.skin, { n: 'sphere', sph: [c[0], c[1], 18 * H.s, 17 * H.s] }); }
    for (const d of side ? [-1] : [-1, 1]) blush(cv, ...H([side ? -7 : d * 9.6, 5]), 3.2 * H.s, 2 * H.s, '#ff7a70', mood === 'warau' ? 0.8 : 0.5);
    // 目: 小さくて まるい、やさしい 目
    for (const d of side ? [-1] : [-1, 1]) {
      const X = side ? -8 : d * 6.6, p = H([X, -0.4]), big = mood === 'odoroku' ? 1.3 : 1, w = 5.2 * H.s * big, h = 5.4 * H.s * big, z = Math.max(3, Math.round(3.6 * H.s));
      if (o.ouch) ink(cv, H.all([[X + d * 2.4, -2.2], [X - d * 2, -0.2], [X + d * 2.4, 1.8]]), LINE, z + 1);
      else if (o.shut) ink(cv, curve([[p[0] - w * 0.52, p[1]], [p[0], p[1] + h * 0.34], [p[0] + w * 0.52, p[1]]], 6), LINE, z + 1);
      else if (mood === 'warau') ink(cv, curve([[p[0] - w * 0.52, p[1] + h * 0.18], [p[0], p[1] - h * 0.3], [p[0] + w * 0.52, p[1] + h * 0.18]], 6), LINE, z + 1);
      else {
        const lk = o.look || [side ? -0.5 : 0, 0.1]; cv.part({ ol: 'line', cast: false }); cv.ell(p[0], p[1], w * 0.5, h * 0.5, WHITE); cv.part({ ol: 'none', cast: false }); const q = [p[0] + lk[0] * w * 0.16, p[1] + lk[1] * h * 0.16];
        dot(cv, q[0], q[1], w * 0.36, h * 0.4, '#4a2a1c'); dot(cv, q[0], q[1] + h * 0.12, w * 0.25, h * 0.2, '#a8683c'); dot(cv, q[0], q[1], w * 0.17, h * 0.2, '#1c0e0c'); dot(cv, q[0] - w * 0.14, q[1] - h * 0.16, w * 0.13, h * 0.13, '#ffffff'); dot(cv, q[0] + w * 0.14, q[1] + h * 0.16, w * 0.06, h * 0.06, '#ffffff');
        if (mood === 'sabishii' || mood === 'gaman') { cv.part({ ol: 'none', cast: false }); dot(cv, p[0], p[1] + h * 0.36, w * 0.34, h * 0.1, '#bfe8ff'); dot(cv, p[0] + d * w * 0.5, p[1] + h * 0.56, w * 0.15, h * 0.18, '#8ad4ff'); }
      }
      if (old && H.s > 0.6) for (const k of [0, 1.6]) ink(cv, curve(H.all([[X + (side ? 3.4 : d * 3.6), 0.4 + k], [X + (side ? 5.6 : d * 5.6), -0.4 + k * 1.6]]), 3), '#c07a5c', Math.max(2, z - 1));
    }
    // ひげ（口は ひげの 中）
    { const l = old ? 30 : 23, id = K.poly(side ? [[-13.6, 6, 1], [-16, 11], [-14, l - 5, 1], [-10, l - 4], [-6, l, 1], [-2, l - 5], [4, l - 4, 1], [6, 12], [9, 2, 1], [4, 5], [-2, 7], [-7, 5]] : [[-14.6, 0, 1], [-17.4, 7], [-15.4, l - 9, 1], [-11.6, l - 7], [-9, l - 1, 1], [-4.4, l - 4], [0, l + 2, 1], [4.4, l - 4], [9, l - 1, 1], [11.6, l - 7], [15.4, l - 9, 1], [17.4, 7], [14.6, 0, 1], [11, 6], [5, 7.6], [0, 6], [-5, 7.6], [-11, 6]], hr); tex(id);
      for (const x of side ? [-9, -3, 2] : [-9, -4, 0, 4, 9]) cv.crease(curve(H.all([[x * 0.8, 13], [x, 17], [x * 0.9, l - 4]]), 4), 0.5 * H.s, -0.26, { parts: [id] });
      if (old && !side) for (const y of [22, 25]) K.on(id, [[-3, y], [3, y]], 0.8, GI.red);
      const mx = side ? -9 : 0, op = o.open || 0;
      if (op || mood === 'warau' || mood === 'odoroku') { cv.part({ ol: 'line', cast: false }); const mw = mood === 'odoroku' ? 2.4 : 4.4, mh = mood === 'odoroku' ? 4.4 : 3.6 + op * 3; cv.poly(shape(H.all([[mx - mw, 9.6], [mx, 10.2], [mx + mw, 9.6], [mx + mw * 0.6, 9.6 + mh * 0.8], [mx, 9.6 + mh], [mx - mw * 0.6, 9.6 + mh * 0.8]]), 4), M6(['#3a1018', '#5a1c28', '#84303e', '#b04c58', '#e08088', '#ffc0c0'], '#260810'), { n: [0, 0.1] }); if (op > 0.4) { cv.part({ ol: 'none', cast: false }); cv.ell(...H([mx, 9 + mh * 0.92]), mw * 0.5 * H.s, mh * 0.24 * H.s, ram('#f08a8a')); } }
      else ink(cv, curve(H.all(mood === 'sabishii' ? [[mx - 3, 11.6], [mx, 10.4], [mx + 3, 11.6]] : mood === 'gaman' ? [[mx - 3.4, 11.4], [mx - 1.6, 10.4], [mx, 11], [mx + 1.6, 10.4], [mx + 3.4, 11.4]] : [[mx - 3.2, 10.4], [mx, 11.8], [mx + 3.2, 10.4]]), 5), old ? '#8a4a44' : '#2a1210', Math.max(4, Math.round(4 * H.s)));
      for (const d of side ? [1] : [-1, 1]) lock(cv, H([side ? -11 : d * 0.6, 6.6]), H([side ? -5 : d * 7, 5]), H([side ? 1 : d * 13, 9.6]), 3 * H.s, hr, { ol: 'line', tip: 0.1, cast: true }); }
    K.ball(side ? -13.4 : 0, 3.6, side ? 3.8 : 4.6, 3.7, GI.nose); K.dot(side ? -14.4 : -1.4, 2.2, 1.1, 0.8, '#ffeee6');
    // まゆ（こわそうな V の 形。やさしい 気もちの 時は さがる）
    const v = mood === 'sabishii' || mood === 'gaman' ? -2.4 : mood === 'odoroku' || mood === 'warau' ? -0.6 : old ? -0.8 : o.brow ?? 2, up = mood === 'odoroku' ? 2.4 : 0;
    for (const d of side ? [1] : [-1, 1]) { const x0 = side ? -12 : d * 1.8, x1 = side ? -2 : d * (old ? 14 : 12.6), m = (x0 + x1) / 2; tex(K.poly([[x0, -6.4 + v - up, 1], [m, -9.4 + v * 0.3 - up], [x1, -7.4 - v * 0.8 - up + (old ? 2.4 : 0), 1], [x1 - (side ? 0.6 : d * 1.8), -4.4 - v * 0.7 - up + (old ? 2.6 : 0), 1], [m, -5.4 + v * 0.3 - up], [x0 + (side ? 0.4 : d * 0.6), -3 + v - up, 1]], hr, { n: 3 })); }
  }
  // なべの かぶと（まゆが 見える ように あさく）
  capPot(cv, at(...H([0, -3.6]), H.rot || 0, H.s), side, old, pot);
}
function capPot(cv, H, side, old, pot) {
  const K = kit(cv, H);
  for (const d of side ? [1] : [-1, 1]) { const c = curve(H.all(side ? [[6, -13], [15, -15], [17, -20], [13, -22], [7, -19]] : [[d * 14, -13], [d * 23, -14], [d * 26, -20.4], [d * 22, -24], [d * 14.6, -20]]), 5); cv.part({ ol: 'line', cast: true }); cv.stroke(c, 2 * H.s, pot); }
  { const id = K.poly(side ? [[-15.4, -9, 1], [-15, -20], [-11, -27.4], [0, -30], [10, -27], [14, -19], [15.4, -9, 1], [0, -6.4]] : [[-17.6, -9.4, 1], [-17, -20], [-13, -27.6], [0, -30.4], [13, -27.6], [17, -20], [17.6, -9.4, 1], [0, -5.8]], pot);
    cv.crease(curve(H.all(side ? [[-12, -24.4], [0, -26.6], [11, -24]] : [[-15, -24], [0, -26.4], [15, -24]]), 4), 0.5 * H.s, -0.3, { parts: [id] });
    { const P = curve(H.all(side ? [[-11, -21], [-10.6, -15]] : [[-12.4, -22.4], [-12.8, -14]]), 4); cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke(P, P.map((_, i) => 1.5 * H.s * Math.sin((i + 0.6) / P.length * Math.PI)), ram('#eef6ff'), { n: [-0.4, -0.5] }); }
    if (old) for (const [x, y, r] of [[6, -14, 3], [-4, -20, 2.4], [11, -21, 2]]) { cv.part({ ol: 'none', clip: id, cast: false }); dot(cv, ...H([x, y]), r * H.s, r * 0.7 * H.s, '#a8603c'); dot(cv, ...H([x + 0.6, y + 0.4]), r * 0.6 * H.s, r * 0.4 * H.s, '#c87c4c'); } else crack(cv, id, H.all([[6, -18], [9, -16], [8, -13.4]]), 0.4 * H.s, 0.4);
    K.limb(curve(side ? [[-16, -9.4], [0, -6.8], [16, -9.4]] : [[-18.4, -9.8], [0, -6.2], [18.4, -9.8]], 5), 2, pot); for (const d of side ? [1] : [-1, 1]) K.ball(side ? 7 : d * 14.4, side ? -13 : -14, 1.5, null, gold, { cast: false }); K.ball(0, -30.4, 2.6, 2.1, pot); }
}
// 大皿（四つの 国の 色の ふち）
export function bigPlate(cv, T0, r, k = 1) { // k … よこの ちぢみ（ななめから 見た お皿）
  const s = T0.s, T = (p) => T0([p[0] * k, p[1]]), id = ball(cv, T([0, 0]), r * s * k, r * s, CHINA, { bulge: 0.5, rot: T0.rot || 0 }); T.all = (l) => l.map(T); const ring = (a, m, w) => { cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke(Array.from({ length: 41 }, (_, i) => T([Math.cos(i / 40 * 6.2832) * a, Math.sin(i / 40 * 6.2832) * a])), w * s, m, { n: [-0.1, -0.2] }); };
  ring(r * 0.9, ram('#4a7ed0'), r * 0.03); ring(r * 0.68, ram('#c8d4ea'), r * 0.02);
  for (let i = 0; i < 20; i++) { const a = i * 0.31416; cv.part({ ol: 'none', clip: id, cast: false }); dot(cv, ...T([Math.cos(a) * r * 0.79, Math.sin(a) * r * 0.79]), r * 0.06 * s * Math.max(0.6, k), r * 0.06 * s, ['#4a9ae0', '#e8a030', '#f0ce40', '#50c4a0'][i % 4]); }
  const P = curve(T.all([[-r * 0.5, -r * 0.1], [-r * 0.4, -r * 0.36], [-r * 0.1, -r * 0.52]]), 5); cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke(P, P.map((_, i) => r * 0.045 * s * Math.sin((i + 0.6) / P.length * Math.PI)), WHITE, { n: [-0.4, -0.5] });
  return id;
}
// つぎあて
export const patch = (cv, v, T, c) => { cv.part({ ol: 'soft', clip: v, cast: false }); cv.poly(shape(T.all([[-3.4, -3], [3.4, -3], [3.2, 3], [-3.2, 3]]), 2), ram(c), { n: [-0.1, -0.2] }); for (const k of [-2, 0.4, 2.6]) for (const e of [-3.2, 3.2]) ink(cv, T.all([[k - 0.4, e - 0.8], [k - 0.4, e + 0.8]]), '#fff4dc', Math.max(3, Math.round(3.4 * T.s))); };
function giant(cv, dir, f, mood, o) {
  const side = dir === 'left', back = dir === 'up', old = o.old, B = at(0, 0, 0, 1), K = kit(cv, B), w = f ? 1 : -1, b = f ? 1 : 0, y = (v) => v + b * Math.min(1, -v / 40), lean = old && side ? -5 : 0, top = old ? GI.knit : GI.red, HY = old ? -52 : -58;
  if (o.sara && !back) side ? bigPlate(cv, at(15, y(-42), 0.12, 1), 28, 0.42) : bigPlate(cv, at(0, y(-44), 0, 1), 27.6);
  for (const d of [1, -1]) { const x = side ? d * w * 5 : d * 8.4, up = side ? 0 : Math.max(0, d * w) * 2; K.limb([[x * 0.8, -20], [x, -7 - up]], [6.4, 5], GI.pants); K.lump([[x - (side ? 9 : 6.6), -up], [x - (side ? 8.6 : 6), -5 - up], [x - 1, -8.4 - up], [x + 5.6, -6.6 - up], [x + 6.4, -up]], LEATHER, { k: 4 }); K.on(cv.cur, [[x - 6, -6 - up], [x + 6, -6 - up]], 0.8, GI.white); }
  const arm = (d, h) => { const sx = side ? 1 : d * 13; K.limb(curve([[sx, y(-42)], [side ? h[0] * 0.5 + 6 : d * 19.4, y(-33)], h], 4), [7, 7, 6.6, 6, 5.4, 5, 4.8, 4.6, 4.4], top); K.limb([[(h[0] * 3 + (side ? 2 : d * 19)) / 4, (h[1] * 3 - 33) / 4], h], [4.2, 3.8], GI.skin, { cast: false }); K.ball(h[0], h[1] + 1.4, 4.8, 4.6, GI.skin); for (const k of [-1.4, 1.2]) cv.crease(B.all([[h[0] + k, h[1] + 2.4], [h[0] + k, h[1] + 5]]), 0.4, -0.3, { parts: [cv.cur] }); };
  if (side) arm(1, [7 + w * 3, y(-20)]); else if (back) for (const d of [-1, 1]) arm(d, [d * 19 + w * 0.6, y(-19 - d * w)]);
  { const id = K.poly(side ? [[-8 + lean, y(-49)], [-15 + lean, y(-38)], [-17, y(-26)], [-14, -14], [0, -11.6], [12, -14], [13, y(-28)], [10 + lean, y(-44)], [4 + lean, y(-50)]] : [[-9, y(-50)], [-18, y(-44)], [-18.6, y(-32)], [-17.6, -22], [-15.6, -13.4], [0, -11.4], [15.6, -13.4], [17.6, -22], [18.6, y(-32)], [18, y(-44)], [9, y(-50)]], top);
    if (old) for (let i = 0; i < 5; i++) cv.crease(curve(B.all([[-18, y(-42) + i * 6.4], [0, y(-40) + i * 6.4], [18, y(-42) + i * 6.4]]), 4), 0.36, -0.16, { parts: [id] });
    // つぎはぎの チョッキ
    for (const d of side || back ? [0] : [-1, 1]) { const v = K.poly(back ? [[-13, y(-49)], [13, y(-49)], [16.6, y(-32)], [15.4, -14], [0, -12], [-15.4, -14], [-16.6, y(-32)]] : side ? [[-3 + lean, y(-49)], [6 + lean, y(-49)], [12, y(-32)], [12, -14], [-2, -12.4], [-6, y(-30)]] : [[d * 6, y(-50)], [d * 14, y(-48)], [d * 18, y(-32)], [d * 16.4, -13.6], [d * 5.4, -12.4], [d * 8, y(-32)]], GI.green);
      for (const [px, py, c, a] of back ? [[-7, -30, '#d8a040', 0.2], [6, -24, '#5a8ec0', -0.16], [2, -40, '#b85a4a', 0.1]] : side ? [[4, -26, '#d8a040', 0.2]] : d < 0 ? [[-12.6, -24, '#d8a040', 0.14]] : [[12.4, -34, '#5a8ec0', -0.2], [11.4, -19.6, '#b85a4a', 0.1]]) patch(cv, v, at(px, y(py), a, 1), c); }
    if (o.sara && !back) K.limb(curve(side ? [[-6 + lean, y(-49)], [-10, y(-34)], [2, y(-22)]] : [[-13, y(-47)], [0, y(-33)], [15, y(-22)]], 5), 1.4, ram('#d8b878'));
    K.limb(curve(side ? [[-17, y(-21)], [0, -18.4], [13, -21]] : [[-18, -21.6], [0, -18.6], [18, -21.6]], 5), 2.6, LEATHER); if (!back) { const x = side ? -11 : 0, e = side ? 3 : 4; K.slab([[x - e, -22.6], [x + e, -22.6], [x + e, -15.6], [x - e, -15.6]], gold, { r: 1.2, bw: 1.2 }); } }
  const kane = (x, h) => { const T = at(x, 0, 0, 1); limb(cv, T.all([[0, -1], [0, -36]]), [1.8, 1.5], WOOD); ball(cv, T([0, -40.6]), 4.2, 5, WOOD); ball(cv, T([-0.2, -40.4]), 2.7, 3.4, ram('#a87038'), { ol: 'none', cast: false }); K.ball(x, y(h), 4.6, 4.2, GI.skin); for (const k of [-1.4, 1]) cv.crease(B.all([[x - 3.6, y(h) + k], [x + 1, y(h) + k + 0.4]]), 0.4, -0.3, { parts: [cv.cur] }); };
  if (back) giantHead(cv, at(0, y(HY), 0, 0.92), side, back, { old, mood });
  if (o.sara && back) { bigPlate(cv, at(0, y(-38), 0, 1), 27); for (const d of [-1, 1]) K.limb(curve([[d * 13, y(-60)], [d * 9, y(-38)], [d * 13, y(-14)]], 5), 1.3, ram('#d8b878')); }
  if (back) return;
  giantHead(cv, at(side ? -5 + lean : 0, y(HY), 0, 0.92), side, back, { old, mood });
  if (side) { arm(-1, [-10 - w * 2.4, y(-20)]); if (old) kane(-18, -21); return; }
  arm(-1, old ? [-19, y(-24)] : [-18.6 - w * 0.5, y(-20 + w)]); arm(1, [18.6 + w * 0.5, y(-20 - w)]);
  if (old) kane(-22, -22); else { const T = at(11.6, -16, 0.5, 1); limb(cv, T.all([[0, 8], [0, -5]]), 1.2, WOOD); ball(cv, T([0, -8]), 3.2, 4, WOOD, { rot: 0.5 }); } // こしの 木の おさじ
}
function giantBust(cv, mood, o) {
  const old = o.old; if (o.sara) bigPlate(cv, at(0, -30, 0, 1), 39);
  cv.part({ ol: 'line' }); cv.poly(shape([[-14, -30], [-34, -22], [-39, -1], [39, -1], [34, -22], [14, -30]], 5), old ? GI.knit : GI.red, { n: 'sphere' });
  for (const d of [-1, 1]) { const v = cv.part({ ol: 'line', cast: true }); cv.poly(shape([[d * 14, -29], [d * 28, -24], [d * 33, -1], [d * 13, -1], [d * 17, -14]], 4), GI.green, { n: 'sphere' }); patch(cv, v, at(d * 23, -9, d * 0.15, 1.5), d < 0 ? '#d8a040' : '#5a8ec0'); }
  giantHead(cv, at(0, -34.5, mood === 'sabishii' ? 0.04 : 0, 1.26), false, false, { old, mood });
}
// _sara … 大皿を せなかに かついだ すがた（わくは 立ち絵と おなじ）
const GIANTS = { c14b_giant_npc: {}, c14b_giant_old: { old: 1 }, c14b_giant_npc_sara: { sara: 1 }, c14b_giant_old_sara: { old: 1, sara: 1 } };
const giantArt = (o) => ({ size: [58, 48], paint: (cv, dir, f, m) => giant(cv, dir, f, m, o), bust: (cv, m) => giantBust(cv, m, o) });

const WHO = { ...Object.fromEntries(Object.entries({ ...FOLK, ...KINGS }).map(([id, o]) => [id, folkArt(id, o)])), ...Object.fromEntries(Object.entries(GIANTS).map(([id, o]) => [id, giantArt(o)])) };
const IDS = Object.keys(WHO).sort((a, b) => b.length - a.length); // 長い 名前から（_sara が 先）
export function paintC14bSpecial(kind, dir, f) {
  if (!kind.startsWith('c14b_')) return null;
  if (STALK_ACTOR[kind]) return { done: paintStalkActor(new Painter(100, 118), kind) };
  const id = IDS.find((k) => kind === k || kind.startsWith(`${k}_`));
  if (!id) return null;
  const l = kind.slice(id.length + 1).split('_').filter(Boolean), face = l[0] === 'face', mood = (face ? l[1] : l[0]) || '', o = WHO[id];
  if (!C14A_MOODS.includes(mood)) return null;
  if (face) return { done: render([40, 40], 1, (cv) => o.bust(cv, mood)) };
  const p = render(o.size, 1, (cv) => o.paint(cv, dir === 'right' ? 'left' : dir, f % 2, mood || o.mood || '')); return { done: dir === 'right' ? p.flipX() : p };
}
export const C14B_SPECIALS = [...Object.keys(STALK_ACTOR), ...Object.keys(WHO).flatMap((id) => C14A_MOODS.flatMap((m) => [m ? `${id}_${m}` : id, m ? `${id}_face_${m}` : `${id}_face`]))];
void [thicken];
export { folkArt, HAT }; // 第5部の 人（c15a-npc-art.js）も おなじ 作り方
