// 第6部 第1章 第1幕「鳥のいない朝」の 品（戦いの 係。items.js で まぜる）※ ネタバレ注意。docs/plan-part6.md の 3「品とより道」
//
// ・店の ランク 26（C18A_SHOP_ADD。10こ）: 帆布と 船の 鉄の 品
//   武器 6 … 強さは ランク 22〜25 と 同じ 段（職業の ★5〈k 2.14〉より 上に しない）。おまけが ランク 25 より 少し 多い
//   防具 4 … k 2.84〜2.86（ランク 25 から 1だん。data/shop-rank.js の SHOP_RANK_K[26] と 同じ）
// ・合わせの品 2つ（C18A_CRAFT。src: 'c18ac'）: 鍛冶屋の「作る」（C18A_RECIPES）
// ・見た目の 品 4つ（C18A_FUN。src: 'c18af'）: 強くない。ランク5・★2（物語・より道の 係が わたす）
// ・素材 4つ: 嵐の帆布・古船の鉄（魔物）・錨のかけら（錨鳴らし）・飲まれた風（船呑み）
// id の 先頭: c18as_（店）・c18ac_（合わせの品）・c18af_（見た目）・c18a_（素材）
import { C18A_SHOP_OPEN } from '../maps/c18a-flags.js';

const SWORD = [0, 6, 12, 20, 30, 40, 50, 61, 72, 85, 100];
const CLOTH = [0, 5, 10, 14, 17, 22, 27, 33, 39, 46, 54];
const CAT_K = { sword: 1, axe: 1.1, dagger: 0.72, claw: 0.9, whip: 0.85, staff: 0.36, bat: 0.95 };
const ARMOR_K = { cloth: 1, gi: 1.2, heavy: 1.65, robe: 1.1 };
const W = (cat, R, rarity, k) => ({ type: 'weapon', cat, rank: R, rarity, atk: Math.floor(SWORD[R] * CAT_K[cat] * k) });
const A = (armorType, R, rarity, k) => ({ type: 'armor', armorType, rank: R, rarity, def: Math.round(CLOTH[R] * ARMOR_K[armorType] * k) });
const H = (helm, R, rarity, k) => ({ type: 'head', rank: R, rarity, ...(helm ? { helm: true } : {}), def: Math.round(CLOTH[R] * (helm ? 0.6 : 0.4) * k) });
const S = (R, rarity, k) => ({ type: 'shield', rank: R, rarity, def: Math.round(CLOTH[R] * k) });
const X = (R, rarity) => ({ type: 'acc', rank: R, rarity });

