// 第147回 第4部 第3章 第3幕「四つのほしがり」の 人の 絵（こまかい 絵 res 8。どうぐは c14b-npc-art.js）
// ※ ネタバレ注意（docs/plan-part4.md の 18）
//   今の 王 4人: c14c_king_water / _bread / _lamp / _wind（第2章の c12c_king・c13a_king・c13b_queen・c13c_king と おなじ 服・かみ・かんむり）
//     気もち … _odoroku / _warau / _sabishii / _gaman と、子どもの 顔に もどる _kodomo（目が 子どもの ころの 形・かんむりが ずれる・子どもの ころと おなじ くせ）
//     顔（40×40）… _face・_face_<気もち>。c12c_king_kodomo・c12c_king_face_kodomo の ように、第2章の 名前の うしろに つけても 出る
//   小さな 光: c14c_light_1〜4（水・実り・明かり・風）
//   食卓の 小物: c14c_item_water（水がめ）/ _bread（パンかご）/ _lamp（ともった ランプ）/ _wind（なおった 風車）
import { M6, shape, at, curve, blush, starPts } from './mon-fine-kit.js';
import { soft, crisp, gold } from './mon-fine-d3.js';
import { limb, ball, slab } from './mon-fine-d2-kit.js';
import { render } from './c14a-npc-art.js';
import { folk, kit, ITEM } from './c14b-npc-art.js';

const MOODS = ['', 'odoroku', 'warau', 'sabishii', 'gaman', 'kodomo'];
const KINGS = {
  c14c_king_water: { hair: '#dcdcec', style: 'short', beard: 1, old: 1, skin: 1, kind: 'robe', top: '#2a5a9a', trim: '#f2c14e', mark: 'wave', hat: 'crown', iris: 'blue', kid: { kuse: 'ne' } },
  c14c_king_bread: { hair: '#dcdcec', style: 'short', beard: 1, old: 1, skin: 1, kind: 'robe', top: '#d8782a', trim: '#f2c14e', mark: 'wheat', hat: 'crown', w: 1.18, iris: 'brown', kid: { kuse: 'pan' } },
  c14c_king_lamp: { hair: '#f0d070', style: 'long', fem: 1, kind: 'robe', top: '#f4e6a8', trim: '#ffd040', mark: 'star', hat: 'tiara', iris: 'gold', kid: { pose: 'clap' } },
  c14c_king_wind: { hair: '#e8e8f0', style: 'short', beard: 1, old: 1, kind: 'robe', top: '#4a8ac8', trim: '#f4f0e0', mark: 'wind', hat: 'crown', iris: 'grey', kid: { cape: '#e8d8a8' } },
};
const OLD = { c12c_king: 'c14c_king_water', c13a_king: 'c14c_king_bread', c13b_queen: 'c14c_king_lamp', c13c_king: 'c14c_king_wind' };
// 子どもの 顔: 年よりの 目を やめて 子どもの 大きな 目に。かんむりが ずれる
const as = (o, m) => (m === 'kodomo' ? { ...o, ...o.kid, old: 0, kid: 1, tilt: 0.24 } : { ...o, kid: 0 });
const paintKing = (o) => (cv, dir, f, m) => { const b = 0.96, hs = 0.86, q = { pose: 'side', ...as(o, m), adult: 1 }; folk(cv, at(0, 0, 0, b), at(dir === 'left' ? -0.8 : 0, -25 * b - 7.6 * hs + (f ? 0.7 : 0), 0, hs), dir, f, m, q); };
const bustKing = (o) => (cv, m) => { const k = 1.98, B = 2.2; folk(cv, at(0, 25 * B - 19, 0, B), at(0, -19 - 7.6 * k, m === 'warau' ? -0.04 : m === 'sabishii' ? 0.05 : 0, k), 'down', 0, m, { ...as(o, m), pose: 'bust', item: null }, true); };

