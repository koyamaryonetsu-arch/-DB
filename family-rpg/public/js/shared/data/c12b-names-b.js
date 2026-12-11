// 第4部 第1章 第2幕「大うずの帯」の 戦いの 名前の 約束（B班の かりの 置き場。docs/plan-part4.md の 7-3・7-4）
// A班の maps/c12b-flags.js が できたら、そちらの 名前に かえて この ファイルは 消して よい（値は 同じに する。第1幕と 同じ やり方）
// ほかの ファイルを 読まない（data・battle・client・tools の どこからでも 読める）

// 決まった 戦い（台本は ['battle', id]）
//   eels … 中ボス「ヌルリと ニュルリ」（うず巻き貝の 館の とちゅう。Lv130）
//   uzura … 幕の ボス「海の魔女ウズーラ」（館の いちばん おく・魔女の 広間。Lv131）
export const C12B_BATTLE_B = { eels: 'c12b_eels', uzura: 'c12b_uzura' };
// 出現表（A班と 合わせ ずみ）: 大うずの 海（船の 上）・うず巻き貝の 館
export const C12B_TABLE_B = { sea: 't12b_sea', shell: 't12b_shell' };
// 戦いの 曲の 名前（F班の client/audio-c12b.js。c12_uzura は 大きく なると 大きい 形〈uzuraForm〉・c12_eels は おこると キーが 上がる〈eelForm〉）
export const C12B_TRACKS_B = { eels: 'c12_eels', uzura: 'c12_uzura' };
// 戦いの 背景（client/render/c12b-bg.js）… 海の 上・まき貝の 中・魔女の 広間
export const C12B_BG_B = { sea: 'c12b_ocean', shell: 'c12b_conch', hall: 'c12b_hall' };
