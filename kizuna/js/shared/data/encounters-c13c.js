// 第4部 第2章 第3幕「風の国」の てきの くみあわせ（B: 戦い。encounters.js で まぜる）
// 出現表の 名前は A（マップ）との 約束（docs/plan-part4.md の 13-1・13-3。名前は A班の maps/c13c-flags.js。B の かりの 置き場は 第126回 A班が flags に うつして 消した）
//   t13c_road    … 水の都から 風車の都 ウィンデルへの 西の 山道（風の ない 高原。Lv141）
//   t13c_village … 都の 外の 粉ひき村の まわり（風の 止まった 畑。Lv142）
//   t13c_tower   … 西の 荒れ野の たつまきの 塔（風の 吹きぬける 塔。Lv142〜143）
// ふつうの 戦いの 長さ: 超級職 4人で 1回 30〜50秒（tools/sim-ch9-field.mjs の SUPER=1）
import { C13C_MONKEY, C13C_WITCH, C13C_MONKEY_N } from './monsters-c13c.js?v=3b6d6a8819f2';
import { C13C_BATTLE_B as C13C_BATTLE, C13C_TABLE_B as C13C_TABLE, C13C_TRACKS_B as C13C_TRACKS, C13C_BG_B as C13C_BG } from '../maps/c13c-flags.js?v=3b6d6a8819f2';
// 負けた 時の ヒントの 文（boss-hints-c13c.js が mergeBossHints を よぶ）
import './boss-hints-c13c.js?v=3b6d6a8819f2';

export const ENCOUNTERS_C13C = {
  [C13C_TABLE.road]: [
    { w: 7, group: [['c13c_sheep', 1, 2]] },
    { w: 2, group: [['c13c_crow', 1, 2]] },
    { w: 2, group: [['c13c_sheep', 1, 1], ['c13c_crow', 1, 1]] },
  ],
  [C13C_TABLE.village]: [
    { w: 6, group: [['c13c_mouse', 1, 2]] },
    { w: 1, group: [['c13c_imp', 1, 1]] },
    { w: 2, group: [['c13c_mouse', 1, 1], ['c13c_imp', 1, 1]] },
  ],
  [C13C_TABLE.tower]: [
    { w: 5, group: [['c13c_beetle', 1, 2]] },
    { w: 1, group: [['c13c_whirl', 1, 1]] },
    { w: 2, group: [['c13c_beetle', 1, 1], ['c13c_whirl', 1, 1]] },
  ],
};
export const C13C_ZONES = Object.keys(ENCOUNTERS_C13C);

// きまった 戦い（docs/plan-part4.md の 13-3）。台本は ['battle', 'c13c_monkeys']・['battle', 'c13c_witch']
//   c13c_monkeys … 空とぶ猿の兵たち（3びき。たつまきの 塔の とちゅう。Lv142）
//   c13c_witch   … 西の魔女 ウエスティア（1体。塔の 上。Lv143。たおさない … HP 1 で ほうきが おれる）
//   にげられない。スピカは かならず 出る（てらす・星のうた・第3部の ごほうび も）。曲は F班の id
export const FIXED_C13C = {
  [C13C_BATTLE.monkeys]: { group: [[C13C_MONKEY, C13C_MONKEY_N, C13C_MONKEY_N]], bg: C13C_BG.tower, bgm: C13C_TRACKS.monkeys, canFlee: false, boss: true },
  [C13C_BATTLE.witch]: { group: [[C13C_WITCH, 1, 1]], bg: C13C_BG.top, bgm: C13C_TRACKS.witch, canFlee: false, boss: true },
};

// 出現表 → 戦いの 背景（client/render/c13c-bg.js。村の まわりも 高原の 背景）
export const ZONE_BG_C13C = { [C13C_TABLE.road]: C13C_BG.road, [C13C_TABLE.village]: C13C_BG.road, [C13C_TABLE.tower]: C13C_BG.tower };
