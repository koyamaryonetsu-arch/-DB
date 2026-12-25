// 第5部 第3章 第4幕「名前をよぶ」の てきの くみあわせ（戦いの 係。encounters.js で まぜる）
import { C17D_ZERO } from './monsters-c17d.js';
import { C17D_BATTLE, C17D_BG, C17D_TABLE } from '../maps/c17d-flags.js';
import './boss-hints-c17d.js'; // 負けた 時の ヒントの 文

export const ENCOUNTERS_C17D = {
  // 星の 甲板
  [C17D_TABLE.deck]: [
    { w: 4, group: [['c17d_fuda', 1, 2]] },
    { w: 2, group: [['c17d_fuda', 1, 1], ['c17c_parcel', 1, 1]] },
    { w: 1, group: [['c17d_fuda', 1, 1], ['c17b_lamp', 1, 1]] },
  ],
};
// きまった 戦い。台本は ['battle', 'c17d_zeroban']。たおさない（HP 1 で 札が くっつかなく なる ＝ 勝ち）。にげられない
export const FIXED_C17D = { [C17D_BATTLE.zero]: { group: [[C17D_ZERO, 1, 1]], bg: C17D_BG.deck, bgm: 'c17_boss', canFlee: false, boss: true } };
export const ZONE_BG_C17D = { [C17D_TABLE.deck]: C17D_BG.deck };
