// 第5部「名もない大地」第2章「燃える氷」第2幕「火の山」・第3幕「氷の山」の 品（戦いの 係。items.js で まぜる）
// docs/plan-part5-ch2.md の 4・plan-part5.md の さいごの「実装メモ」
//
// ・店の 新しい 品は ない（つぎの 店 ＝ ランク23 は 第4幕）
// ・見た目の 品 3こずつ（src: 'c16bf'・'c16cf'）: 強くない・着て 楽しい 物。ランク5・★2。山が 終わった あとの お礼（物語の 係）
// ・素材: 山ごとの かけら（赤い水晶のかけら・青い氷のかけら。魔物が 落とす）・ボスの 素材 1つずつ（鍛冶屋の 効果の わく）
// ・合わせの品 4つ（C16BC_CRAFT。src: 'c16bc'）: 両方の 山の かけらを 合わせて 鍛冶屋の「作る」で 作る。両方の 山が 終わって から（C16BC_RECIPES の open）
//   強さは わけあう日の 装備（k 2.2）・職業の ★5 より 下。火と 氷の 両方に きく
// id の 先頭: c16bf_・c16cf_（見た目）・c16bcs_（合わせの品）・c16b_・c16c_（素材）
import { C16B } from '../maps/c16b-flags.js';
import { C16C } from '../maps/c16c-flags.js';

const SWORD = [0, 6, 12, 20, 30, 40, 50, 61, 72, 85, 100];
const CLOTH = [0, 5, 10, 14, 17, 22, 27, 33, 39, 46, 54];
const CAT_K = { sword: 1, staff: 0.36 };
const W = (cat, R, rarity, k) => ({ type: 'weapon', cat, rank: R, rarity, atk: Math.floor(SWORD[R] * CAT_K[cat] * k) });
const A = (R, rarity, k) => ({ type: 'armor', armorType: 'cloth', rank: R, rarity, def: Math.round(CLOTH[R] * k) });
const H = (R, rarity, k) => ({ type: 'head', rank: R, rarity, def: Math.round(CLOTH[R] * 0.4 * k) });
const S = (R, rarity, k) => ({ type: 'shield', rank: R, rarity, def: Math.round(CLOTH[R] * k) });
const X = (R, rarity) => ({ type: 'acc', rank: R, rarity });

// ───── 見た目の 品 ─────
const F = { src: 'c16bf', price: 0 }, G = { src: 'c16cf', price: 0 };
const FUN_B = {
  c16bf_hanabi: { ...A(5, 2, 1), ...F, name: '雪と花火の服', bonus: { hp: 8, mag: 4 }, sell: 460, desc: '左に雪、右に花火のもよう。冬に花火を見たい人と、夏に雪を見たい人の、間を取った服。' },
  c16bf_match: { ...W('staff', 5, 2, 1), ...F, name: '子竜のマッチ', bonus: { mag: 14, heal: 8 }, sell: 450, desc: '子どもの竜の火を先にともした、大きなマッチのつえ。大事な時だけ、ちょん、と火が出る。' },
  c16bf_koura: { ...X(5, 2), ...F, name: 'カメのこうらリュック', bonus: { def: 4, hp: 6 }, sell: 440, desc: 'ドロドンの、つやつやのこうらと同じ形のリュック。背負うと、なぜか少し速く走りたくなる。' },
};
const FUN_C = {
  c16cf_kigurumi: { ...A(5, 2, 1), ...G, name: '毛の竜の着ぐるみ', bonus: { hp: 12 }, sell: 460, desc: '毛の竜のぬけた毛で作った、もこもこの着ぐるみ。着ると、だれかが、必ずくっついてくる。' },
  c16cf_kasa: { ...H(5, 2, 1), ...G, name: 'ユキノコのぼうし', bonus: { hp: 5, mp: 5 }, sell: 430, desc: '雪をかぶった、きのこのぼうし。おじぎをすると、少しだけ雪が落ちる。' },
  c16cf_sori: { ...S(5, 2, 1), ...G, name: 'スベリンのそり', bonus: { agi: 4 }, sell: 440, desc: 'スベリンの形をした、子ども用のそり。たてにもなる。止まり方は、書いていない。' },
};

