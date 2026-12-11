// 第4部 第1章 第2幕「大うずの帯」の 戦いの 名前の 約束（B班の かりの 置き場。docs/plan-part4.md の 7-3・7-4）
// A班の maps/c12b-flags.js が できたので、戦い・出現表・曲の 名前は そちらを 読む（値は 同じ）。B班の 物は 背景の 名前だけ。
// 背景も A班が flags に うつしたら、この ファイルは 消して よい（第1幕と 同じ やり方）
// maps/c12b-flags.js の ほかは 読まない（data・battle・client・tools の どこからでも 読める）
import { C12B_BATTLE, C12B_TABLE, C12B_TRACKS } from '../maps/c12b-flags.js?v=a3984d5a74f6';

// 決まった 戦い（台本は ['battle', id]）
//   eels … 中ボス「ヌルリと ニュルリ」（うず巻き貝の 館の とちゅう。Lv130）
//   uzura … 幕の ボス「海の魔女ウズーラ」（館の いちばん おく・魔女の 広間。Lv131）
export const C12B_BATTLE_B = { eels: C12B_BATTLE.eels, uzura: C12B_BATTLE.uzura };
// 出現表: 大うずの 海（船の 上）・うず巻き貝の 館
export const C12B_TABLE_B = { sea: C12B_TABLE.sea, shell: C12B_TABLE.shell };
// 戦いの 曲の 名前（F班の client/audio-c12b.js。c12_uzura は 大きく なると 大きい 形〈uzuraForm〉・c12_eels は おこると キーが 上がる〈eelForm〉）
export const C12B_TRACKS_B = { eels: C12B_TRACKS.eels, uzura: C12B_TRACKS.uzura };
// 戦いの 背景（client/render/c12b-bg.js）… 海の 上・まき貝の 中・魔女の 広間
export const C12B_BG_B = { sea: 'c12b_ocean', shell: 'c12b_conch', hall: 'c12b_hall' };
