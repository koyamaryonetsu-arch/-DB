// 第4部 第1章 第3幕「水をためる国」の 戦いの 名前の 約束（B班の かりの 置き場。docs/plan-part4.md の 8-3・8-4）
// A班の maps/c12c-flags.js が できたら、そちらの 名前に かえて この ファイルは 消して よい（値は 同じに する。第2幕と 同じ やり方）
// ほかの ファイルを 読まない（data・battle・client・tools の どこからでも 読める）

// 決まった 戦い（台本は ['battle', id]）
//   bubble … 中ボス「バブルボーイ」（大ダムの とちゅう。Lv132）
//   waidam … 幕の ボス「ドクター・ワイダムと ワイダムマシン」（ダムの 制御室。Lv133）
export const C12C_BATTLE_B = { bubble: 'c12c_bubble', waidam: 'c12c_waidam' };
// 出現表（A班との 約束）: かれ川の 道（大陸の 西の かれた 谷）・大ダム（ダムの 中の 機械の 通路）
export const C12C_TABLE_B = { field: 't12c_field', dam: 't12c_dam' };
// 戦いの 曲の 名前（F班の client/audio-c12c.js。c12_waidam は ボディの 色〈waidamForm 1 赤・2 青・3 黄〉で だんが 上がる）
export const C12C_TRACKS_B = { bubble: 'c12_bubble', waidam: 'c12_waidam' };
// 戦いの 背景（client/render/c12c-bg.js）… かれ川の 谷・ダムの 中・制御室
export const C12C_BG_B = { field: 'c12c_valley', dam: 'c12c_dam', control: 'c12c_control' };
