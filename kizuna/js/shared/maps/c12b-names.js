// 第4部 第1章 第2幕「大うずの帯」の A班（世界と 物語）の 名前（第121回 A班）
// ※ ネタバレ注意（docs/plan-part4.md の 7）。maps/c12b-flags.js（幕の 一本の 線・戦い・曲・題）に ない、A班の マップ・宝箱・小さな しるし
// ほかの ファイルを 読まない（maps・data・world・client・tools・test の どこからでも 読める）
// ※ フラグ・id は 幕が 開いた あと セーブに のこるので かえない
//
// 遊ぶ 流れ（くわしくは data/story-c12b.js）:
//   0 カモメ港の さん橋の 船から 船出（c12b_start）→ 1 大うずの 海（帯に 近づくと おし もどされる）
//   → 2 灯台の 小島の 灯台もり（c12b_keeper）→ 3 人魚の 岩場の 長（あわの首かざり。c12b_necklace）→ 3' ポケット団（c12b_gang。戦い なし）
//   → 4 小さな うずから 海の 底の うず巻き貝の 館（中ボス c12b_eels）→ 5 魔女の 広間（ボス c12b_uzura）
//   → 6 人魚の 岩場で 声が もどる・帯が しずまる（c12b_voice）→ 7 大陸の しおさいの 港（c12_act2）

// ───── マップの ID ─────
export const C12B_MAP = {
  sea: 'c12b_sea', // 大うずの 海（新しい 世界地図。船で すすむ。風の海の 東の 先）
  light: 'c12b_light', // 灯台の 小島（小さな 町 1つぶん。灯台もりの 家）
  reef: 'c12b_reef', // 人魚の 岩場
  shell1: 'c12b_shell_b1', // うず巻き貝の 館 1階（いちばん 外の まき。名前の さいごの 数で 曲の 深さ … F班）
  shell2: 'c12b_shell_b2', // 2階
  shell3: 'c12b_shell_b3', // 3階（中ボス）
  shell4: 'c12b_shell_b4', // 4階
  hall: 'c12b_shell_b5', // 魔女の 広間（いちばん 内の まき。ボス）
  town: 'c12b_town', // 大陸の しおさいの 港（店・宿屋）
};
export const C12B_MAP_IDS = Object.values(C12B_MAP);
export const C12B_SHELL_MAPS = [C12B_MAP.shell1, C12B_MAP.shell2, C12B_MAP.shell3, C12B_MAP.shell4, C12B_MAP.hall];
// 前の マップ（フラグで 出る 物を 足す 所）
export const C12B_PORT = 'sea'; // カモメ港（風の海）… 工房の さん橋に うかぶ 家族の 船から 船出

// ───── 小さな しるし（線に 入れない。リーダーの フラグ）─────
export const C12B_MARK = {
  rock2: 'c12b_rock2', // 館 2階の あわの 出る 穴を 岩で ふさいだ
  rock4: 'c12b_rock4', // 館 4階の あわの 出る 穴を 岩で ふさいだ
  dive: 'c12b_dive', // はじめて 海の 底へ もぐった（2回めからは 話を 短く）
};

// ───── 名前（7-4。台本・ヒントは ここを 読む）─────
export const C12B_WITCH = '海の魔女ウズーラ';
export const C12B_WITCH_SHORT = 'ウズーラ';
export const C12B_EELS = { a: 'ヌルリ', b: 'ニュルリ' };
export const C12B_MERMAID_CHIEF = '人魚の長マリーネ';
export const C12B_KEEPER = '灯台守のトーマじい';
export const C12B_TOWN_NAME = 'しおさいの港';
export const C12B_SHELL_NAME = 'うず巻き貝の館';
export const C12B_SEA_NAME = '大うずの海';
export const C12B_BAND_NAME = '大うずの帯';

// ───── だいじな 物（7-1 の 場面 3。うずの 真ん中から 海の 底へ 入れる）─────
export const C12B_NECKLACE_ITEM = 'awa_necklace';

// 台本の showMon で 出す 魔物の id（B班の 物が ある 時だけ 出す）
export const C12B_BOSS_MON = { eels: 'c12b_nururi', uzura: 'c12b_uzura' };

// ───── 宝箱の id（中みは お金・素材・たね・小さな メダル だけ。maps/c12b.js の C12B_CHESTS）─────
export const C12B_CHEST_IDS = [
  'c12b_t1', 'c12b_t2', // 宝箱の 島
  'c12b_r1', // 人魚の 岩場
  'c12b_h1', 'c12b_h2', // 館 1階
  'c12b_h3', 'c12b_h4', // 2階
  'c12b_h5', 'c12b_h6', // 3階
  'c12b_h7', 'c12b_h8', // 4階（メダルは 4階）
];
// 海賊の 宝の 地図の 宝（お仕事いらい 48 が すんだ あと、宝箱の 島に 出る）
export const C12B_PIRATE_CHEST = 'c12b_pirate';

// ───── 船（7-0。家族が 名前を つけた 船。セーブは 第1幕の キャラの shipName だけ）─────
// 海で 乗って いる 時の 船の 絵（map.ship。client/field.js の shipSprite）
export const FAMILY_SHIP_SPRITE = 'family_ship';
