// 第4部 第3章 第4幕「わけあう日」の A役（世界と 物語）の 名前（第148回 A役）
// ※ ネタバレ注意（docs/plan-part4.md の 19）。c14d-flags.js に ない、A役の マップ・宝箱・小さな しるし
// ※ フラグ・id は 幕が 開いた あと セーブに のこるので かえない
//
// 遊ぶ 流れ（くわしくは data/story-c14d.js）:
//   0 朝の 村で 招待状（題。c14d_start）→ 1 12人から 5人（c14d_g_*）→ 仕込み（c14d_invite）→ 歌の 練習（c14d_prep）→ わが家の一品（c14d_dish）
//   → 2 谷の いちばん 下 1・2階（帳面 c14d_deep）→ 3 大きな ほしがり（c14d_big）→ 4 わけあう日（c14d_party → c14d_act4・c14_clear）→ 5 そのあと（祭りの 村）

export const C14D_MAP = {
  deep1: 'c14d_deep_1', // 谷の いちばん 下 1階（50年分の くぼみ）
  deep2: 'c14d_deep_2', // 2階（さいごの 帳面・門・大きな お皿の 広間）
};
export const C14D_NOW = 'c14a_town'; // 今の 村（わけあう日も ここ）
export const C14D_FOOT = 'c14b_foot'; // 谷の おく（ここから 下りる）

// ───── 小さな しるし（線に 入れない）─────
//   won … ボスに 勝った（あとの 話の つづき）/ pot … 大なべが できた（歌の 練習の つづき）/ half・full … 大皿が 半分・いっぱい（夜明けの 場面の 間だけ）/ fest … 村が わけあう日の 姿（夜明けから ずっと）
export const C14D_MARK = { won: 'c14d_m1', pot: 'c14d_m3', half: 'c14d_m4', full: 'c14d_m5', fest: 'c14d_fest' };
export const C14D_SHARE_DAY = 'c14dShare'; // おすそわけを した 日（キャラの quests に 1つの 数）

// ───── 名前 ─────
export const C14D_DEEP_NAME = '谷の一番下';

// ───── 招待状の 12人（place … ある所・who … 名札・art … 祭りの 村での 絵・npc … 目標の 行き先の 人）─────
export const C14D_GUESTS = {
  granny: { place: 'ホシフル村', who: 'ホシミばあちゃん', art: 'elder', npc: 'elder' },
  donga: { place: 'カナトコ村', who: '親方ドンガ', art: 'miner_boss', npc: 'donga' },
  obaba: { place: 'ユノハ村', who: '湯守りのおばば', art: 'onsen_granny', npc: 'obaba' },
  ami: { place: 'オアシスの村', who: 'アミ', art: 'ami', npc: 'ami' },
  barga: { place: '砂の港ドゥナ', who: 'かしらバルガ', art: 'barga', npc: 'barga' },
  pipi: { place: 'ハネノの町', who: 'ピピ', art: 'pipi', npc: 'pipi_sky' },
  astel: { place: '星竜山の頂上', who: '星の竜アステル', art: 'mon:star_dragon', npc: 'dragon_awake' },
  queen: { place: '月の都', who: '女王ポラリス', art: 'c11d_queen', npc: 'c11d_queen' },
  trio: { place: '月の都の裏通り', who: 'キラジョ', art: 'c9a_kirajo', npc: 'c11c_trio1' },
  orca: { place: '風の海の工房', who: 'オルカじいさん', art: 'c12a_orca', npc: 'c12a_orca_in' },
  mermaid: { place: '人魚の岩場', who: '人魚の長マリーネ', art: 'c12b_marine', npc: 'c12b_chief' },
  sui: { place: 'かれ川の村', who: 'スイばあ', art: 'onsen_granny', npc: 'c12c_granny' },
};

// ───── 絵（C班）─────
export const C14D_ART = { big: 'mon:c14d_big', small: 'monf:c14d_big~small@60' };

// ───── 宝箱の id（中みは お金・素材・小さな メダル だけ。maps/c14d.js の C14D_CHESTS）─────
export const C14D_CHEST_IDS = ['c14d_d1', 'c14d_d2', 'c14d_d3', 'c14d_d4', 'c14d_d5'];
