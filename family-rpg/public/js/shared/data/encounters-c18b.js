// 第6部 第1章 第2幕の てきの くみあわせ（戦いの 係。encounters.js で まぜる）※ ネタバレ注意
import { C18B_TSUNA, C18B_KOE } from './monsters-c18b.js';
import { C18B_BATTLE, C18B_BG, C18B_TABLE, C18B_TRACKS } from '../maps/c18b-flags.js';
import { C18A_TRACKS } from '../maps/c18a-flags.js';
import './boss-hints-c18b.js'; // 負けた 時の ヒントの 文

export const ENCOUNTERS_C18B = {
  // 宙づりの船団
  [C18B_TABLE.rope]: [
    { w: 4, group: [['c18b_kagi', 1, 2]] },
    { w: 3, group: [['c18b_ita', 1, 2]] },
    { w: 3, group: [['c18b_uwagi', 1, 2]] },
    { w: 2, group: [['c18b_uwagi', 1, 1], ['c18b_kagi', 1, 1]] },
    { w: 2, group: [['c18b_ita', 1, 1], ['c18b_uwagi', 1, 1]] },
    { w: 1, group: [['c18b_kagi', 1, 1], ['c18b_ita', 1, 1], ['c18b_uwagi', 1, 1]] },
  ],
  // びんの山（眠って いる 魔物と、より道「夜の山番」も ここから 引く。夜の山番は 2組ぶんを 1つの 群れに する〈4ひきまで〉ので、1組を 小さく して ある ＝ 平均 1.4ひき・HP も 船団より 少し 少ない）
  [C18B_TABLE.bottle]: [
    { w: 4, group: [['c18b_yado', 1, 1]] },
    { w: 4, group: [['c18b_bin', 1, 1]] },
    { w: 3, group: [['c18b_tegami', 1, 1]] },
    { w: 2, group: [['c18b_bin', 2, 2]] },
    { w: 2, group: [['c18b_yado', 1, 1], ['c18b_bin', 1, 1]] },
    { w: 2, group: [['c18b_tegami', 1, 1], ['c18b_yado', 1, 1]] },
  ],
};

// きまった 戦い。台本は ['battle', 'c18b_tsuna']・['battle', 'c18b_koe']。にげられない
export const FIXED_C18B = {
  [C18B_BATTLE.tsuna]: { group: [[C18B_TSUNA, 1, 1]], bg: C18B_BG.rope, bgm: C18A_TRACKS.mid, canFlee: false, boss: true },
  [C18B_BATTLE.koe]: { group: [[C18B_KOE, 1, 1]], bg: C18B_BG.bottle, bgm: C18B_TRACKS.boss, canFlee: false, boss: true },
};
// 出現表 → 戦いの 背景
export const ZONE_BG_C18B = { [C18B_TABLE.rope]: C18B_BG.rope, [C18B_TABLE.bottle]: C18B_BG.bottle };
