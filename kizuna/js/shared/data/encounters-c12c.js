// 第4部 第1章 第3幕「水をためる国」の てきの くみあわせ（B: 戦い。encounters.js で まぜる）
// 出現表の 名前は A（マップ）との 約束（docs/plan-part4.md の 8-1・8-3）
//   t12c_field … かれ川の 道（大陸の 西の かれた 谷。Lv131〜132）
//   t12c_dam   … 大ダム（ダムの 中の 機械の 通路。Lv132〜133）
// ふつうの 戦いの 長さ: 超級職 4人で 1回 30〜50秒（tools/sim-ch9-field.mjs の SUPER=1）
import { C12C_BUBBLEBOY, C12C_WAIDAM } from './monsters-c12c.js?v=fe13f94bb44c';
import { C12C_BATTLE_B as C12C_BATTLE, C12C_TABLE_B as C12C_TABLE, C12C_TRACKS_B as C12C_TRACKS, C12C_BG_B as C12C_BG } from '../maps/c12c-flags.js?v=fe13f94bb44c';
// 負けた 時の ヒントの 文（boss-hints-c12c.js が mergeBossHints を よぶ）
import './boss-hints-c12c.js?v=fe13f94bb44c';

export const ENCOUNTERS_C12C = {
  [C12C_TABLE.field]: [
    { w: 5, group: [['c12c_frog', 1, 2]] },
    { w: 3, group: [['c12c_vulture', 1, 2]] },
    { w: 2, group: [['c12c_bonefish', 1, 1]] },
    { w: 2, group: [['c12c_frog', 1, 1], ['c12c_vulture', 1, 1]] },
    { w: 2, group: [['c12c_bonefish', 1, 1], ['c12c_frog', 1, 1]] },
  ],
  [C12C_TABLE.dam]: [
    { w: 5, group: [['c12c_guard', 1, 2]] },
    { w: 3, group: [['c12c_beetle', 1, 1]] },
    { w: 2, group: [['c12c_spider', 1, 1]] },
    { w: 2, group: [['c12c_guard', 1, 1], ['c12c_beetle', 1, 1]] },
    { w: 2, group: [['c12c_spider', 1, 1], ['c12c_guard', 1, 1]] },
  ],
};
export const C12C_ZONES = Object.keys(ENCOUNTERS_C12C);

// きまった 戦い（docs/plan-part4.md の 8-3）。台本は ['battle', 'c12c_bubble']・['battle', 'c12c_waidam']
//   c12c_bubble … バブルボーイ（1体。あわは 戦いの 中で ふえる。大ダムの とちゅう。Lv132）
//   c12c_waidam … ドクター・ワイダムと ワイダムマシン（1体。ダムの 制御室。Lv133）
//   にげられない。スピカは かならず 出る（てらす・星のうた・第3部の ごほうび も）。曲は F班の id を A班が 入れる（ない 間は ボスの 曲）
export const FIXED_C12C = {
  [C12C_BATTLE.bubble]: { group: [[C12C_BUBBLEBOY, 1, 1]], bg: C12C_BG.dam, bgm: C12C_TRACKS.bubble, canFlee: false, boss: true },
  [C12C_BATTLE.waidam]: { group: [[C12C_WAIDAM, 1, 1]], bg: C12C_BG.control, bgm: C12C_TRACKS.waidam, canFlee: false, boss: true },
};

// 出現表 → 戦いの 背景（client/render/c12c-bg.js）
export const ZONE_BG_C12C = { [C12C_TABLE.field]: C12C_BG.field, [C12C_TABLE.dam]: C12C_BG.dam };
