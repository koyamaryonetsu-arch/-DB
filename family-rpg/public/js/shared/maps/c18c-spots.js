// 第6部 第1章 第3幕: 場面・人の 立つ 所（物語の 係）※ ネタバレ注意
//   もとの 表は 土地の 係の c18c-rows.js（*_POS18C）。ここは 台本だけが 使う 所を 足す。形が かわった 時は、test/c18c-story.mjs の spots が、ふさがった 所を 教える
import { TOWN_POS18C as T, EDGE_POS18C as E, TOWA_POS18C as O, GUEST_POS18C as G, HALL_POS18C as H, WIN_POS18C as V, SAIL_POS18C as S, TOP_POS18C as P } from './c18c-rows.js';
const q = (x, y) => ({ x, y });
export const TN = { ...T, road: q(26, 39), winSide: q(43, 24), pulley: q(26, 23), shaft: q(35, 22), hatome: q(46, 43), sawara: q(44, 42), kozue: q(40, 39), seto: q(28, 10), setoUp: q(36, 6), row: q(41, 23), narabi: q(8, 22), narabiN: q(10, 23), shoe: q(24, 25), // 2段目: 滑車・列（窓の 家の 前から 左へ）・男の 家
  kassha: q(30, 39), hi: q(33, 9), arai: q(12, 24), nuno: q(18, 24), tokei: q(30, 17), ichi: q(22, 43), mohei: q(38, 39), nabe: q(33, 40), haha: q(16, 41), ko: q(16, 43), ko2: q(14, 40), mado: q(44, 23), namari: q(48, 40), harukaA: q(35, 7), homori: q(16, 9), hatsuse: q(20, 24) };
export const ED = { ...E, chair: (i) => q(E.chairs.x + i * E.chairs.dx, E.chairs.y), watch: q(20, 10), marks: q(17, 16), row: E.chairs.y + 1 }; // chair いす・watch 家族の 立つ 所（いすの 後ろ）・marks くつの 跡を 見る 所・row いすの 前の 線
export const OK = { ...O, seat: O.table, door: q(9, 10) }; // おかみの 家: seat 机の 手前・door 戸の 前
export const GS = { ...G, near: q(20, 12), corr: q(20, 14), // 客間: near 輪の 手前
  yohei: q(14, 10), inada: q(22, 8), kasago: q(24, 10), taizou: q(18, 8), bungo: q(26, 11), kozue: q(12, 12), sawaraN: q(29, 7), haze: q(31, 7), kannaN: q(9, 7), yonagaN: q(G.yonaga.x, G.yonaga.y - 1) };
export const HL = { ...H, mohei: q(12, 5) };
export const WN = { ...V, seat: q(9, 6), out: q(10, 1) };
export const SL = S.map((p) => ({ ...p }));
export const TT = { ...P, trig: P.line };
export const PIERC = { base: q(25, 46), mid: q(23, 49), tip: q(23, 53), sand: q(18, 47), shelf: q(29, 48), box: q(26, 45), stand: q(20, 45),
  // home の 後に いる 所
  yohei: q(22, 44), yonaga: q(26, 44), bungo: q(27, 45), kozue: q(27, 46), taizou: q(29, 45), ude: q(30, 46), kanna: q(31, 45), inada: q(19, 46), kasago: q(18, 47), mebaru: q(20, 47), haze: q(21, 47), sawara: q(22, 47), hata: q(21, 44), ita: q(32, 47) }; // カモメ港（maps/sea.js）
