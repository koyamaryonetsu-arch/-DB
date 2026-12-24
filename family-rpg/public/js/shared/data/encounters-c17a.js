// 第5部 第3章 第1幕「とびらの中」の てきの くみあわせ（戦いの 係。encounters.js で まぜる）
import { C17A_PIKA } from './monsters-c17a.js';
import { C17A_BATTLE, C17A_BG, C17A_TABLE, C17A_TRACKS } from '../maps/c17a-flags.js';
import './boss-hints-c17a.js'; // 負けた 時の ヒントの 文

export const ENCOUNTERS_C17A = {
  // 鉄の森
  [C17A_TABLE.iron]: [
    { w: 4, group: [['c17a_moss', 1, 1]] },
    { w: 4, group: [['c17a_rust', 1, 2]] },
    { w: 3, group: [['c17a_chime', 1, 1]] },
    { w: 2, group: [['c17a_moss', 1, 1], ['c17a_rust', 1, 1]] },
    { w: 1, group: [['c17a_moss', 1, 1], ['c17a_chime', 1, 1]] },
  ],
};

// きまった 戦い。台本は ['battle', 'c17a_pikapikan']
//   たおさない（HP 1 で 手が 止まる ＝ 勝ち）。にげられない
export const FIXED_C17A = { [C17A_BATTLE.pika]: { group: [[C17A_PIKA, 1, 1]], bg: C17A_BG.iron, bgm: C17A_TRACKS.mid, canFlee: false, boss: true } };
// 出現表 → 戦いの 背景
export const ZONE_BG_C17A = { [C17A_TABLE.iron]: C17A_BG.iron };
