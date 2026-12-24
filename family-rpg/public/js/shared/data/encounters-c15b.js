// 第5部 第1章 第2幕「草の海」の てきの くみあわせ（戦いの 係。encounters.js で まぜる）
import { C15B_WING, C15B_DOSUN } from './monsters-c15b.js';
import { C15B_BATTLE, C15B_TABLE, C15B_TRACKS, C15B_BG } from '../maps/c15b-flags.js';
import './boss-hints-c15b.js'; // 負けた 時の ヒントの 文

export const ENCOUNTERS_C15B = {
  // 草の 海（どこまでも 歩ける ので、いろいろな 魔物に 会える）
  [C15B_TABLE.sea]: [
    { w: 4, group: [['c15b_ostrich', 1, 2]] },
    { w: 4, group: [['c15b_lizard', 1, 2]] },
    { w: 3, group: [['c15b_mole', 1, 1]] },
    { w: 2, group: [['c15b_flower', 1, 1]] },
    { w: 2, group: [['c15b_mole', 1, 1], ['c15b_ostrich', 1, 1]] },
  ],
  // 首長の 背中の 虫（すきに 戦う）
  [C15B_TABLE.back]: [
    { w: 4, group: [['c15b_kite', 1, 1]] },
    { w: 3, group: [['c15b_seed', 1, 2]] },
    { w: 2, group: [['c15b_kite', 1, 1], ['c15b_seed', 1, 1]] },
  ],
  // 渡り鳥の 岩
  [C15B_TABLE.rock]: [
    { w: 4, group: [['c15b_seed', 1, 2]] },
    { w: 3, group: [['c15b_kite', 1, 2]] },
    { w: 2, group: [['c15b_flower', 1, 1], ['c15b_seed', 1, 1]] },
  ],
};
export const C15B_ZONES = Object.keys(ENCOUNTERS_C15B);

// きまった 戦い。台本は ['battle', 'c15b_wing']・['battle', 'c15b_dosun']
//   どちらも たおさない（HP 1 で 下りて くる・また ねむる ＝ 勝ち）。にげられない。スピカは かならず 出る
export const FIXED_C15B = {
  [C15B_BATTLE.wing]: { group: [[C15B_WING, 1, 1]], bg: C15B_BG.rock, bgm: C15B_TRACKS.wing, canFlee: false, boss: true },
  [C15B_BATTLE.dosun]: { group: [[C15B_DOSUN, 1, 1]], bg: C15B_BG.nest, bgm: C15B_TRACKS.boss, canFlee: false, boss: true },
};
// 出現表 → 戦いの 背景（絵の 係。絵が ない 間は 今 ある 背景）
export const ZONE_BG_C15B = { [C15B_TABLE.sea]: C15B_BG.sea, [C15B_TABLE.back]: C15B_BG.back, [C15B_TABLE.rock]: C15B_BG.rock };
