// 第4部 第2章 第3幕「風の国」B班（戦いと 品）の 名前の かりの 置き場（docs/plan-part4.md の 13-3・13-4）
// ※ ネタバレ注意。A班の maps/c13c-flags.js が できたら、A班が ここの 名前を flags に うつして、この ファイルを 消して よい
//   （第2幕と おなじ … B の ファイルは import の 行だけ かえる）
// ほかの ファイルを 読まない（data・client・tools・test の どこからでも 読める）

// 決まった 戦いの id（A班の 台本は ['battle', id]）
//   monkeys … 中ボス「空とぶ猿の兵たち」（たつまきの 塔の とちゅう。Lv142。3びき）
//   witch   … ボス「西の魔女 ウエスティア」（塔の 上。Lv143。たおさない … HP 1 で ほうきが おれて 落ちる）
export const C13C_BATTLE_B = { monkeys: 'c13c_monkeys', witch: 'c13c_witch' };
// 魔物の 出る 表（A班の マップが 使う。ない 間は 'safe:wait'）
//   road … 西の 山道（風の ない 高原）/ village … 粉ひき村の まわり / tower … たつまきの 塔（1〜4階）
export const C13C_TABLE_B = { road: 't13c_road', village: 't13c_village', tower: 't13c_tower' };
// 戦いの 曲（F班の id）
export const C13C_TRACKS_B = { monkeys: 'c13_monkeys', witch: 'c13_witch' };
// 戦いの 背景（client/render/c13c-bg.js）… 高原（村の まわりも）・塔の 中・塔の 上
export const C13C_BG_B = { road: 'c13c_road', tower: 'c13c_tower', top: 'c13c_top' };
// すすめ Lv（13-0。めやす 141〜143）
export const C13C_LV_B = { road: 141, village: 142, tower: 142, monkeys: 142, top: 143, witch: 143 };
// フィールドの 絵（A班の 台本の showMon・塔の 中の 絵）… 猿の兵・魔女・ほうきが おれて 落ちた 魔女
export const C13C_SHOWMON_B = { monkey: 'c13c_monkey', witch: 'c13c_witch', fall: 'c13c_witch_fall' };
// 先回りの 品 金のくつ（だいじな 物。A班の 先回りクエスト。より道 2.0 の 先回りの わく … 1つの 戦いで 1回）
export const C13C_BOOTS_B = 'c13c_boots';
