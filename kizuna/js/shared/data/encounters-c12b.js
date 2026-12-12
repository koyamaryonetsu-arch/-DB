// 第4部 第1章 第2幕「大うずの帯」の てきの くみあわせ（B: 戦い。encounters.js で まぜる）
// 出現表の 名前は A（マップ）との 約束（A班と 合わせ ずみ。docs/plan-part4.md の 7-1・7-3）
//   t12b_sea   … 大うずの 海（船で 出る 海の 魔物。Lv129〜130）
//   t12b_shell … うず巻き貝の 館（海の 底の ダンジョン。Lv130〜131）
// ふつうの 戦いの 長さ: 超級職 4人で 1回 30〜50秒（tools/sim-ch9-field.mjs の SUPER=1）
import { C12B_NURURI, C12B_NYURURI, C12B_UZURA, C12B_NECK } from './monsters-c12b.js?v=9d84e321cc0a';
import { C12B_BATTLE_B as C12B_BATTLE, C12B_TABLE_B as C12B_TABLE, C12B_TRACKS_B as C12B_TRACKS, C12B_BG_B as C12B_BG } from '../maps/c12b-flags.js?v=9d84e321cc0a';
// 負けた 時の ヒントの 文（boss-hints-c12b.js が mergeBossHints を よぶ）
import './boss-hints-c12b.js?v=9d84e321cc0a';

export const ENCOUNTERS_C12B = {
  [C12B_TABLE.sea]: [
    { w: 5, group: [['c12b_jelly', 1, 2]] },
    { w: 3, group: [['c12b_merman', 1, 2]] },
    { w: 2, group: [['c12b_squid', 1, 1]] },
    { w: 2, group: [['c12b_jelly', 1, 1], ['c12b_merman', 1, 1]] },
    { w: 2, group: [['c12b_squid', 1, 1], ['c12b_jelly', 1, 1]] },
  ],
  [C12B_TABLE.shell]: [
    { w: 5, group: [['c12b_conch', 1, 2]] },
    { w: 3, group: [['c12b_coral', 1, 1]] },
    { w: 2, group: [['c12b_siren', 1, 1]] },
    { w: 2, group: [['c12b_conch', 1, 1], ['c12b_coral', 1, 1]] },
    { w: 2, group: [['c12b_siren', 1, 1], ['c12b_conch', 1, 1]] },
  ],
};
export const C12B_ZONES = Object.keys(ENCOUNTERS_C12B);

// きまった 戦い（docs/plan-part4.md の 7-3）。台本は ['battle', 'c12b_eels']・['battle', 'c12b_uzura']
//   c12b_eels  … ヌルリと ニュルリ（うつぼ 2ひき ＝ 2体。うず巻き貝の 館の とちゅう。Lv130）
//   c12b_uzura … 海の魔女ウズーラ（本体 ＋ 貝の首かざり ＝ 2体。魔女の 広間。Lv131）
//   にげられない。スピカは かならず 出る（てらす・星のうた・第3部の ごほうび も）。曲は F班の id を A班が 入れる（ない 間は ボスの 曲）
export const FIXED_C12B = {
  [C12B_BATTLE.eels]: { group: [[C12B_NURURI, 1, 1], [C12B_NYURURI, 1, 1]], bg: C12B_BG.shell, bgm: C12B_TRACKS.eels, canFlee: false, boss: true },
  [C12B_BATTLE.uzura]: { group: [[C12B_UZURA, 1, 1], [C12B_NECK, 1, 1]], bg: C12B_BG.hall, bgm: C12B_TRACKS.uzura, canFlee: false, boss: true },
};

// 出現表 → 戦いの 背景（client/render/c12b-bg.js）
export const ZONE_BG_C12B = { [C12B_TABLE.sea]: C12B_BG.sea, [C12B_TABLE.shell]: C12B_BG.shell };
