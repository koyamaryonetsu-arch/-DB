// 第5部 第1章 第1幕「大きな足跡」の てきの くみあわせ（戦いの 係。encounters.js で まぜる）
//   新しい 土地の はじめ なので、ほとんど 1〜2ひき。どうくつは まき貝の 道が せまい ので 1ぴきが 多い
import { C15A_TWIN, C15A_TWIN2, C15A_HERMIT } from './monsters-c15a.js';
import { C15A_BATTLE, C15A_TABLE, C15A_TRACKS, C15A_BG } from '../maps/c15a-flags.js';
import './boss-hints-c15a.js'; // 負けた 時の ヒントの 文

export const ENCOUNTERS_C15A = {
  [C15A_TABLE.beach]: [
    { w: 4, group: [['c15a_runner', 1, 2]] },
    { w: 3, group: [['c15a_shellback', 1, 1]] },
    { w: 3, group: [['c15a_gullsaur', 1, 2]] },
    { w: 2, group: [['c15a_shellback', 1, 1], ['c15a_gullsaur', 1, 1]] },
  ],
  [C15A_TABLE.grass]: [
    { w: 3, group: [['c15a_dome', 1, 2]] },
    { w: 3, group: [['c15a_armor', 1, 1]] },
    { w: 3, group: [['c15a_bug', 1, 2]] },
    { w: 2, group: [['c15a_armor', 1, 1], ['c15a_bug', 1, 1]] },
  ],
  [C15A_TABLE.cave]: [
    { w: 7, group: [['c15a_snail', 1, 2]] },
    { w: 2, group: [['c15a_jelly', 1, 2]] },
    { w: 2, group: [['c15a_snail', 1, 1], ['c15a_jelly', 1, 1]] },
  ],
};
export const C15A_ZONES = Object.keys(ENCOUNTERS_C15A);

// きまった 戦い。台本は ['battle', 'c15a_twin']・['battle', 'c15a_hermit']
//   どちらも たおさない（HP 1 で 砂に もぐる・座りこむ ＝ 勝ち）。にげられない。スピカは かならず 出る
export const FIXED_C15A = {
  [C15A_BATTLE.twin]: { group: [[C15A_TWIN, 1, 1], [C15A_TWIN2, 1, 1]], bg: C15A_BG.shell, bgm: C15A_TRACKS.twin, canFlee: false, boss: true },
  [C15A_BATTLE.hermit]: { group: [[C15A_HERMIT, 1, 1]], bg: C15A_BG.shell, bgm: C15A_TRACKS.hermit, canFlee: false, boss: true },
};
// 出現表 → 戦いの 背景（絵の 係。絵が ない 間は 今 ある 背景）
export const ZONE_BG_C15A = { [C15A_TABLE.beach]: C15A_BG.beach, [C15A_TABLE.grass]: C15A_BG.grass, [C15A_TABLE.cave]: C15A_BG.shell };
