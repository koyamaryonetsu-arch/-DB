// 第5部 第3章 第4幕「名前をよぶ」（第159回）の マップ（maps/index.js の buildMaps で まぜる。第3幕の あと）※ ネタバレ注意（docs/plan-part5-ch3.md）
//   星の 甲板 c17d_deck。いまは 土地の 絵の 係が おいた 形だけ（場面の 線・人は 物語の 係が 足す）。旗が 閉じて いる 間は、地図そのものを 足さない
import { base, add } from './c16-kit.js';
import { T } from '../tiles.js';
import { C17D_MAP, PART5_C17D_OPEN } from './c17d-flags.js';
import { C17C_TRACKS } from './c17c-flags.js';
import { DECK_ROWS17D } from './c17d-rows.js';

export const C17D_DECK_NAME = '星の甲板';
const LEG = { ' ': T.VOID, d: T.C17D_DECK, r: T.C17D_RAIL, b: T.C17D_BED };
export function buildDeck() { // under16・indoor … 天気と 昼夜の 色は ない（いつも 星の 夜）
  return base(C17D_MAP.deck, C17D_DECK_NAME, DECK_ROWS17D, LEG, 'safe:c17d', { kind: 'dungeon', indoor: true, under16: 1, ground: T.C17D_DECK, outside: 'c15drift', bg2d: '#1c2860', sky3d: { bg: '#1c2860', fog: 0x1c2860 }, bgm: C17C_TRACKS.land, noRura: true, deck17: 1, drift: { v: 0 } });
}
export function attachC17d(maps, open = PART5_C17D_OPEN) { if (open) add(maps, [buildDeck()]); }