// ───── 素材 ─────
export const RED_SHELL = 'c16b_red_shell', WHITE_FUR = 'c16c_white_fur', RED_CRYSTAL = 'c16b_red_crystal', BLUE_ICE = 'c16c_blue_ice';
const mat = (name, sell, desc) => ({ name, type: 'mat', price: 0, sell, desc });
const MATS_B = {
  [RED_CRYSTAL]: mat('赤い水晶のかけら', 90, '火の山の、赤い水晶の小さなかけら。手に入れると、しばらく温かい。氷の山のかけらと合わせると、いい装備ができるらしい。'),
  [RED_SHELL]: mat('赤いこうらのかけら', 550, 'ドロドンの背中から落ちた、最後の岩のかけら。中が、まだ少し赤い。鍛冶屋で、鍛えた装備のわくに入れられる。'),
};
const MATS_C = {
  [BLUE_ICE]: mat('青い氷のかけら', 90, '氷の山の、とけない氷の小さなかけら。ポケットに入れてもぬれない。火の山のかけらと合わせると、いい装備ができるらしい。'),
  [WHITE_FUR]: mat('大王の白い毛', 550, 'モフ大王がくれた、ふわふわの毛のたば。さわると、「ようこそ」と言われた気がする。鍛冶屋で、鍛えた装備のわくに入れられる。'),
};
// 鍛冶屋の 効果（1こ で 入れられて 値が 1 上がる）。赤いこうら … 力の 会心 ／ 守り、白い毛 … 氷の 技 ／ いやし
export const C16B_FX_MATS = { [RED_SHELL]: { weapon: 'crit', armor: 'def', plus: 1, n: 1 } };
export const C16C_FX_MATS = { [WHITE_FUR]: { weapon: 'el_ice', armor: 'regen', plus: 1, n: 1 } };

// ───── 合わせの品（両方の 山の かけら）─────
const T = { rarity: 3, src: 'c16bc', forge: true, price: 0, sell: 5200 }, BOTH = [{ k: 'el_fire', v: 3 }, { k: 'el_ice', v: 3 }], RESIST = { fire: 0.87, ice: 0.87 };
const CRAFT = {
  c16bcs_sword: { ...W('sword', 10, 3, 2.12), ...T, name: '雪どけの剣', bonus: { str: 12, hp: 24 }, fx: BOTH, desc: '赤い水晶と青い氷を合わせて打った剣。ふると、春のにおいがする。力とHPが上がり、火と氷の技が少し強くなる。' },
  c16bcs_staff: { ...W('staff', 10, 3, 2.12), ...T, name: '湯気のつえ', bonus: { mag: 32, heal: 27 }, fx: BOTH, desc: '赤と青の石が、先でならんでいるつえ。間から、いつも湯気が出る。魔力と回復の力が上がり、火と氷の技が少し強くなる。' },
  c16bcs_mantle: { ...A(10, 3, 2.34), ...T, name: 'おとなりのマント', bonus: { hp: 52, agi: 12 }, resist: RESIST, desc: '表は火の山の赤、うらは氷の山の青。暑い日も寒い日も、ちょうどいい。だれでも着られる。HPと素早さが上がり、火と氷に強くなる。' },
  c16bcs_shield: { ...S(10, 3, 2.74), ...T, name: '二つ山のたて', bonus: { hp: 34, def: 6 }, resist: RESIST, desc: '赤い山と青い山が、なかよくならんだたて。HPと守りが上がり、火と氷に強くなる。' },
};
// レシピ（data/forge.js が 両方の 幕が 開いて いる 時だけ 足す）。open … 両方の 山が 終わった
const need = [C16B.act2, C16C.act3];
export const C16BC_RECIPES = [
  { id: 'c16bcs_sword', gold: 46000, mats: [[RED_CRYSTAL, 6], [BLUE_ICE, 6], ['star_iron', 1]], open: need },
  { id: 'c16bcs_staff', gold: 46000, mats: [[RED_CRYSTAL, 6], [BLUE_ICE, 6], ['star_iron', 1]], open: need },
  { id: 'c16bcs_mantle', gold: 42000, mats: [[RED_CRYSTAL, 5], [BLUE_ICE, 5]], open: need },
  { id: 'c16bcs_shield', gold: 42000, mats: [[RED_CRYSTAL, 5], [BLUE_ICE, 5]], open: need },
];

export const ITEMS_C16B = { ...FUN_B, ...MATS_B };
export const ITEMS_C16C = { ...FUN_C, ...MATS_C };
export const ITEMS_C16BC_CRAFT = CRAFT;
export const ITEMS_C16BC = { ...ITEMS_C16B, ...ITEMS_C16C, ...CRAFT };
export const C16B_FUN = Object.keys(FUN_B), C16C_FUN = Object.keys(FUN_C), C16BC_CRAFT = Object.keys(CRAFT);
// 読みがな（あいうえお順の ならびかえ）
export const C16BC_ITEM_KANA = {
  c16bf_hanabi: 'ゆきとはなびのふく', c16bf_match: 'こりゅうのまっち', c16bf_koura: 'かめのこうらりゅっく',
  c16cf_kigurumi: 'けのりゅうのきぐるみ', c16cf_kasa: 'ゆきのこのぼうし', c16cf_sori: 'すべりんのそり',
  [RED_CRYSTAL]: 'あかいすいしょうのかけら', [RED_SHELL]: 'あかいこうらのかけら', [BLUE_ICE]: 'あおいこおりのかけら', [WHITE_FUR]: 'だいおうのしろいけ',
  c16bcs_sword: 'ゆきどけのけん', c16bcs_staff: 'ゆげのつえ', c16bcs_mantle: 'おとなりのまんと', c16bcs_shield: 'ふたつやまのたて',
};
