// 第4部 第2章 第1幕「食べ物の国」の 品（B: 品。items.js で まぜる。A班が 店で 使う）
// docs/plan-part4.md の 10-0・11-0（店は ランク 17 の まま。国の 町に 店）・第117回の きまり（物語の 宝箱には 装備を 入れない・店の 品は ★1）
//
// ・実りの国 ハーベスタの 店: ランク 17 の 品（第1幕の 潮風の 品 … items-c12a.js）を ならべる。新しい 装備は 作らない
//   （第2章の 大事な 装備は 第4幕に 1つ … 10-0）
//   C13A_TOWN_ARMS  … 武具屋の ならび（潮風の 武器 6・防具 5。水の都と 同じ）
//   C13A_TOWN_TOOLS … 道具屋の ならび（今 ある 道具。水の都と 同じ）
//   店の 足し方は 第1章と おなじ: 新しい 町の 店なら はじめから items: [...C13A_TOWN_ARMS]（A班。shops.js か 町の データ）
// ・この 幕の 宝箱（A班）: お金・素材・メダル だけ（装備は 入れない）
// ・ボスの ごほうび（monsters-c13a.js の drops）: お金（魔物の gold）・素材（bonus）・小さな メダル（drops.medal。1人 1まい）
//   新しい 素材 1つ: グリンチョのごちそう袋（c13a_feast_sack。鍛冶屋の 効果の わく … 武器 悪魔に強い ／ 防具 HPアップ。1こ で 入れられる・値 +1）
// ・前の 章の「店の いちばん よい 品」に まざらない ように、items.js の PART3_LATE_ITEMS に 入れる
// id の 先頭: c13a_（素材）
import { C12C_CAPITAL_ARMS, C12C_CAPITAL_TOOLS } from './items-c12c.js?v=a0bfb042960f';

// ───── 実りの国 ハーベスタの 店（ランク 17 の まま。水の都と 同じ ならび）─────
export const C13A_TOWN_ARMS = [...C12C_CAPITAL_ARMS];
export const C13A_TOWN_TOOLS = [...C12C_CAPITAL_TOOLS];
// 店の ランク（A班の しるし。第1章と 同じ）
export const C13A_SHOP_RANK = 17;

// ───── 素材（ボスの ごほうび。forge-fx.js の 効果の わくに つなぐ … addFxMaterials）─────
export const FEAST_SACK = 'c13a_feast_sack';
const MATS = {
  [FEAST_SACK]: { name: 'グリンチョのごちそう袋', type: 'mat', price: 0, sell: 380, desc: 'グリンチョが、ごちそうを入れていた大きな袋。いつも、ほんのり、あまいにおいがする。鍛冶屋で、鍛えた装備のわくに入れられる。' },
};
// 鍛冶屋の 効果（武器 … 悪魔に強い・防具 … HPアップ）。めずらしい ので 1こ で 入れられて 値が 1 上がる
export const C13A_FX_MATS = { [FEAST_SACK]: { weapon: 'slay_demon', armor: 'hp', plus: 1, n: 1 } };

export const ITEMS_C13A = { ...MATS };

// 読みがな（あいうえお順の ならびかえ）
export const C13A_ITEM_KANA = {
  [FEAST_SACK]: 'ぐりんちょのごちそうぶくろ',
};
