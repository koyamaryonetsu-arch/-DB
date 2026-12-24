// 第5部 第2章 第1幕「熱いおとなり、寒いおとなり」の てきの くみあわせ（戦いの 係。encounters.js で まぜる）
import { C16A_NOBOSE } from './monsters-c16a.js';
import { C16A_BATTLE, C16A_BG, C16A_TABLE, C16A_TRACKS } from '../maps/c16a-flags.js';
import './boss-hints-c16a.js'; // 負けた 時の ヒントの 文

export const ENCOUNTERS_C16A = {
  // 北への 道・湯けむりの 谷
  [C16A_TABLE.valley]: [
    { w: 3, group: [['c16a_pebble', 1, 2]] },
    { w: 3, group: [['c16a_icicle', 1, 2]] },
    { w: 3, group: [['c16a_half', 1, 1]] },
    { w: 3, group: [['c16a_bird', 1, 1]] },
    { w: 2, group: [['c16a_pebble', 1, 1], ['c16a_icicle', 1, 1]] },
    { w: 1, group: [['c16a_half', 1, 1], ['c16a_bird', 1, 1]] },
  ],
  // 湯気の 洞くつ 1・2
  [C16A_TABLE.cave]: [
    { w: 4, group: [['c16a_steam', 1, 2]] },
    { w: 4, group: [['c16a_toad', 1, 1]] },
    { w: 2, group: [['c16a_steam', 1, 1], ['c16a_toad', 1, 1]] },
    { w: 1, group: [['c16a_steam', 1, 1], ['c16a_icicle', 1, 1]] },
  ],
};
export const C16A_ZONES = Object.keys(ENCOUNTERS_C16A);

// きまった 戦い。台本は ['battle', 'c16a_nobose']
//   たおさない（HP 1 で すっきりする ＝ 勝ち）。にげられない。スピカは かならず 出る
export const FIXED_C16A = {
  [C16A_BATTLE.nobose]: { group: [[C16A_NOBOSE, 1, 1]], bg: C16A_BG.cave, bgm: C16A_TRACKS.nobose, canFlee: false, boss: true },
};
// 出現表 → 戦いの 背景
export const ZONE_BG_C16A = { [C16A_TABLE.valley]: C16A_BG.valley, [C16A_TABLE.cave]: C16A_BG.cave };
