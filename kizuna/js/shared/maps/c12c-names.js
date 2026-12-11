// 第4部 第1章 第3幕「水をためる国」の A班（世界と 物語）の 名前（第122回 A班）
// ※ ネタバレ注意（docs/plan-part4.md の 8）。maps/c12c-flags.js（幕の 一本の 線・戦い・曲・題）に ない、A班の マップ・宝箱・小さな しるし
// ほかの ファイルを 読まない（maps・data・world・client・tools・test の どこからでも 読める）
// ※ フラグ・id は 幕が 開いた あと セーブに のこるので かえない
//
// 遊ぶ 流れ（くわしくは data/story-c12c.js）:
//   0 しおさいの 港の 東の さく（c12c_start。題の 画面）→ かれ川の 道 → かれ川の 村（からっぽの 井戸。c12c_village）
//   → 1 水の 都 アクアリア（手紙の 子 ミオ。c12c_mio）→ 2 都の 城の 王（c12c_king。ダムの 戸が 開く）
//   → 3 大ダム 1〜4階（レバーで シャッター。中ボス c12c_bubble）→ 4 制御室（ボス c12c_waidam）
//   → 5 水門を 半分だけ 開ける（c12c_flow。川に 水が もどる）→ かれ川の 村の 井戸が あふれる（c12_act3）

// ───── マップの ID ─────
export const C12C_MAP = {
  field: 'c12c_field', // かれ川の 道（新しい フィールド。しおさいの 港の 東。かれた 川の 谷）
  village: 'c12c_village', // かれ川の 村（道の とちゅう。からっぽの 井戸）
  capital: 'c12c_capital', // 水の 都 アクアリア（ふん水・水路・城・店・宿屋）
  dam1: 'c12c_dam_b1', // 大ダム 1階（ダムの 上の 戸から 入る。名前の さいごの 数で 曲の 深さ … F班）
  dam2: 'c12c_dam_b2', // 2階（レバーで シャッター）
  dam3: 'c12c_dam_b3', // 3階（中ボス）
  dam4: 'c12c_dam_b4', // 4階（レバーで シャッター）
  control: 'c12c_dam_b5', // 制御室（いちばん 下。ボス・水門の レバー）
};
export const C12C_MAP_IDS = Object.values(C12C_MAP);
export const C12C_DAM_MAPS = [C12C_MAP.dam1, C12C_MAP.dam2, C12C_MAP.dam3, C12C_MAP.dam4, C12C_MAP.control];
// 前の マップ（しおさいの 港 … 東の さくから かれ川の 道へ）
export const C12C_PORT = 'c12b_town';

// ───── 小さな しるし（線に 入れない。リーダーの フラグ）─────
export const C12C_MARK = {
  lever2: 'c12c_lever2', // ダム 2階の レバーを 引いた（シャッターが 開く）
  lever4: 'c12c_lever4', // ダム 4階の レバーを 引いた
  inside: 'c12c_dam_in', // はじめて ダムに 入った（2回めからは 話を 短く）
};

// ───── 名前（8-4。台本・ヒントは ここを 読む）─────
export const C12C_MIO = 'ミオ';
export const C12C_KING = 'ミズハ王';
export const C12C_DOCTOR = 'ドクター・ワイダム';
export const C12C_DOCTOR_SHORT = 'ワイダム';
export const C12C_BUBBLE_NAME = 'バブルボーイ';
export const C12C_MACHINE_NAME = 'ワイダムマシン';
export const C12C_GRANNY = 'スイばあ'; // かれ川の 村の、ミオの おばあちゃん
export const C12C_VILLAGE_NAME = 'かれ川の村';
export const C12C_CAPITAL_NAME = '水の都アクアリア';
export const C12C_FIELD_NAME = 'かれ川の道';
export const C12C_DAM_NAME = '大ダム';

// 台本の showMon で 出す 魔物の id（B班の 物が ある 時だけ 出す）
export const C12C_BOSS_MON = { bubble: 'c12c_bubbleboy', waidam: 'c12c_machine' };

// ───── 宝箱の id（中みは お金・素材・たね・小さな メダル だけ。maps/c12c.js の C12C_CHESTS）─────
export const C12C_CHEST_IDS = [
  'c12c_f1', 'c12c_f2', // かれ川の 道
  'c12c_v1', // かれ川の 村
  'c12c_d1', 'c12c_d2', // ダム 1階
  'c12c_d3', 'c12c_d4', // 2階
  'c12c_d5', 'c12c_d6', // 3階
  'c12c_d7', 'c12c_d8', // 4階（メダルは 4階）
];
