// 第4部「まだ見ぬ大陸 ― 四つの王国」第1章「海の向こうへ」第4幕「みなもとの約束」の フラグ・名前の 約束（第123回 A班 … まとめ役）
// ※ ネタバレ注意（docs/plan-part4.md の 9）。第4幕 ＝ c12d。第1章の さいごの 幕
// ほかの ファイルを 読まない（maps・data・world・client・tools・test の どこからでも 読める）
// A（世界と 物語）・B（戦いと 品）・F（曲）の 係は、ここの 名前を 使う。
// フラグ・id は 幕が 開いて（PART4_C12D_OPEN が true に なって）から セーブに のこる。開く 前なら 名前を かえて よい（かえたら ここも）

// ───── 幕を 開ける 切りかえ（9-0）─────
// ★ A班が さいごに（B・F を 取りこんで つなぐ 時に）true に する。
//   false … 今の まま（第3幕 クリアの 目標は「水の国の王に会いに行こう（続きはアップデートで！）」。都の 王も 今の まま）
//   true  … 第3幕 クリア（c12_act3）の 目標が「水の国の王に会いに行こう」に かわる（data/story-c12.js）。
//           前の 文は 表から ぬく ので、ログインの 時に progress.js の repairObjective が なおす
export const PART4_C12D_OPEN = true;

// ───── 始まる 条件（9-0）: 第3幕 クリア だけ ─────
export const C12D_ACT0 = 'c12_act3';

// ───── 物語の すすみぐあい（一本の 線。data/story-c12.js の CH12_STEPS の うしろ）─────
export const C12D = {
  start: 'c12d_start', // 都の 城で おこった 王と 早馬の 知らせ（題の 画面を 見た。場面 0）
  secret: 'c12d_secret', // 城の 古い 部屋で 王の 昔の 話を 聞いた（山の 入口が 開く。場面 1）
  pocket: 'c12d_pocket', // みなもとの 山の とちゅうの 中ボスに 勝った（場面 2）
  gabryu: 'c12d_gabryu', // みなもと湖の ボスに 勝った（竜は ねむそう。場面 3）
  share: 'c12d_share', // 湖の 水を わけあった（村の 人と 王が 来た。場面 4）
  act4: 'c12_act4', // 都の 広場で 約束（場面 5・第4幕 クリア・第1章 クリア）
};
export const C12D_LINE = [C12D.start, C12D.secret, C12D.pocket, C12D.gabryu, C12D.share, C12D.act4];

// ───── 題の 画面の 文字（9-1 の 場面 0・5）─────
export const C12D_ACT_TITLE = 'みなもとの約束';
export const C12_END_TITLE = '第1章　海の向こうへ　完';

// ───── 魔物（9-3）─────
export const C12D_REGION = 7; // 第4部の 魔物（第1〜3幕と 同じ 地方）
export const C12D_MON_PREFIX = 'c12d_';
// 決まった 戦いの id（B班と 合わせた。台本は ['battle', id]）
//   pocket … 中ボス（みなもとの 山の とちゅう。Lv134）/ gabryu … ボス（みなもと湖。Lv135。たおさない）
export const C12D_BATTLE = { pocket: 'c12d_pocket', gabryu: 'c12d_gabryu' };
// 魔物の 出る 表（B班。ない 間は 魔物が 出ない ＝ 'safe:wait'）
export const C12D_TABLE = { mt: 't12d_mt', lake: 't12d_lake' };

// ───── 第1章の 大事な 装備（9-3。品は B班。場面 5 で 王から 1人 1つ）─────
export const C12D_NECKLACE = 'c12d_necklace';

// ───── 曲の id（第123回 A班が F班の id に そろえた。client/audio-c12d.js。都と 城は 今 ある 曲。中ボスは ポケット団の 曲）─────
//   第4部の ふつうの 戦いの 曲は battle4（client/audio-scene.js の PART4_BATTLE）
export const C12D_TRACKS = {
  open: 'c12_aqua', // 題の 画面（都の 城の 中。今 ある 曲）
  capital: 'c12_aqua', // 水の 都・城・古い 部屋
  mt: 'c12_mt', // みなもとの 山（洞窟。c12d_mt_1〜4 で 深さ … 上の 階ほど 明るく 広がる。F班）
  lake: 'c12_mt', // みなもと湖（山の 上。階の 名前で ない ので 強さ 1 … F班）
  pocket: 'c12_pocket', // 中ボス（ポケット団。今 ある 曲）
  gabryu: 'c12_gabryu', // ボス（竜が 目を さます 所から）
  promise: 'c12_promise', // 分け合う 場面（場面 4・5。くり返さない）
  end: 'c12_ch1_end', // 題「第1章　海の向こうへ　完」（くり返さない）
};
export const C12D_TRACK_IDS = [...new Set(Object.values(C12D_TRACKS))];

// ───── B班の かりの 置き場（data/c12d-names-b.js。第123回 A班が まとめた 時に 消した）に あった 名前（同じ 物。B の ファイルが as で 読む）─────
export const C12D_BATTLE_B = { pocket: C12D_BATTLE.pocket, gabryu: C12D_BATTLE.gabryu };
export const C12D_TABLE_B = { mt: C12D_TABLE.mt, lake: C12D_TABLE.lake };
// 戦いの 曲（c12_gabryu は 竜が 水を 飲んだ 回数〈drinkStage 0・1・2〉で だんが 上がる）
export const C12D_TRACKS_B = { pocket: C12D_TRACKS.pocket, gabryu: C12D_TRACKS.gabryu };
// 戦いの 背景（client/render/c12d-bg.js）… みなもとの 山の 洞窟（滝の うら）・みなもと湖
export const C12D_BG_B = { mt: 'c12d_cave', lake: 'c12d_lake' };

// ───── すすめ Lv（9-0）─────
export const C12D_LV = { mt: 133, pocket: 134, gabryu: 135 };
export const C12D_LV_B = { ...C12D_LV };
export const C12D_NECKLACE_B = C12D_NECKLACE;