export const C18A_SHOP_K = { lo: 2.84, mid: 2.85, hi: 2.86 };
const WK = 2.136, SK = C18A_SHOP_K;
const fx = (k) => [{ k, v: 3 }];
const SHOP = {
  c18as_sword: { ...W('sword', 10, 0, WK), name: '船首の剣', price: 98200, bonus: { str: 13, hp: 26 }, fx: fx('el_wind'), desc: '船首の鉄を打ち直した剣。向けた方へ、進みたくなる。力とHPが少し上がり、風の技が少し強くなる。' },
  c18as_axe: { ...W('axe', 10, 0, WK), name: '錨鉄のオノ', price: 98200, bonus: { hp: 48, str: 7 }, fx: fx('el_dark'), desc: '割れた錨の爪に、柄をすげたオノ。ふると、体の方が止まる。HPと力が少し上がり、闇の技が少し強くなる。' },
  c18as_claw: { ...W('claw', 10, 0, WK), name: 'かぎ綱のツメ', price: 96600, bonus: { str: 12, agi: 11 }, fx: fx('el_wind'), desc: '船から船へわたるための、鉄のかぎ。一度かけたら、外れない。力と素早さが少し上がり、風の技が少し強くなる。' },
  c18as_whip: { ...W('whip', 10, 0, WK), name: '帆綱のムチ', price: 96200, bonus: { agi: 16, def: 7 }, fx: fx('el_bolt'), desc: '嵐でも切れなかった帆綱を、編み直したムチ。素早さと守りが少し上がり、雷の技が少し強くなる。' },
  c18as_dagger: { ...W('dagger', 10, 0, WK), name: '水先のナイフ', price: 95800, bonus: { agi: 23 }, crit: 0.03, fx: fx('el_ice'), desc: '綱を切るために、いつも腰にあった一本。刃より、柄の方がすり減っている。素早さと会心が上がり、氷の技が少し強くなる。' },
  c18as_staff: { ...W('staff', 10, 0, 2.12), name: '風見のつえ', price: 94800, bonus: { mag: 37, heal: 36 }, fx: fx('el_light'), desc: '折れた帆柱の先に、風見を付けたつえ。風がない日も、時々、ひとりで向きを変える。魔力と回復の力が上がり、光の技が少し強くなる。' },
  c18as_mail: { ...A('heavy', 10, 0, SK.lo), name: '船鉄のよろい', price: 101000, bonus: { hp: 80, str: 7 }, resist: { wind: 0.9 }, desc: '船腹の鉄板を、びょうで留めたよろい。へこみは、波の跡。HPと力が少し上がり、風に少し強くなる。' },
  c18as_gi: { ...A('gi', 10, 0, SK.mid), name: '帆布の道着', price: 98400, bonus: { agi: 23, str: 8 }, resist: { wind: 0.9 }, desc: '風に負けなかった所だけを選んで、ぬった道着。素早さと力が少し上がり、風に少し強くなる。' },
  c18as_shield: { ...S(10, 0, SK.mid), name: '甲板のたて', price: 96600, bonus: { hp: 40, def: 7 }, resist: { wind: 0.94, dark: 0.94 }, desc: '甲板の板に、鉄のふちを回したたて。裏に、だれかの足跡が残っている。HPと守りが少し上がり、風と闇に、ほんの少し強くなる。' },
  c18as_helm: { ...H(true, 10, 0, SK.hi), def: 85, name: '見張りのかぶと', price: 97200, bonus: { def: 10, mag: 13 }, resist: { dark: 0.9 }, desc: '帆柱の上の、見張り番のかぶと。風の音が、よく聞こえるように出来ている。守りと魔力が少し上がり、闇に少し強くなる。' }, // def は 85 まで（items-c16a.js の かぶとと 同じ わけ）
};

const F = { src: 'c18af', price: 0 };
const FUN = {
  c18af_coat: { ...A('cloth', 5, 2, 1), ...F, name: '帆布のコート', bonus: { hp: 14 }, sell: 500, desc: '帆を一枚、そのまま仕立てたコート。すそのぬい目が、そろっていない。急いで作った物らしい。' },
  c18af_glove: { ...X(5, 2), ...F, name: '片方だけの手袋', bonus: { str: 2, hp: 5 }, sell: 500, desc: '左手だけの手袋。右手の分は、だれかが今も持っているのかもしれない。' },
  c18af_mimi: { ...X(5, 2), ...F, name: '風見の耳かざり', bonus: { agi: 4 }, sell: 500, desc: '小さな鉄の風見。風の来る方を向いて、そこで止まる。' },
  c18af_hane: { ...X(5, 2), ...F, name: '手作りの羽', bonus: { agi: 3, mp: 4 }, sell: 500, desc: '帆布と骨組みで作った羽。飛べはしない。けれど、何度も直した跡がある。' },
};

