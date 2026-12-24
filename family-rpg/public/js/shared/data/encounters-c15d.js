// 第5部 第1章 第4幕「大あごの王」の てきの くみあわせ（戦いの 係。encounters.js で まぜる）
import { C15D_KING, C15D_PACK } from './monsters-c15d.js';
import { C15D_BATTLE, C15D_BG, C15D_TABLE, C15D_TRACKS } from '../maps/c15d-flags.js';
import './boss-hints-c15d.js'; // 負けた 時の ヒントの 文

export const ENCOUNTERS_C15D = {
  // 骨の 谷
  [C15D_TABLE.bone]: [
    { w: 3, group: [['c15d_skull', 1, 1]] },
    { w: 4, group: [['c15d_club', 1, 2]] },
    { w: 3, group: [['c15d_dust', 1, 1]] },
    { w: 3, group: [['c15d_vulture', 1, 1]] },
    { w: 2, group: [['c15d_dust', 1, 1], ['c15d_vulture', 1, 1]] },
  ],
  // 谷の 奥
  [C15D_TABLE.deep]: [
    { w: 5, group: [['c15d_raptor', 1, 2]] },
    { w: 3, group: [['c15d_beetle', 1, 1]] },
    { w: 1, group: [['c15d_skull', 1, 1], ['c15d_beetle', 1, 1]] },
    { w: 1, group: [['c15d_raptor', 1, 1], ['c15d_club', 1, 1]] },
  ],
};
export const C15D_ZONES = Object.keys(ENCOUNTERS_C15D);

// きまった 戦い。台本は ['battle', 'c15d_pack']・['battle', 'c15d_king']
//   長の 曲は 第5部の ふつうの 戦い（battle5。王の 曲は 王まで 取って おく）。どちらも たおさない（HP 1 で 頭を 下げる ＝ 勝ち）。にげられない。スピカは かならず 出る
export const FIXED_C15D = {
  [C15D_BATTLE.pack]: { group: [[C15D_PACK, 1, 1]], bg: C15D_BG.bone, bgm: 'battle5', canFlee: false, boss: true },
  [C15D_BATTLE.king]: { group: [[C15D_KING, 1, 1]], bg: C15D_BG.deep, bgm: C15D_TRACKS.king, canFlee: false, boss: true },
};
// 出現表 → 戦いの 背景
export const ZONE_BG_C15D = { [C15D_TABLE.bone]: C15D_BG.bone, [C15D_TABLE.deep]: C15D_BG.deep };
