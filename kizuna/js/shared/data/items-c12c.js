// 第4部 第1章 第3幕「水をためる国」の 品（B: 品。items.js で まぜる。A班が 店で 使う）
// docs/plan-part4.md の 8-0（店は ランク 17 の まま。水の国の 都に 店）・第117回の きまり（物語の 宝箱には 装備を 入れない・店の 品は ★1）
//
// ・水の都 アクアリアの 店: ランク 17 の 品（第1幕の 潮風の 品 … items-c12a.js）を ならべる。新しい 装備は 作らない
//   C12C_CAPITAL_ARMS … 武具屋の ならび（潮風の 武器 6・防具 5）
//   C12C_CAPITAL_TOOLS … 道具屋の ならび（今 ある 道具。第7章からの 道具屋と おなじ）
//   店の 足し方は 第1幕・第2幕と おなじ: 新しい 都の 店なら はじめから items: [...C12C_CAPITAL_ARMS]・
//   ほかの 店に 足す なら more に { show: { all: [幕が 始まった しるし] }, items: [...C12C_CAPITAL_ADD] }
// ・この 幕の 宝箱（A班）: お金・素材・たね・メダル だけ（装備は 入れない。第1章の 大事な 装備は 第4幕）
// ・ボスの ごほうび（monsters-c12c.js の drops）: お金（魔物の gold）・素材（bonus）・小さな メダル（drops.medal。1人 1まい）
//   新しい 素材 1つ: ワイダムの歯車（c12c_waidam_gear。鍛冶屋の 効果の わく … 武器 追撃 ／ 防具 守備力アップ。1こ で 入れられる・値 +1）
// id の 先頭: c12c_（素材）
import { C12A_SHOP_WEAPONS, C12A_SHOP_ARMOR, C12A_SHOP_TOOLS } from './items-c12a.js?v=a0bfb042960f';

// ───── 水の都の 店（ランク 17 の まま）─────
export const C12C_CAPITAL_ARMS = [...C12A_SHOP_WEAPONS, ...C12A_SHOP_ARMOR];
export const C12C_CAPITAL_TOOLS = [...C12A_SHOP_TOOLS];
// 武具屋の more に 足す ならび（第1幕の C12A_KAMOME_ADD と おなじ 形）
export const C12C_CAPITAL_ADD = [...C12C_CAPITAL_ARMS];

// ───── 素材（ボスの ごほうび。forge-fx.js の 効果の わくに つなぐ … addFxMaterials）─────
export const WAIDAM_GEAR = 'c12c_waidam_gear';
const MATS = {
  [WAIDAM_GEAR]: { name: 'ワイダムの歯車', type: 'mat', price: 0, sell: 340, desc: 'ワイダムマシンの、金色の歯車。回すと、カチカチと元気な音がする。鍛冶屋で、鍛えた装備のわくに入れられる。' },
};
// 鍛冶屋の 効果（武器 … 追撃・防具 … 守備力アップ）。めずらしい ので 1こ で 入れられて 値が 1 上がる
export const C12C_FX_MATS = { [WAIDAM_GEAR]: { weapon: 'chase', armor: 'def', plus: 1, n: 1 } };

export const ITEMS_C12C = { ...MATS };

// 読みがな（あいうえお順の ならびかえ）
export const C12C_ITEM_KANA = {
  [WAIDAM_GEAR]: 'わいだむのはぐるま',
};