export const STORM_CLOTH = 'c18a_cloth', SHIP_IRON = 'c18a_iron', ANCHOR18 = 'c18a_anchor', WIND18 = 'c18a_wind';
const MATS = {
  [STORM_CLOTH]: { name: '嵐の帆布', type: 'mat', price: 0, sell: 112, desc: '嵐の中で、破れずに残った帆布。鍛冶屋で、鍛えた装備のわくに入れられる。' },
  [SHIP_IRON]: { name: '古船の鉄', type: 'mat', price: 0, sell: 116, desc: '船の山の、古いびょうや金具。塩をかぶっても、しんは生きている。鍛冶屋で、鍛えた装備のわくに入れられる。' },
  [ANCHOR18]: { name: '錨のかけら', type: 'mat', price: 0, sell: 700, desc: '錨鳴らしが引きずっていた錨の先。床に置くと、低い音が一つ返る。鍛冶屋で、鍛えた装備のわくに入れられる。' },
  [WIND18]: { name: '飲まれた風', type: 'mat', price: 0, sell: 720, desc: '船呑みの腹にたまっていた風。小さなびんの中で、まだ内側へ回っている。鍛冶屋で、鍛えた装備のわくに入れられる。' },
};
// 鍛冶屋の 効果: 帆布 … 風の 技 ／ HP・船の鉄 … 闇の 技 ／ 守り・錨のかけら … 会心 ／ 守り・飲まれた風 … 風の 技 ／ MPのいずみ（下の 2つは 1こで 入り、値が 1 上がる）
export const C18A_FX_MATS = { [STORM_CLOTH]: { weapon: 'el_wind', armor: 'hp' }, [SHIP_IRON]: { weapon: 'el_dark', armor: 'def' }, [ANCHOR18]: { weapon: 'crit', armor: 'def', plus: 1, n: 1 }, [WIND18]: { weapon: 'el_wind', armor: 'mpregen', plus: 1, n: 1 } };

// ───── 合わせの品 ─────
const T = { rarity: 3, src: 'c18ac', forge: true, price: 0, sell: 5800 };
const CRAFT = {
  c18ac_sword: { ...W('sword', 10, 3, 2.12), ...T, name: '錨星の剣', bonus: { str: 15, hp: 32 }, fx: [{ k: 'el_wind', v: 3 }, { k: 'el_dark', v: 3 }], desc: '北を探す時の、五つの星を刻んだ剣。帰る方角だけは、まちがえない。力とHPが上がり、風と闇の技が少し強くなる。' },
  c18ac_mantle: { ...A('cloth', 10, 3, 2.42), ...T, name: '継ぎ帆の外とう', bonus: { hp: 62, agi: 15 }, resist: { wind: 0.87, dark: 0.87 }, desc: '何そうもの船の帆を、継ぎ合わせた外とう。だれでも着られる。HPと素早さが上がり、風と闇に強くなる。' },
};
// レシピ（data/forge.js が この 幕が 開いて いる 時だけ 足す）
const need = [C18A_SHOP_OPEN];
export const C18A_RECIPES = [
  { id: 'c18ac_sword', gold: 52000, mats: [[SHIP_IRON, 6], [STORM_CLOTH, 3], [ANCHOR18, 1]], open: need },
  { id: 'c18ac_mantle', gold: 48000, mats: [[STORM_CLOTH, 6], [SHIP_IRON, 3], [ANCHOR18, 1]], open: need },
];

export const ITEMS_C18A = { ...SHOP, ...FUN, ...MATS, ...CRAFT };
export const C18A_SHOP_ADD = Object.keys(SHOP), C18A_FUN = Object.keys(FUN), C18A_CRAFT = Object.keys(CRAFT);
// 読みがな（あいうえお順の ならびかえ）
export const C18A_ITEM_KANA = {
  c18as_sword: 'せんしゅのけん', c18as_axe: 'いかりてつのおの', c18as_claw: 'かぎづなのつめ', c18as_whip: 'ほづなのむち', c18as_dagger: 'みずさきのないふ', c18as_staff: 'かざみのつえ',
  c18as_mail: 'ふなてつのよろい', c18as_gi: 'はんぷのどうぎ', c18as_shield: 'かんぱんのたて', c18as_helm: 'みはりのかぶと',
  c18af_coat: 'はんぷのこーと', c18af_glove: 'かたほうだけのてぶくろ', c18af_mimi: 'かざみのみみかざり', c18af_hane: 'てづくりのはね',
  [STORM_CLOTH]: 'あらしのはんぷ', [SHIP_IRON]: 'ふるぶねのてつ', [ANCHOR18]: 'いかりのかけら', [WIND18]: 'のまれたかぜ',
  c18ac_sword: 'いかりぼしのけん', c18ac_mantle: 'つぎほのがいとう',
};
