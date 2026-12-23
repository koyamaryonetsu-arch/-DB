// こまかい 武器（res 8）の 登録: どの 形を どの 絵で かくか（hero-fine.js の fineKit から）
//   絵: hero-fine-weapons.js（剣）・hero-fine-weapons2.js（短剣・オノ・やり・バット・ブーメラン・ツメ）・hero-fine-weapons3.js（つえ・おうぎ・ムチ・道具）
//   ない 形は null（今の 絵の まま）。形を ふやす ときは、それぞれの 表に 1つ 足す
import { armsKit } from './hero-fine-arms.js';
import { FINE_SWORDS } from './hero-fine-weapons.js';
import { LOOKS2 } from './hero-fine-weapons2.js';
import { LOOKS3, TOOLS3 } from './hero-fine-weapons3.js';
import { hasFineSword } from './hero-fine-gear.js';

// 武器種 → [絵の 表, 大きさ]
const BOOK = { sword: [FINE_SWORDS, 1.18], ...LOOKS2, ...LOOKS3 };
// 道具の 形（どの 武器種でも おなじ 絵）
const TOOLS = { bokken: ['sword', 'bokken'], pen: ['dagger', 'pen'], kitchen: ['dagger', 'kitchen'], chefknife: ['dagger', 'chefknife'], pan: ['axe', 'pan'], wok: ['axe', 'wok'], monkey: ['axe', 'monkey'], keyboard: ['axe', 'keyboard'], pipewrench: ['axe', 'pipewrench'] };

// はじめの ほうの 剣・ナイフ（hero-fine-gear.js の 絵）は、★3 までで ランク 6 までの 品に つかう
const early = (W) => (W.stars || 0) < 4 && (W.rank || 1) < 7 && !W.edge && hasFineSword(W);

// 形の 絵: [かく かんすう, 大きさ] か null
export function lookOf(cat, shape) {
  const b = BOOK[cat];
  if (b?.[0][shape]) return [b[0][shape], b[1]];
  if (TOOLS3[shape]) return [TOOLS3[shape], 1.12];
  const t = TOOLS[shape];
  return t ? [BOOK[t[0]][0][t[1]], BOOK[t[0]][1]] : null;
}
// もつ 角度を 少し たおす（ど）: [まえ（－ で 外へ）, よこ（－ で 前へ）, うしろ（＋ で 外へ）]。頭の 大きな 武器が 顔に かからない ように・うしろ姿で 先が 見える ように
const WHIPS = new Set(['whip', 'chain', 'thorn', 'snake', 'scorpion', 'star', 'royal', 'raikou', 'gringham']);
const TILT = { axe: [-9, -13, 4], spear: [-4, -9, 2], staff: [-4, -4, 0], bat: [0, -6, 6] };
const TILT_SHAPE = { elder: [-4, -4, 30], monkey: [-4, -8, 16], pipewrench: [-4, -8, 12], keyboard: [-4, -10, 18], samehada: [-9, -13, 12], bamboo: [0, 0, 4], cane: [-4, -4, 8], rod: [-4, -4, 6], tekkyu: [-9, -9, 10] };
const NO_TILT = [0, 0, 0];
// 小さな こぶしの 武器: うしろ姿では からだの はしから 少し 外へ 出す（マス）
const BACK_OUT = { fist: 1.9, knuckle: 2.4, fang: 0.8, claw: 0.8, beast: 1.0, fujin: 1.2 };
export function fineWeapon(W) {
  if (early(W)) return null;
  const d = lookOf(W.cat, W.shape);
  if (!d) return null;
  return (cv, a) => {
    // ムチは 手もとに まるめるので、がめんに まっすぐな ざひょうで（ふしの ある 棒 dashin は 剣の もちかた）
    const [hx, hy] = a.A.hand, flat = W.cat === 'whip' && WHIPS.has(W.shape);
    const F = flat ? { T: (u, v) => [hx + u, hy + v], c: 1, s: 0 } : a.hold(W.shape === 'dashin' ? 'sword' : null, TILT_SHAPE[W.shape] || TILT[W.cat] || NO_TILT);
    const out = a.P.back && W.cat === 'claw' ? BACK_OUT[W.shape] : 0;
    if (out) { const T = F.T; F.T = (u, v) => T(u + out, v); }
    const K = armsKit(cv, F, a.W, a.o, d[1]);
    K.P = a.P; K.A = a.A;
    if (flat) K.s = a.P.side ? -a.P.facing : a.P.back ? 1 : -1;
    d[0](K, a.W.len || 10, a.W);
  };
}
