// 第4部「まだ見ぬ大陸 ― 四つの王国」第2章「四つの王国」第3幕「風の国」の フラグ・名前の 約束（第126回 A班 … まとめ役）
// ※ ネタバレ注意（docs/plan-part4.md の 10・13）。第2章 ＝ c13。第3幕 ＝ c13c（すきな じゅんの 3つの 国の 1つ）
// ほかの ファイルを 読まない（maps・data・world・client・tools・test の どこからでも 読める）
// A（世界と 物語）・B（戦いと 品）・F（曲）の 係は、ここの 名前を 使う。
// フラグ・id は 幕が 開いて（PART4_C13C_OPEN が true に なって）から セーブに のこる。開く 前なら 名前を かえて よい（かえたら ここも）

// ───── 幕を 開ける 切りかえ（13-0）─────
// ★ A班が さいごに（B・F を 取りこんで つなぐ 時に）true に する。
//   false … 今の まま（目標の「残り：」に 風の国は 出ない。水の 都の 南西の 門も 閉じた まま）
//   true  … 第1章 クリア（c12_act4）の 目標の「残り：」に 風の国が ならぶ（data/c13-kingdoms.js）。水の 都の 南西の 門が 開く
export const PART4_C13C_OPEN = true;

// ───── 始まる 条件（10-0）: 第1章 クリア だけ（食べ物の国・明かりの国と すきな じゅん）─────
export const C13C_ACT0 = 'c12_act4';

// ───── 物語の すすみぐあい（幕の 中の 線。すきな じゅんの 国なので STORY_STEPS には 入れない … data/story-c13.js）─────
export const C13C = {
  start: 'c13c_start', // 風車の都 ウィンデルに 着いた（題の 画面を 見た。場面 0〜1）
  king: 'c13c_king', // 城で ゼフィル王の 話を 聞いた（場面 2）
  village: 'c13c_village', // 粉ひき村で 村の 人と 子の 話を 聞いた（荒れ野の さくが 開く。金のくつの うわさ。場面 3）
  monkeys: 'c13c_monkeys', // たつまきの 塔の 中ボスに 勝った（場面 4）
  witch: 'c13c_witch', // 塔の 上の ボスに 勝った（場面 5）
  act3: 'c13_act3', // 風を わけあう（場面 6・第3幕 クリア ＝ 風の国 クリア）
};
export const C13C_LINE = [C13C.start, C13C.king, C13C.village, C13C.monkeys, C13C.witch, C13C.act3];

// ───── 題の 画面の 文字（13-1 の 場面 0）─────
export const C13C_ACT_TITLE = '風の国';
export const C13C_KINGDOM = '風の国'; // 目標の「残り：…」に 出す 国の 名前

// ───── 魔物（13-3）─────
export const C13C_REGION = 7; // 第4部の 魔物（第1章・第2章 第1幕・第2幕と 同じ 地方）
export const C13C_MON_PREFIX = 'c13c_';
// 決まった 戦いの id（B班と 合わせた。台本は ['battle', id]）
//   monkeys … 中ボス「空とぶ猿の兵たち」（たつまきの 塔 2階。Lv142。3びき）/ witch … ボス「西の魔女 ウエスティア」（塔の 上。Lv143。たおさない）
export const C13C_BATTLE = { monkeys: 'c13c_monkeys', witch: 'c13c_witch' };
// 魔物の 出る 表（B班。ない 間は 魔物が 出ない ＝ 'safe:wait'）
//   road … 西の 山道（高原）/ village … 粉ひき村の まわり・荒れ野・山の 上の ほこらへの 山道 / tower … たつまきの 塔
export const C13C_TABLE = { road: 't13c_road', village: 't13c_village', tower: 't13c_tower' };
// フィールド（塔の 中・塔の 上・クリアの あと）の ボスの 絵（client/render/c13c-npc-art.js）
export const C13C_BOSS_ART = { monkeys: 'c13c_monkey', witch: 'c13c_witch' };

