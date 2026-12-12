// 第4部 第2章 第1幕「食べ物の国」の 戦いの 名前の 約束（B班の かりの 置き場。docs/plan-part4.md の 11-3・11-4）
// A班の maps/c13a-flags.js が できたので、戦い・出現表・すすめ Lv の 名前は そちらを 読む（値は 同じ）。B班の 物は 曲・背景・フィールドの 絵
// A班が flags に うつしたら、この ファイルは 消して よい（第1章の 第2幕〜第4幕と 同じ やり方）
// maps/c13a-flags.js の ほかは 読まない（data・battle・client・tools・test の どこからでも 読める）
import { C13A_BATTLE, C13A_TABLE, C13A_LV } from '../maps/c13a-flags.js?v=9d84e321cc0a';

// 決まった 戦い（台本は ['battle', id]）
//   snack   … 中ボス「つまみぐい 3きょうだい」（大食料庫の とちゅう。パック・モグ・ペロ。Lv138）
//   grincho … 幕の ボス「みどりの グリンチョ」（森の 洞窟。Lv139。たおさない … HP 1 で すわりこむ）
export const C13A_BATTLE_B = { snack: C13A_BATTLE.snack, grincho: C13A_BATTLE.grincho };
// 出現表: 町への 道（road）・大食料庫（store）・森の 洞窟（cave）
export const C13A_TABLE_B = { road: C13A_TABLE.road, store: C13A_TABLE.store, cave: C13A_TABLE.cave };
// 戦いの 曲の 名前（F班の client/audio-c13a.js）。中ボスは 短い 曲 c13_nibble・ボスは c13_grincho
//   ボスの 曲の だんは ふつうの しくみ（HP 半分で だん 1。しるしは いらない … F班の メモ）
//   ※ A班の flags の C13A_TRACKS.snack は まだ c12_boss（F班の メモの とおり c13_nibble に そろえて ほしい）
export const C13A_TRACKS_B = { snack: 'c13_nibble', grincho: 'c13_grincho' };
// 戦いの 背景（client/render/c13a-bg.js）… 町への 道（麦畑）・大食料庫（たる・つぼ・パンの 山）・森の 洞窟（ぬすんだ ごちそうの 山）
export const C13A_BG_B = { road: 'c13a_road', store: 'c13a_store', cave: 'c13a_cave' };
// すすめ Lv（11-0。道 137・食料庫 138・中ボス 138・森の 洞窟 139・ボス 139）
export const C13A_LV_B = { ...C13A_LV };
// フィールドの 絵（A班の 台本の showMon）… グリンチョ・すわりこんだ グリンチョ・3きょうだい（パック・モグ・ペロ。c13a_snack は 戦いの id で 絵は ない）
export const C13A_SHOWMON_B = { grincho: 'c13a_grincho', sit: 'c13a_grincho_sit', snack: ['c13a_pack', 'c13a_mog', 'c13a_pero'] };
