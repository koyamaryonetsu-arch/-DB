// 第4部「まだ見ぬ大陸 ― 四つの王国」第1章「海の向こうへ」第3幕「水をためる国」の フラグ・名前の 約束（第122回 A班 … まとめ役）
// ※ ネタバレ注意（docs/plan-part4.md の 8）。第3幕 ＝ c12c
// ほかの ファイルを 読まない（maps・data・world・client・tools・test の どこからでも 読める）
// A（世界と 物語）・B（戦いと 品）・F（曲）の 係は、ここの 名前を 使う。
// フラグ・id は 幕が 開いて（PART4_C12C_OPEN が true に なって）から セーブに のこる。開く 前なら 名前を かえて よい（かえたら ここも）

// ───── 幕を 開ける 切りかえ（8-0）─────
// ★ A班が さいごに（B・F を 取りこんで つなぐ 時に）true に する。
//   false … 今の まま（第2幕 クリアの 目標は「水の国の都へ行こう（続きはアップデートで！）」。港の 東の さくも 今の まま）
//   true  … 第2幕 クリア（c12_act2）の 目標が「水の国の都へ行こう」に かわる（data/story-c12.js）。
//           前の 文は 表から ぬく ので、ログインの 時に progress.js の repairObjective が なおす
export const PART4_C12C_OPEN = true;

// ───── 始まる 条件（8-0）: 第2幕 クリア だけ ─────
export const C12C_ACT0 = 'c12_act2';

// ───── 物語の すすみぐあい（一本の 線。data/story-c12.js の CH12_STEPS の うしろ）─────
export const C12C = {
  start: 'c12c_start', // しおさいの 港の 東の さくから かれ川の 道へ 出た（題の 画面を 見た。場面 0）
  village: 'c12c_village', // かれ川の 村に 着いた（からっぽの 井戸。場面 0）
  mio: 'c12c_mio', // 水の 都で 手紙の 子に 会った（場面 1）
  king: 'c12c_king', // 都の 城で 王の 話を 聞いた（ダムの 戸が 開く。場面 2）
  bubble: 'c12c_bubble', // 大ダムの とちゅうの 中ボスに 勝った（場面 3）
  waidam: 'c12c_waidam', // 制御室の ボスに 勝った（場面 4）
  flow: 'c12c_flow', // 水門を 半分だけ 開けた（川に 水が もどる。場面 5 の 前）
  act3: 'c12_act3', // かれ川の 村の 井戸が あふれた（場面 5・第3幕 クリア）
};
export const C12C_LINE = [C12C.start, C12C.village, C12C.mio, C12C.king, C12C.bubble, C12C.waidam, C12C.flow, C12C.act3];

// ───── 題の 画面の 文字（8-1 の 場面 0）─────
export const C12C_ACT_TITLE = '水をためる国';

// ───── 魔物（8-3）─────
export const C12C_REGION = 7; // 第4部の 魔物（第1幕・第2幕と 同じ 地方）
export const C12C_MON_PREFIX = 'c12c_';
// 決まった 戦いの id（B班と 合わせた。台本は ['battle', id]）
//   bubble … 中ボス（大ダムの とちゅう。Lv132）/ waidam … ボス（制御室。Lv133）
export const C12C_BATTLE = { bubble: 'c12c_bubble', waidam: 'c12c_waidam' };
// 魔物の 出る 表（B班。ない 間は 魔物が 出ない ＝ 'safe:wait'）
export const C12C_TABLE = { field: 't12c_field', dam: 't12c_dam' };

// ───── 店（8-0。水の 都に 店。品ぞろえは B班。ランク 17 の まま）─────
export const C12C_SHOP_OPEN = C12C.mio;
export const C12C_SHOP = { arms: 'c12c_city_arms', tools: 'c12c_city_tools' };

// ───── 曲の id（第122回 A班が F班の id に そろえた。client/audio-c12c.js。村は 今 ある しおさいの 港の 曲。F班が 名前を かえる 時は ここも かえる）─────
//   第4部の ふつうの 戦いの 曲は battle4（client/audio-scene.js の PART4_BATTLE）
export const C12C_TRACKS = {
  open: 'c12_dryriver', // 題の 画面・かれ川の 道（フィールド）
  field: 'c12_dryriver', // かれ川の 道
  village: 'c12_shiosai', // かれ川の 村（水が もどる 前も あとも。同じ 地方の 町は 同じ 曲 … F班）
  capital: 'c12_aqua', // 水の 都 アクアリア（店・宿・城の 中も）
  dam: 'c12_dam', // 大ダム（機械の 通路。c12c_dam_b1〜b5 で 深さの しくみ … F班）
  bubble: 'c12_bubble', // 中ボス（F班「ぷくぷくあわロボ」）
  waidam: 'c12_waidam', // ボス
  flow: 'c12_flow', // 水が 流れる 場面（場面 5）
};
export const C12C_TRACK_IDS = [...new Set(Object.values(C12C_TRACKS))];

// ───── B班の かりの 置き場（data/c12c-names-b.js。第122回 A班が まとめた 時に 消した）に あった 名前（同じ 物。B の ファイルが as で 読む）─────
export const C12C_BATTLE_B = { bubble: C12C_BATTLE.bubble, waidam: C12C_BATTLE.waidam };
export const C12C_TABLE_B = { field: C12C_TABLE.field, dam: C12C_TABLE.dam };
// 戦いの 曲（c12_waidam は ボディの 色〈waidamForm 1 赤・2 青・3 黄〉で だんが 上がる）
export const C12C_TRACKS_B = { bubble: C12C_TRACKS.bubble, waidam: C12C_TRACKS.waidam };
// 戦いの 背景（client/render/c12c-bg.js）… かれ川の 谷・ダムの 中・制御室
export const C12C_BG_B = { field: 'c12c_valley', dam: 'c12c_dam', control: 'c12c_control' };

// ───── すすめ Lv（8-0）─────
export const C12C_LV = { field: 131, bubble: 132, waidam: 133 };
