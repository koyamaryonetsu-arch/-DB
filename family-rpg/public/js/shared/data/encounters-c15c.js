// 第5部 第1章 第3幕「ドンドコ村」の てきの くみあわせ（戦いの 係。encounters.js で まぜる）
import { C15C_CAGE, C15C_CAPTAIN } from './monsters-c15c.js';
import { C15C_BATTLE, C15C_TABLE, C15C_TRACKS, C15C_BG } from '../maps/c15c-flags.js';
import './boss-hints-c15c.js'; // 負けた 時の ヒントの 文

export const ENCOUNTERS_C15C = {
  // 密林
  [C15C_TABLE.jungle]: [
    { w: 3, group: [['c15c_frog', 1, 1]] },
    { w: 3, group: [['c15c_vine', 1, 2]] },
    { w: 2, group: [['c15c_flower', 1, 1]] },
    { w: 2, group: [['c15c_leaf', 1, 1]] },
    { w: 2, group: [['c15c_flower', 1, 1], ['c15c_leaf', 1, 1]] },
  ],
  // 滝と 滝の うら
  [C15C_TABLE.fall]: [
    { w: 4, group: [['c15c_otter', 1, 2]] },
    { w: 4, group: [['c15c_toucan', 1, 2]] },
    { w: 2, group: [['c15c_frog', 1, 1], ['c15c_toucan', 1, 1]] },
  ],
  // 船団の 入江（夜）
  [C15C_TABLE.cove]: [
    { w: 3, group: [['c15c_otter', 1, 2]] },
    { w: 3, group: [['c15c_toucan', 1, 2]] },
    { w: 2, group: [['c15c_vine', 1, 1], ['c15c_otter', 1, 1]] },
  ],
};
export const C15C_ZONES = Object.keys(ENCOUNTERS_C15C);

// きまった 戦い。台本は ['battle', 'c15c_cage']・['battle', 'c15c_captain']
//   どちらも たおさない（HP 1 で 目を 回す・逃げて いく ＝ 勝ち）。にげられない。スピカは かならず 出る
export const FIXED_C15C = {
  [C15C_BATTLE.cage]: { group: [[C15C_CAGE, 1, 1]], bg: C15C_BG.cove, bgm: C15C_TRACKS.boss, canFlee: false, boss: true },
  [C15C_BATTLE.captain]: { group: [[C15C_CAPTAIN, 1, 1]], bg: C15C_BG.cove, bgm: C15C_TRACKS.boss, canFlee: false, boss: true },
};
// 出現表 → 戦いの 背景（絵の 係。絵が ない 間は 今 ある 背景）
export const ZONE_BG_C15C = { [C15C_TABLE.jungle]: C15C_BG.jungle, [C15C_TABLE.fall]: C15C_BG.fall, [C15C_TABLE.cove]: C15C_BG.cove };
