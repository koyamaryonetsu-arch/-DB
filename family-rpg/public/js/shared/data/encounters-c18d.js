// 第6部 第1章 第4幕の てきの くみあわせ（戦いの 係。encounters.js で まぜる）※ ネタバレ注意
import { C18D_IKI, C18D_KARI, C18D_OOIKI } from './monsters-c18d.js';
import { C18D_BATTLE, C18D_BG, C18D_TABLE, C18D_TRACKS } from '../maps/c18d-flags.js';
import { C18A_TRACKS } from '../maps/c18a-flags.js';
import './boss-hints-c18d.js'; // 負けた 時の ヒントの 文

export const ENCOUNTERS_C18D = {
  // からの 巣の 森
  [C18D_TABLE.nest]: [
    { w: 4, group: [['c18d_kumo', 1, 2]] },
    { w: 4, group: [['c18d_eda', 1, 2]] },
    { w: 3, group: [['c18d_hane', 1, 2]] },
    { w: 3, group: [['c18d_kara', 1, 2]] },
    { w: 2, group: [['c18d_hane', 1, 1], ['c18d_eda', 1, 1]] },
    { w: 2, group: [['c18d_kumo', 1, 1], ['c18d_kara', 1, 1]] },
    { w: 1, group: [['c18d_eda', 1, 1], ['c18d_kumo', 1, 1], ['c18d_hane', 1, 1]] },
  ],
  // 幹の 中
  [C18D_TABLE.trunk]: [
    { w: 4, group: [['c18d_nenrin', 1, 2]] },
    { w: 4, group: [['c18d_hazure', 1, 2]] },
    { w: 3, group: [['c18d_nenrin', 1, 1], ['c18d_hazure', 1, 1]] },
    { w: 1, group: [['c18d_hazure', 3, 3]] },
    { w: 1, group: [['c18d_hazure', 2, 2], ['c18d_nenrin', 1, 1]] },
    { w: 1, group: [['c18d_hazure', 1, 1], ['c18d_nenrin', 2, 2]] },
  ],
};

// きまった 戦い。台本は ['battle', 'c18d_karisu']・['battle', 'c18d_ikizumari']（にげられない）・['battle', 'c18d_ooiki']（寄り道。にげられる・何度でも）
export const FIXED_C18D = {
  [C18D_BATTLE.karisu]: { group: [[C18D_KARI, 1, 1]], bg: C18D_BG.nest, bgm: C18A_TRACKS.mid, canFlee: false, boss: true },
  [C18D_BATTLE.ikizumari]: { group: [[C18D_IKI, 1, 1]], bg: C18D_BG.uro, bgm: C18D_TRACKS.boss, canFlee: false, boss: true },
  [C18D_BATTLE.ooiki]: { group: [[C18D_OOIKI, 1, 1]], bg: C18D_BG.ne, bgm: C18D_TRACKS.boss, canFlee: true, boss: true },
};
// 出現表 → 戦いの 背景
export const ZONE_BG_C18D = { [C18D_TABLE.nest]: C18D_BG.nest, [C18D_TABLE.trunk]: C18D_BG.trunk };
