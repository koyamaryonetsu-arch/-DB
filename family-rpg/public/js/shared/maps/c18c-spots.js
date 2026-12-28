// 第6部 第1章 第3幕: 場面・人の 立つ 所（物語の 係）※ ネタバレ注意
//   もとの 表は 土地の 係の c18c-rows.js（*_POS18C）。ここは 台本だけが 使う 所を 足す。形が かわった 時は、test/c18c-story.mjs の spots が、ふさがった 所を 教える
import { TOWN_POS18C as T, EDGE_POS18C as E, TOWA_POS18C as O, GUEST_POS18C as G, HALL_POS18C as H, WIN_POS18C as V, SAIL_POS18C as S, TOP_POS18C as P } from './c18c-rows.js';
const q = (x, y) => ({ x, y }), box = (x, y, w, h) => ({ x, y, w, h });
export const TN = { ...T, road: q(26, 39), winSide: q(43, 24), pulley: q(26, 23), shaft: q(35, 22), hatome: q(46, 43), sawara: q(44, 43), kozue: q(40, 39), seto: q(28, 10), setoUp: q(36, 6), row: q(41, 23), narabi: q(8, 22), narabiN: q(10, 23), shoe: q(24, 25), // 2段目: 滑車・列（窓の 家の 前から 左へ）・男の 家
  kassha: q(30, 39), hi: q(33, 9), arai: q(12, 24), nuno: q(18, 24), tokei: q(29, 17), ichi: q(22, 43), mohei: q(38, 39), nabe: q(33, 40), haha: q(16, 41), ko: q(18, 42), ko2: q(14, 40), mado: q(44, 23), homori: q(16, 9), hatsuse: q(20, 24), narabiS: q(12, 40) }; // …S 初めの 散歩の 所
export const ED = { ...E, chair: (i) => q(E.chairs.x + i * E.chairs.dx, E.chairs.y), watch: q(20, 10), marks: q(16, 18), folk: q(16, 21) }; // chair いす・watch 家族の 立つ 所（いすの 後ろ）
export const OK = { ...O, seat: q(6, 9), door: q(9, 10) }; // おかみの 家: seat 机の 手前
export const GS = { ...G, near: q(20, 12), corr: q(20, 14), // 客間: near 輪の 手前
  yohei: q(14, 10), inada: q(22, 8), kasago: q(24, 9), taizou: q(18, 8), bungo: q(26, 11), kozue: q(12, 12), sawaraN: q(29, 7), haze: q(31, 7), kannaN: q(9, 7), yonagaN: q(34, 11) };
export const HL = { ...H, mohei: q(12, 6), kozue: q(17, 9) };
export const WN = { ...V, seat: q(9, 6), out: q(10, 1) };
export const SL = S.map((p) => ({ ...p }));
export const TT = { ...P, trig: P.line, stitch: q(P.tear.x, P.tear.y + 2), ladder: q(P.arrive.x, P.arrive.y - 1) };
export const PIERC = { base: q(25, 46), mid: q(23, 49), tip: q(23, 53), sand: q(18, 47), shelf: q(29, 48), box: q(26, 45), stand: q(20, 45) }; // カモメ港（maps/sea.js）
void box;
