// 第4部 第1章 第4幕「みなもとの約束」の 戦いの 名前の 約束（B班の かりの 置き場。docs/plan-part4.md の 9-3・9-4）
// A班の maps/c12d-flags.js が できたので、戦い・出現表・曲・首飾りの 名前は そちらを 読む（値は 同じ）。B班の 物は 背景の 名前だけ。
// 背景を A班が flags に うつしたら、この ファイルは 消して よい（第2幕・第3幕と 同じ やり方）
// maps/c12d-flags.js の ほかは 読まない（data・battle・client・tools・test の どこからでも 読める）
import { C12D_BATTLE, C12D_TABLE, C12D_TRACKS, C12D_LV, C12D_NECKLACE } from '../maps/c12d-flags.js?v=bd2ce6914a77';

// 決まった 戦い（台本は ['battle', id]）
//   pocket … 中ボス「ポケット団」ふたたび（みなもとの 山の とちゅう。ワイダムの 古い ロボに 乗って いる。Lv134）
//   gabryu … 幕の ボス「水のみ竜 ガブリュウ」（みなもと湖。Lv135）
export const C12D_BATTLE_B = { pocket: C12D_BATTLE.pocket, gabryu: C12D_BATTLE.gabryu };
// 出現表: みなもとの 山の 洞窟（mt）・みなもと湖の まわり（lake）
export const C12D_TABLE_B = { mt: C12D_TABLE.mt, lake: C12D_TABLE.lake };
// 戦いの 曲の 名前（F班）。中ボスは 第1幕の ポケット団の 曲（c12_pocket）・ボスは F班の 新しい 曲 c12_gabryu
//   ボスの 曲の だん … pub の drinkStage（竜が 水を 飲んだ 回数。0 まだ・1 1回・2 2回 より 上。F班の audio-scene.js の addFormKey0）
export const C12D_TRACKS_B = { pocket: C12D_TRACKS.pocket, gabryu: C12D_TRACKS.gabryu };
// 戦いの 背景（client/render/c12d-bg.js）… みなもとの 山の 洞窟（滝の うら）・みなもと湖
export const C12D_BG_B = { mt: 'c12d_cave', lake: 'c12d_lake' };
// すすめ Lv（9-0。中ボス 134・ボス 135）
export const C12D_LV_B = { ...C12D_LV };
// 第1章の 大事な 装備（data/items-c12d.js。A班の 台本が 場面 5 で わたす）
export const C12D_NECKLACE_B = C12D_NECKLACE;
