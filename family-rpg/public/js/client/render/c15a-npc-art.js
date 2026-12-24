// 第5部 第1章 第1幕「大きな足あと」の 人と 大きな 物（第150回）。人の 作り方は 第4部の 祭りの 人（c14b-npc-art.js の folkArt）と おなじ
//   c15_chizu … 地図職人の 見習い チズ（子ども。大きな 巻紙を せおい、ぼうしに ペンを 何本も さす）
//   c15_dondoko_1〜3 … ドンドコ族の 見本（1 長老・2 おどり手・3 子ども）。頭に 大きな 葉や ふわふわの 羽、恐竜の 足の 形の ふみならし靴、まるい 木の ボタン。色ちがいは うしろに b・c（ぜんぶで 9人）
//     ※ 現実の どこかの 人々に 似せない（顔の もよう・羽の かんむり・こしみの・首かざりは つかわない。かみは 花の 色）
//   人は どれも <ID>_odoroku / _warau / _sabishii / _gaman、顔は <ID>_face・<ID>_face_<気もち>
//   c15_leaf … 船より 大きな 葉（まん中に 卵）・c15_leaf_empty（卵なし）/ c15_shadow … 海の 下の 島ほどの かげ（深い 海の 色に あわせた べた塗り）
import { M6, shape, at, curve, dot, ink } from './mon-fine-kit.js';
import { folkArt, HAT, ITEM, ram } from './c14b-npc-art.js';
import { render, C14A_MOODS } from './c14a-npc-art.js';
import { paintC15Buddy, C15_BUDDY_SPECIALS, renderNpc, kit } from './c15-buddy-art.js';
import { Painter } from './pixel.js';

