// 第4部 第3章 第3幕「四つのほしがり」の てきの くみあわせ（B: 戦い。encounters.js で まぜる）
//   国ごとに 1しゅ。1〜2ひき（家族が 分かれて いても 重く ならない）
import { C14C_BATTLE, C14C_TABLE, C14C_TRACKS, C14C_BG, C14C_LANDS } from '../maps/c14c-flags.js';
import './boss-hints-c14c.js'; // 負けた 時の ヒントの 文

export const ENCOUNTERS_C14C = Object.fromEntries(C14C_LANDS.map((k) => [C14C_TABLE[k], [
  { w: 5, group: [[`c14c_m_${k}`, 1, 1]] },
  { w: 3, group: [[`c14c_m_${k}`, 2, 2]] },
]]));
// きまった 戦い。台本は ['battle', 'c14c_hw'] など。たおさない（HP 1 で 弱った すがた ＝ 勝ち）・にげられない
export const FIXED_C14C = Object.fromEntries(C14C_LANDS.map((k) => [C14C_BATTLE[k], { group: [[C14C_BATTLE[k], 1, 1]], bg: C14C_BG[k], bgm: C14C_TRACKS.hoshi, canFlee: false, boss: true }]));
export const ZONE_BG_C14C = Object.fromEntries(C14C_LANDS.map((k) => [C14C_TABLE[k], C14C_BG[k]]));
