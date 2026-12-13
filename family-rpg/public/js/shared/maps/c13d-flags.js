// 第4部「まだ見ぬ大陸 ― 四つの王国」第2章「四つの王国」第4幕「四つの王の約束」の フラグ・名前の 約束（第127回 A班 … まとめ役）
// ※ ネタバレ注意（docs/plan-part4.md の 10・14）。第2章 ＝ c13。第4幕 ＝ c13d（第2章の さいごの 幕）
// ほかの ファイルを 読まない（maps・data・world・client・tools・test の どこからでも 読める）
// A（世界と 物語）・B（戦いと 品）・F（曲）の 係は、ここの 名前を 使う。
// フラグ・id は 幕が 開いて（PART4_C13D_OPEN が true に なって）から セーブに のこる。開く 前なら 名前を かえて よい（かえたら ここも）

// ───── 幕を 開ける 切りかえ（14-0）─────
// ★ A班が さいごに（B・F を 取りこんで つなぐ 時に）true に する。
//   false … 今の まま（3つの 国を クリアした 人の 目標は「四つの王国を、めぐった！（続きはアップデートで！）」。水の 都の 南の 門も 閉じた まま）
//   true  … 3つの 国を クリアした 人の 目標が「水の都の、ミズハ王に会いに行こう」に かわる（data/c13-kingdoms.js の 1か所）。
//            水の 都の 王の 前で 場面 0 → 南の 門が 開く
export const PART4_C13D_OPEN = false;

// ───── 始まる 条件（14-0）: 3つの 国の 約束の しるし（実り・明かり・風）が そろう ＝ 3つの 国を クリア ─────
//   しるしは 国の クリアの 時に わたす（もう 持って いれば わたさない）ので、クリアの フラグで 見る（第1章の 水の しるしは c12_act4）
export const C13D_NEED = ['c13_act1', 'c13_act2', 'c13_act3'];
export const C13D_ACT0 = 'c12_act4';

// ───── 物語の すすみぐあい（幕の 中の 線。第1〜3幕と 同じく STORY_STEPS には 入れない … data/story-c13.js）─────
export const C13D = {
  start: 'c13d_start', // 水の 都の 王の 間で 4つの 国の 使いの 話を 聞いた（題の 画面を 見た。場面 0。南の 門が 開く）
  island: 'c13d_island', // 話し合いの 島で 4人の 王が 集まった（場面 1）
  pocket: 'c13d_pocket', // 四つ角の 塔の とちゅうの 中ボスに 勝った（場面 2）
  shadow: 'c13d_shadow', // 塔の 上の ボスに 勝った（場面 3〜4）
  act4: 'c13_act4', // からっぽの 谷（場面 5・第4幕 クリア ＝ 第2章 クリア）
};
export const C13D_LINE = [C13D.start, C13D.island, C13D.pocket, C13D.shadow, C13D.act4];

// ───── 題の 画面の 文字（14-1）─────
export const C13D_ACT_TITLE = '四つの王の約束';
export const C13_END_TITLE = '第2章　四つの王国　完';

// ───── 目標の 文（data/c13-kingdoms.js と data/story-c13d.js が 読む）─────
//   go … 3つの 国を ぜんぶ クリアした 時（幕が 開いて いる 時だけ。閉じて いる 間は「四つの王国を、めぐった！（…）」の まま）
//   end … 第2章 クリアの あと
export const C13D_GO_OBJ = '水の都の、ミズハ王に会いに行こう';
export const C13D_END_OBJ = '空っぽの谷へ（続きはアップデートで！）';

