// 第5部 第3章 第2幕「ねむる卵の船」の てきの くみあわせ（戦いの 係。encounters.js で まぜる）
import { C17B_KAZO } from './monsters-c17b.js';
import { C17B_BATTLE, C17B_BG, C17B_TABLE } from '../maps/c17b-flags.js';
import './boss-hints-c17b.js'; // 負けた 時の ヒントの 文

export const ENCOUNTERS_C17B = {
  // ゆりかごの 間
  [C17B_TABLE.cradle]: [
    { w: 4, group: [['c17b_lamp', 1, 1]] },
    { w: 4, group: [['c17b_dust', 1, 2]] },
    { w: 2, group: [['c17b_lamp', 1, 1], ['c17b_dust', 1, 1]] },
    { w: 1, group: [['c17a_rust', 1, 1], ['c17b_dust', 1, 1]] },
  ],
  // 船の 庭
  [C17B_TABLE.garden]: [
    { w: 4, group: [['c17b_snip', 1, 1]] },
    { w: 3, group: [['c17b_petal', 1, 2]] },
    { w: 2, group: [['c17b_snip', 1, 1], ['c17b_petal', 1, 1]] },
    { w: 1, group: [['c17b_petal', 1, 1], ['c17b_lamp', 1, 1]] },
  ],
};
// きまった 戦い。台本は ['battle', 'c17b_kazoeru']。たおさない（HP 1 で 数え終わる ＝ 勝ち）。にげられない
export const FIXED_C17B = { [C17B_BATTLE.kazo]: { group: [[C17B_KAZO, 1, 1]], bg: C17B_BG.garden, bgm: 'c17_mid', canFlee: false, boss: true } };
export const ZONE_BG_C17B = { [C17B_TABLE.cradle]: C17B_BG.cradle, [C17B_TABLE.garden]: C17B_BG.garden };