// ───── 小さな 光: まるい 光に、ねむそうな 顔。上に その 国の しるし
const LIT = [
  { c: ['#4a9ae0', '#7cc4f8', '#b4e4ff', '#e4f8ff', '#ffffff', '#ffffff'], l: '#2a6aa8' },
  { c: ['#e88a34', '#f8b05c', '#ffd494', '#fff0d0', '#ffffff', '#ffffff'], l: '#a8581c' },
  { c: ['#e8b82c', '#ffd850', '#fff094', '#fffbd8', '#ffffff', '#ffffff'], l: '#a87a14' },
  { c: ['#3ab09c', '#6cd8c0', '#acf4e0', '#e4fff6', '#ffffff', '#ffffff'], l: '#1f7464' },
];
const same = (c) => M6([c, c, c, c, c, c], c);
const light = (i) => (cv, dir, f) => {
  const { c, l } = LIT[i], m = soft(c, l, [-0.5, -0.2, 0.1, 0.44, 0.8]), y = -12 - (f ? 1.6 : 0);
  for (let k = 0; k < 8; k++) { const a = k * 0.785 + (f ? 0.39 : 0); cv.part({ ol: 'soft', cast: false }); cv.poly(starPts(Math.cos(a) * 9.8, y + Math.sin(a) * 9.8, k % 2 ? 1.5 : 2.2, 0.4, a), m, { n: [-0.2, -0.4] }); }
  cv.part({ ol: 'line' }); cv.poly(shape((i === 0 ? [[0, -10.6], [4, -4.4], [6.6, 0.6], [4.8, 5], [0, 6.6], [-4.8, 5], [-6.6, 0.6], [-4, -4.4]] : [[0, -7.4], [4.6, -5.4], [6.8, 0], [4.8, 5], [0, 6.6], [-4.8, 5], [-6.8, 0], [-4.6, -5.4]]).map(([x, q]) => [x, q + y]), 5), m, { n: 'sphere', sph: [-2, y - 2, 9, 9] });
  if (i === 1) for (const d of [-1, 1, 0]) ball(cv, [d * 2, y - 8 + Math.abs(d)], 1.3, 2, M6(['#a8741c', '#cc942c', '#ecb848', '#ffd674', '#fff0b4', '#ffffff'], '#5c3c10'), { rot: d * 0.5, ol: 'soft' });
  if (i === 2) { cv.part({ ol: 'soft', cast: true }); cv.poly(starPts(0, y - 8.6, 3.4, 0.46, 0), gold, { n: 'bevel', bw: 0.8 }); }
  if (i === 3) { const P = curve([[0, y - 6.6], [-1, y - 10], [2.4, y - 12], [4.4, y - 9.8], [2.6, y - 8.6]], 5); limb(cv, P, P.map((_, k) => 1.3 - k / P.length * 0.6), m); }
  if (dir === 'up') return;
  const x = dir === 'left' ? -1.6 : 0; for (const d of [-1, 1]) { cv.part({ ol: 'none', cast: false }); cv.stroke(curve([[x + d * 2.6 - 1.1, y + 0.2], [x + d * 2.6, y + 1.1], [x + d * 2.6 + 1.1, y + 0.2]], 4), 0.36, same(l)); blush(cv, x + d * 4.2, y + 2.4, 1.2, 0.8, '#ff9a9a', 0.7); } cv.part({ ol: 'none', cast: false }); cv.stroke(curve([[x - 0.9, y + 2.5], [x, y + 3.1], [x + 0.9, y + 2.5]], 4), 0.32, same(l));
};
// ───── 食卓の 小物
const CHINA = soft(['#a8a6b8', '#ccccd8', '#eceaf0', '#ffffff', '#ffffff', '#ffffff'], '#54506a'), BLUE = M6(['#1f4c80', '#2f6aa8', '#4a90cc', '#78b8e8', '#b8e0fc', '#f4fcff'], '#122a4a'), WOOD = soft(['#4e3220', '#704a30', '#966a44', '#ba8c60', '#e0b888', '#fff0d4'], '#28160c'), IRON = soft(['#262a38', '#3c4256', '#5a6278', '#828ca4', '#b8c4d8', '#f0f6ff'], '#12141e'), FLAME = M6(['#f0982c', '#ffbc48', '#ffdc78', '#fff4b8', '#ffffff', '#ffffff'], '#8a4a10');
const TABLE = {
  water: (cv) => { const id = cv.part({ ol: 'line' }); cv.poly(crisp([[-5, -19, 1], [-5.6, -17], [-9, -12], [-9.6, -6], [-6, -0.6], [6, -0.6], [9.6, -6], [9, -12], [5.6, -17], [5, -19, 1]], 4), CHINA, { n: 'sphere' }); for (const [y, r] of [[-11, 0.8], [-4.4, 1.2]]) { cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke(curve([[-11, y], [0, y + 2.4], [11, y]], 5), r, BLUE); } ball(cv, [0, -19], 5.6, 1.7, CHINA); cv.part({ ol: 'none', cast: false }); cv.ell(0, -19.2, 4.4, 1.1, BLUE); },
  bread: (cv, d, f) => ITEM.loaves(cv, kit(cv, at(0, -5.4, 0, 1)), f),
  lamp: (cv, d, f) => { cv.part({ ol: 'line' }); cv.stroke(curve([[-5, -16], [-4.4, -21], [0, -23], [4.4, -21], [5, -16]], 5), 0.8, IRON); slab(cv, [[-3, -18.6], [3, -18.6], [5.4, -15], [-5.4, -15]], IRON, { r: 0.6, bw: 0.8 }); slab(cv, [[-5.4, -15], [5.4, -15], [6.6, -2.6], [-6.6, -2.6]], FLAME, { r: 0.8, bw: 0.8 }); ball(cv, [0, -7.6 - (f ? 0.5 : 0)], 2, 3.4, same('#ffffff'), { ol: 'none', cast: false }); for (const x of [-1, 1]) limb(cv, [[x * 5.4, -15], [x * 6.5, -2.6]], 0.7, IRON, { cast: false }); slab(cv, [[-7.6, -3], [7.6, -3], [7, -0.4], [-7, -0.4]], IRON, { r: 0.6, bw: 0.8 }); },
  wind: (cv, d, f) => { limb(cv, [[0, -0.8], [0, -13]], [1.4, 1.1], WOOD); limb(cv, [[-5, -1.4], [5, -1.4]], 1.2, WOOD); [BLUE, M6(['#c86a20', '#e08a30', '#f4ac50', '#ffcc80', '#ffe8bc', '#ffffff'], '#6a340c'), FLAME, M6(['#2a8a78', '#40aa94', '#60ccb4', '#90e8d4', '#c8fff0', '#ffffff'], '#14483c')].forEach((m, i) => { const T = at(0, -14, i * 1.5708 + (f ? 0.8 : 0.3), 1); limb(cv, T.all([[0, 0], [0, -10]]), 0.6, WOOD); cv.part({ ol: 'line' }); cv.poly(T.all([[0.4, -2], [4, -2.4], [4.4, -10], [0.4, -10.4]]), m, { n: 'bevel', bw: 0.8 }); }); ball(cv, [0, -14], 1.6, null, gold); },
};
const WHO = {
  ...Object.fromEntries(Object.entries(KINGS).map(([id, o]) => [id, { size: [24, 31], paint: paintKing(o), bust: bustKing(o) }])),
  ...Object.fromEntries([1, 2, 3, 4].map((n) => [`c14c_light_${n}`, { size: [14, 15], paint: light(n - 1), one: 1 }])),
  ...Object.fromEntries(Object.entries(TABLE).map(([k, fn]) => [`c14c_item_${k}`, { size: [k === 'water' || k === 'lamp' ? 14 : 14, 15], paint: fn, one: 1 }])),
};
WHO.c14c_item_bread.size = [18, 11]; WHO.c14c_item_wind.size = [15, 15];
export function paintC14cSpecial(kind0, dir, f) {
  let kind = kind0; for (const [a, b] of Object.entries(OLD)) if (kind0 === `${a}_kodomo` || kind0 === `${a}_face_kodomo`) kind = kind0.replace(a, b);
  if (!kind.startsWith('c14c_')) return null;
  const id = Object.keys(WHO).find((k) => kind === k || kind.startsWith(`${k}_`)); if (!id) return null;
  const o = WHO[id], l = kind.slice(id.length + 1).split('_').filter(Boolean), face = l[0] === 'face', mood = (face ? l[1] : l[0]) || '';
  if (!MOODS.includes(mood) || (o.one && l.length)) return null;
  if (face) return { done: render([40, 40], 1, (cv) => o.bust(cv, mood)) };
  const p = render(o.size, 1, (cv) => o.paint(cv, dir === 'right' ? 'left' : dir, f % 2, mood)); return { done: dir === 'right' && !o.one ? p.flipX() : p };
}
export const C14C_SPECIALS = [...Object.keys(OLD).flatMap((a) => [`${a}_kodomo`, `${a}_face_kodomo`]), ...Object.keys(WHO).flatMap((id) => (WHO[id].one ? [id] : MOODS.flatMap((m) => [m ? `${id}_${m}` : id, m ? `${id}_face_${m}` : `${id}_face`])))];
