// 第4部「まだ見ぬ大陸 ― 四つの王国」第2章「四つの王国」第2幕「明かりの国」の フラグ・名前の 約束（第125回 A班 … まとめ役）
// ※ ネタバレ注意（docs/plan-part4.md の 10・12）。第2章 ＝ c13。第2幕 ＝ c13b（すきな じゅんの 3つの 国の 1つ）
// ほかの ファイルを 読まない（maps・data・world・client・tools・test の どこからでも 読める）
// A（世界と 物語）・B（戦いと 品）・F（曲）の 係は、ここの 名前を 使う。
// フラグ・id は 幕が 開いて（PART4_C13B_OPEN が true に なって）から セーブに のこる。開く 前なら 名前を かえて よい（かえたら ここも）

// ───── 幕を 開ける 切りかえ（12-0）─────
// ★ A班が さいごに（B・F を 取りこんで つなぐ 時に）true に する。
//   false … 今の まま（目標の「残り：」に 明かりの国は 出ない。水の 都の 北の 門も 閉じた まま）
//   true  … 第1章 クリア（c12_act4）の 目標の「残り：」に 明かりの国が ならぶ（data/c13-kingdoms.js）。水の 都の 北の 門が 開く
export const PART4_C13B_OPEN = true;

// ───── 始まる 条件（10-0）: 第1章 クリア だけ（食べ物の国・風の国と すきな じゅん）─────
export const C13B_ACT0 = 'c12_act4';

// ───── 物語の すすみぐあい（幕の 中の 線。すきな じゅんの 国なので STORY_STEPS には 入れない … data/story-c13.js）─────
export const C13B = {
  start: 'c13b_start', // 灯りの都 ランプールに 着いた（題の 画面を 見た。場面 0〜1）
  queen: 'c13b_queen', // 城で ルミエラ女王の 話を 聞いた（場面 2）
  village: 'c13b_village', // よいやみ村で 子どもたちと おばあさんの 話を 聞いた（森の 門が 開く。朝日のかけらの うわさ。場面 3）
  franken: 'c13b_franken', // 伯爵の 城の 中ボスに 勝った（場面 4）
  dracul: 'c13b_dracul', // 城の 塔の 上の ボスに 勝った（場面 5）
  act2: 'c13_act2', // 夜を わけあう（場面 6・第2幕 クリア ＝ 明かりの国 クリア）
};
export const C13B_LINE = [C13B.start, C13B.queen, C13B.village, C13B.franken, C13B.dracul, C13B.act2];

// ───── 題の 画面の 文字（12-1 の 場面 0）─────
export const C13B_ACT_TITLE = '明かりの国';
export const C13B_KINGDOM = '明かりの国'; // 目標の「残り：…」に 出す 国の 名前

// ───── 魔物（12-3）─────
export const C13B_REGION = 7; // 第4部の 魔物（第1章・第2章 第1幕と 同じ 地方）
export const C13B_MON_PREFIX = 'c13b_';
// 決まった 戦いの id（B班と 合わせた。台本は ['battle', id]）
//   franken … 中ボス「城の門番 フランケボルト」（伯爵の 城 2階。Lv140）/ dracul … ボス「夜の伯爵 ドラキュロン」（城の 塔の 上。Lv141。たおさない）
export const C13B_BATTLE = { franken: 'c13b_franken', dracul: 'c13b_dracul' };
// 魔物の 出る 表（B班。ない 間は 魔物が 出ない ＝ 'safe:wait'）
//   road … 北の 暗い 道（こうもりが 多い）/ village … よいやみ村の まわり・森・東の 崖 / castle … 伯爵の 城
export const C13B_TABLE = { road: 't13b_road', village: 't13b_village', castle: 't13b_castle' };
// フィールド（城の 中・塔の 上・クリアの あと）の ボスの 絵（client/render/c13b-npc-art.js）
export const C13B_BOSS_ART = { franken: 'c13b_franken', dracul: 'c13b_dracul' };

// ───── 先回りクエスト（より道 2.0 の C。docs/plan-quests-v2.md）─────
// 朝日のかけら … よいやみ村の おばあさんの うわさ（場面 3）→ 東の 崖の 上 → 品。行かなくても 先へ 進める。
//   B班の ボスが 見る 品の id（だいじな 物。持って いると ボス戦で 1回 使える）
export const C13B_DAWN_ITEM = 'c13b_dawn';

// ───── すすめ Lv（12-0）─────
export const C13B_LV = { road: 139, village: 140, castle: 140, franken: 140, tower: 141, dracul: 141 };

// ───── 店の ランク（12-0。ランク 17 の まま。新しい 品が いれば B班）─────
export const C13B_SHOP_RANK = 17;

// ───── 曲の id（第125回 A班が F班の id に そろえた。client/audio-c13b.js。よいやみ村・東の 崖は 今 ある 曲）─────
//   第4部の ふつうの 戦いの 曲は battle4（client/audio-scene.js。c13 も 第4部の マップ）
//   第2章の 題（第4部の 顔の ふし）は 第2章 みんなで 使う … maps/c13-flags.js の C13_TRACKS.title
export const C13B_TRACKS = {
  open: 'c13_title', // 題の 画面（第2章　四つの王国。くり返さない）
  road: 'c13_dusk', // 北の 暗い 道
  town: 'c13_lamp', // 灯りの都 ランプール（城の 中も）
  village: 'c9b_village', // よいやみ村（今 ある ヒカリゴケの里の 曲）
  cliff: 'c13_dusk', // 東の 崖（北の 道と 同じ）
  castle: 'c13_castle', // 伯爵の 城（c13b_castle_1〜4・塔の 上 c13b_castle_top で 深さ）
  franken: 'c13_franken', // 中ボス（城の門番）
  dracul: 'c13_dracul', // ボス（真夜中の 舞踏会）
  stars: 'c13_stars', // 星見の 時間（場面 6。くり返さない）
};
export const C13B_TRACK_IDS = [...new Set(Object.values(C13B_TRACKS))];

// ───── B班の かりの 置き場（data/c13b-names-b.js。第125回 A班が まとめた 時に 消した）に あった 名前（同じ 物。B の ファイルが as で 読む）─────
export const C13B_BATTLE_B = { franken: C13B_BATTLE.franken, dracul: C13B_BATTLE.dracul };
export const C13B_TABLE_B = { road: C13B_TABLE.road, village: C13B_TABLE.village, castle: C13B_TABLE.castle };
// 戦いの 曲（F班の client/audio-c13b.js。ボスの 曲は こうもりの 間 こうもりの 形 … 戦いの pub の batForm）
export const C13B_TRACKS_B = { franken: C13B_TRACKS.franken, dracul: C13B_TRACKS.dracul };
// 戦いの 背景（client/render/c13b-bg.js）… 暗い 道（村の まわりも）・古い 城・塔の 上
export const C13B_BG_B = { road: 'c13b_road', castle: 'c13b_castle', tower: 'c13b_tower' };
export const C13B_LV_B = { ...C13B_LV };
// 台本の showMon で 出す 魔物の 絵 … 門番・伯爵・マントで 顔を かくした 伯爵
export const C13B_SHOWMON_B = { franken: 'c13b_franken', dracul: 'c13b_dracul', hide: 'c13b_dracul_hide' };
// 先回りの 品 朝日のかけら（だいじな 物 … data/items-c13b-key.js。消えない。ボス戦で 1回 使える）
export const C13B_DAWN_B = C13B_DAWN_ITEM;
