// 第4部 第3章 第1幕「霧の向こう」の 品（B: 品。items.js で まぜる。A班が 店で 使う）
// docs/plan-part4.md の 15-0（店の ランク 18）・第117回の きまり（物語の 宝箱には 装備を 入れない・店の 品は ★1）
//
// ・店の ランク 18（新しい 1だん。第3章の あいだ ずっと）: 朝霧の 品
//   C14A_SHOP_WEAPONS … 武器 6つ（ランク10・★1。k 2.12〜2.13）
//     前の 店の 武器は 潮風の 品（k 2.10〜2.12）。職業の ★5 武器の いちばん 下の 段（k 2.14。test/job5-r117）より 下に する
//     ＝ 攻撃力は ほとんど かわらない ので、武器ごとに 小さな おまけ（bonus）を つけて 選ぶ 楽しみに する。強い 装備は 鍛冶屋と 宝の地図の まま
//   C14A_SHOP_ARMOR … 防具 5つ（ランク10・★1。k 2.52〜2.54 … 前の 幕〈ランク 17〉の 2.48〜2.50 から ＋0.04）
//   C14A_SHOP_TOOLS … 道具屋の ならび（今 ある 道具）
//   C14A_SHOP_ADD … ほかの 武具屋に 足す ならび（同じ 品。more に { show: { all: ['c14a_start'] }, items: [...C14A_SHOP_ADD] }）
//   値段 … ランク 17（6万〜6万7千）から 1だん（6万4千〜7万1千）
// ・この 幕の 宝箱（A班）: お金・素材・たね・メダル だけ（装備は 入れない。第3章の 大事な 装備は 第4幕）
// ・ボスの ごほうび（monsters-c14a.js の drops）: お金（魔物の gold）・素材（bonus）・小さな メダル（drops.medal。1人 1まい）
//   新しい 素材 1つ: 笛のかけら（c14a_flute_shard。鍛冶屋の 効果の わく … 武器 ねむり ／ 防具 ねむりに 強い。1こ で 入れられる・値 +1）
// ・前の 章の「店の いちばん よい 品」に まざらない ように、items.js の PART3_LATE_ITEMS に 入れる
// id の 先頭: c14as_（店）・c14a_（素材）
import { C12A_SHOP_TOOLS } from './items-c12a.js';

// 強さの めやす（items-c12a.js と おなじ。ランク 0〜10）
const SWORD = [0, 6, 12, 20, 30, 40, 50, 61, 72, 85, 100];
const CLOTH = [0, 5, 10, 14, 17, 22, 27, 33, 39, 46, 54];
const CAT_K = { sword: 1, axe: 1.1, dagger: 0.72, spear: 0.92, claw: 0.9, whip: 0.85, staff: 0.36, fan: 0.66, boomerang: 0.62, bat: 0.95 };
const ARMOR_K = { cloth: 1, heavy: 1.65, robe: 1.1, gi: 1.2 };
const R = 10;
const W = (cat, k) => ({ type: 'weapon', cat, rank: R, rarity: 0, atk: Math.round(SWORD[R] * CAT_K[cat] * k) });
const A = (armorType, k) => ({ type: 'armor', armorType, rank: R, rarity: 0, def: Math.round(CLOTH[R] * ARMOR_K[armorType] * k) });
const S = (k) => ({ type: 'shield', rank: R, rarity: 0, def: Math.round(CLOTH[R] * k) });
const H = (helm, k) => ({ type: 'head', rank: R, rarity: 0, ...(helm ? { helm: true } : {}), def: Math.round(CLOTH[R] * (helm ? 0.6 : 0.4) * k) });

// 店の かけ算（防具は data/shop-rank.js の SHOP_RANK_K[18] と 同じ。shop-rank.js は items.js を 読む ので ここでは 読まない）
export const C14A_WEAPON_K = { lo: 2.12, mid: 2.125, hi: 2.13 };
export const C14A_SHOP_K = { lo: 2.52, mid: 2.53, hi: 2.54 };
const WK = C14A_WEAPON_K, SK = C14A_SHOP_K;