// ───── 先回りクエスト（より道 2.0 の C。docs/plan-quests-v2.md の 6）─────
// 金のくつ … 粉ひき村の 子の うわさ（場面 3）→ 山の 上の ほこら → 品。行かなくても 先へ 進める。
//   B班の ボスが 見る 品の id（だいじな 物。持って いると ボス戦で 1回 たつまきを 消せる。data/quests-v2.js の QV_PREP の c2）
export const C13C_BOOTS_ITEM = 'c13c_boots';
// 先回りの わくの id（data/quests-v2.js の QV_PREP。B班の 戦いは prepReady(b, C13C_PREP)・prepUse(b, C13C_PREP)）
export const C13C_PREP = 'c2';

// ───── すすめ Lv（13-0）─────
export const C13C_LV = { road: 141, village: 142, tower: 142, monkeys: 142, top: 143, witch: 143 };

// ───── 店の ランク（13-0。ランク 17 の まま。新しい 品が いれば B班）─────
export const C13C_SHOP_RANK = 17;

// ───── 曲の id（F班に すすめた 名前。client/audio-c13c.js。ない 間は 鳴らない だけ）─────
//   第4部の ふつうの 戦いの 曲は battle4（client/audio-scene.js。c13 も 第4部の マップ）
//   第2章の 題（第4部の 顔の ふし）は 第2章 みんなで 使う … maps/c13-flags.js の C13_TRACKS.title
export const C13C_TRACKS = {
  open: 'c13_title', // 題の 画面（第2章　四つの王国。くり返さない）
  road: 'c13_highland', // 西の 山道（風の ない 高原）
  town: 'c13_windel', // 風車の都 ウィンデル（城の 中も）
  village: 'c13_highland', // 粉ひき村（高原と 同じ。F班が かえて よい）
  peak: 'c13_highland', // 山の 上の ほこら（高原と 同じ）
  tower: 'c13_tower', // たつまきの 塔（c13c_tower_1〜4・塔の 上 c13c_tower_top で 深さ）
  monkeys: 'c13_monkeys', // 中ボス（空とぶ 猿の 兵たち。短い 曲）
  witch: 'c13_witch', // ボス（西の 魔女）
  back: 'c13_wind_back', // 風が もどる 場面（場面 6。くり返さない）
};
export const C13C_TRACK_IDS = [...new Set(Object.values(C13C_TRACKS))];

// ───── B班の かりの 置き場（data/c13c-names-b.js。第126回 A班が まとめた 時に 消した）に あった 名前（同じ 物。B の ファイルが as で 読む）─────
export const C13C_BATTLE_B = { monkeys: C13C_BATTLE.monkeys, witch: C13C_BATTLE.witch };
export const C13C_TABLE_B = { road: C13C_TABLE.road, village: C13C_TABLE.village, tower: C13C_TABLE.tower };
// 戦いの 曲（F班の client/audio-c13c.js。ボスの 曲は たつまきの 前ぶれの 間 うずまきの 形 … 戦いの pub の whirl）
export const C13C_TRACKS_B = { monkeys: C13C_TRACKS.monkeys, witch: C13C_TRACKS.witch };
// 戦いの 背景（client/render/c13c-bg.js）… 高原（村の まわりも）・塔の 中・塔の 上
export const C13C_BG_B = { road: 'c13c_road', tower: 'c13c_tower', top: 'c13c_top' };
export const C13C_LV_B = { ...C13C_LV };
// 台本の showMon で 出す 魔物の 絵 … 猿の兵・魔女・ほうきが おれて 落ちた 魔女
export const C13C_SHOWMON_B = { monkey: 'c13c_monkey', witch: 'c13c_witch', fall: 'c13c_witch_fall' };
// 先回りの 品 金のくつ（だいじな 物 … data/items-c13c-key.js。消えない。ボス戦で 1回 使える）
export const C13C_BOOTS_B = C13C_BOOTS_ITEM;