const LINE = '#4a2630';
const HATS = {
  // 長老: 大きな 1まいの 葉を、ずきんの ように かぶる。先は くるんと たれる
  hood15: (cv, K, side, back, o, w) => { const c = o.hatC || '#4aa858', id = K.poly(side ? [[-12.6, -2.6, 1], [-11, -11], [-3, -16.6], [7, -15], [13.6, -7], [15, 3], [12, 9, 1], [8.6, 2], [4, -5], [-5, -6.4]] : back ? [[-14, 2], [-12.6, -9], [-5, -16.4], [5, -16.4], [12.6, -9], [14, 2], [8, 9], [0, 12, 1], [-8, 9]] : [[-15.4, 3, 1], [-13.4, -8], [-6, -16], [0, -17.4], [6, -16], [13.4, -8], [15.4, 3, 1], [10.4, -3], [5, -7], [0, -8], [-5, -7], [-10.4, -3]], ram(c)); for (const x of side ? [-6, 2, 9] : [-9, -4.4, 4.4, 9]) cv.crease(curve(K.F.all([[x * 0.1, -16], [x * 0.7, -12], [x * 1.2, back ? 3 : -5]]), 5), 0.44 * K.s, 0.24, { parts: [id] }); K.on(id, curve([[side ? 1 : 0, -17], [side ? 1 : 0, back ? 10 : -9]], 3), 0.6, ram('#c8ec8c')); const t = side ? 3 : 1; K.limb(curve([[t, -16], [t + 3, -22 + w * 0.4], [t + 9, -21.4], [t + 9.4, -17.4], [t + 6.4, -17]], 5), [1.7, 1.6, 1.4, 1.2, 1.1, 1, 0.9, 0.9, 0.8, 0.8, 0.8, 0.7, 0.7, 0.7, 0.7, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6], ram(c)); if (!back) K.ball(side ? -8 : -9.6, -8, 2, 1.8, ram('#f0a040')); },
  // おどり手: 卵の からの ぼうしと、ふわふわの 大きな 羽 1本
  egg15: (cv, K, side, back, o, w) => { const T = at(...K.F([side ? 5 : 8, -11]), K.F.rot + 0.62 + w * 0.04, K.s), P = curve(T.all([[0, 1], [-0.6, -7], [1.6, -14], [6.4, -17]]), 6); cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => (1.2 + 3 * Math.sin(Math.PI * Math.min(1, i / P.length + 0.08))) * K.s), ram(o.plume)); cv.crease(P.slice(1, -2), 0.5 * K.s, 0.34, { parts: [cv.cur] });
    const id = K.poly(side ? [[-11.6, -5, 1], [-9, -12], [-1, -16.4], [8, -13], [12.4, -4, 1], [9, -6, 1], [6, -3, 1], [2.6, -6, 1], [-1, -4, 1], [-4.4, -7, 1], [-8, -4.4, 1]] : [[-12.4, -3.4, 1], [-10, -11.4], [-4, -16], [0, -16.8], [4, -16], [10, -11.4], [12.4, -3.4, 1], [9, -6.6, 1], [5.6, -3.6, 1], [2, -7, 1], [-1.6, -4, 1], [-5, -7, 1], [-8.6, -4, 1]], ram('#fff2dc')); for (const [x, y, r, c] of side ? [[-4, -11.6, 1.9, 0], [3, -13, 1.6, 1], [7, -8.6, 1.7, 0]] : [[-6, -10.4, 1.9, 0], [0, -13.2, 1.7, 1], [6, -9.6, 1.9, 0]]) K.ball(x, y, r, r * 0.86, ram(o.dots[c]), { ol: 'none', clip: id, cast: false }); void back; },
  // 子ども: まるい 葉を すっぽり
  leafcap15: (cv, K, side, back, o) => { const id = K.poly(side ? [[-12, -4], [-10, -11], [-2, -15.4], [8, -13], [13, -5], [13.6, -1, 1], [6, -4.6], [0, -5.6], [-6, -4.6]] : [[-14.6, -1.6, 1], [-11.8, -10], [-5, -15], [0, -13.6], [5, -15], [11.8, -10], [14.6, -1.6, 1], [7, -5], [0, -6], [-7, -5]], ram(o.hatC || '#5ab850')); for (const x of side ? [-7, 0, 7] : [-8, 0, 8]) cv.crease(curve(K.F.all([[x * 0.2, -14], [x * 0.8, -10], [x * 1.2, -5]]), 4), 0.42 * K.s, 0.26, { parts: [id] }); K.limb(curve([[0, -13.4], [0.6, -17.6], [3.4, -18.4]], 4), 0.9, ram('#8ad05a')); if (!back) K.ball(side ? -4 : -6.6, -8.6, 1.9, 1.7, ram('#e84a3a')); if (!back) for (const [a, b] of [[-0.7, -0.4], [0.6, 0.2]]) K.dot((side ? -4 : -6.6) + a, -8.6 + b, 0.36, 0.36, LINE); },
  // チズ: ひろい つばの ぼうしに ペン
  pens15: (cv, K, side, back, o, w) => { for (const [x, a, c] of side ? [[3, 0.3, '#e8506a'], [6.6, 0.62, '#4a90d8'], [9.4, 0.95, '#f0b040']] : [[5.4, 0.2, '#e8506a'], [8.4, 0.5, '#4a90d8'], [-7.6, -0.4, '#f0b040'], [-4.6, -0.14, '#58b858']]) { const T = at(...K.F([x, -11.4]), K.F.rot + a, K.s); cv.part({ ol: 'line' }); cv.poly(T.all([[-1.1, 1], [-1.1, -7.6], [1.1, -7.6], [1.1, 1]]), ram(c), { n: 'bevel', bw: 0.7 * K.s }); cv.part({ ol: 'line', cast: false }); cv.poly(T.all([[-1.1, -7.6], [0, -10.8], [1.1, -7.6]]), ram('#f4dcb0'), { n: [0, 0] }); dot(cv, ...T([0, -10.2]), 0.5 * K.s, 0.7 * K.s, c); } void w;
    const id = K.ball(0, -7, 15.4, 4.4, ram('#c89458')); K.poly([[-9.4, -7.4], [-9, -12.4], [-5, -15], [5, -15], [9, -12.4], [9.4, -7.4], [0, -5.6]], ram('#dca868')); K.on(cv.cur, [[-9.4, -8.4], [0, -6.8], [9.4, -8.4]], 1.3, ram(o.hatC || '#3a8a94')); cv.crease(curve(K.F.all([[-13, -6], [0, -3.4], [13, -6]]), 5), 0.3 * K.s, -0.2, { parts: [id] }); if (!back) { const c = K.F([side ? -5 : 0, -9.4]); cv.part({ ol: 'line', cast: false }); cv.poly([[c[0], c[1] - 2.4 * K.s], [c[0] + 1.6 * K.s, c[1]], [c[0], c[1] + 2.4 * K.s], [c[0] - 1.6 * K.s, c[1]]], ram('#fff4d8'), { n: 'bevel', bw: K.s }); dot(cv, c[0], c[1] - 1.2 * K.s, 0.5 * K.s, 0.8 * K.s, '#e8506a'); } },
};
Object.assign(HAT, HATS);
Object.assign(ITEM, {
  bongo: (cv, K, f) => { const id = K.poly([[-4.6, -5], [4.6, -5], [3.6, 2.6], [-3.6, 2.6]], ram('#d8783c'), { n: 3 }); for (const x of [-2.6, 0, 2.6]) K.on(id, [[x - 1.2, -4], [x, 2]], 0.4, ram('#fff0d0')); K.ball(0, -5.2, 4.9, 1.8, ram('#fff4dc')); if (f) for (const d of [-1, 1]) ink(cv, K.F.all([[d * 5.6, -7.4], [d * 7.4, -9]]), '#ffd860', 4); },
  fruit15: (cv, K) => { K.limb([[0, 3], [0, -10]], 0.6, ram('#a8703c')); for (const [y, c] of [[-3, '#f0a040'], [-6.4, '#e8506a'], [-9.8, '#8a6ad0']]) K.ball(0, y, 2.3, 2, ram(c)); },
  chart15: (cv, K) => { const id = K.poly([[-6, -4.4], [6, -5], [6.4, 2.6], [-5.6, 3]], ram('#fff0cc'), { n: 3 }); K.on(id, curve([[-4, 0.6], [-1, -2], [1.6, 0.4], [4.6, -2.4]], 4), 0.4, ram('#c86a3a')); K.dot(4.6, -2.4, 0.9, 0.9, '#e8506a'); K.dot(-3, -2.4, 1.1, 0.8, '#5ab0c8'); },
});
// 恐竜の 足の 形の、大きな ふみならし靴（あいさつは 足ぶみ「ドン、ドコ、ドン」）と、まるい 木の ボタン
export const stomp = (shoe, btn) => (cv, K, side, back, w, bust) => { if (!bust) for (const d of [1, -1]) { const x = side ? d * w * 3 : d * 4.4, up = side ? 0 : Math.max(0, d * w) * 1.4; K.poly([[x - 4.4, 0.2 - up], [x - 4.6, -2.8 - up], [x - 1.6, -5.4 - up], [x + 2.4, -5 - up], [x + 4, -2.4 - up], [x + 3.8, 0.2 - up]], ram(shoe)); for (const k of [-3, -0.2, 2.6]) K.ball(x + k, -0.9 - up, 1.2, 1.3, ram('#fff4dc'), { cast: false }); } if (!back) for (const y of [-20.6, -17]) K.ball(side ? -3.4 : 0, y, 1.3, 1.3, ram(btn), { cast: false }); };
const D1 = { hair: 'silver', style: 'short', beard: 1, old: 1, skin: 1, top: '#e88a3c', low: '#5a7a4a', slv: '#f8d890', trim: '#ffe08a', hat: 'hood15', hatC: '#3f9e58', w: 1.22, pose: 'hold', item: 'bongo', iris: 'gold', deco: stomp('#58b0a0', '#a8582c') };
const D2 = { hair: '#e86a58', style: 'tails', rib: '#ffd860', fem: 1, skin: 1, top: '#3ab8a8', low: '#f0a040', slv: '#fff0c8', trim: '#fff4c0', hat: 'egg15', plume: '#ff8ab0', dots: ['#58c0a8', '#ffb040'], pose: 'up2', iris: 'green', deco: stomp('#f08ab0', '#ffffff') };
const D3 = { kid: 1, hair: '#3aa8b8', style: 'spiky', skin: 1, top: '#f8c848', low: '#4a7ac0', trim: '#e8604a', hat: 'leafcap15', hatC: '#5ab850', pose: 'up1', item: 'fruit15', iris: 'brown', deco: stomp('#8ad05a', '#e8604a') };
const ROLL = (cv, F, dir, f) => { // せなかの 大きな 巻紙
  const side = dir === 'left', K = kit(cv, F), y = f ? -0.5 : 0; if (side) { K.poly([[4, -22 + y], [9.6, -24.4 + y], [12, -6 + y], [6.4, -4 + y]], ram('#fff0cc')); K.ball(7, -23.2 + y, 3.1, 1.6, ram('#f4dcae'), { cast: false }); K.tube([[5, -15 + y], [11.4, -16.6 + y]], 0.9, ram('#e8506a'), { cast: false }); return; }
  for (const [a, c] of [[-0.5, '#f8e4b8'], [0.44, '#fff4d8']]) { const Q = K.sub(0, -15 + y, a); Q.poly([[-3.4, -14], [3.4, -14], [3.4, 11], [-3.4, 11]], ram(c), {}, 0); Q.ball(0, -14, 3.4, 1.7, ram('#e8c88e'), { cast: false }); Q.ball(0, -14, 1.5, 0.7, ram('#b8864a'), { ol: 'none', cast: false }); Q.tube([[-3.6, -8], [3.6, -8]], 0.8, ram(a < 0 ? '#3a8a94' : '#e8506a'), { cast: false }); Q.tube([[-3.6, 6], [3.6, 6]], 0.8, ram(a < 0 ? '#3a8a94' : '#e8506a'), { cast: false }); } };
