// 第4部 第2章 第2幕「明かりの国」の 戦いの 名前の 約束（B班の かりの 置き場。docs/plan-part4.md の 12-3・12-4）
// A班の maps/c13b-flags.js が できたら、戦い・出現表・曲の 名前は そちらを 読む（値は 同じ に する）。
// A班が flags に うつしたら、この ファイルは 消して よい（第1幕と 同じ やり方）
// ほかの ファイルを 読まない（data・battle・client・tools・test の どこからでも 読める）

// 決まった 戦い（台本は ['battle', id]）
//   franken … 中ボス「城の門番 フランケボルト」（伯爵の 城の とちゅう。Lv140）
//   dracul  … 幕の ボス「夜の伯爵 ドラキュロン」（城の 塔の 上。Lv141。たおさない … HP 1 で マントで 顔を かくす）
export const C13B_BATTLE_B = { franken: 'c13b_franken', dracul: 'c13b_dracul' };
// 出現表: 暗い 道（road）・よいやみ村の まわり（village）・古い 城（castle）
export const C13B_TABLE_B = { road: 't13b_road', village: 't13b_village', castle: 't13b_castle' };
// 戦いの 曲の 名前（F班の client/audio-c13b.js）。中ボスは c13_franken・ボスは c13_dracul
//   ボスの 曲は こうもりの 間 こうもりの 形に かわる（戦いの pub の batForm … shared/battle-c13b.js の c13bPub）
export const C13B_TRACKS_B = { franken: 'c13_franken', dracul: 'c13_dracul' };
// 戦いの 背景（client/render/c13b-bg.js）… 暗い 道（夜の 道。村の まわりも）・古い 城（ろうそく・肖像画・長い ろうか）・塔の 上（月と 星）
export const C13B_BG_B = { road: 'c13b_road', castle: 'c13b_castle', tower: 'c13b_tower' };
// すすめ Lv（12-0。道 139・村 140・城 141・中ボス 140・ボス 141）
export const C13B_LV_B = { road: 139, village: 140, castle: 141, franken: 140, dracul: 141 };
// フィールドの 絵（A班の 台本の showMon）… フランケボルト・伯爵・マントで 顔を かくした 伯爵
export const C13B_SHOWMON_B = { franken: 'c13b_franken', dracul: 'c13b_dracul', hide: 'c13b_dracul_hide' };
// 先回りの 品（A班の 先回りクエストで わたす。使うと なくなる 道具。items-c13b.js）
export const C13B_DAWN_B = 'c13b_dawn';
