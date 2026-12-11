// 第4部 第1章 第3幕「水をためる国」の 戦いの 名前の 約束（B班の かりの 置き場。docs/plan-part4.md の 8-3・8-4）
// A班の maps/c12c-flags.js が できたので、戦い・出現表・曲の 名前は そちらを 読む（値は 同じ）。B班の 物は 背景の 名前と 中ボスの 曲だけ。
// 背景を A班が flags に うつしたら、この ファイルは 消して よい（第2幕と 同じ やり方）
// maps/c12c-flags.js の ほかは 読まない（data・battle・client・tools の どこからでも 読める）
import { C12C_BATTLE, C12C_TABLE, C12C_TRACKS } from '../maps/c12c-flags.js';

// 決まった 戦い（台本は ['battle', id]）
//   bubble … 中ボス「バブルボーイ」（大ダムの とちゅう。Lv132）
//   waidam … 幕の ボス「ドクター・ワイダムと ワイダムマシン」（ダムの 制御室。Lv133）
export const C12C_BATTLE_B = { bubble: C12C_BATTLE.bubble, waidam: C12C_BATTLE.waidam };
// 出現表: かれ川の 道（大陸の 西の かれた 谷）・大ダム（ダムの 中の 機械の 通路）
export const C12C_TABLE_B = { field: C12C_TABLE.field, dam: C12C_TABLE.dam };
// 戦いの 曲の 名前（F班の client/audio-c12c.js）。中ボスは F班が 作った 短い 曲 c12_bubble（flags の C12C_TRACKS.bubble は まだ c12_boss の まま なので、
//   ここは F班の メモの 名前を 使う。A班が flags を c12_bubble に したら そちらを 読む 形に して よい）。
//   c12_waidam は ボディの 色〈waidamForm 1 赤・2 青・3 黄〉で だんが 上がる
export const C12C_TRACKS_B = { bubble: 'c12_bubble', waidam: C12C_TRACKS.waidam };
// 戦いの 背景（client/render/c12c-bg.js）… かれ川の 谷・ダムの 中・制御室
export const C12C_BG_B = { field: 'c12c_valley', dam: 'c12c_dam', control: 'c12c_control' };
