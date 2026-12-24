// 第4部 第3章 第2幕「五つめの国」の てきの くみあわせ（B: 戦い。encounters.js で まぜる）
//   t14b_stalk … 豆の木 1・2（Lv149）／ t14b_house … 雲の上の屋敷 1・2（Lv150）
// ふつうの 戦いの 長さ: 超級職 4人で 1回 30〜50秒（tools/sim-ch9-field.mjs の SUPER=1）
import { C14B_GOOSE, C14B_GIANT } from './monsters-c14b.js';
import { C14B_BATTLE, C14B_TABLE, C14B_TRACKS, C14B_BG } from '../maps/c14b-flags.js';
import './boss-hints-c14b.js'; // 負けた 時の ヒントの 文

export const ENCOUNTERS_C14B = {
  [C14B_TABLE.stalk]: [
    { w: 4, group: [['c14b_bean', 1, 2]] },
    { w: 3, group: [['c14b_vine', 1, 1]] },
    { w: 3, group: [['c14b_beetle', 1, 2]] },
    { w: 2, group: [['c14b_vine', 1, 1], ['c14b_bean', 1, 1]] },
  ],
  [C14B_TABLE.house]: [
    { w: 4, group: [['c14b_cushion', 1, 2]] },
    { w: 3, group: [['c14b_teapot', 1, 1]] },
    { w: 3, group: [['c14b_clock', 1, 1]] },
    { w: 2, group: [['c14b_teapot', 1, 1], ['c14b_cushion', 1, 1]] },
    { w: 2, group: [['c14b_clock', 1, 1], ['c14b_teapot', 1, 1]] },
  ],
};
export const C14B_ZONES = Object.keys(ENCOUNTERS_C14B);

// きまった 戦い。台本は ['battle', 'c14b_goose']・['battle', 'c14b_giant']
//   どちらも たおさない（HP 1 で 座りこむ ＝ 勝ち）。にげられない。スピカは かならず 出る
export const FIXED_C14B = {
  [C14B_BATTLE.goose]: { group: [[C14B_GOOSE, 1, 1]], bg: C14B_BG.house, bgm: C14B_TRACKS.goose, canFlee: false, boss: true },
  [C14B_BATTLE.giant]: { group: [[C14B_GIANT, 1, 1]], bg: C14B_BG.hall, bgm: C14B_TRACKS.giant, canFlee: false, boss: true },
};
// 出現表 → 戦いの 背景（client/render/c14b-bg.js）
export const ZONE_BG_C14B = { [C14B_TABLE.stalk]: C14B_BG.stalk, [C14B_TABLE.house]: C14B_BG.house };
