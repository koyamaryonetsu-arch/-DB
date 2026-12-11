// 第4部「まだ見ぬ大陸 ― 四つの王国」第1章「海の向こうへ」第2幕「大うずの帯」の フラグ・名前の 約束（第121回 A班 … まとめ役）
// ※ ネタバレ注意（docs/plan-part4.md の 7）。第2幕 ＝ c12b
// ほかの ファイルを 読まない（maps・data・world・client・tools・test の どこからでも 読める）
// A（世界と 物語）・B（戦いと 品）・F（曲）の 係は、ここの 名前を 使う。
// フラグ・id は 幕が 開いて（PART4_C12B_OPEN が true に なって）から セーブに のこる。開く 前なら 名前を かえて よい（かえたら ここも）

// ───── 幕を 開ける 切りかえ（7-0）─────
// ★ A班が さいごに（B・F を 取りこんで つなぐ 時に）true に する。
//   false … 今の まま（第1幕 クリアの 目標は「船で、大うずの帯へ向かおう（続きはアップデートで！）」。港の 船も 今の まま）
//   true  … 第1幕 クリア（c12_act1）の 目標が「船で、大うずの帯へ向かおう」に かわる（data/story-c12.js）。
//           前の 文は 表から ぬく ので、ログインの 時に progress.js の repairObjective が なおす
export const PART4_C12B_OPEN = true;

// ───── 始まる 条件（7-0）: 第1幕 クリア だけ ─────
export const C12B_ACT0 = 'c12_act1';

// ───── 物語の すすみぐあい（一本の 線。data/story-c12.js の CH12_STEPS の うしろ）─────
export const C12B = {
  start: 'c12b_start', // カモメ港の さん橋から 家族の 船で 船出（題の 画面を 見た。場面 0）
  keeper: 'c12b_keeper', // 灯台の 小島の 灯台もりに 話を 聞いた（場面 2）
  necklace: 'c12b_necklace', // 人魚の 岩場で「あわの首かざり」を もらった（場面 3）
  eels: 'c12b_eels', // 館の とちゅうの 中ボスに 勝った（場面 4）
  uzura: 'c12b_uzura', // 館の いちばん おくの ボスに 勝った（場面 5）
  voice: 'c12b_voice', // 人魚の 岩場で 声が もどり、大うずの 帯が しずまった（場面 6）
  act2: 'c12_act2', // 大陸の しおさいの 港に 着いた（場面 7・第2幕 クリア）
};
export const C12B_LINE = [C12B.start, C12B.keeper, C12B.necklace, C12B.eels, C12B.uzura, C12B.voice, C12B.act2];
// ポケット団の 笑える 場面（場面 3'。戦い なし。線には 入れない）
export const C12B_GANG = 'c12b_gang';

// ───── 題の 画面の 文字（7-1 の 場面 0）─────
export const C12B_ACT_TITLE = '大うずの帯';

// ───── 魔物（7-3）─────
export const C12B_REGION = 7; // 第4部の 魔物（第1幕と 同じ 地方）
export const C12B_MON_PREFIX = 'c12b_';
// 決まった 戦いの id（B班と 合わせた。台本は ['battle', id]）
//   eels … 中ボス（館の とちゅう。Lv130）/ uzura … ボス（館の いちばん おく。Lv131）
export const C12B_BATTLE = { eels: 'c12b_eels', uzura: 'c12b_uzura' };
// 魔物の 出る 表（B班。ない 間は 魔物が 出ない ＝ 'safe:wait'）
export const C12B_TABLE = { sea: 't12b_sea', shell: 't12b_shell' };

// ───── 店（7-0。大陸の 港町に 店を 1つ。品ぞろえは B班。ランク 17 の まま）─────
export const C12B_SHOP_OPEN = C12B.act2;
export const C12B_SHOP = { arms: 'c12b_town_arms', tools: 'c12b_town_tools' };

// ───── 曲の id（第121回 A班が F班の id に そろえた。client/audio-c12b.js。灯台・岩場・船出・ポケット団は 今 ある 曲）─────
//   F班が 名前を かえる 時は ここも かえる。第4部の ふつうの 戦いの 曲は battle4（client/audio-scene.js の PART4_BATTLE）
export const C12B_TRACKS = {
  open: 'c12_launch', // 船出・題の 画面（場面 0。第1幕 F班「海の向こうへ」）
  sea: 'c12_sea', // 大うずの 海（船。F班「白いうずの海」）
  light: 'c7s_light', // 灯台の 小島（今 ある 灯台の 曲）
  reef: 'c10b_night', // 人魚の 岩場（声が もどる 前。今 ある しずかな 夜の 湖の 曲）
  song: 'c12_mermaid', // 人魚の 歌（場面 6・お仕事いらい 47。F班「もどってきた歌声」。くり返さない）
  gang: 'c12_pocket', // ポケット団（場面 3'）
  shell: 'c12_shell', // うず巻き貝の 館（深さで 楽器が ふえる。F班「うず巻き貝の館」）
  eels: 'c12_eels', // 中ボス（F班「にょろにょろ二重奏」）
  uzura: 'c12_uzura', // ボス（F班「しおからい高笑い」）
  town: 'c12_shiosai', // しおさいの 港（F班「しおさいの港」）
};
export const C12B_TRACK_IDS = [...new Set(Object.values(C12B_TRACKS))];

// ───── B班の かりの 置き場（data/c12b-names-b.js。第121回 A班が まとめた 時に 消した）に あった 名前（同じ 物。B の ファイルが as で 読む）─────
export const C12B_BATTLE_B = { eels: C12B_BATTLE.eels, uzura: C12B_BATTLE.uzura };
export const C12B_TABLE_B = { sea: C12B_TABLE.sea, shell: C12B_TABLE.shell };
// 戦いの 曲（c12_uzura は 大きく なると 大きい 形〈uzuraForm〉・c12_eels は おこると キーが 上がる〈eelForm〉）
export const C12B_TRACKS_B = { eels: C12B_TRACKS.eels, uzura: C12B_TRACKS.uzura };
// 戦いの 背景（client/render/c12b-bg.js）… 海の 上・まき貝の 中・魔女の 広間
export const C12B_BG_B = { sea: 'c12b_ocean', shell: 'c12b_conch', hall: 'c12b_hall' };

// ───── すすめ Lv（7-0）─────
export const C12B_LV = { field: 129, eels: 130, uzura: 131 };
