// 第4部 第1章 第1幕「流れついた手紙」の 戦いの 名前の 約束（B班の かりの 置き場。docs/plan-part4.md の 6-3・6-4）
// A班の maps/c12a-flags.js が できたら、そちらの 名前に かえて この ファイルは 消して よい（値は 同じに する）
// ほかの ファイルを 読まない（data・battle・client・tools の どこからでも 読める）

// 決まった 戦い（台本は ['battle', id]）
//   elder … 森の 長老（ミドリナの 森の おく。力くらべ。中ボスでは ない 軽い 戦い。Lv128。たおさない）
//   pocket … 中ボス「ポケット団」（砂に うもれた 船の 船倉。Lv128）
//   octopus … 幕の ボス「ポケット団と 大ダコ」（カモメ港の 進水式。Lv129）
export const C12A_BATTLE_B = { elder: 'c12a_elder', pocket: 'c12a_pocket', octopus: 'c12a_octopus' };
// 戦いの 曲の 名前（F班。ない 時は 今の ボスの 曲に なる）
export const C12A_TRACKS_B = { elder: 'c12a_elder', pocket: 'c12a_pocket', octopus: 'c12a_octopus' };
// 戦いの 背景（client/render/c12a-bg.js）
export const C12A_BG_B = { forest: 'c12a_forest', ship: 'c12a_ship', isle: 'c12a_isle', port: 'c12a_port' };
