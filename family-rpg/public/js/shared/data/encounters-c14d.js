// 第4部 第3章 第4幕「わけあう日」の てきの くみあわせ（B: 戦い。encounters.js で まぜる）
//   谷の いちばん 下（t14d_deep。Lv154）… 1〜3びき
import { C14D_BATTLE, C14D_TABLE, C14D_TRACKS, C14D_BG } from '../maps/c14d-flags.js';
import './boss-hints-c14d.js'; // 負けた 時の ヒントの 文

export const ENCOUNTERS_C14D = {
  [C14D_TABLE.deep]: [
    { w: 3, group: [['c14d_m_plate', 1, 1]] },
    { w: 3, group: [['c14d_m_chair', 1, 1], ['c14d_m_mist', 1, 1]] },
    { w: 3, group: [['c14d_m_page', 1, 2]] },
    { w: 2, group: [['c14d_m_plate', 1, 1], ['c14d_m_page', 1, 1]] },
    { w: 2, group: [['c14d_m_chair', 1, 2]] },
    { w: 1, group: [['c14d_m_page', 1, 1], ['c14d_m_chair', 1, 1], ['c14d_m_mist', 1, 1]] },
  ],
};
// きまった 戦い。台本は ['battle', 'c14d_big']。たおさない（みんなで わけたら 勝ち）・にげられない
export const FIXED_C14D = { [C14D_BATTLE.big]: { group: [[C14D_BATTLE.big, 1, 1]], bg: C14D_BG.big, bgm: C14D_TRACKS.big, canFlee: false, boss: true } };
export const ZONE_BG_C14D = { [C14D_TABLE.deep]: C14D_BG.deep };
