// 第4部 第2章 第1幕「食べ物の国」の A班（世界と 物語）の 名前（第124回 A班）
// ※ ネタバレ注意（docs/plan-part4.md の 11）。maps/c13a-flags.js（幕の 線・戦い・曲・題）に ない、A班の マップ・宝箱・小さな しるし
// ほかの ファイルを 読まない（maps・data・world・client・tools・test の どこからでも 読める）
// ※ フラグ・id は 幕が 開いた あと セーブに のこるので かえない
//
// 遊ぶ 流れ（くわしくは data/story-c13a.js）:
//   0 水の 都の 東の 門 → 実りの道 → 実りの国 ハーベスタ（題の 画面。c13a_start）→ 1 収穫まつりの 料理くらべ（c13a_festa）
//   → 2 城の ハーベスタ王（c13a_king。大食料庫が 開く）→ 3 大食料庫 地下1〜3階（中ボス c13a_snack。森の 洞窟が 開く）
//   → 4 森の 洞窟（ボス c13a_grincho。たおさない）→ 5 わけあう ごちそう（南の 大門が 開く・約束の しるし。c13_act1）

// ───── マップの ID ─────
export const C13A_MAP = {
  road: 'c13a_road', // 実りの道（水の 都の 東。フィールド）
  town: 'c13a_town', // 実りの国 ハーベスタ
  village: 'c13a_village', // ワラビ村（町の 南の 外）
  store1: 'c13a_store_b1', // 大食料庫 地下1階
  store2: 'c13a_store_b2', // 地下2階
  store3: 'c13a_store_b3', // 地下3階（中ボス）
  cave: 'c13a_cave', // 森の 洞窟（ボス）
};
export const C13A_MAP_IDS = Object.values(C13A_MAP);
export const C13A_STORE_MAPS = [C13A_MAP.store1, C13A_MAP.store2, C13A_MAP.store3];
// 前の マップ（第1章 第3幕の 水の 都）
export const C13A_CAPITAL = 'c12c_capital';

// ───── 小さな しるし（線に 入れない。リーダーの フラグ）─────
export const C13A_MARK = {
  inside: 'c13a_store_in', // はじめて 大食料庫に 入った（2回めからは 話を 短く）
};

// ───── 名前（11-4。台本・ヒントは ここを 読む）─────
export const C13A_TOWN_NAME = 'ハーベスタ';
export const C13A_TOWN_FULL = '実りの国ハーベスタ';
export const C13A_KING = 'ハーベスタ王';
export const C13A_ROAD_NAME = '実りの道';
export const C13A_VILLAGE_NAME = 'ワラビ村';
export const C13A_STORE_NAME = '大食料庫';
export const C13A_FOREST_NAME = 'どんぐりの森';
export const C13A_CAVE_NAME = 'どんぐりの森の洞窟';
export const C13A_BOSS = '緑のグリンチョ';
export const C13A_BOSS_SHORT = 'グリンチョ';
export const C13A_SNACK_NAME = 'つまみぐい3きょうだい';
export const C13A_SNACK_NAMES = ['パック', 'モグ', 'ペロ'];
export const C13A_HOST = 'まつりの司会ポポロ';
export const C13A_CHIEF = 'ワラビ村の村長';

// 台本の showMon で 出す 魔物の id（B班の 物が ある 時だけ 出す。3兄弟は 1まいだけ 出せる ので いちばん上の パック・すわりこんだ ボス）
export const C13A_BOSS_MON = { snack: 'c13a_pack', grincho: 'c13a_grincho', sit: 'c13a_grincho_sit' };

// ───── だいじな 物（場面 5。data/items-c13a-key.js）─────
export const C13A_PROMISE_ITEM = 'promise_food';

// ───── 宝箱の id（中みは お金・素材・小さな メダル だけ。maps/c13a.js の C13A_CHESTS）─────
export const C13A_CHEST_IDS = [
  'c13a_r1', 'c13a_r2', // 実りの道
  'c13a_v1', // ワラビ村
  'c13a_s1', 'c13a_s2', // 大食料庫 地下1階
  'c13a_s3', 'c13a_s4', // 地下2階
  'c13a_s5', 'c13a_s6', // 地下3階
  'c13a_c1', 'c13a_c2', 'c13a_c3', // 森の 洞窟（メダルは 洞窟）
];
