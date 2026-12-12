// 第4部 第2章 第2幕「明かりの国」の 戦いの 名前の 約束（B班の かりの 置き場。docs/plan-part4.md の 12-3・12-4）
// 戦い・出現表・すすめ Lv・朝日のかけらの id は A班の maps/c13b-flags.js を 読む（同じ 値）。
// A班が B の 名前を flags に うつしたら、この ファイルは 消して よい（第1幕と 同じ やり方）
// maps/c13b-flags.js の ほかは 読まない（data・battle・client・tools・test の どこからでも 読める）
import { C13B_BATTLE, C13B_TABLE, C13B_LV, C13B_DAWN_ITEM } from '../maps/c13b-flags.js?v=2240546546aa';

// 決まった 戦い（台本は ['battle', id]）
//   franken … 中ボス「城の門番 フランケボルト」（伯爵の 城の とちゅう。Lv140）
//   dracul  … 幕の ボス「夜の伯爵 ドラキュロン」（城の 塔の 上。Lv141。たおさない … HP 1 で マントで 顔を かくす）
export const C13B_BATTLE_B = { franken: C13B_BATTLE.franken, dracul: C13B_BATTLE.dracul };
// 出現表: 暗い 道（road）・よいやみ村の まわり（village）・古い 城（castle）
export const C13B_TABLE_B = { road: C13B_TABLE.road, village: C13B_TABLE.village, castle: C13B_TABLE.castle };
// 戦いの 曲の 名前（F班の client/audio-c13b.js）。中ボスは c13_franken・ボスは c13_dracul
//   ボスの 曲は こうもりの 間 こうもりの 形に かわる（戦いの pub の batForm … shared/battle-c13b.js の c13bPub）
export const C13B_TRACKS_B = { franken: 'c13_franken', dracul: 'c13_dracul' };
// 戦いの 背景（client/render/c13b-bg.js）… 暗い 道（夜の 道。村の まわりも）・古い 城（ろうそく・肖像画・長い ろうか）・塔の 上（月と 星）
export const C13B_BG_B = { road: 'c13b_road', castle: 'c13b_castle', tower: 'c13b_tower' };
// すすめ Lv（12-0。道 139・村 140・城 140・中ボス 140・塔 141・ボス 141 … A班の flags）
export const C13B_LV_B = { ...C13B_LV };
// フィールドの 絵（A班の 台本の showMon）… フランケボルト・伯爵・マントで 顔を かくした 伯爵
export const C13B_SHOWMON_B = { franken: 'c13b_franken', dracul: 'c13b_dracul', hide: 'c13b_dracul_hide' };
// 先回りの 品 朝日のかけら（A班の 先回りクエストで わたす だいじな 物 … data/items-c13b-key.js。消えない。ボス戦で 1回 使える）
export const C13B_DAWN_B = C13B_DAWN_ITEM;
