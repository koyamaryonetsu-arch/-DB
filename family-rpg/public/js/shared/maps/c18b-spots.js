// 第6部 第1章 第2幕: 場面・人・調べる 物の 場所（物語の 係）※ ネタバレ注意
//   もとの 表は 土地の 係の c18b-rows.js（*_POS18B）。ここは、台本だけが 使う 線と 立つ 所を 足す
import { ROPE_POS18B as R, KUGA_POS18B as Q, BOTTLE_POS18B as G, SHELF_POS18B as S } from './c18b-rows.js';
const q = (x, y) => ({ x, y }), box = (x, y, w, h) => ({ x, y, w, h });
export const RP = [
  { ...R[0], first: box(15, 33, 17, 1), haruka: q(25, 34) }, // 船団 1階: 入口の 線
  { ...R[1], first: box(4, 33, 14, 1), haruka: q(13, 34), pins: q(11, 34) }, // 2階「洗濯物の 船」
  { ...R[2], line: R[2].bossTrig, door: box(16, 5, 4, 1), haruka0: q(37, 34), haruka: q(20, 4), front: q(17, 4), ladder: q(23, 3), seto: q(13, 4), lost: q(20, 13) }, // 3階: 中ボスの 線・家の 前・裏の はしごの 下・セト・置いて ある はさみ
];
export const KP18 = { ...Q, hall: q(14, 19), guest: q(14, 11), pillar: q(12, 18), side: q(22, 17), beds: q(22, 6), corner: q(27, 7), bag: q(16, 20), cane: q(25, 7), stand: q(15, 6), pan: q(11, 6), lamp: q(19, 17), ladder: q(4, 5) }; // guest … 客の いす・beds … 寝台の 前・corner … 薬草を する 所
export const BP18 = [
  { ...G[0], haruka: q(20, 38) },
  { ...G[1], haruka: q(28, 38) },
  { ...G[2], line: G[2].bossTrig, haruka: q(20, 38), hollow: q(16, 6) }, // hollow … 頂の くぼみ
];
export const SP18 = { ...S, all: box(0, 0, 24, 18), ladderFoot: q(9, 5) };
// 港の 桟橋（maps/sea.js。待つ 人は y = 44〜45）
export const PIER18 = { hata: q(22, 45), hata2: q(21, 48), haha: q(19, 48), isaki: q(20, 48), end: q(23, 48), gate: q(24, 44), back: q(33, 46), nakama: [q(31, 45), q(32, 46), q(33, 45)] };
