// 第5部 第2章 第4幕「燃える氷」の てきの くみあわせ（戦いの 係。encounters.js で まぜる）
import { C16D_HIEMOE } from './monsters-c16d.js';
import { C16D_BATTLE, C16D_BG, C16D_TABLE, C16D_TRACKS } from '../maps/c16d-flags.js';
import './boss-hints-c16d.js'; // 負けた 時の ヒントの 文

export const ENCOUNTERS_C16D = {
  // 根の 道
  [C16D_TABLE.root]: [
    { w: 4, group: [['c16d_mouse', 1, 2]] },
    { w: 4, group: [['c16d_shroom', 1, 1]] },
    { w: 3, group: [['c16d_mouse', 1, 1], ['c16d_shroom', 1, 1]] },
    { w: 1, group: [['c16d_moleling', 1, 1]] },
  ],
  // 光る 森
  [C16D_TABLE.forest]: [
    { w: 4, group: [['c16d_moleling', 1, 2]] },
    { w: 4, group: [['c16d_jelly', 1, 1]] },
    { w: 2, group: [['c16d_moleling', 1, 1], ['c16d_jelly', 1, 1]] },
    { w: 1, group: [['c16d_shroom', 1, 1], ['c16d_jelly', 1, 1]] },
  ],
};

// きまった 戦い。台本は ['battle', 'c16d_hiemoe']
//   たおさない（HP 1 で まるい 湯気に なる ＝ 勝ち）。にげられない。相棒が となりで 助ける（battle-pal16.js）
export const FIXED_C16D = { [C16D_BATTLE.hiemoe]: { group: [[C16D_HIEMOE, 1, 1]], bg: C16D_BG.heart, bgm: C16D_TRACKS.boss, canFlee: false, boss: true } };
// 出現表 → 戦いの 背景
export const ZONE_BG_C16D = { [C16D_TABLE.root]: C16D_BG.root, [C16D_TABLE.forest]: C16D_BG.forest };
