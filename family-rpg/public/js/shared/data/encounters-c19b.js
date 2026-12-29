// 第6部 第2章 第2幕の てきの くみあわせ（戦いの 係。encounters.js で まぜる。名前は docs/part6-c19b.md の 7 と 9 の 表）※ ネタバレ注意
import { C19B_KUSU, C19B_NARI } from './monsters-c19b.js';
import './boss-hints-c19b.js'; // 負けた 時の ヒントの 文

export const T19B = { oto: 't19b_oto', kemuri: 't19b_kemuri' };
export const ENCOUNTERS_C19B = {
  // 音の 島
  [T19B.oto]: [
    { w: 4, group: [['c19b_otogai', 1, 2]] },
    { w: 4, group: [['c19b_shiotsuno', 1, 2]] },
    { w: 4, group: [['c19b_oumu', 1, 2]] },
    { w: 3, group: [['c19b_warekane', 1, 2]] },
    { w: 2, group: [['c19b_shiotsuno', 1, 1], ['c19b_oumu', 1, 1]] },
    { w: 2, group: [['c19b_warekane', 1, 1], ['c19b_otogai', 1, 1]] },
    { w: 1, group: [['c19b_oumu', 3, 3]] },
  ],
  // 夕けむりの 島
  [T19B.kemuri]: [
    { w: 6, group: [['c19b_susu', 1, 3]] },
    { w: 4, group: [['c19b_kemuneko', 1, 2]] },
    { w: 4, group: [['c19b_futa', 1, 2]] },
    { w: 3, group: [['c19b_gotoku', 1, 2]] },
    { w: 2, group: [['c19b_susu', 1, 1], ['c19b_kemuneko', 1, 1]] },
    { w: 2, group: [['c19b_gotoku', 1, 1], ['c19b_futa', 1, 1]] },
    { w: 1, group: [['c19b_futa', 2, 2], ['c19b_susu', 1, 1]] },
  ],
};

// きまった 戦い。台本は ['battle', 'c19b_nariyamazu']・['battle', 'c19b_kusuburi']（にげられない。負けたら ボスの 手前から もう一度）
//   ['battle', 'c19b_naru'] … 寄り道3（音の 島の 四種の 強い ひとむれ。しかけは 無い・にげられる・もう一度 いどめる）
export const FIXED_C19B = {
  c19b_nariyamazu: { group: [[C19B_NARI, 1, 1]], bg: 'c19b_kubo', bgm: 'c19_boss2', canFlee: false, boss: true },
  c19b_kusuburi: { group: [[C19B_KUSU, 1, 1]], bg: 'c19b_ne', bgm: 'c19_boss2', canFlee: false, boss: true },
  c19b_naru: { group: [['c19b_otogai', 1, 1], ['c19b_shiotsuno', 1, 1], ['c19b_oumu', 1, 1], ['c19b_warekane', 1, 1]], bg: 'c19b_kubo', canFlee: true },
};
// 出現表 → 戦いの 背景
export const ZONE_BG_C19B = { [T19B.oto]: 'c19b_oto', [T19B.kemuri]: 'c19b_machi' };
