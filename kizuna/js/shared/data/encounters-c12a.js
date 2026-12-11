// 第4部 第1章 第1幕「流れついた手紙」の てきの くみあわせ（B: 戦い。encounters.js で まぜる）
// 出現表の 名前は A（マップ）との 約束（docs/plan-part4.md の 6-1・6-3。表の 名前は B班が きめた）
//   t12a_forest … ミドリナの 森の おく（新しい 小さな 森の マップ。Lv127）
//   t12a_ship1  … 砂に うもれた 大昔の 船 上の 2階（Lv128）
//   t12a_ship2  … 砂に うもれた 大昔の 船 下の 2階（船倉の 前まで。Lv128）
//   t12a_isle   … 月の わたの 島（月の都の 外。Lv129）
// ふつうの 戦いの 長さ: 超級職 4人で 1回 30〜50秒（tools/sim-ch9-field.mjs の SUPER=1）
import { C12A_ELDER, C12A_MUSA, C12A_KOJI, C12A_NYANJI, C12A_TAKO, C12A_LEG } from './monsters-c12a.js?v=8ca426d403f1';
import { C12A_BATTLE_B as C12A_BATTLE, C12A_TRACKS_B as C12A_TRACKS, C12A_BG_B as C12A_BG } from '../maps/c12a-flags.js?v=8ca426d403f1';
// 負けた 時の ヒントの 文（boss-hints-c12a.js が mergeBossHints を よぶ）
import './boss-hints-c12a.js?v=8ca426d403f1';

export const ENCOUNTERS_C12A = {
  t12a_forest: [
    { w: 5, group: [['c12a_kodama', 1, 2]] },
    { w: 4, group: [['c12a_wolf', 1, 2]] },
    { w: 3, group: [['c12a_wolf', 1, 1], ['c12a_kodama', 1, 1]] },
  ],
  t12a_ship1: [
    { w: 5, group: [['c12a_mummy', 1, 2]] },
    { w: 1, group: [['c12a_scorp', 1, 1]] },
    { w: 2, group: [['c12a_mummy', 1, 1], ['c12a_scorp', 1, 1]] },
  ],
  t12a_ship2: [
    { w: 4, group: [['c12a_mummy', 1, 2]] },
    { w: 1, group: [['c12a_scorp', 1, 1]] },
    { w: 2, group: [['c12a_mummy', 1, 1], ['c12a_scorp', 1, 1]] },
  ],
  t12a_isle: [
    { w: 5, group: [['c12a_sheep', 1, 2]] },
    { w: 1, group: [['c12a_hare', 1, 1]] },
    { w: 3, group: [['c12a_hare', 1, 1], ['c12a_sheep', 1, 1]] },
  ],
};
export const C12A_ZONES = Object.keys(ENCOUNTERS_C12A);

// きまった 戦い（docs/plan-part4.md の 6-3）。台本は ['battle', 'c12a_pocket']・['battle', 'c12a_octopus']
//   c12a_elder … 森の 長老（しかの 長老との 力くらべ。ミドリナの 森の おく。Lv128。たおさない ＝ HP 1 で みとめる）
//   c12a_pocket … ポケット団（ムーサ・コージ・ニャンジ ＝ 3体。砂に うもれた 船の 船倉。Lv128）
//   c12a_octopus … ポケット団と 大ダコ（本体 ＋ 足 4本 ＝ 5体。カモメ港の 進水式。Lv129）
//   にげられない。スピカは かならず 出る（てらす・星のうた・第3部の ごほうび も）。曲は F班の c12a_pocket・c12a_octopus
export const FIXED_C12A = {
  [C12A_BATTLE.elder]: { group: [[C12A_ELDER, 1, 1]], bg: C12A_BG.forest, bgm: C12A_TRACKS.elder, canFlee: false, boss: true },
  [C12A_BATTLE.pocket]: { group: [[C12A_MUSA, 1, 1], [C12A_KOJI, 1, 1], [C12A_NYANJI, 1, 1]], bg: C12A_BG.ship, bgm: C12A_TRACKS.pocket, canFlee: false, boss: true },
  [C12A_BATTLE.octopus]: { group: [[C12A_TAKO, 1, 1], [C12A_LEG, 4, 4]], bg: C12A_BG.port, bgm: C12A_TRACKS.octopus, canFlee: false, boss: true },
};

// 出現表 → 戦いの 背景（client/render/c12a-bg.js）
export const ZONE_BG_C12A = { t12a_forest: C12A_BG.forest, t12a_ship1: C12A_BG.ship, t12a_ship2: C12A_BG.ship, t12a_isle: C12A_BG.isle };
