// 第4部 第3章 第3幕「四つのほしがり」の A役（世界と 物語）の 名前（第147回 A役）
// ※ ネタバレ注意（docs/plan-part4.md の 18）。c14c-flags.js に ない、A役の マップ・宝箱・小さな しるし
// ※ フラグ・id は 幕が 開いた あと セーブに のこるので かえない
//
// 遊ぶ 流れ（くわしくは data/story-c14c.js）:
//   0 朝の 村の 四台の 荷車（題。c14c_start）→ 四つの 国（すきな じゅん・家族で 分かれて）:
//     城の 王に 話を 聞く（c14c_a_*。町の 庭に 下り口が 開く）→ 短い 道 1つ（遊び 3つ。c14c_*1〜3）→ ほしがり（c14c_h_*）
//   → 1 夕方の 村の 食卓（c14c_table）→ 光が 谷の いちばん 下へ（c14_act3）
import { C14C_KEYS } from './c14c-flags.js';

export const C14C_MAP = { water: 'c14c_water', bread: 'c14c_bread', lamp: 'c14c_lamp', wind: 'c14c_wind' };
export const C14C_MAP_IDS = Object.values(C14C_MAP);
export const C14C_KEY_OF_MAP = Object.fromEntries(C14C_KEYS.map((k) => [C14C_MAP[k], k]));
export const C14C_NOW = 'c14a_town'; // 今の 村
// 国の 町と、下り口（町の 庭）・荷車の 止まる 所・王の 前
export const C14C_TOWN = { water: 'c12c_capital', bread: 'c13a_town', lamp: 'c13b_town', wind: 'c13c_town' };
export const C14C_KING_NPC = { water: 'c12c_king', bread: 'c13a_king', lamp: 'c13b_queen', wind: 'c13c_king' };

// ───── 小さな しるし（リーダーの フラグ。その 国が 終わると 消える）─────
export const C14C_ASK = Object.fromEntries(C14C_KEYS.map((k) => [k, `c14c_a_${k}`])); // 王に 話を 聞いた（下り口が 開く。これは のこる）
export const C14C_PART = Object.fromEntries(C14C_KEYS.map((k) => [k, [1, 2, 3].map((i) => `c14c_${{ water: 'w', bread: 'b', lamp: 'l', wind: 'i' }[k]}${i}`)])); // 遊び 1〜3 が できた
export const C14C_MARK = { eve: 'c14c_m1' }; // 食卓の 場面の 間だけ

// ───── 名前 ─────
export const C14C_PLACE = { water: '水の都', bread: 'ハーベスタ', lamp: 'ランプール', wind: 'ウィンデル' };
export const C14C_NAME = { water: '古い水門の底', bread: '古い蔵', lamp: '消えた通り', wind: '止まった風の谷' };
export const C14C_SHORT = { water: '水', bread: '食べ物', lamp: '明かり', wind: '風' };
export const C14C_KING = { water: 'ミズハ王', bread: 'ハーベスタ王', lamp: 'ルミエラ女王', wind: 'ゼフィル王' };

export const C14C_FACE = true; // 王の 子どもの 顔（C班の <王>_face_kodomo）を 出す
// ───── 絵（C班。ない 間は client/render/c14c-npc-x.js の かり）─────
export const C14C_ART = {
  king: { water: 'c12c_king', bread: 'c13a_king', lamp: 'c13b_queen', wind: 'c13c_king' }, // 顔は うしろに _kodomo
  hoshi: { water: 'mon:c14c_hw', bread: 'mon:c14c_hb', lamp: 'mon:c14c_hl', wind: 'mon:c14c_hf' },
  light: { water: 'c14c_light_1', bread: 'c14c_light_2', lamp: 'c14c_light_3', wind: 'c14c_light_4' },
};

// ───── 宝箱の id（中みは お金・素材・小さな メダル だけ。maps/c14c.js の C14C_CHESTS）─────
export const C14C_CHEST_IDS = [
  'c14c_w1', 'c14c_w2', 'c14c_w3', // 古い水門の底
  'c14c_b1c', 'c14c_b2c', 'c14c_b3c', // 古い蔵
  'c14c_l1c', 'c14c_l2c', 'c14c_l3c', // 消えた通り
  'c14c_i1c', 'c14c_i2c', 'c14c_i3c', // 止まった風の谷（メダル）
];
