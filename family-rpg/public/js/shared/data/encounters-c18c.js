// 第6部 第1章 第3幕の てきの くみあわせ（戦いの 係。encounters.js で まぜる）※ ネタバレ注意
import { C18C_HIKUI, C18C_HOKO } from './monsters-c18c.js';
import { C18C_BATTLE, C18C_BG, C18C_TABLE, C18C_TRACKS } from '../maps/c18c-flags.js';
import { C18A_TRACKS } from '../maps/c18a-flags.js';
import './boss-hints-c18c.js'; // 負けた 時の ヒントの 文

export const ENCOUNTERS_C18C = {
  // 帆の 上
  [C18C_TABLE.sail]: [
    { w: 4, group: [['c18c_tsugi', 1, 2]] },
    { w: 4, group: [['c18c_ito', 1, 2]] },
    { w: 3, group: [['c18c_yonabe', 1, 2]] },
    { w: 3, group: [['c18c_teru', 1, 2]] },
    { w: 2, group: [['c18c_yonabe', 1, 1], ['c18c_tsugi', 1, 1]] },
    { w: 2, group: [['c18c_ito', 1, 1], ['c18c_teru', 1, 1]] },
    { w: 1, group: [['c18c_tsugi', 1, 1], ['c18c_ito', 1, 1], ['c18c_yonabe', 1, 1]] },
  ],
  // 町の 床下の 綱倉
  [C18C_TABLE.hold]: [
    { w: 4, group: [['c18c_nezumi', 1, 2]] },
    { w: 4, group: [['c18c_nukegara', 1, 2]] },
    { w: 3, group: [['c18c_nezumi', 1, 1], ['c18c_nukegara', 1, 1]] },
    { w: 1, group: [['c18c_nezumi', 3, 3]] },
    { w: 1, group: [['c18c_nezumi', 2, 2], ['c18c_nukegara', 1, 1]] },
    { w: 1, group: [['c18c_nezumi', 1, 1], ['c18c_nukegara', 2, 2]] },
  ],
};

// きまった 戦い。台本は ['battle', 'c18c_hikui']・['battle', 'c18c_hokorobi']。にげられない
export const FIXED_C18C = {
  [C18C_BATTLE.hikui]: { group: [[C18C_HIKUI, 1, 1]], bg: C18C_BG.sail, bgm: C18A_TRACKS.mid, canFlee: false, boss: true },
  [C18C_BATTLE.hokorobi]: { group: [[C18C_HOKO, 1, 1]], bg: C18C_BG.top, bgm: C18C_TRACKS.boss, canFlee: false, boss: true },
};
// 出現表 → 戦いの 背景
export const ZONE_BG_C18C = { [C18C_TABLE.sail]: C18C_BG.sail, [C18C_TABLE.hold]: C18C_BG.hold };
