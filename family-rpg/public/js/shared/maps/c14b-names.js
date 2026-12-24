// 第4部 第3章 第2幕「五つめの国」の A班（世界と 物語）の 名前（第146回 A班）
// ※ ネタバレ注意（docs/plan-part4.md の 17）。c14b-flags.js に ない、A班の マップ・宝箱・小さな しるし
// ※ フラグ・id は 幕が 開いた あと セーブに のこるので かえない
//
// 遊ぶ 流れ（くわしくは data/story-c14b.js）:
//   0 今の 村の 空の 台 → 時の砂時計（題。c14b_start）→ 1 50年前の 祭り（c14b_fair）→ 2 四つの 遊びで 歌の つづき（c14b_v_*・c14b_song）
//   → 3 夕方の 荷車 → 豆を 植える（c14b_empty）→ 4 豆の木 1・2（植える 所で つるが のびる・中ボス c14b_goose）→ 5 雲の上の 屋敷 1・2（ボス）→ 6 わけ（c14b_giant）
//   → 7 夜の 食卓の 約束（c14b_vow）→ 8 今の 村（c14_act2）
import { C14B_SHOWMON } from './c14b-flags.js';

export const C14B_MAP = {
  town: 'c14b_town', // 50年前の ナカツ（今の 村と 同じ 形）
  foot: 'c14b_foot', // 谷の おく（豆の木の 根もと。今も 昔も 同じ 場所）
  stalk1: 'c14b_stalk_1', // 豆の木（下）
  stalk2: 'c14b_stalk_2', // 豆の木（上・雲の 上。中ボス）
  house1: 'c14b_house_1', // 雲の上の 屋敷（台所）
  house2: 'c14b_house_2', // 屋敷の 奥（ボス）
};
export const C14B_MAP_IDS = Object.values(C14B_MAP);
export const C14B_NOW = 'c14a_town'; // 今の 村

// ───── 小さな しるし（線に 入れない）─────
//   dusk … 50年前の 村が、夕方から 夜（場面 3 の あと、第2幕の クリアまで。クリアすると 消えて、また 祭りの 昼に もどる）
//   half・bare・gone・back … 場面の 間だけ（大皿が 半分・から・持って いかれた／今の 台に もどった・夕やけ。場面の おわりに 消える）
export const C14B_MARK = { dusk: 'c14b_dusk', half: 'c14b_m1', bare: 'c14b_m2', gone: 'c14b_m3', back: 'c14b_m4', eve: 'c14b_m5' };
// 祭りの 遊びを して いる 間（遊びの 場面 … world/qv-scenes-c14b.js。おわると 消える）
export const C14B_PLAY = Object.fromEntries(['water', 'bread', 'lamp', 'wind'].map((k) => [k, `c14b_on_${k}`]));
// 豆を 植える 所（has … 豆を 拾った / on … 植えて、つるが のびた）
export const C14B_KEY = [
  { has: 'c14b_k1', on: 'c14b_p1', item: '元気な豆' }, // 豆の木 1
  { has: 'c14b_k2', on: 'c14b_p2', item: 'ねぼうの豆' }, // 豆の木 2
  { has: 'c14b_k3', on: 'c14b_p3', item: 'くいしんぼうの豆' }, // 屋敷 1
];
export const C14B_GROW_FLAGS = C14B_KEY.map((k) => k.on);
// 約束の 夜に 選んだ 言い方（0〜3。キャラの quests に 1つの 数）
export const C14B_SAY = 'c14bSay';

// ───── 名前 ─────
export const C14B_TOWN_NAME = '五十年前のナカツ';
export const C14B_FOOT_NAME = '谷のおく';
export const C14B_STALK_NAME = '雲まで届く豆の木';
export const C14B_HOUSE_NAME = '雲の上の屋敷';
export const C14B_GIANT = 'ガリガン';
export const C14B_GIANT_FULL = 'ドン・ガリガン';
export const C14B_GOOSE_FULL = '金の卵の大ガチョウ';
export const C14B_PLATES_OLD = 411; // 祭りの 日の お皿の 数（今は C14A_PLATES）

// ───── 絵（C班。ない 間は client/render/c14b-npc-x.js の かり）─────
export const C14B_ART = {
  giant: 'c14b_giant_npc', giantOld: 'c14b_giant_old',
  king: { water: 'c14b_king_water', bread: 'c14b_king_bread', lamp: 'c14b_king_lamp', wind: 'c14b_king_wind' },
};
export const C14B_FAIR_ART = (i) => `c14b_fair_${i}`; // 1〜12
export const C14B_BOSS_MON = C14B_SHOWMON;
// 四つの 国の 子（小さな 王たち。自分では 言わない。名札は「水の国の子」など）
export const C14B_KID = { water: '水の国の子', bread: '食べ物の国の子', lamp: '明かりの国の子', wind: '風の国の子' };

// ───── 宝箱の id（中みは お金・素材・小さな メダル だけ。maps/c14b.js の C14B_CHESTS）─────
export const C14B_CHEST_IDS = [
  'c14b_b1', 'c14b_b2', 'c14b_b3', // 豆の木 1
  'c14b_b4', 'c14b_b5', // 豆の木 2
  'c14b_h1', 'c14b_h2', 'c14b_h3', // 屋敷 1
  'c14b_h4', 'c14b_h5', // 屋敷 2（メダルは ここ）
];
