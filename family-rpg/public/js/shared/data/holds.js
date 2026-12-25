// 「踏んで待つ」場面（2つの 石を 同じ 時に ふむ しかけ。ひとりの とき、仲間が 片方で 待って いる）
//
// ・待って いる 間、その 人は 本当に パーティーから はなれる（world/hold.js）。
//   後ろを 歩かない・パーティーの 表に 出ない・戦わない・わなの ダメージも 受けない。石の 上に 立って いる
// ・仲間の ならび（partyKeys・wagonKeys・guests）と 装備は かえない。だれが どこで 待って いるかだけ c.hold に おぼえる
//     c.hold = { f: 待ちの フラグ, who: 仲間の key ／ 'guest:<id>' }
// ・待ちの フラグは 前の 版と 同じ 物（石が しずむ 絵・前の 版の ため）。フラグと c.hold は いつも いっしょに 立てて いっしょに 消す
//
// HOLDS[待ちの フラグ] = { open: 開いた しるし, maps: 待って いられる 地図（はなれると もどる）, at: 立つ 所, place: 言葉（「○○は、<place>で待っている」）,
//                         talk: [話しかけた 時の 言葉]（ゲスト。ない 時は 地の 文） }
import { SWITCH_WAIT, DOOR4_FLAG, EARTH_POS, earthMapId } from '../maps/earth.js';
import { PAIR, PAIR_FLOORS, CASTLE_POS, castleMapId } from '../maps/castle.js';
import { OPEN6 as HM_OPEN, WAIT6 as HM_WAIT, HM_POS, hmMapId } from '../maps/hoshimichi.js';
import { OPEN5, WAIT5, TK_POS, TK_BOSS_FLOOR, tkMapId } from '../maps/tokei.js';
import { OPEN6 as C7_OPEN, WAIT6 as C7_WAIT, c7tMapId } from '../maps/c7-flags.js';
import { C7T_POS } from '../maps/c7-temple.js';
import { OPEN6S, WAIT6S, c7slMapId } from '../maps/c7s-flags.js';
import { C7SL_POS } from '../maps/c7s-light.js';

const at = (map, p) => ({ map, x: p.x, y: p.y });
const PAIR_PLACE = { 3: '風車のハンドルのところ', 7: '氷の像の台のところ', 11: '水車のハンドルのところ' };

export const HOLDS = {};
for (const [side, k] of [['a', 'switchA'], ['b', 'switchB']]) {
  HOLDS[SWITCH_WAIT[side]] = { open: DOOR4_FLAG, maps: [earthMapId(4)], at: at(earthMapId(4), EARTH_POS[4][k]), place: 'ふむ石の上' };
}
for (const n of PAIR_FLOORS) for (const [side, k] of [['a', 'plateA'], ['b', 'plateB']]) {
  HOLDS[PAIR[n].wait[side]] = { open: PAIR[n].open, maps: [castleMapId(n)], at: at(castleMapId(n), CASTLE_POS[n][k]), place: PAIR_PLACE[n] };
}
HOLDS[HM_WAIT] = {
  open: HM_OPEN, maps: [hmMapId(6, true), hmMapId(6, false)], at: at(hmMapId(6, true), HM_POS[6].plate2), place: '千年前の星の石の上',
  talk: 'わたしは、ここで待ってるわ。\n今の時代の星の石を、ふんでね！',
};
HOLDS[WAIT5] = {
  open: OPEN5, maps: [tkMapId(TK_BOSS_FLOOR)], at: at(tkMapId(TK_BOSS_FLOOR), TK_POS[TK_BOSS_FLOOR].plate2), place: '歯車の石の上',
  talk: 'ぼくは、ここで待ってるよ。\nとびらの前の、もう1つの石をふんで！',
};
HOLDS[C7_WAIT] = {
  open: C7_OPEN, maps: [c7tMapId(6), c7tMapId(6, true)], at: at(c7tMapId(6), C7T_POS[6].plate2), place: '千年前の水の石の上',
  talk: 'ぼくは、ここで待っているよ。\n今の時代の水の石を、ふんで！',
};
HOLDS[WAIT6S] = {
  open: OPEN6S, maps: [c7slMapId(6), c7slMapId(6, true)], at: at(c7slMapId(6), C7SL_POS[6].plate2), place: '千年前の石の上',
  talk: 'おいらは、ここで待ってるよ。\n今の時代の石を、ふんで！',
};
export const HOLD_FLAGS = Object.keys(HOLDS);

const own = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
export const holdDef = (f) => (own(HOLDS, f) ? HOLDS[f] : null);

// こわれた 形の c.hold は すてる（知らない 場面の 物は のこす。あとの 版の 物かも しれない）
export function cleanHold(c) {
  if (!c || c.hold === undefined) return c;
  const h = c.hold;
  if (!h || typeof h !== 'object' || typeof h.f !== 'string' || typeof h.who !== 'string') delete c.hold;
  return c;
}
