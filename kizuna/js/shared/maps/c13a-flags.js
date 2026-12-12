// 第4部「まだ見ぬ大陸 ― 四つの王国」第2章「四つの王国」第1幕「食べ物の国」の フラグ・名前の 約束（第124回 A班 … まとめ役）
// ※ ネタバレ注意（docs/plan-part4.md の 10・11）。第2章 ＝ c13。第1幕 ＝ c13a（すきな じゅんの 3つの 国の 1つ）
// ほかの ファイルを 読まない（maps・data・world・client・tools・test の どこからでも 読める）
// A（世界と 物語）・B（戦いと 品）・F（曲）の 係は、ここの 名前を 使う。
// フラグ・id は 幕が 開いて（PART4_C13A_OPEN が true に なって）から セーブに のこる。開く 前なら 名前を かえて よい（かえたら ここも）

// ───── 幕を 開ける 切りかえ（11-0）─────
// ★ A班が さいごに（B・F を 取りこんで つなぐ 時に）true に する。
//   false … 今の まま（第1章 クリアの 目標は「四つの王国をめぐろう（続きはアップデートで！）」。水の 都の 東の 門も 閉じた まま）
//   true  … 第1章 クリア（c12_act4）の 目標が「四つの王国をめぐろう（残り：食べ物の国）」に かわる（data/story-c13.js）。
//           前の 文は 表から ぬく ので、ログインの 時に progress.js の repairObjective が なおす
export const PART4_C13A_OPEN = true;

// ───── 始まる 条件（10-0）: 第1章 クリア だけ（明かりの国・風の国も 同じ）─────
export const C13A_ACT0 = 'c12_act4';

// ───── 物語の すすみぐあい（幕の 中の 線。すきな じゅんの 国なので STORY_STEPS には 入れない … data/story-c13.js）─────
export const C13A = {
  start: 'c13a_start', // 実りの国 ハーベスタに 着いた（題の 画面を 見た。場面 0）
  festa: 'c13a_festa', // 収穫まつりの 料理くらべで 優勝した（場面 1）
  king: 'c13a_king', // 城で ハーベスタ王の 話を 聞いた（大食料庫が 開く。場面 2）
  snack: 'c13a_snack', // 大食料庫の 中ボスに 勝った（森の 洞窟が 開く。場面 3）
  grincho: 'c13a_grincho', // 森の 洞窟の ボスに 勝った（場面 4）
  act1: 'c13_act1', // わけあう ごちそう（場面 5・第1幕 クリア ＝ 食べ物の国 クリア）
};
export const C13A_LINE = [C13A.start, C13A.festa, C13A.king, C13A.snack, C13A.grincho, C13A.act1];

// ───── 題の 画面の 文字（11-1 の 場面 0）─────
export const C13_CHAPTER_TITLE = '四つの王国';
export const C13A_ACT_TITLE = '食べ物の国';
export const C13A_KINGDOM = '食べ物の国'; // 目標の「残り：…」に 出す 国の 名前

// ───── 魔物（11-3）─────
export const C13A_REGION = 7; // 第4部の 魔物（第1章と 同じ 地方）
export const C13A_MON_PREFIX = 'c13a_';
// 決まった 戦いの id（B班と 合わせた。台本は ['battle', id]）
//   snack … 中ボス「つまみぐい 3きょうだい」（大食料庫。Lv138）/ grincho … ボス「みどりの グリンチョ」（森の 洞窟。Lv139。たおさない）
export const C13A_BATTLE = { snack: 'c13a_snack', grincho: 'c13a_grincho' };
// 魔物の 出る 表（B班。ない 間は 魔物が 出ない ＝ 'safe:wait'）
export const C13A_TABLE = { road: 't13a_road', store: 't13a_store', cave: 't13a_cave' };
// フィールド（森の 洞窟の ごちそうの 山の 上・クリアの あとの 広場）の ボスの 絵（client/render/c13a-npc-art.js）
export const C13A_BOSS_ART = 'c13a_grincho';

// ───── すすめ Lv（11-0）─────
export const C13A_LV = { road: 137, store: 138, snack: 138, cave: 139, grincho: 139 };

// ───── 店の ランク（11-0。ランク 17 の まま。新しい 品が いれば B班）─────
export const C13A_SHOP_RANK = 17;

// ───── 曲の id（第124回 A班が F班の id に そろえた。client/audio-c13a.js。東の 道・森の 洞窟は 今 ある 曲）─────
//   第4部の ふつうの 戦いの 曲は battle4（client/audio-scene.js の PART4_BATTLE。c13 も 第4部の マップ）
//   第2章の 題（第4部の 顔の ふし）は 第2章 みんなで 使う … maps/c13-flags.js の C13_TRACKS.title
export const C13A_TRACKS = {
  open: 'c13_title', // 題の 画面（第2章　四つの王国。くり返さない）
  road: 'c12_dryriver', // 実りの道（今 ある かれ川の道の 曲。大陸の 旅の 曲）
  town: 'c13_harvest', // 実りの国 ハーベスタ（収穫まつり）・ワラビ村
  contest: 'c13_harvest', // 料理比べ（まつりの 曲の まま）
  store: 'c13_store', // 大食料庫（c13a_store_b1〜b3 で 深さ。b1 が 入り口）
  cave: 'forest', // 森の 洞窟（今 ある ささやきの森の 曲）
  snack: 'c13_nibble', // 中ボス（つまみ食い3兄弟）
  grincho: 'c13_grincho', // ボス
  share: 'c13_feast', // わけあう ごちそう（場面 5。くり返さない）
};
export const C13A_TRACK_IDS = [...new Set(Object.values(C13A_TRACKS))];

// ───── B班の かりの 置き場（data/c13a-names-b.js。第124回 A班が まとめた 時に 消した）に あった 名前（同じ 物。B の ファイルが as で 読む）─────
export const C13A_BATTLE_B = { snack: C13A_BATTLE.snack, grincho: C13A_BATTLE.grincho };
export const C13A_TABLE_B = { road: C13A_TABLE.road, store: C13A_TABLE.store, cave: C13A_TABLE.cave };
// 戦いの 曲（F班の client/audio-c13a.js。中ボスは 短い 曲・ボスは HP 半分で だん 1 … ふつうの しくみ）
export const C13A_TRACKS_B = { snack: C13A_TRACKS.snack, grincho: C13A_TRACKS.grincho };
// 戦いの 背景（client/render/c13a-bg.js）… 実りの道（麦畑）・大食料庫（たる・つぼ・パンの 山）・森の 洞窟（ぬすんだ ごちそうの 山）
export const C13A_BG_B = { road: 'c13a_road', store: 'c13a_store', cave: 'c13a_cave' };
export const C13A_LV_B = { ...C13A_LV };
// 台本の showMon で 出す 魔物の 絵 … ボス・すわりこんだ ボス・3兄弟（c13a_snack は 戦いの id で 絵は ない）
export const C13A_SHOWMON_B = { grincho: 'c13a_grincho', sit: 'c13a_grincho_sit', snack: ['c13a_pack', 'c13a_mog', 'c13a_pero'] };
