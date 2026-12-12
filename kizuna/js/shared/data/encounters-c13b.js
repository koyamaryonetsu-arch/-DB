// 第4部 第2章 第2幕「明かりの国」の てきの くみあわせ（B: 戦い。encounters.js で まぜる）
// 出現表の 名前は A（マップ）との 約束（docs/plan-part4.md の 12-1・12-3。data/c13b-names-b.js → A班の maps/c13b-flags.js）
//   t13b_road    … 水の都から 灯りの都 ランプールへの 北の 道（ずっと 夕方〜夜。Lv139）
//   t13b_village … かべの 外の よいやみ村の まわり（まっくらな 野原。Lv140）
//   t13b_castle  … 森の おくの 伯爵の 古い 城（ろうそく・肖像画・長い ろうか。Lv141）
// ふつうの 戦いの 長さ: 超級職 4人で 1回 30〜50秒（tools/sim-ch9-field.mjs の SUPER=1）
import { C13B_FRANKEN, C13B_DRACUL } from './monsters-c13b.js?v=2240546546aa';
import { C13B_BATTLE_B as C13B_BATTLE, C13B_TABLE_B as C13B_TABLE, C13B_TRACKS_B as C13B_TRACKS, C13B_BG_B as C13B_BG } from './c13b-names-b.js?v=2240546546aa';
// 負けた 時の ヒントの 文（boss-hints-c13b.js が mergeBossHints を よぶ）
import './boss-hints-c13b.js?v=2240546546aa';

export const ENCOUNTERS_C13B = {
  [C13B_TABLE.road]: [
    { w: 7, group: [['c13b_bat', 1, 2]] },
    { w: 2, group: [['c13b_owl', 1, 2]] },
    { w: 2, group: [['c13b_bat', 1, 1], ['c13b_owl', 1, 1]] },
  ],
  [C13B_TABLE.village]: [
    { w: 6, group: [['c13b_candle', 1, 2]] },
    { w: 1, group: [['c13b_cat', 1, 1]] },
    { w: 2, group: [['c13b_candle', 1, 1], ['c13b_cat', 1, 1]] },
  ],
  [C13B_TABLE.castle]: [
    { w: 5, group: [['c13b_armor', 1, 2]] },
    { w: 1, group: [['c13b_gargoyle', 1, 1]] },
    { w: 2, group: [['c13b_armor', 1, 1], ['c13b_gargoyle', 1, 1]] },
  ],
};
export const C13B_ZONES = Object.keys(ENCOUNTERS_C13B);

// きまった 戦い（docs/plan-part4.md の 12-3）。台本は ['battle', 'c13b_franken']・['battle', 'c13b_dracul']
//   c13b_franken … 城の門番 フランケボルト（1体。古い 城の とちゅう。Lv140）
//   c13b_dracul  … 夜の伯爵 ドラキュロン（1体。城の 塔の 上。Lv141。こうもりは 戦いの 中で 出る）
//   にげられない。スピカは かならず 出る（てらす・星のうた・第3部の ごほうび も）。曲は F班の id（A班が flags で 合わせる）
export const FIXED_C13B = {
  [C13B_BATTLE.franken]: { group: [[C13B_FRANKEN, 1, 1]], bg: C13B_BG.castle, bgm: C13B_TRACKS.franken, canFlee: false, boss: true },
  [C13B_BATTLE.dracul]: { group: [[C13B_DRACUL, 1, 1]], bg: C13B_BG.tower, bgm: C13B_TRACKS.dracul, canFlee: false, boss: true },
};

// 出現表 → 戦いの 背景（client/render/c13b-bg.js。村の まわりも 暗い 道の 背景）
export const ZONE_BG_C13B = { [C13B_TABLE.road]: C13B_BG.road, [C13B_TABLE.village]: C13B_BG.road, [C13B_TABLE.castle]: C13B_BG.castle };
