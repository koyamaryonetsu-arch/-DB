// 第5部 第3章 第3幕「友だちの 背中」の じめん（1961〜1970。第159回）。render/tiles-c9a.js が まぜる
//   画面では 体の 1まい絵（c17c-back.js）を かくので、この 絵は 出ない。もしもの 時（1まい絵が ない 時）の 代わりの、友だちの 色の マス
import { T, TILE_INFO } from '../../shared/tiles.js';
import { put, wide } from './tiles-c15a.js';
import { mix } from './pixel.js';
const ids = [...['NECK', 'KING', 'DORO', 'MOFU', 'HAND'].flatMap((k) => [T[`C17C_${k}`], T[`C17C_${k}_E`]]), T.C17D_DECK, T.C17D_RAIL, T.C17D_BED]; // C17D … 第4幕の 星の 甲板（1まい絵は c17d-deck.js）
export const C17C_PAINTERS = Object.fromEntries(ids.map((id) => [id, (p, v) => { const c = TILE_INFO[id].mapColor; put(p, (x, y) => { const n = wide(x + (v & 3) * 16, y + ((v >> 2) & 3) * 16, 16, 1961); return n > 0.64 ? mix(c, '#ffffff', 0.16) : n < 0.34 ? mix(c, '#2a2440', 0.14) : c; }); }]));
