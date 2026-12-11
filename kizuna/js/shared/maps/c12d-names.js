// 第4部 第1章 第4幕「みなもとの約束」の A班（世界と 物語）の 名前（第123回 A班）
// ※ ネタバレ注意（docs/plan-part4.md の 9）。maps/c12d-flags.js（幕の 一本の 線・戦い・曲・題）に ない、A班の マップ・宝箱・小さな しるし
// ほかの ファイルを 読まない（maps・data・world・client・tools・test の どこからでも 読める）
// ※ フラグ・id は 幕が 開いた あと セーブに のこるので かえない
//
// 遊ぶ 流れ（くわしくは data/story-c12d.js）:
//   0 水の 都の 城（おこった 王・早馬の 知らせ。c12d_start。題の 画面）→ 1 城の 古い 部屋（王の 昔の 話。c12d_secret。山の 入口が 開く）
//   → 2 みなもとの 山 1〜4階（洞窟を 上へ。滝の 裏・水の 流れる 道・ハンドルで 水を 止める。中ボス c12d_pocket）
//   → 3 みなもと湖（ボス c12d_gabryu。たおさない）→ 4 わけあう（かれ川の 村の 人と 王が 来る。c12d_share）
//   → 5 水の 都の 広場（約束の しるし・みなもとの首飾り。c12_act4。第1章 完）

// ───── マップの ID ─────
export const C12D_MAP = {
  oldroom: 'c12d_oldroom', // 城の 古い 部屋（王の 間の 北西の 階段から 下りる）
  mt1: 'c12d_mt_1', // みなもとの 山 1階（かれ川の 道の 北の 山の 入口から 入る）
  mt2: 'c12d_mt_2', // 2階（滝の 裏・ハンドルで 水を 止める）
  mt3: 'c12d_mt_3', // 3階（中ボス）
  mt4: 'c12d_mt_4', // 4階（ハンドルで 水を 止める・山の 上へ）
  lake: 'c12d_lake', // みなもと湖（山の 上。ボス）
};
export const C12D_MAP_IDS = Object.values(C12D_MAP);
export const C12D_MT_MAPS = [C12D_MAP.mt1, C12D_MAP.mt2, C12D_MAP.mt3, C12D_MAP.mt4];
// 前の マップ（第3幕）
export const C12D_CAPITAL = 'c12c_capital';
export const C12D_FIELD = 'c12c_field';
export const C12D_VILLAGE = 'c12c_village';
export const C12D_CONTROL = 'c12c_dam_b5';

// ───── 小さな しるし（線に 入れない。リーダーの フラグ）─────
export const C12D_MARK = {
  handle2: 'c12d_handle2', // 山の 2階の ハンドルを 回した（水の 流れが 止まって、石の 道が 出る）
  handle4: 'c12d_handle4', // 山の 4階の ハンドルを 回した
  inside: 'c12d_mt_in', // はじめて 山に 入った（2回めからは 話を 短く）
};

// ───── 名前（9-4。台本・ヒントは ここを 読む）─────
export const C12D_DRAGON = '水のみ竜ガブリュウ';
export const C12D_DRAGON_SHORT = 'ガブリュウ';
export const C12D_MT_NAME = 'みなもとの山';
export const C12D_LAKE_NAME = 'みなもと湖';
export const C12D_OLDROOM_NAME = '城の古い部屋';
export const C12D_CROWN = 'みなもとの王冠'; // 王の 宝（ポケット団が ねらう）
export const C12D_ROBO_NAME = 'ポケットロボ'; // ポケット団が 博士から 借りた 古い ロボ
export const C12D_MESSENGER = '早馬の兵士';

// 台本の showMon で 出す 魔物の id（B班の 物が ある 時だけ 出す）
export const C12D_BOSS_MON = { pocket: 'c12d_robo', gabryu: 'c12d_gabryu' };

// ───── だいじな 物（場面 5。data/items-c12d-key.js）─────
export const C12D_PROMISE_ITEM = 'promise_water';

// ───── 宝箱の id（中みは お金・素材・小さな メダル だけ。maps/c12d.js の C12D_CHESTS）─────
export const C12D_CHEST_IDS = [
  'c12d_o1', // 城の 古い 部屋
  'c12d_m1', 'c12d_m2', // 山 1階
  'c12d_m3', 'c12d_m4', // 2階
  'c12d_m5', 'c12d_m6', // 3階
  'c12d_m7', 'c12d_m8', // 4階（メダルは 4階）
  'c12d_l1', // みなもと湖
];
