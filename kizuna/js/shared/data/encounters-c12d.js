// 第4部 第1章 第4幕「みなもとの約束」の てきの くみあわせ（B: 戦い。encounters.js で まぜる）
// 出現表の 名前は A（マップ）との 約束（docs/plan-part4.md の 9-1・9-3）
//   t12d_mt   … みなもとの 山の 洞窟（滝の うら・水の 流れる 道。Lv133〜134）
//   t12d_lake … みなもと湖の まわり（山の 上の 湖。Lv134〜135）
// ふつうの 戦いの 長さ: 超級職 4人で 1回 30〜50秒（tools/sim-ch9-field.mjs の SUPER=1）
import { C12D_ROBO, C12D_GABRYU } from './monsters-c12d.js?v=a6da5a1da926';
import { C12D_BATTLE_B as C12D_BATTLE, C12D_TABLE_B as C12D_TABLE, C12D_TRACKS_B as C12D_TRACKS, C12D_BG_B as C12D_BG } from '../maps/c12d-flags.js?v=a6da5a1da926';
// 負けた 時の ヒントの 文（boss-hints-c12d.js が mergeBossHints を よぶ）
import './boss-hints-c12d.js?v=a6da5a1da926';

export const ENCOUNTERS_C12D = {
  [C12D_TABLE.mt]: [
    { w: 5, group: [['c12d_bat', 1, 2]] },
    { w: 3, group: [['c12d_mole', 1, 2]] },
    { w: 2, group: [['c12d_golem', 1, 1]] },
    { w: 2, group: [['c12d_bat', 1, 1], ['c12d_mole', 1, 1]] },
    { w: 2, group: [['c12d_golem', 1, 1], ['c12d_bat', 1, 1]] },
  ],
  [C12D_TABLE.lake]: [
    { w: 5, group: [['c12d_slime', 1, 2]] },
    { w: 3, group: [['c12d_crab', 1, 1]] },
    { w: 2, group: [['c12d_fish', 1, 1]] },
    { w: 2, group: [['c12d_slime', 1, 1], ['c12d_crab', 1, 1]] },
    { w: 2, group: [['c12d_fish', 1, 1], ['c12d_slime', 1, 1]] },
  ],
};
export const C12D_ZONES = Object.keys(ENCOUNTERS_C12D);

// きまった 戦い（docs/plan-part4.md の 9-3）。台本は ['battle', 'c12d_pocket']・['battle', 'c12d_gabryu']
//   c12d_pocket … ポケット団 ふたたび（はじめは ロボ 1体。こわすと 3人が 出て くる。みなもとの 山の とちゅう。Lv134）
//   c12d_gabryu … 水のみ竜 ガブリュウ（1体。みなもと湖。Lv135）
//   にげられない。スピカは かならず 出る（てらす・星のうた・第3部の ごほうび も）。曲は F班の id（A班が flags で 合わせる）
export const FIXED_C12D = {
  [C12D_BATTLE.pocket]: { group: [[C12D_ROBO, 1, 1]], bg: C12D_BG.mt, bgm: C12D_TRACKS.pocket, canFlee: false, boss: true },
  [C12D_BATTLE.gabryu]: { group: [[C12D_GABRYU, 1, 1]], bg: C12D_BG.lake, bgm: C12D_TRACKS.gabryu, canFlee: false, boss: true },
};

// 出現表 → 戦いの 背景（client/render/c12d-bg.js）
export const ZONE_BG_C12D = { [C12D_TABLE.mt]: C12D_BG.mt, [C12D_TABLE.lake]: C12D_BG.lake };
