// 第4部 第1章 第2幕「大うずの帯」の 品（B: 品。items.js で まぜる。A班が 店で 使う）
// docs/plan-part4.md の 7-0（店は ランク 17 の まま。大陸の 港町に 店を 1つ）・第117回の きまり（物語の 宝箱には 装備を 入れない・店の 品は ★1）
//
// ・しおさいの 港（大陸の 西の はしの 港町）の 店: ランク 17 の 品（第1幕の 潮風の 品 … items-c12a.js）を ならべる。新しい 装備は 作らない
//   C12B_PORT_ARMS … 武具屋の ならび（潮風の 武器 6・防具 5）
//   C12B_PORT_TOOLS … 道具屋の ならび（今 ある 道具。第7章からの 道具屋と おなじ）
//   店の 足し方は 第1幕と おなじ: A班が しおさいの 港の 武具屋の more に { show: { all: [幕が 始まった しるし] }, items: [...C12B_PORT_ADD] }
//   （新しい 町の 店なら、はじめから items: [...C12B_PORT_ARMS] でも よい）
// ・この 幕の 宝箱（A班）: お金・素材・たね・メダル だけ（装備は 入れない。第1章の 大事な 装備は 第4幕）
// ・ボスの ごほうび（monsters-c12b.js の drops）: お金（魔物の gold）・素材（bonus）・小さな メダル（drops.medal。1人 1まい）
//   新しい 素材 1つ: ウズーラの貝がら（c12b_uzura_shell。鍛冶屋の 効果の わく … 武器 MP吸収 ／ 防具 MPのいずみ。1こ で 入れられる・値 +1）
// id の 先頭: c12b_（素材）
import { C12A_SHOP_WEAPONS, C12A_SHOP_ARMOR, C12A_SHOP_TOOLS } from './items-c12a.js?v=8f5a51317fe5';

// ───── しおさいの 港の 店（ランク 17 の まま）─────
export const C12B_PORT_ARMS = [...C12A_SHOP_WEAPONS, ...C12A_SHOP_ARMOR];
export const C12B_PORT_TOOLS = [...C12A_SHOP_TOOLS];
// 武具屋の more に 足す ならび（第1幕の C12A_KAMOME_ADD と おなじ 形）
export const C12B_PORT_ADD = [...C12B_PORT_ARMS];

// ───── 素材（ボスの ごほうび。forge-fx.js の 効果の わくに つなぐ … addFxMaterials）─────
export const UZURA_SHELL = 'c12b_uzura_shell';
const MATS = {
  [UZURA_SHELL]: { name: 'ウズーラの貝殻', type: 'mat', price: 0, sell: 320, desc: '海の魔女の、首飾りの貝殻。耳にあてると、歌が聞こえる。鍛冶屋で、鍛えた装備のわくに入れられる。' },
};
// 鍛冶屋の 効果（武器 … MP吸収・防具 … MPのいずみ）。めずらしい ので 1こ で 入れられて 値が 1 上がる
export const C12B_FX_MATS = { [UZURA_SHELL]: { weapon: 'mana', armor: 'mpregen', plus: 1, n: 1 } };

export const ITEMS_C12B = { ...MATS };

// 読みがな（あいうえお順の ならびかえ）
export const C12B_ITEM_KANA = {
  [UZURA_SHELL]: 'うずーらのかいがら',
};
