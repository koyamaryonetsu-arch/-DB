// 第6部 第1章 第1幕: 場面・人・調べる 物・綱と 突風の 場所（第173回 物語の 係）※ ネタバレ注意
//   土地の 係の 表（c18a-rows.js の *_POS18A）に 同じ 名前が あれば、そちらを 使う。ない 間は 下の 仮の 場所（四角い 部屋で 遊べる 数）
import { DRIFT_POS18A, WRECK_POS18A, TOP_POS18A } from './c18a-rows.js';
const q = (x, y) => ({ x, y });
export const DP = {
  stand: q(17, 51), noct: q(15, 52), spica: q(19, 52), flower: q(13, 53), fuura: q(24, 54), run: q(27, 55), perch: q(28, 50), perchTop: 150, call: { x: 1, y: 9, w: 57, h: 1 }, callStand: q(32, 11),
  zones: { hats: [6, 44, 19, 13], doors: [37, 36, 21, 18], letters: [17, 26, 27, 15], masts: [8, 9, 46, 15] }, vane: q(13, 48), hats: [q(10, 52), q(20, 48), q(13, 53)], lost: [q(8, 50), q(22, 52), q(16, 55)],
  doors: [q(40, 47), q(45, 43), q(51, 46), q(47, 50), q(41, 40), q(50, 40), q(55, 50)], letters: [q(24, 37), q(34, 38), q(21, 31), q(37, 30), q(29, 28)], kites: q(12, 27), umbrella: q(11, 36), mast: q(27, 19), bottles: q(58, 10), ...DRIFT_POS18A,
};
// 船の 山: first … 着いて すぐの 場面、rope … 綱（じゅんに r1〜）、gust … 突風の 所 [x, y, w, h]・to … 飛ばされる 先（一つ 下の 足場）・still … その 綱を 引くと 止まる・blow … 引くと 吹き始める
const W0 = [
  { first: { x: 1, y: 33, w: 38, h: 1 }, stand: q(20, 33), barrel: [q(12, 29), q(29, 29)], cargo: q(9, 31), blue: q(31, 24), rope: [q(14, 25)], gust: [{ at: [4, 28, 12, 2], to: q(20, 32), blow: 'r1' }, { at: [18, 20, 14, 2], to: q(20, 32), still: 'r1' }] },
  { first: { x: 1, y: 33, w: 38, h: 1 }, stand: q(20, 33), menu: q(13, 24), dishes: q(25, 24), rope: [q(30, 27)], gust: [{ at: [6, 18, 14, 2], to: q(12, 22), still: 'r2' }, { at: [24, 12, 10, 2], to: q(28, 17), blow: 'r2' }] },
  { first: { x: 1, y: 33, w: 38, h: 1 }, stand: q(20, 33), log: q(16, 29), lamp: q(23, 29), clock: q(12, 28), bed: q(27, 28), rest: q(20, 29), line: { x: 1, y: 15, w: 38, h: 1 }, boss: q(20, 9), bossStand: q(20, 14), rope: [], gust: [] },
  { first: { x: 1, y: 33, w: 38, h: 1 }, stand: q(20, 33), sail: q(11, 30), hole: q(30, 15), rope: [q(9, 26), q(30, 22), q(12, 13)], gust: [{ at: [2, 23, 14, 2], to: q(18, 28), still: 'r3' }, { at: [24, 18, 14, 2], to: q(22, 24), still: 'r4', blow: 'r3' }, { at: [6, 9, 28, 2], to: q(20, 16), still: 'r5' }] },
];
export const WP = W0.map((o, i) => ({ ...o, ...(WRECK_POS18A[i] || {}) }));
export const TP = { line: { x: 1, y: 18, w: 38, h: 1 }, stand: q(20, 17), boss: q(20, 8), bow: q(20, 6), climb: q(25, 16), haruka: q(23, 13), fire: q(18, 14), birds: q(12, 12), gull: q(28, 14), small: q(10, 15), ...TOP_POS18A };
