// 第5部 第2章 第2幕「火の山」・第3幕「氷の山」の てきの くみあわせ（戦いの 係。encounters.js で まぜる）
import { C16B_DORODON, C16C_MOFU } from './monsters-c16bc.js';
import { C16B_BATTLE, C16B_BG, C16B_TABLE, C16B_TRACKS } from '../maps/c16b-flags.js';
import { C16C_BATTLE, C16C_BG, C16C_TABLE, C16C_TRACKS } from '../maps/c16c-flags.js';
import './boss-hints-c16bc.js'; // 負けた 時の ヒントの 文

export const ENCOUNTERS_C16B = {
  // ふもと・赤い 水晶の 林
  [C16B_TABLE.foot]: [
    { w: 4, group: [['c16b_coal', 1, 2]] },
    { w: 4, group: [['c16b_crystal', 1, 1]] },
    { w: 2, group: [['c16b_coal', 1, 1], ['c16b_crystal', 1, 1]] },
    { w: 2, group: [['c16b_moth', 1, 1]] },
  ],
  // よう岩の 川
  [C16B_TABLE.river]: [
    { w: 4, group: [['c16b_popper', 1, 2]] },
    { w: 4, group: [['c16b_moth', 1, 1]] },
    { w: 2, group: [['c16b_popper', 1, 1], ['c16b_moth', 1, 1]] },
    { w: 1, group: [['c16b_crystal', 1, 1], ['c16b_moth', 1, 1]] },
  ],
};
export const ENCOUNTERS_C16C = {
  // 灯りの 坂
  [C16C_TABLE.slope]: [
    { w: 4, group: [['c16c_yeti', 1, 2]] },
    { w: 4, group: [['c16c_seal', 1, 1]] },
    { w: 2, group: [['c16c_yeti', 1, 1], ['c16c_seal', 1, 1]] },
    { w: 2, group: [['c16c_owl', 1, 1]] },
  ],
  // 息の 文字の 洞くつ
  [C16C_TABLE.cave]: [
    { w: 5, group: [['c16c_lantern', 1, 2]] },
    { w: 2, group: [['c16c_owl', 1, 1]] },
    { w: 2, group: [['c16c_lantern', 1, 1], ['c16c_owl', 1, 1]] },
    { w: 3, group: [['c16c_seal', 1, 1], ['c16c_lantern', 1, 1]] },
  ],
};

// きまった 戦い。台本は ['battle', 'c16b_dorodon']・['battle', 'c16c_mofu']
//   たおさない（HP 1 で さいごの 岩・雪が 落ちる ＝ 勝ち）。にげられない。スピカは かならず 出る
export const FIXED_C16B = { [C16B_BATTLE.dorodon]: { group: [[C16B_DORODON, 1, 1]], bg: C16B_BG.hall, bgm: C16B_TRACKS.boss, canFlee: false, boss: true } };
export const FIXED_C16C = { [C16C_BATTLE.mofu]: { group: [[C16C_MOFU, 1, 1]], bg: C16C_BG.hall, bgm: C16C_TRACKS.boss, canFlee: false, boss: true } };
// 出現表 → 戦いの 背景
export const ZONE_BG_C16BC = { [C16B_TABLE.foot]: C16B_BG.foot, [C16B_TABLE.river]: C16B_BG.river, [C16C_TABLE.slope]: C16C_BG.slope, [C16C_TABLE.cave]: C16C_BG.cave };
