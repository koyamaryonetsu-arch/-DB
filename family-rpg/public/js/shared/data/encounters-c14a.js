// 第4部 第3章 第1幕「霧の向こう」の てきの くみあわせ（B: 戦い。encounters.js で まぜる）
// 出現表の 名前は A（マップ）との 約束（data/c14a-names-b.js）
//   t14a_road  … 谷の道（霧の 晴れた 所。Lv147）
//   t14a_store … 空っぽの大倉（1〜3階。Lv148）
// ふつうの 戦いの 長さ: 超級職 4人で 1回 30〜50秒（tools/sim-ch9-field.mjs の SUPER=1）
import { C14A_RAT, C14A_PIPER } from './monsters-c14a.js';
import { C14A_BATTLE_B as C14A_BATTLE, C14A_TABLE_B as C14A_TABLE, C14A_TRACKS_B as C14A_TRACKS, C14A_BG_B as C14A_BG } from './c14a-names-b.js';
// 負けた 時の ヒントの 文（boss-hints-c14a.js が mergeBossHints を よぶ）
import './boss-hints-c14a.js';

export const ENCOUNTERS_C14A = {
  [C14A_TABLE.road]: [
    { w: 5, group: [['c14a_plate', 1, 2]] },
    { w: 3, group: [['c14a_mist', 1, 2]] },
    { w: 2, group: [['c14a_plate', 1, 1], ['c14a_mist', 1, 1]] },
  ],
  [C14A_TABLE.store]: [
    { w: 5, group: [['c14a_mouse', 1, 2]] },
    { w: 3, group: [['c14a_sack', 1, 2]] },
    { w: 2, group: [['c14a_spoon', 1, 1]] },
    { w: 2, group: [['c14a_barrel', 1, 1]] },
    { w: 2, group: [['c14a_spoon', 1, 1], ['c14a_barrel', 1, 1]] },
  ],
};
export const C14A_ZONES = Object.keys(ENCOUNTERS_C14A);

// きまった 戦い（docs/plan-part4.md の 16-3）。台本は ['battle', 'c14a_bigrat']・['battle', 'c14a_piper']
//   どちらも たおさない（HP 1 で … ガブロクは 目が 覚める・フエフキンは 笛を 下ろす）。にげられない。スピカは かならず 出る。曲は F班の id
export const FIXED_C14A = {
  [C14A_BATTLE.rat]: { group: [[C14A_RAT, 1, 1]], bg: C14A_BG.store, bgm: C14A_TRACKS.rat, canFlee: false, boss: true },
  [C14A_BATTLE.piper]: { group: [[C14A_PIPER, 1, 1]], bg: C14A_BG.attic, bgm: C14A_TRACKS.piper, canFlee: false, boss: true },
};

// 出現表 → 戦いの 背景（client/render/c14a-bg.js）
export const ZONE_BG_C14A = { [C14A_TABLE.road]: C14A_BG.road, [C14A_TABLE.store]: C14A_BG.store };
