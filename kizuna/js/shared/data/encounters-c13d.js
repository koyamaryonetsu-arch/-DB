// 第4部 第2章 第4幕「四つの王の約束」の てきの くみあわせ（B: 戦い。encounters.js で まぜる）
// 出現表の 名前は A（マップ）との 約束（docs/plan-part4.md の 14-1・14-3。名前は A班の maps/c13d-flags.js。
//   B の かりの 置き場〈data/c13d-names-b.js〉は 第127回 A班が うつして 消した）
//   t13d_lake  … 大陸の まんなかの 湖（船・岸・島の まわり。Lv144〜145）
//   t13d_tower … 島の 四つ角の 塔（1〜3階。Lv145〜146）
// ふつうの 戦いの 長さ: 超級職 4人で 1回 30〜50秒（tools/sim-ch9-field.mjs の SUPER=1）
import { C13D_TRIO, C13D_SHADOW } from './monsters-c13d.js?v=ffde3a3f3031';
import { C13D_BATTLE_B as C13D_BATTLE, C13D_TABLE_B as C13D_TABLE, C13D_TRACKS_B as C13D_TRACKS, C13D_BG_B as C13D_BG } from '../maps/c13d-flags.js?v=ffde3a3f3031';
// 負けた 時の ヒントの 文（boss-hints-c13d.js が mergeBossHints を よぶ）
import './boss-hints-c13d.js?v=ffde3a3f3031';

export const ENCOUNTERS_C13D = {
  [C13D_TABLE.lake]: [
    { w: 5, group: [['c13d_gull', 1, 2]] },
    { w: 3, group: [['c13d_jelly', 1, 2]] },
    { w: 2, group: [['c13d_serpent', 1, 1]] },
    { w: 2, group: [['c13d_jelly', 1, 1], ['c13d_serpent', 1, 1]] },
  ],
  [C13D_TABLE.tower]: [
    { w: 5, group: [['c13d_wisp', 1, 2]] },
    { w: 3, group: [['c13d_gargoyle', 1, 2]] },
    { w: 2, group: [['c13d_knight', 1, 1]] },
    { w: 2, group: [['c13d_gargoyle', 1, 1], ['c13d_knight', 1, 1]] },
  ],
};
export const C13D_ZONES = Object.keys(ENCOUNTERS_C13D);

// きまった 戦い（docs/plan-part4.md の 14-3）。台本は ['battle', 'c13d_pocket']・['battle', 'c13d_shadow']
//   c13d_pocket … ポケット団 さいごの 挑戦（3人。四つ角の 塔の とちゅう。Lv145。たおさない … 3人 目を 回すと 降参）
//   c13d_shadow … ほしがりの影（1体。塔の 上の 円い 部屋。Lv146。たおさない … HP 1 で 湖へ にげる）
//   にげられない。スピカは かならず 出る（てらす・星のうた・第3部の ごほうび も）。曲は F班の id
export const FIXED_C13D = {
  [C13D_BATTLE.pocket]: { group: C13D_TRIO.map((sp) => [sp, 1, 1]), bg: C13D_BG.tower, bgm: C13D_TRACKS.pocket, canFlee: false, boss: true },
  [C13D_BATTLE.shadow]: { group: [[C13D_SHADOW, 1, 1]], bg: C13D_BG.top, bgm: C13D_TRACKS.shadow, canFlee: false, boss: true },
};

// 出現表 → 戦いの 背景（client/render/c13d-bg.js）
export const ZONE_BG_C13D = { [C13D_TABLE.lake]: C13D_BG.lake, [C13D_TABLE.tower]: C13D_BG.tower };
