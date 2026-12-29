// 第6部 第1章 第4幕: 場面・人の 立つ 所（物語の 係）※ ネタバレ注意
//   もとの 表は c18d-rows.js（*_POS18D）と 第3幕の c18c-spots.js。形が かわった 時は、test/c18d-story.mjs の spots が、ふさがった 所を 教える
import { TN as T3, ED as E3, OK } from './c18c-spots.js';
import { NEST_POS18D, TRUNK_POS18D, TOP_POS18D } from './c18d-rows.js';
const q = (x, y) => ({ x, y });
export { OK };
export const HI_HOUSE18 = { k: 'hbar', x: 19, y: 9, w: 5 }; // 灯の番の 人の 家（3段目の 下がわ。第4幕で ふえる）
// 三軒の 戸口: door 戸・lamp 戸口の 灯・at 家の 人・towa トワ・area 近くに 来た 人が 場面に 入る 所
export const DOORS18D = {
  a: { door: q(40, 21), lamp: q(39, 22), at: q(40, 22), towa: q(42, 23), area: { x: 39, y: 22, w: 5, h: 4 } }, // 時計を 直す 人（2段目）
  b: { door: q(16, 21), lamp: q(14, 22), at: q(16, 22), towa: q(18, 23), area: { x: 13, y: 22, w: 7, h: 4 } }, // 布屋（2段目）
  c: { door: q(19, 9), lamp: q(17, 10), at: q(19, 10), towa: q(21, 10), area: { x: 16, y: 10, w: 5, h: 3 } }, // 灯の番の 人（3段目）
};
export const TN = { ...T3, setoB: q(28, 10), harukaB: q(24, 44), harukaD: q(29, 43), harukaT: q(35, 7), hem: q(26, 45), kago: q(30, 11), end: q(33, 11), kado: q(31, 9), row1: q(8, 22), road17: q(28, 25), square: q(26, 40), suna: q(26, 42), stage: { x: 18, y: 35, w: 17, h: 9 } }; // hem 町の 入口・end 3段目の 道の 終わり（3-1）・row1 十六軒の 1軒目（並んで いた 男の 家）・road17 十七（3-3）・stage 朝の 広場の 線
export const ED = { ...E3, fuura: q(36, 11), stop: q(33, 11), isu: q(34, 14), ato: [[22, 27], [22, 24], [23, 21], [25, 19], [27, 17], [29, 15], [31, 14], [33, 12]] }; // fuura 町の 外れ（5-2。宿り木の 方）・isu ふえた いす・ato 船団から つづく 大きな 足跡
export const FN = NEST_POS18D, TK = TRUNK_POS18D, UR = TOP_POS18D;