// ───── 店の ランク 18（朝霧の 品。ランク10・★1）─────
const WEAPONS = {
  c14as_sword: { ...W('sword', WK.hi), name: '朝霧の剣', price: 70900, bonus: { agi: 3 }, desc: '霧の晴れる朝に打った剣。ひとふりすると、白い線が残る。素早さがほんの少し上がる。' },
  c14as_spear: { ...W('spear', WK.hi), name: '朝霧のやり', price: 68200, bonus: { def: 4 }, desc: '谷の細い木で、柄を作ったやり。遠くの敵に届く。守りがほんの少し上がる。' },
  c14as_axe: { ...W('axe', WK.mid), name: '朝霧のオノ', price: 69100, bonus: { hp: 14 }, desc: 'まき割りにも使える、大きなオノ。HPが少し上がる。' },
  c14as_claw: { ...W('claw', WK.hi), name: '朝霧のツメ', price: 67600, bonus: { agi: 8 }, desc: '霧のように、音を立てないツメ。素早さが少し上がる。' },
  c14as_whip: { ...W('whip', WK.hi), name: '朝霧のムチ', price: 65800, bonus: { agi: 4 }, desc: '谷のつるを、朝つゆでしめらせて編んだムチ。素早さが少し上がる。' },
  // つえは 数が 小さく、hi だと まるめて 職業の ★5（77）と 同じに なるので lo（76）
  c14as_staff: { ...W('staff', WK.lo), name: '朝霧のつえ', price: 64400, bonus: { mag: 16, heal: 14 }, desc: '先に、霧のしずくのような玉がついたつえ。魔力と回復の力が少し上がる。' },
};
const ARMOR = {
  c14as_mail: { ...A('heavy', SK.lo), name: '朝霧のよろい', price: 71300, bonus: { hp: 38 }, desc: '霧の色にみがいた、鉄のよろい。HPが少し上がる。' },
  c14as_robe: { ...A('robe', SK.mid), name: '朝霧のローブ', price: 69500, bonus: { mag: 15 }, desc: '朝の霧を、糸にして織ったようなローブ。魔力が少し上がる。' },
  c14as_gi: { ...A('gi', SK.mid), name: '朝霧の道着', price: 68900, bonus: { agi: 14 }, desc: '谷の朝のように、ひんやり軽い道着。素早さが少し上がる。' },
  c14as_shield: { ...S(SK.mid), name: '朝霧のたて', price: 67200, desc: '大きなお皿のような、丸いたて。料理はのせない方がいい。' },
  c14as_helm: { ...H(true, SK.hi), name: '朝霧のかぶと', price: 67800, desc: '大なべのふたに似た、かぶと。たたくと、いい音がする。' },
};

// ───── 素材（ボスの ごほうび。forge-fx.js の 効果の わくに つなぐ … addFxMaterials）─────
export const FLUTE_SHARD = 'c14a_flute_shard';
const MATS = {
  [FLUTE_SHARD]: { name: '笛のかけら', type: 'mat', price: 0, sell: 460, desc: 'フエフキンの笛の、欠けた先っぽ。耳に当てると、小さく「ピィ」と鳴る。鍛冶屋で、鍛えた装備のわくに入れられる。' },
};
// 鍛冶屋の 効果（武器 … ねむり・防具 … ねむりに 強い）。めずらしい ので 1こ で 入れられて 値が 1 上がる
export const C14A_FX_MATS = { [FLUTE_SHARD]: { weapon: 'sleep', armor: 'guard_sleep', plus: 1, n: 1 } };

export const ITEMS_C14A = { ...WEAPONS, ...ARMOR, ...MATS };

// 店の ならび（A班が SHOPS に 足す）
export const C14A_SHOP_WEAPONS = Object.keys(WEAPONS);
export const C14A_SHOP_ARMOR = Object.keys(ARMOR);
export const C14A_SHOP_TOOLS = [...C12A_SHOP_TOOLS];
export const C14A_SHOP_ADD = [...C14A_SHOP_WEAPONS, ...C14A_SHOP_ARMOR];

// 読みがな（あいうえお順の ならびかえ）
export const C14A_ITEM_KANA = {
  c14as_sword: 'あさぎりのつるぎ', c14as_spear: 'あさぎりのやり', c14as_axe: 'あさぎりのおの', c14as_claw: 'あさぎりのつめ', c14as_whip: 'あさぎりのむち', c14as_staff: 'あさぎりのつえ',
  c14as_mail: 'あさぎりのよろい', c14as_robe: 'あさぎりのろーぶ', c14as_gi: 'あさぎりのどうぎ', c14as_shield: 'あさぎりのたて', c14as_helm: 'あさぎりのかぶと',
  [FLUTE_SHARD]: 'ふえのかけら',
};