const CHIZU = { kid: 1, hair: 'brown', style: 'bob', top: '#4aa0a8', low: '#7a5a3a', trim: '#fff0c8', scarf: '#f0a040', vest: '#c87a40', hat: 'pens15', pose: 'up1', item: 'chart15', iris: 'green' };
const WHO = { c15_chizu: folkArt('c15_chizu', CHIZU), c15_dondoko_1: folkArt('c15_dondoko_1', D1), c15_dondoko_2: folkArt('c15_dondoko_2', D2), c15_dondoko_3: folkArt('c15_dondoko_3', D3),
  c15_dondoko_1b: folkArt('c15_dondoko_1b', { ...D1, hair: '#d88a4a', beard: 0, mus: 1, old: 0, skin: 2, top: '#8a5ac0', low: '#4a5a8a', hatC: '#e08a3c', item: 'fruit15', pose: 'up1', deco: stomp('#f0a040', '#ffe08a') }), c15_dondoko_1c: folkArt('c15_dondoko_1c', { ...D1, hair: '#e8a0b8', beard: 0, fem: 1, skin: 0, top: '#4a90c8', low: '#7a5a8a', hatC: '#8ac84a', deco: stomp('#e87a90', '#fff0c0') }),
  c15_dondoko_2b: folkArt('c15_dondoko_2b', { ...D2, hair: '#f0b848', style: 'short', fem: 0, skin: 2, top: '#e8604a', low: '#3a8a94', plume: '#58c8d8', dots: ['#ff9aa8', '#8a6ad0'], pose: 'clap', deco: stomp('#5ab850', '#ffd860') }), c15_dondoko_2c: folkArt('c15_dondoko_2c', { ...D2, hair: '#58a868', style: 'bob', skin: 0, top: '#f0a8c0', low: '#8a6ad0', plume: '#ffd860', dots: ['#f0a040', '#58a8e0'], deco: stomp('#8a7ad8', '#ffffff') }),
  c15_dondoko_3b: folkArt('c15_dondoko_3b', { ...D3, hair: '#f08ab0', style: 'tails', rib: '#8ad05a', fem: 1, skin: 0, top: '#6ab8f0', low: '#e87a50', hatC: '#e8a03a', deco: stomp('#ffb0c0', '#fff0c0') }), c15_dondoko_3c: folkArt('c15_dondoko_3c', { ...D3, hair: '#f0a83c', style: 'curly', skin: 2, top: '#e87a90', low: '#4a8a5a', hatC: '#7a6ad0', deco: stomp('#58b8c8', '#ffe08a') }),
};

