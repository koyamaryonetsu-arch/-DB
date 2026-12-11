// 第4部 第1章 第1幕「流れついた手紙」の 品（B: 品。items.js で まぜる。A・Z班が 店で 使う）
// docs/plan-part4.md の 6-0（店の ランク 17）・第117回の きまり（物語の 宝箱には 装備を 入れない・店の 品は ★1）
//
// ・店の ランク 17（新しい 1だん）: カモメ港と ながれ星のくぼ地の 武具屋に、第4部の 始まり（c11_act4 の あと）から 足す
//   C12A_SHOP_WEAPONS … 武器 6つ（ランク10・★1。k 2.10〜2.12）
//     前の 店の 武器は くぼ地の 星くずの 品（k 2.06〜2.08）。職業の ★5 武器の いちばん 下の 段（k 2.14。test/job5-r117）より 下に する
//   C12A_SHOP_ARMOR … 防具 5つ（ランク10・★1。k 2.48〜2.50 … 前の 幕〈月の都の おもて〉の 2.44〜2.46 から 1だん）
//   C12A_SHOP_TOOLS … 道具屋の ならび（今 ある 道具。第7章からの 道具屋と おなじ）
//   C12A_KAMOME_ADD・C12A_CRATER_ADD … 2つの 武具屋に 足す ならび（同じ 品）
// ・この 幕の 宝箱（A班）: お金・素材・たね・メダル だけ（装備は 入れない。第1章の 大事な 装備は 第4幕）
// ・ボスの ごほうび（monsters-c12a.js の drops）: お金（魔物の gold）・素材（bonus）・小さな メダル（drops.medal。1人 1まい）
//   新しい 素材 1つ: 大ダコのすみ（c12a_tako_ink。鍛冶屋の 効果の わく … 武器 闇の力 ／ 防具 みかわし。1こ で 入れられる・値 +1）
// ・前の 章の「店の いちばん よい 品」に まざらない ように、items.js の PART3_LATE_ITEMS に 入れる（名前は 前の まま）
// id の 先頭: c12as_（店）・c12a_（素材）
import { C7_SHOP_TOOLS } from './items-c7.js?v=4c2bd1337371';

// 強さの めやす（items-c9b.js・items-c11d.js と おなじ。ランク 0〜10）
const SWORD = [0, 6, 12, 20, 30, 40, 50, 61, 72, 85, 100];
const CLOTH = [0, 5, 10, 14, 17, 22, 27, 33, 39, 46, 54];
const CAT_K = { sword: 1, axe: 1.1, dagger: 0.72, spear: 0.92, claw: 0.9, whip: 0.85, staff: 0.36, fan: 0.66, boomerang: 0.62, bat: 0.95 };
const ARMOR_K = { cloth: 1, heavy: 1.65, robe: 1.1, gi: 1.2 };
const R = 10;
const W = (cat, k) => ({ type: 'weapon', cat, rank: R, rarity: 0, atk: Math.round(SWORD[R] * CAT_K[cat] * k) });
const A = (armorType, k) => ({ type: 'armor', armorType, rank: R, rarity: 0, def: Math.round(CLOTH[R] * ARMOR_K[armorType] * k) });
const S = (k) => ({ type: 'shield', rank: R, rarity: 0, def: Math.round(CLOTH[R] * k) });
const H = (helm, k) => ({ type: 'head', rank: R, rarity: 0, ...(helm ? { helm: true } : {}), def: Math.round(CLOTH[R] * (helm ? 0.6 : 0.4) * k) });

// 店の かけ算（武器 2.10〜2.12・防具 2.48〜2.50 … Z班の data/shop-rank.js の SHOP_RANK_K[17] と 同じ。shop-rank.js は items.js を 読む ので ここでは 読まない）
export const C12A_WEAPON_K = { lo: 2.1, mid: 2.11, hi: 2.12 };
export const C12A_SHOP_K = { lo: 2.48, mid: 2.49, hi: 2.5 };
const WK = C12A_WEAPON_K, SK = C12A_SHOP_K;