// ───── 魔物（14-3）─────
export const C13D_REGION = 7; // 第4部の 魔物（第1章・第2章 第1〜3幕と 同じ 地方）
export const C13D_MON_PREFIX = 'c13d_';
// 決まった 戦いの id（B班と 合わせた。台本は ['battle', id]）
//   pocket … 中ボス「ポケット団 さいごの 挑戦」（四つ角の 塔 2階。Lv145）/ shadow … ボス「ほしがりの影」（塔の 上。Lv146。たおさない）
export const C13D_BATTLE = { pocket: 'c13d_pocket', shadow: 'c13d_shadow' };
// 魔物の 出る 表（B班。ない 間は 魔物が 出ない ＝ 'safe:wait'）
//   lake … まんなかの 湖の 岸 / tower … 四つ角の 塔 1〜3階
export const C13D_TABLE = { lake: 't13d_lake', tower: 't13d_tower' };
// フィールド（塔の 上）の ボスの 絵（client/render/c13d-npc-art.js）。ポケット団は 第1章の 人の 絵（c12a_musa・c12a_koji・c12a_nyanji）
export const C13D_BOSS_ART = { shadow: 'c13d_shadow' };

// ───── 第2章の 大事な 装備（14-3。品は B班 … data/items-c13d.js。場面 5 で 家族 みんなと 家族の 仲間に 1つずつ）─────
export const C13D_BRACELET = 'c13d_bracelet';

// ───── すすめ Lv（14-0）─────
export const C13D_LV = { lake: 144, tower: 145, pocket: 145, top: 146, shadow: 146 };

// ───── 店の ランク（14-0。ランク 17 の まま。第3章で 18）─────
export const C13D_SHOP_RANK = 17;

// ───── 曲の id（F班と 合わせた 名前。client/audio-c13d.js。ない 間は 鳴らない だけ）─────
//   第4部の ふつうの 戦いの 曲は battle4（client/audio-scene.js。c13 も 第4部の マップ）
export const C13D_TRACKS = {
  open: 'c13_title', // 題の 画面（第2章　四つの王国。くり返さない）
  lake: 'c13_lake', // まんなかの 湖（岸・島）
  tower: 'c13_crossroad', // 四つ角の 塔（c13d_tower_1〜3・塔の 上 c13d_tower_top）
  pocket: 'c12_pocket', // 中ボス（ポケット団。今 ある 曲）
  council: 'c13_council', // 王たちの 話し合い（場面 0・3・5）
  shadow: 'c13_shadow', // ボス（ほしがりの 影）
  end: 'c13_ch2_end', // 第2章 完の 題（くり返さない）
};
export const C13D_TRACK_IDS = [...new Set(Object.values(C13D_TRACKS))];

// ───── B班の かりの 置き場（data/c13d-names-b.js。第127回 A班が まとめた 時に 消した）に あった 名前（同じ 物。B の ファイルが as で 読む）─────
export const C13D_BATTLE_B = { pocket: C13D_BATTLE.pocket, shadow: C13D_BATTLE.shadow };
export const C13D_TABLE_B = { lake: C13D_TABLE.lake, tower: C13D_TABLE.tower };
// 戦いの 曲（F班の id）… 中ボスは 第1章の ポケット団の 曲・ボスは 新しい 曲（しるしを うばった 数 … 戦いの pub の stolenSeals 0〜4）
export const C13D_TRACKS_B = { pocket: C13D_TRACKS.pocket, shadow: C13D_TRACKS.shadow };
// 戦いの 背景（client/render/c13d-bg.js）… 湖・塔の 中・塔の 上の 円い 部屋
export const C13D_BG_B = { lake: 'c13d_lake', tower: 'c13d_tower', top: 'c13d_top' };
export const C13D_LV_B = { ...C13D_LV };
// 台本の showMon で 出す 魔物の 絵（maps/c13d-names.js の C13D_BOSS_MON と 同じ）… 3人 そろった ポケット団・ほしがりの影・湖へ にげる 影・3人 1人ずつ（第1章の え）
export const C13D_SHOWMON_B = { pocket: 'c13d_pocket', shadow: 'c13d_shadow', flee: 'c13d_shadow_flee', musa: 'c13d_musa', koji: 'c13d_koji', nyanji: 'c13d_nyanji' };
// 第2章の 大事な 装備（物語の さいごに 4人の 王が 1人 1つ わたす。data/items-c13d.js）
export const C13D_BRACELET_B = C13D_BRACELET;