// ───── 大きな 葉（よこ 96・たて 50ドット。上から 見た 絵）─────
const GL = M6(['#1f5a3c', '#2f7c48', '#4aa454', '#78c662', '#b0e684', '#eafcc0'], '#163e2c'), RIB = M6(['#4a8a40', '#6cb04c', '#98d464', '#c4ee8c', '#ecffc4', '#ffffff'], '#2a5c30'), WET = M6(['#4aa8c8', '#7accdf', '#b0ecf4', '#e4ffff', '#ffffff', '#ffffff'], '#2a7098');
function bigLeaf(K, egg, f) {
  const cv = K.cv, y0 = -23 + (f ? -0.8 : 0), Y = (l) => l.map(([x, y]) => [x, y + y0]);
  K.poly(Y([[-46, 4], [-36, -11], [-18, -18], [6, -20], [28, -15], [42, -6], [48, 1], [42, 9], [26, 18], [4, 23], [-20, 20], [-38, 13]]), M6(['#143e34', '#1c5040', '#28664c', '#3a7e58', '#549a68', '#8ac890'], '#0e2c28'), {}, 6);
  const id = K.poly(Y([[-47, 0], [-36, -14], [-18, -20], [6, -22], [28, -17], [42, -8], [49, -2], [40, 6], [25, 14], [4, 19], [-20, 16], [-38, 9]]), GL, { sph: [-8, y0 - 6, 54, 25] }, 6);
  const mid = curve([[-47, 0], [-20, -1.6], [10, -1], [49, -2]].map(([x, y]) => K.F([x, y + y0])), 8);
  for (let i = 0; i < 8; i++) { const x = -36 + i * 10.4, h = 15 - Math.abs(i - 3.4) * 1.9; for (const d of [-1, 1]) { cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke(curve(K.F.all(Y([[x, -1.2], [x + 4.6, d * h * 0.6 - 1], [x + 10, d * h - 1]])), 5), 0.6 * K.s, RIB); cv.crease(curve(K.F.all(Y([[x + 5, d * 1.4 - 1], [x + 10, d * h * 0.6], [x + 14, d * h * 0.92]])), 5), 0.9 * K.s, -0.2, { parts: [id] }); } }
  cv.part({ ol: 'soft', clip: id, cast: false }); cv.stroke(mid, mid.map((_, i) => (1.9 - i / mid.length * 1.1) * K.s), RIB);
  K.poly(Y([[-47, 1], [-52, 3.4], [-55, 1.6], [-51, -1.6], [-46, -1.6]]), RIB); // くき
  for (const [x, y, r] of [[-27, -9, 2.6], [30, -9, 2], [23, 8, 3], [-24, 9, 2.2], [36, 1, 1.5]]) { K.ball(x, y + y0, r * 1.2, r, WET, { ol: 'soft' }); K.dot(x - r * 0.4, y + y0 - r * 0.4, r * 0.3, r * 0.26, '#ffffff'); }
  if (egg) paintEgg(K, f);
}
function paintEgg(K, f) { const E = K.sub(1, -18 + (f ? -0.8 : 0), 0, 0.92), CR = ram('#fff2dc'), id = (E.ball(0, 0, 11, 3, M6(['#1f5a3c', '#26684a', '#2f7c48', '#3e9050', '#58a85c', '#8ad07a'], '#163e2c'), { ol: 'none' }), E.poly([[-9.6, -8], [-9, -13], [-6.6, -19.4], [-3, -23.6], [0, -25], [3, -23.6], [6.6, -19.4], [9, -13], [9.6, -8], [7.6, -2.4], [3.6, 0.4], [-3.6, 0.4], [-7.6, -2.4]], CR, { sph: [-1, -11, 11.6, 13] })); for (const [x, y, r, c] of [[-4.6, -7, 2.6, '#58c0a8'], [4.4, -5.6, 2, '#f48aa0'], [6, -12, 1.8, '#58c0a8'], [-6, -13.6, 1.8, '#f48aa0'], [0.6, -13.6, 2.6, '#f48aa0'], [2.6, -19, 2.2, '#58c0a8'], [-3, -19.4, 1.6, '#58c0a8']]) E.ball(x, y, r, r * 0.86, ram(c), { ol: 'none', clip: id, cast: false }); }
// 海の 下の かげ: 首の 長い、ひれの ある 大きな 生き物。深い 海の 色（#1c6aa2）より 少し こい 3だん。線は なし
function shadow(f) {
  const p = new Painter(240, 112), w = f % 2 ? 1.6 : 0, C = ['#1a6198', '#17568a', '#144b7c'], mix2 = (a, b, t) => a + (b - a) * t;
  const cap = (x, y, ax, ay, ra, bx, by, rb) => { const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - ax - dx * t, y - ay - dy * t) / mix2(ra, rb, t); };
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
    const X = x - 116, Y = y - 56, A = Math.abs(Y), q = Math.min(Math.hypot((X + 4) / 60, Y / 27), cap(X, Y, 40, 0, 17, 84, -4 + w, 10), Math.hypot((X - 95) / 17, (Y + 4 - w) / 11.5), cap(X, Y, -50, 0, 16, -108, 5 - w, 2), cap(X, A, 26, 18, 10, 12 - w, 38, 8), cap(X, A, 12 - w, 38, 8, -10 - w, 46, 3), cap(X, A, -36, 14, 8, -50, 28 + w, 6), cap(X, A, -50, 28 + w, 6, -64, 33 + w, 2));
    if (q < 1) p.set(x, y, C[q < 0.58 ? 2 : q < 0.82 ? 1 : 0]);
  }
  return p;
}

