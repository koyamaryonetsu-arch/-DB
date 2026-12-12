// 第4部 第2章 第1幕「食べ物の国」の てきの くみあわせ（B: 戦い。encounters.js で まぜる）
// 出現表の 名前は A（マップ）との 約束（docs/plan-part4.md の 11-1・11-3。maps/c13a-flags.js）
//   t13a_road  … 水の都から 実りの国 ハーベスタへの 道（麦畑。Lv137）
//   t13a_store … 町の 地下の 大食料庫（たる・つぼ・パンの 山。Lv138）
//   t13a_cave  … 町の 外の 森の 洞窟（グリンチョの すみか。Lv139）
// ふつうの 戦いの 長さ: 超級職 4人で 1回 30〜50秒（tools/sim-ch9-field.mjs の SUPER=1）
import { C13A_PACK, C13A_MOG, C13A_PERO, C13A_GRINCHO } from './monsters-c13a.js?v=a6da5a1da926';
import { C13A_BATTLE_B as C13A_BATTLE, C13A_TABLE_B as C13A_TABLE, C13A_TRACKS_B as C13A_TRACKS, C13A_BG_B as C13A_BG } from '../maps/c13a-flags.js?v=a6da5a1da926';
// 負けた 時の ヒントの 文（boss-hints-c13a.js が mergeBossHints を よぶ）
import './boss-hints-c13a.js?v=a6da5a1da926';

export const ENCOUNTERS_C13A = {
  [C13A_TABLE.road]: [
    { w: 7, group: [['c13a_bird', 1, 2]] },
    { w: 2, group: [['c13a_potato', 1, 2]] },
    { w: 2, group: [['c13a_bird', 1, 1], ['c13a_potato', 1, 1]] },
  ],
  [C13A_TABLE.store]: [
    { w: 8, group: [['c13a_rat', 1, 2]] },
    { w: 1, group: [['c13a_jam', 1, 1]] },
    { w: 2, group: [['c13a_rat', 1, 1], ['c13a_jam', 1, 1]] },
  ],
  [C13A_TABLE.cave]: [
    { w: 5, group: [['c13a_mush', 1, 2]] },
    { w: 1, group: [['c13a_box', 1, 1]] },
    { w: 2, group: [['c13a_mush', 1, 1], ['c13a_box', 1, 1]] },
  ],
};
export const C13A_ZONES = Object.keys(ENCOUNTERS_C13A);

// きまった 戦い（docs/plan-part4.md の 11-3）。台本は ['battle', 'c13a_snack']・['battle', 'c13a_grincho']
//   c13a_snack   … つまみぐい 3きょうだい（パック・モグ・ペロ。大食料庫の とちゅう。Lv138）
//   c13a_grincho … みどりの グリンチョ（1体。森の 洞窟。Lv139）
//   にげられない。スピカは かならず 出る（てらす・星のうた・第3部の ごほうび も）。曲は F班の id（A班が flags で 合わせる）
export const FIXED_C13A = {
  [C13A_BATTLE.snack]: { group: [[C13A_PACK, 1, 1], [C13A_MOG, 1, 1], [C13A_PERO, 1, 1]], bg: C13A_BG.store, bgm: C13A_TRACKS.snack, canFlee: false, boss: true },
  [C13A_BATTLE.grincho]: { group: [[C13A_GRINCHO, 1, 1]], bg: C13A_BG.cave, bgm: C13A_TRACKS.grincho, canFlee: false, boss: true },
};

// 出現表 → 戦いの 背景（client/render/c13a-bg.js）
export const ZONE_BG_C13A = { [C13A_TABLE.road]: C13A_BG.road, [C13A_TABLE.store]: C13A_BG.store, [C13A_TABLE.cave]: C13A_BG.cave };
