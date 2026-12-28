// 第6部 第1章 第1幕の てきの くみあわせ（戦いの 係。encounters.js で まぜる）※ ネタバレ注意
import { C18A_IKARI, C18A_NOMI } from './monsters-c18a.js';
import { C18A_BATTLE, C18A_BG, C18A_TABLE, C18A_TRACKS } from '../maps/c18a-flags.js';
import './boss-hints-c18a.js'; // 負けた 時の ヒントの 文

export const ENCOUNTERS_C18A = {
  // 吹きだまりの浜
  [C18A_TABLE.drift]: [
    { w: 3, group: [['c18a_tako', 1, 2]] },
    { w: 4, group: [['c18a_fumi', 1, 2]] },
    { w: 3, group: [['c18a_ho', 1, 2]] },
    { w: 2, group: [['c18a_ho', 1, 1], ['c18a_tako', 1, 1]] },
    { w: 2, group: [['c18a_fumi', 1, 1], ['c18a_ho', 1, 1]] },
    { w: 1, group: [['c18a_tako', 1, 1], ['c18a_fumi', 1, 1], ['c18a_ho', 1, 1]] },
  ],
  // 船の山
  [C18A_TABLE.wreck]: [
    { w: 4, group: [['c18a_keel', 1, 2]] },
    { w: 3, group: [['c18a_zou', 1, 1], ['c18a_keel', 1, 1]] },
    { w: 3, group: [['c18a_sencho', 1, 1]] },
    { w: 2, group: [['c18a_sencho', 1, 1], ['c18a_zou', 1, 1]] },
    { w: 2, group: [['c18a_zou', 1, 2]] },
    { w: 1, group: [['c18a_keel', 1, 1], ['c18a_zou', 1, 1], ['c18a_sencho', 1, 1]] },
  ],
};

// きまった 戦い。台本は ['battle', 'c18a_ikari']・['battle', 'c18a_funanomi']。どちらも 倒す・にげられない
export const FIXED_C18A = {
  [C18A_BATTLE.ikari]: { group: [[C18A_IKARI, 1, 1]], bg: C18A_BG.wreck, bgm: C18A_TRACKS.mid, canFlee: false, boss: true },
  [C18A_BATTLE.funanomi]: { group: [[C18A_NOMI, 1, 1]], bg: C18A_BG.top, bgm: C18A_TRACKS.boss, canFlee: false, boss: true },
};
// 出現表 → 戦いの 背景
export const ZONE_BG_C18A = { [C18A_TABLE.drift]: C18A_BG.drift, [C18A_TABLE.wreck]: C18A_BG.wreck };