// kind → { done: 絵 }
export function paintC15aSpecial(kind, dir, f) {
  if (!kind.startsWith('c15_')) return null;
  const b = paintC15Buddy(kind, dir, f); if (b) return b;
  if (kind === 'c15_leaf' || kind === 'c15_leaf_empty') return { done: renderNpc([112, 56], 2, (cv, F) => bigLeaf(kit(cv, F), kind === 'c15_leaf', f % 2)) };
  if (kind === 'c15_shadow') return { done: shadow(f) };
  const id = Object.keys(WHO).filter((k) => kind === k || kind.startsWith(`${k}_`)).sort((a, c) => c.length - a.length)[0]; if (!id) return null;
  const l = kind.slice(id.length + 1).split('_').filter(Boolean), face = l[0] === 'face', mood = (face ? l[1] : l[0]) || '', o = WHO[id];
  if (!C14A_MOODS.includes(mood) || l.length > (face ? 2 : 1)) return null;
  if (face) return { done: render([40, 40], 1, (cv) => o.bust(cv, mood)) };
  const d = dir === 'right' ? 'left' : dir, roll = id === 'c15_chizu', p = render([o.size[0] + 10, o.size[1] + 10], 1, (cv) => {
    if (roll && d !== 'up') ROLL(cv, at(0, 0, 0, 0.68), d, f % 2);
    o.paint(cv, d, f % 2, mood || o.mood || '');
    if (roll && d === 'up') ROLL(cv, at(0, 0, 0, 0.68), d, f % 2);
  });
  return { done: dir === 'right' ? p.flipX() : p };
}
export const C15A_SPECIALS = [...C15_BUDDY_SPECIALS, 'c15_leaf', 'c15_leaf_empty', 'c15_shadow', ...Object.keys(WHO).flatMap((id) => C14A_MOODS.flatMap((m) => [m ? `${id}_${m}` : id, m ? `${id}_face_${m}` : `${id}_face`]))];
