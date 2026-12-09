// 第4部「まだ見ぬ大陸 ― 四つの王国」第1章「海の向こうへ」第1幕「流れついた手紙」の フラグ・マップの ID・名前の 約束（第120回 Z班 … 下じき）
// ※ ネタバレ注意（docs/plan-part4.md の 6）。中の 名前は 第1章 ＝ c12・第2章 ＝ c13・第3章 ＝ c14。第1幕 ＝ c12a
// ほかの ファイルを 読まない（maps・data・world・client・tools の どこからでも 読める）
// A（世界と 物語）・B（戦いと 品）・F（曲）の 係は、ここの 名前を 使う。
// フラグ・id は 幕が 開いて（PART4_C12A_OPEN が true に なって）から セーブに のこる。開く 前なら 係が 名前を かえて よい（かえたら ここも）

// ───── 幕を 開ける 切りかえ（6-0）─────
// ★ A班が さいごに（B・F を 取りこんで つなぐ 時に）true に する。
//   false … 今の まま（第3部 クリアの 目標は「第3部　クリア！…」。しおり・店・曲も かわらない）
//   true  … 第3部 クリア（c11_act4）の 目標が「カモメ港へ行こう（流れついた手紙が届いた）」に かわる（data/story-c12.js）。
//           前の 文は 表から ぬく ので、ログインの 時に progress.js の repairObjective が なおす
export const PART4_C12A_OPEN = true;

// ───── 始まる 条件（6-0）: 第3部 クリア だけ ─────
export const C12A_ACT0 = 'c11_act4';

// ───── 物語の すすみぐあい（一本の 線。data/story-c12.js の CH12_STEPS。STORY_STEPS の c11_act4 の うしろ）─────
export const C12A = {
  start: 'c12a_start', // 星見の丘・星の橋で 雲が ひらいた（題の 画面を 見た。幕が 始まった … 場面 0）
  letter: 'c12a_letter', // カモメ港の 港長ガモンの 所で、びんの 手紙を 読んだ（場面 1）
  orca: 'c12a_orca', // 船大工の オルカじいさんに 材料 3つを たのまれた（場面 2）
  parts: 'c12a_parts', // 材料 3つが そろった（場面 3 の さいご）
  octo: 'c12a_octo', // 進水式の ボスに 勝った（場面 4）
  act1: 'c12_act1', // 第1幕 クリア（場面 5）
};
// 一本の 線の じゅん
export const C12A_LINE = [C12A.start, C12A.letter, C12A.orca, C12A.parts, C12A.octo, C12A.act1];
// 材料 3つ（すきな じゅん。線には 入れない。3a 竜骨の 大木・3b いかりと 鉄の くぎ・3c 星の 帆）
export const C12A_PARTS = { wood: 'c12a_wood', anchor: 'c12a_anchor', sail: 'c12a_sail' };
// 中ボス（3b の 砂の 船の 船倉。にげて いく。線には 入れない）
export const C12A_POCKET = 'c12a_pocket';

// ───── 題の 画面の 文字（6-1 の 場面 0）─────
export const PART4_TITLE = 'まだ見ぬ大陸 ― 四つの王国';
export const C12_CHAPTER_TITLE = '海の向こうへ';
export const C12A_ACT_TITLE = '流れついた手紙';

// ───── 前の マップ（6-1。今の マップに 人と 物を 足す 所）─────
// 設計の「港ドゥナ」は ゲームでは カモメ港（港長ガモンと 定期船の いる 港。風の海 sea の マップの 中の 町）
export const C12A_PORT = 'sea'; // カモメ港の ある マップ（maps/sea.js の PORT）
export const C12A_GAMON = 'harbor_master'; // 港長ガモンの NPC の id（目標の 行き先）

// ───── 魔物（6-3）─────
// 新しい 地方: 第4部の 魔物は region 7（data/rare-loot.js の REGION_NAMES。1〜5 は レベルで、6 は 空と 第3部）
export const C12A_REGION = 7;
// 魔物の id（先頭 c12a_）・決まった 戦いの id は B班が 決める（tools/sim-ch12.mjs の CH12_IDS に 入れる）
export const C12A_MON_PREFIX = 'c12a_';

// ───── 店の ランク 17（6-0。品ぞろえは B班。data/shop-rank.js）─────
// 物語の 店の more の show・鍛冶屋の レシピの open に 使う しるし（幕が 始まったら）
export const C12A_SHOP_OPEN = C12A.start;
export const C12A_SHOP_RANK = 17;

// ───── 曲の id（第120回 A班が F班の id に そろえた。client/audio-c12a.js。森・島は 今 ある 曲）─────
//   F班が 名前を かえる 時は ここも かえる。第4部の ふつうの 戦いの 曲は battle4（client/audio-scene.js の PART4_BATTLE）
export const C12A_TRACKS = {
  open: 'c12_title', // 雲が ひらく・題の 画面（場面 0。F班「雲が開く日」）
  letter: 'c12_port', // カモメ港（第4部の 間）・工房（場面 1・2・4 の 前。F班「船大工の港町」）
  forest: 'forest', // ミドリナの 森の おく（3a。今 ある ささやきの森の 曲）
  wreck: 'c12_ship_dungeon', // 砂に うもれた 大昔の 船（3b。深さで 楽器が ふえる）
  cotton: 'c11b_back', // 月の わたの 島（3c。今 ある 月の都の うら通りの 曲）
  pocket: 'c12_pocket', // ポケット団（中ボス・名のり。第4部で なんども 出る）
  octo: 'c12_boss', // 大ダコ（ボス）
  launch: 'c12_launch', // 船出の 日・海の 向こうへ（場面 5）
};
export const C12A_TRACK_IDS = Object.values(C12A_TRACKS);

// ───── B班の かりの 置き場（data/c12a-names-b.js。第120回 A班が まとめた 時に 消した）に あった 名前（同じ 物。B の ファイルが as で 読む）─────
// 決まった 戦い: elder … 森の 長老（力比べ。HP 1 で みとめて 勝ち）/ pocket … 中ボス ポケット団 / octopus … ボス ポケット団と 大ダコ
export const C12A_BATTLE_B = { elder: 'c12a_elder', pocket: 'c12a_pocket', octopus: 'c12a_octopus' };
// 戦いの 曲（森の 長老は ふつうの ボスの 曲）
export const C12A_TRACKS_B = { elder: undefined, pocket: C12A_TRACKS.pocket, octopus: C12A_TRACKS.octo };
// 戦いの 背景（client/render/c12a-bg.js）
export const C12A_BG_B = { forest: 'c12a_forest', ship: 'c12a_ship', isle: 'c12a_isle', port: 'c12a_port' };
