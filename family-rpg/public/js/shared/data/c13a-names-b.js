// 第4部 第2章 第1幕「食べ物の国」の 戦いの 名前の 約束（B班の かりの 置き場。docs/plan-part4.md の 11-3・11-4）
// A班の maps/c13a-flags.js が できたら、戦い・出現表・曲の 名前は そちらを 読む（値は 同じ に する）。
// A班が flags に うつしたら、この ファイルは 消して よい（第1章の 第2幕〜第4幕と 同じ やり方）
// ほかの ファイルを 読まない（data・battle・client・tools・test の どこからでも 読める）

// 決まった 戦い（台本は ['battle', id]）
//   snack   … 中ボス「つまみぐい 3きょうだい」（大食料庫の とちゅう。パック・モグ・ペロ。Lv138）
//   grincho … 幕の ボス「みどりの グリンチョ」（森の 洞窟。Lv139。たおさない … HP 1 で すわりこむ）
export const C13A_BATTLE_B = { snack: 'c13a_snack', grincho: 'c13a_grincho' };
// 出現表: 町への 道（road）・大食料庫（store）・森の 洞窟（cave）
export const C13A_TABLE_B = { road: 't13a_road', store: 't13a_store', cave: 't13a_cave' };
// 戦いの 曲の 名前（F班の client/audio-c13a.js）。中ボスは 短い 曲 c13_nibble・ボスは c13_grincho
//   ボスの 曲の だんは ふつうの しくみ（HP 半分で だん 1。しるしは いらない … F班の メモ）
export const C13A_TRACKS_B = { snack: 'c13_nibble', grincho: 'c13_grincho' };
// 戦いの 背景（client/render/c13a-bg.js）… 町への 道（麦畑）・大食料庫（たる・つぼ・パンの 山）・森の 洞窟（ぬすんだ ごちそうの 山）
export const C13A_BG_B = { road: 'c13a_road', store: 'c13a_store', cave: 'c13a_cave' };
// すすめ Lv（11-0。道 137・食料庫 138・中ボス 138・森の 洞窟 139・ボス 139）
export const C13A_LV_B = { road: 137, store: 138, snack: 138, cave: 139, grincho: 139 };
// フィールドの 絵（A班の 台本の showMon）… グリンチョ・すわりこんだ グリンチョ
export const C13A_SHOWMON_B = { grincho: 'c13a_grincho', sit: 'c13a_grincho_sit' };