// ───── 店の ランク 17（カモメ港・ながれ星のくぼ地の 武具屋。ランク10・★1）─────
const WEAPONS = {
  c12as_sword: { ...W('sword', WK.hi), name: '潮風の剣', price: 66400, desc: '船大工が、船のくぎの鉄で打った剣。海の風のように、よく切れる。' },
  c12as_spear: { ...W('spear', WK.mid), name: '潮風のやり', price: 63800, desc: '船のほばしらの木で、柄を作った長いやり。' },
  c12as_axe: { ...W('axe', WK.mid), name: '潮風のオノ', price: 64600, desc: '船の竜骨をけずる、大きなオノ。' },
  c12as_claw: { ...W('claw', WK.mid), name: '潮風のツメ', price: 63200, bonus: { agi: 6 }, desc: '魚のひれのような、軽いツメ。素早さが少し上がる。' },
  c12as_whip: { ...W('whip', WK.lo), name: '潮風のムチ', price: 61400, desc: '船のロープを、何本もよりあわせた、丈夫なムチ。' },
  c12as_staff: { ...W('staff', WK.lo), name: '潮風のつえ', price: 60200, bonus: { mag: 14, heal: 12 }, desc: '先に、青い貝殻がついたつえ。魔力と回復の力が少し上がる。' },
};
const ARMOR = {
  c12as_mail: { ...A('heavy', SK.lo), name: '潮風のよろい', price: 66800, bonus: { hp: 36 }, desc: '船の鉄の板を、丁寧につないだよろい。HPが少し上がる。' },
  c12as_robe: { ...A('robe', SK.mid), name: '潮風のローブ', price: 65000, bonus: { mag: 14 }, desc: '海の色にそめた、ローブ。魔力が少し上がる。' },
  c12as_gi: { ...A('gi', SK.mid), name: '潮風の道着', price: 64400, bonus: { agi: 13 }, desc: '帆の布で作った、軽い道着。素早さが少し上がる。' },
  c12as_shield: { ...S(SK.mid), name: '潮風のたて', price: 62800, desc: '船のかじの形をした、丸いたて。' },
  c12as_helm: { ...H(true, SK.hi), name: '潮風のかぶと', price: 63400, desc: '船の鐘の形をした、かぶと。' },
};

// ───── 素材（ボスの ごほうび。forge-fx.js の 効果の わくに つなぐ … items.js で addFxMaterials）─────
export const TAKO_INK = 'c12a_tako_ink';
const MATS = {
  [TAKO_INK]: { name: '大ダコのすみ', type: 'mat', price: 0, sell: 300, desc: '大ダコがはいた、真っ黒なすみ。鍛冶屋で、鍛えた装備のわくに入れられる。' },
};
// 鍛冶屋の 効果（武器 … 闇の力・防具 … みかわし）。めずらしい ので 1こ で 入れられて 値が 1 上がる
export const C12A_FX_MATS = { [TAKO_INK]: { weapon: 'el_dark', armor: 'evade', plus: 1, n: 1 } };

export const ITEMS_C12A = { ...WEAPONS, ...ARMOR, ...MATS };

// 店の ならび（A・Z班が SHOPS に 足す）
export const C12A_SHOP_WEAPONS = Object.keys(WEAPONS);
export const C12A_SHOP_ARMOR = Object.keys(ARMOR);
export const C12A_SHOP_TOOLS = [...C7_SHOP_TOOLS];
export const C12A_KAMOME_ADD = [...C12A_SHOP_WEAPONS, ...C12A_SHOP_ARMOR];
export const C12A_CRATER_ADD = [...C12A_SHOP_WEAPONS, ...C12A_SHOP_ARMOR];

// 読みがな（あいうえお順の ならびかえ）
export const C12A_ITEM_KANA = {
  c12as_sword: 'しおかぜのつるぎ', c12as_spear: 'しおかぜのやり', c12as_axe: 'しおかぜのおの', c12as_claw: 'しおかぜのつめ', c12as_whip: 'しおかぜのむち', c12as_staff: 'しおかぜのつえ',
  c12as_mail: 'しおかぜのよろい', c12as_robe: 'しおかぜのろーぶ', c12as_gi: 'しおかぜのどうぎ', c12as_shield: 'しおかぜのたて', c12as_helm: 'しおかぜのかぶと',
  [TAKO_INK]: 'おおだこのすみ',
};
