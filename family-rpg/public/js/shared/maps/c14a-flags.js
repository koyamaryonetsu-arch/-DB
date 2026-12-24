// 第4部「まだ見ぬ大陸 ― 四つの王国」第3章「わけあう日」第1幕「霧の向こう」の フラグ・名前の 約束（第140回 A班 … まとめ役）
// ※ ネタバレ注意（docs/plan-part4.md の 15・16）。第3章 ＝ c14。第1幕 ＝ c14a
// ほかの ファイルを 読まない（maps・data・world・client・tools・test の どこからでも 読める）
// A（世界と 物語）・B（戦いと 品）・C（絵）・F（曲）の 係は、ここの 名前を 使う（scratchpad/r140/common.md の「約束の名前」と 同じ）。
// フラグ・id は 幕が 開いて（PART4_C14A_OPEN が true に なって）から セーブに のこる。開く 前なら 名前を かえて よい（かえたら ここも）

// ───── 幕を 開ける 切りかえ（16-4）─────
// ★ A班が さいごに（B・C・F を 取りこんで つなぐ 時に）true に する。
//   false … 今の まま（第2章を クリアした 人の 目標は「空っぽの谷へ（続きはアップデートで！）」。湖の 南の 霧も 晴れない）
//   true  … 第2章を クリアした 人の 目標が「まんなかの湖の、南の岸へ（霧が動いた）」に かわる（data/story-c13.js の 1か所）。
//            前の 文で 待って いた 人は ログインで なおる（progress.js の repairObjective）
export const PART4_C14A_OPEN = false;

// 幕が 開くまで、この 幕の 物を 一覧に 出さない（第141回）: table の うち add の 物（と、きたえた 'id+1'）を Object.keys・entries に 出ない 形に する
//   → 図鑑（数・影）・配合の 子・卵・ガチャ・宝箱・落とし物の 一覧・音楽を聞く の 全部から 消える。table[id] では 引ける（作りかけの 幕の テスト・道具の ため）
//   表を 使い始める 前（それぞれの ファイルの おわり）に よぶ。開けたら 何も しない
export function hideC14a(table, add, open = PART4_C14A_OPEN) {
  if (open) return table;
  const ids = new Set(Object.keys(add));
  for (const k of Object.keys(table)) if (ids.has(k.split('+')[0])) Object.defineProperty(table, k, { enumerable: false });
  return table;
}

// ───── 始まる 条件（15-0）: 第2章 クリア ─────
export const C14A_NEED = 'c13_act4';

// ───── 物語の すすみぐあい（幕の 中の 線。第2章と 同じく STORY_STEPS には 入れない … data/story-c14.js）─────
export const C14A = {
  start: 'c14a_start', // 湖の 南の 岸で、霧の 前の 石の 台を 見た（題の 画面を 見た。場面 0）
  gifts: 'c14a_gifts', // 四つの 国の おみやげが そろった（場面 1）
  open: 'c14a_open', // 台に のせて、霧が 晴れた（場面 2。谷の 道が 開く）
  child: 'c14a_child', // 谷の 村で、ひとりの 子に 会った（場面 3。大倉の 戸が 開く）
  rat: 'c14a_rat', // 大倉の 2階の 中ボスに 勝った（場面 4）
  piper: 'c14a_piper', // 大倉の 屋根うらの ボスに 勝った（場面 5）
  act1: 'c14_act1', // 夜の 食卓（場面 6・第1幕 クリア）
};
export const C14A_LINE = [C14A.start, C14A.gifts, C14A.open, C14A.child, C14A.rat, C14A.piper, C14A.act1];

// ───── おみやげ 4つ（すきな じゅん。家族で 分かれて 同時に。フラグは リーダーの もの）─────
export const C14A_GIFT = { water: 'c14a_g_water', bread: 'c14a_g_bread', lamp: 'c14a_g_lamp', wind: 'c14a_g_wind' };
export const C14A_GIFT_KEYS = ['water', 'bread', 'lamp', 'wind'];
export const C14A_GIFTS = C14A_GIFT_KEYS.map((k) => C14A_GIFT[k]);

// ───── 題の 画面の 文字（16-1）─────
export const C14_CHAPTER_TITLE = 'わけあう日';
export const C14A_ACT_TITLE = '霧の向こう';

// ───── 目標の 文（data/story-c13.js と data/story-c14a.js が 読む）─────
//   go … 第2章 クリアの あと（幕が 開いて いる 時だけ）/ end … 第1幕 クリアの あと
export const C14A_GO_OBJ = 'まんなかの湖の、南の岸へ行こう（霧が動いた）';
export const C14A_END_OBJ = '五十年前の、わけあう日へ（続きはアップデートで！）';

// ───── 魔物（16-3。B班）─────
export const C14A_REGION = 7; // 第4部の 魔物（第1・2章と 同じ 地方）
export const C14A_MON_PREFIX = 'c14a_';
// 決まった 戦いの id（台本は ['battle', id]。魔物の id も 同じ）
//   rat … 中ボス「大ネズミのガブロク」（大倉 2階。Lv148）/ piper … ボス「笛吹きフエフキン」（大倉 3階 屋根うら。Lv149）
export const C14A_BATTLE = { rat: 'c14a_bigrat', piper: 'c14a_piper' };
//   gift … 風の国の おみやげの、少し 強めの 魔物（今 ある 風の国の 魔物。負けても やり直せる。data/encounters-c14a-gift.js）
export const C14A_GIFT_BATTLE = 'c14a_gift_wind';
// 台本の showMon で 出す 絵
export const C14A_SHOWMON = { rat: 'c14a_bigrat', piper: 'c14a_piper' };
// 魔物の 出る 表（B班。data/encounters-c14a.js）
export const C14A_TABLE = { road: 't14a_road', store: 't14a_store' };

// ───── すすめ Lv（16-0）─────
export const C14A_LV = { road: 147, store: 148, rat: 148, piper: 149 };

// ───── 店の ランク（15-0。第3章は 18。品は B班 … data/items-c14a.js の C14A_SHOP_WEAPONS・C14A_SHOP_ARMOR・C14A_SHOP_TOOLS）─────
export const C14A_SHOP_RANK = 18;
export const C14A_SHOP_OPEN = C14A.start; // ほかの 町の 店に 足す 時の しるし

// ───── 戦いの 背景（C班。client/render/c14a-bg.js）─────
export const C14A_BG = { road: 'c14a_road', store: 'c14a_store', attic: 'c14a_attic' };

// ───── 曲の id（F班。client/audio-c14a.js。ない 間は 鳴らない だけ）─────
//   第4部の ふつうの 戦いの 曲は battle4（client/audio-scene.js。c14 も 第4部の マップ）
export const C14A_TRACKS = {
  title: 'c14_title', // 題の 画面（第3章　わけあう日。くり返さない）
  road: 'c14_valley', // 霧の 谷の 道
  town: 'c14_town', // 谷の 村
  store: 'c14_store', // 空っぽの 大倉（c14a_store_1〜3 で 深さ）
  piper: 'c14_piper', // ボス（フエフキン）
  rat: 'c13_nibble', // 中ボス（今 ある 曲。第2章 第1幕の 食いしんぼうの 曲。B班）
  flute: 'c14_share_flute', // 笛 1本の わけあう日の うた（場面 5。1回だけ 鳴って 終わる）
  share: 'c14_share', // わけあう日の うた（場面 6 の 夜の 食卓）。にぎやかな 形 c14_share_festa は 第4幕まで 使わない
};
export const C14A_TRACK_IDS = [...new Set(Object.values(C14A_TRACKS))];
