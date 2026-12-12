// 第4部 第2章 第2幕「明かりの国」の A班（世界と 物語）の 名前（第125回 A班）
// ※ ネタバレ注意（docs/plan-part4.md の 12）。maps/c13b-flags.js（幕の 線・戦い・曲・題）に ない、A班の マップ・宝箱・小さな しるし
// ほかの ファイルを 読まない（maps・data・world・client・tools・test の どこからでも 読める）
// ※ フラグ・id は 幕が 開いた あと セーブに のこるので かえない
//
// 遊ぶ 流れ（くわしくは data/story-c13b.js）:
//   0 水の 都の 北の 門 → 北の 暗い 道 → 灯りの都 ランプール（題の 画面。c13b_start）→ 1 かべの 中は 明るい・外の 村は まっくら
//   → 2 城の ルミエラ女王（c13b_queen）→ 3 よいやみ村（子どもたち・おばあさんの うわさ・森の 門が 開く。c13b_village）
//   → （より道: 東の 崖の 上の 朝日のかけら）→ 4 伯爵の 城 1〜4階（燭台に 火を つけて とびらを 開ける・中ボス c13b_franken）
//   → 5 城の 塔の 上（ボス c13b_dracul。たおさない）→ 6 夜を わけあう（都 → 村。星見の 時間・約束の しるし。c13_act2）

// ───── マップの ID ─────
export const C13B_MAP = {
  field: 'c13b_field', // 北の 暗い 道（水の 都の 北。フィールド。夕方〜夜の 色）
  town: 'c13b_town', // 灯りの都 ランプール
  village: 'c13b_village', // よいやみ村（都の かべの 外）
  cliff: 'c13b_cliff', // 東の 崖（朝日のかけら）
  castle1: 'c13b_castle_1', // 伯爵の 城 1階（入り口の 広間）
  castle2: 'c13b_castle_2', // 2階（肖像画の 長い ろうか。中ボス）
  castle3: 'c13b_castle_3', // 3階（古い 書庫）
  castle4: 'c13b_castle_4', // 4階（塔への 階段）
  tower: 'c13b_castle_top', // 城の 塔の 上（ボス。F班の 深さの しくみで いちばん 上の 階の 次）
};
export const C13B_MAP_IDS = Object.values(C13B_MAP);
export const C13B_CASTLE_MAPS = [C13B_MAP.castle1, C13B_MAP.castle2, C13B_MAP.castle3, C13B_MAP.castle4];
// 前の マップ（第1章 第3幕の 水の 都）
export const C13B_CAPITAL = 'c12c_capital';

// ───── 小さな しるし（線に 入れない。リーダーの フラグ）─────
export const C13B_MARK = {
  inside: 'c13b_castle_in', // はじめて 伯爵の 城に 入った（2回めからは 話を 短く）
  candle1: 'c13b_candle1', // 1階の 燭台に 火を つけた（奥の とびらが 開く）
  candle3: 'c13b_candle3', // 3階の 燭台
  candle4: 'c13b_candle4', // 4階の 燭台（塔への とびら）
  dawn: 'c13b_dawn_got', // 東の 崖の 上で 朝日のかけらを 見つけた（先回りクエスト。うわさは 場面 3 … C13B.village）
};
export const C13B_CANDLES = [C13B_MARK.candle1, C13B_MARK.candle3, C13B_MARK.candle4];

// ───── 名前（12-4。台本・ヒントは ここを 読む）─────
export const C13B_TOWN_NAME = 'ランプール';
export const C13B_TOWN_FULL = '灯りの都ランプール';
export const C13B_QUEEN = 'ルミエラ女王';
export const C13B_FIELD_NAME = '北の暗い道';
export const C13B_VILLAGE_NAME = 'よいやみ村';
export const C13B_CLIFF_NAME = '東の崖';
export const C13B_FOREST_NAME = '暗闇の森';
export const C13B_CASTLE_NAME = '伯爵の城';
export const C13B_TOWER_NAME = '伯爵の城　塔の上';
export const C13B_BOSS = '夜の伯爵ドラキュロン';
export const C13B_BOSS_SHORT = 'ドラキュロン';
export const C13B_GATEKEEPER = '城の門番フランケボルト';
export const C13B_GATEKEEPER_SHORT = 'フランケボルト';
export const C13B_GRANNY = 'ともしびばあさん';
export const C13B_DAWN_NAME = '朝日のかけら';

// 台本の showMon で 出す 魔物の id（B班の 物が ある 時だけ 出す）
export const C13B_BOSS_MON = { franken: 'c13b_franken', dracul: 'c13b_dracul', hide: 'c13b_dracul_hide' };

// ───── だいじな 物（場面 6。data/items-c13b-key.js）─────
export const C13B_PROMISE_ITEM = 'promise_light';

// ───── 宝箱の id（中みは お金・素材・小さな メダル だけ。maps/c13b.js の C13B_CHESTS）─────
export const C13B_CHEST_IDS = [
  'c13b_f1', 'c13b_f2', // 北の 暗い 道
  'c13b_v1', // よいやみ村
  'c13b_e1', // 東の 崖
  'c13b_k1', 'c13b_k2', // 伯爵の 城 1階
  'c13b_k3', // 2階
  'c13b_k4', 'c13b_k5', // 3階
  'c13b_k6', // 4階
  'c13b_t1', // 塔の 上（メダルは 塔の 上）
];
