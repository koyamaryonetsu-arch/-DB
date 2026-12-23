// 第4部 第3章 第1幕「霧の向こう」の 名前（B: 戦い の かりの 置き場。A班が maps/c14a-flags.js に うつしたら 消して よい … B の ファイルは import の 行だけ かえる）
// 約束の 名前は scratchpad/r140/common.md（docs/plan-part4.md の 16）と 同じ。フラグ・マップは A班
// 決まった 戦いの id（台本は ['battle', id]）… 魔物の id と 同じ
//   rat … 中ボス「大ネズミのガブロク」（空っぽの大倉の とちゅう。Lv148）/ piper … ボス「笛吹きフエフキン」（屋根うら。Lv149）
export const C14A_BATTLE_B = { rat: 'c14a_bigrat', piper: 'c14a_piper' };
// 出現表: road … 谷の道（Lv147）/ store … 空っぽの大倉 1〜3階（Lv148）
export const C14A_TABLE_B = { road: 't14a_road', store: 't14a_store' };
// 戦いの 曲: 中ボスは 今 ある 中ボスの 曲（第2章 第1幕の つまみぐい 3きょうだい。食いしんぼうの ネズミに 合う）・ボスは F班の 新しい 曲
export const C14A_TRACKS_B = { rat: 'c13_nibble', piper: 'c14_piper' };
// 戦いの 背景（client/render/c14a-bg.js）: 谷の道・大倉の 中・屋根うら
export const C14A_BG_B = { road: 'c14a_road', store: 'c14a_store', attic: 'c14a_attic' };
export const C14A_LV_B = { road: 147, store: 148, rat: 148, piper: 149 };
// 台本の showMon で 出す 絵
export const C14A_SHOWMON_B = { rat: 'c14a_bigrat', piper: 'c14a_piper' };
// 店の ランク 18（第3章。data/items-c14a.js の 品。店に 出す しるしは 幕が 始まった c14a_start）
export const C14A_SHOP_RANK_B = 18;
export const C14A_SHOP_OPEN_B = 'c14a_start';
