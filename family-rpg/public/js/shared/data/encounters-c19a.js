// 第6部 第2章 第1幕の てきの くみあわせ（戦いの 係。encounters.js で まぜる）※ ネタバレ注意
import { C19A_AME, C19A_NEKO } from './monsters-c19a.js';
import { C19A_BATTLE, C19A_BG, C19A_TABLE, C19A_TRACKS } from '../maps/c19a-flags.js';

export const ENCOUNTERS_C19A = {
  // 種の 島
  [C19A_TABLE.tane]: [
    { w: 4, group: [['c19a_jishi', 1, 2]] },
    { w: 4, group: [['c19a_hamaki', 1, 2]] },
    { w: 4, group: [['c19a_korogari', 1, 2]] },
    { w: 3, group: [['c19a_tamari', 1, 2]] },
    { w: 2, group: [['c19a_jishi', 1, 1], ['c19a_korogari', 1, 1]] },
    { w: 2, group: [['c19a_tamari', 1, 1], ['c19a_hamaki', 1, 1]] },
    { w: 1, group: [['c19a_korogari', 3, 3]] },
  ],
  // 雨の 島
  [C19A_TABLE.ame]: [
    { w: 4, group: [['c19a_kasa', 1, 2]] },
    { w: 4, group: [['c19a_nagagutu', 1, 2]] },
    { w: 4, group: [['c19a_kagetori', 1, 2]] },
    { w: 3, group: [['c19a_sekitome', 1, 2]] },
    { w: 2, group: [['c19a_kasa', 1, 1], ['c19a_nagagutu', 1, 1]] },
    { w: 2, group: [['c19a_sekitome', 1, 1], ['c19a_kagetori', 1, 1]] },
    { w: 1, group: [['c19a_kasa', 2, 2], ['c19a_kagetori', 1, 1]] },
  ],
};

// きまった 戦い。台本は ['battle', 'c19a_nekosogi']・['battle', 'c19a_nagaame']（にげられない。負けたら ボスの 手前から もう一度）
export const FIXED_C19A = {
  [C19A_BATTLE.nekosogi]: { group: [[C19A_NEKO, 1, 1]], bg: C19A_BG.ana, bgm: C19A_TRACKS.boss, canFlee: false, boss: true },
  [C19A_BATTLE.nagaame]: { group: [[C19A_AME, 1, 1]], bg: C19A_BG.ue, bgm: C19A_TRACKS.boss, canFlee: false, boss: true },
};
// 出現表 → 戦いの 背景
export const ZONE_BG_C19A = { [C19A_TABLE.tane]: C19A_BG.tane, [C19A_TABLE.ame]: C19A_BG.ame };
