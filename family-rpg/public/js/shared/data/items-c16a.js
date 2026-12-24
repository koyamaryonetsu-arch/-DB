// 第5部「名もない大地」第2章「燃える氷」第1幕の 品（戦いの 係。items.js で まぜる。物語の 係が 店・拾い物・お礼で 使う）
// docs/plan-part5-ch2.md の 第1幕・さいごの「実装メモ」
//
// ・店の ランク 22（C16A_SHOP_ADD。10こ）: 夏と 冬の 対の 品。C16A_SHOP_OPEN（＝ c16a_start）から
//   武器 6 … 強さは ランク 21 と 同じ 段（職業の ★5〈k 2.14〉より 下に すると、もう 上がらない）。おまけは ランク 21 より 少し 多い ＋ 火か 氷の 技が 少し 強く なる（fx）
//   防具 4 … k 2.68〜2.70（ランク 21 の 2.64〜2.66 から 1だん。data/shop-rank.js の SHOP_RANK_K[22] と 同じ）＋ 火か 氷に 少し 強い（resist）
// ・見た目の 品 6こ（C16A_FUN。src: 'c16af'）: 強くない・着て 楽しい 物。ランク5・★2。谷の 拾い物・サブクエストの お礼など（物語の 係）
// ・素材: 湯気のしずく（ノボセ）。鍛冶屋の 効果の わく
// id の 先頭: c16as_（店）・c16af_（見た目）・c16a_（素材）
const SWORD = [0, 6, 12, 20, 30, 40, 50, 61, 72, 85, 100];
const CLOTH = [0, 5, 10, 14, 17, 22, 27, 33, 39, 46, 54];
const CAT_K = { sword: 1, spear: 0.92, claw: 0.9, fan: 0.66, staff: 0.36, boomerang: 0.62, bat: 0.95 };
const ARMOR_K = { cloth: 1, heavy: 1.65, robe: 1.1 };
const W = (cat, R, rarity, k) => ({ type: 'weapon', cat, rank: R, rarity, atk: Math.floor(SWORD[R] * CAT_K[cat] * k) });
const A = (armorType, R, rarity, k) => ({ type: 'armor', armorType, rank: R, rarity, def: Math.round(CLOTH[R] * ARMOR_K[armorType] * k) });
const H = (helm, R, rarity, k) => ({ type: 'head', rank: R, rarity, ...(helm ? { helm: true } : {}), def: Math.round(CLOTH[R] * (helm ? 0.6 : 0.4) * k) });
const S = (R, rarity, k) => ({ type: 'shield', rank: R, rarity, def: Math.round(CLOTH[R] * k) });
const X = (R, rarity) => ({ type: 'acc', rank: R, rarity });

export const C16A_SHOP_K = { lo: 2.68, mid: 2.69, hi: 2.7 };
const WK = 2.135, SK = C16A_SHOP_K;
const FIRE = [{ k: 'el_fire', v: 3 }], ICE = [{ k: 'el_ice', v: 3 }];
const SHOP = {
  // 赤い 山と 青い 山
  c16as_sword: { ...W('sword', 10, 0, WK), name: '赤い山の剣', price: 87600, bonus: { str: 8, hp: 12 }, fx: FIRE, desc: '火の山の赤い石をはめた剣。にぎると、手がほんのり温かい。力とHPが少し上がり、火の技が少し強くなる。' },
  c16as_spear: { ...W('spear', 10, 0, WK), name: '青い山のやり', price: 87600, bonus: { agi: 8, str: 5 }, fx: ICE, desc: '氷の山の青い氷のようなやり。夏でも、とけない。素早さと力が少し上がり、氷の技が少し強くなる。' },
  // 焼け石と 雪
  c16as_claw: { ...W('claw', 10, 0, WK), name: 'やけ石のツメ', price: 86200, bonus: { str: 6, agi: 7 }, fx: FIRE, desc: '焼けた石のかけらをつけたツメ。冬の朝は、手あぶりにもなる。力と素早さが少し上がり、火の技が少し強くなる。' },
  c16as_fan: { ...W('fan', 10, 0, WK), name: '雪風のおうぎ', price: 85800, bonus: { agi: 11, mag: 8 }, fx: ICE, desc: 'あおぐと、細かい雪が舞うおうぎ。暑い日は、みんなが前に集まる。素早さと魔力が少し上がり、氷の技が少し強くなる。' },
  // 夏と 冬
  c16as_staff: { ...W('staff', 10, 0, 2.12), name: '夏風のつえ', price: 84400, bonus: { mag: 28, heal: 25 }, fx: FIRE, desc: '先に、小さな風鈴がついたつえ。ふると、夏のにおいがする。魔力と回復の力が上がり、火の技が少し強くなる。' },
  c16as_boomerang: { ...W('boomerang', 10, 0, WK), name: '冬星のブーメラン', price: 86600, bonus: { agi: 9, str: 5 }, fx: ICE, desc: '冬の夜の星の形のブーメラン。投げると、敵全体に当たる。素早さと力が少し上がり、氷の技が少し強くなる。' },
  c16as_mail: { ...A('heavy', 10, 0, SK.lo), name: '夏の谷のよろい', price: 90400, bonus: { hp: 58, str: 4 }, resist: { ice: 0.9 }, desc: '夏の草の色をした、日なたのように温かいよろい。HPと力が少し上がり、氷に少し強くなる。' },
  c16as_robe: { ...A('robe', 10, 0, SK.mid), name: '冬の谷のローブ', price: 88600, bonus: { mag: 15, mp: 26 }, resist: { fire: 0.9 }, desc: '雪の野原の色をした、木かげのようにすずしいローブ。魔力とMPが少し上がり、火に少し強くなる。' },
  c16as_shield: { ...S(10, 0, SK.mid), name: '夕焼けのたて', price: 86200, bonus: { hp: 26, def: 4 }, resist: { ice: 0.9 }, desc: '火の山の夕焼けをうつした、丸いたて。HPと守りが少し上がり、氷に少し強くなる。' },
  c16as_helm: { ...H(true, 10, 0, SK.hi), def: 85, name: '霜の花のかぶと', price: 86800, bonus: { def: 6, mag: 9 }, resist: { fire: 0.9 }, desc: '霜でできた花が、ひたいに咲くかぶと。守りと魔力が少し上がり、火に少し強くなる。' }, // def は 85 まで（86 だと 前から ある 天空のかぶとの 数字が 1 上がる。items-r88.js の fitR88Legends）
};

const F = { src: 'c16af', price: 0 };
const FUN = {
  c16af_half: { ...A('cloth', 5, 2, 1), ...F, name: '夏冬はんぶんこの服', bonus: { hp: 9, agi: 3 }, sell: 460, desc: '左が夏の服、右が冬の服。左の人には「すずしそう」、右の人には「温かそう」と言われる。' },
  c16af_towel: { ...H(false, 5, 2, 1), ...F, name: '湯あがり手ぬぐい', bonus: { hp: 6, heal: 4 }, sell: 430, desc: '頭にちょこんとのせる、小さな手ぬぐい。のせただけで、湯上がりの気分になれる。' },
  c16af_oke: { ...H(true, 5, 2, 1), ...F, name: '湯おけのかぶと', bonus: { def: 3, hp: 5 }, sell: 430, desc: '木の湯おけを、さかさにかぶる。たたくと、かぽーんと、いい音がする。' },
  c16af_tsurara: { ...H(false, 5, 2, 1), ...F, name: 'つららのかんむり', bonus: { mag: 5, mp: 6 }, sell: 440, desc: 'つららをならべた、きらきらのかんむり。ふしぎと、頭は冷たくない。' },
  c16af_milk: { ...W('bat', 5, 2, 1), ...F, name: '冷たい牛乳', bonus: { hp: 12 }, sell: 450, desc: '大きなびんの牛乳のバット。湯上がりに、腰に手を当ててかまえるのが、正しい。' },
  c16af_yugemaru: { ...X(5, 2), ...F, name: 'ユゲマルのぬいぐるみ', bonus: { hp: 7, mag: 4 }, sell: 440, desc: '白くて丸い、ふわふわのぬいぐるみ。ほっぺにくっつけると、本当に少し温かい。' },
};

export const STEAM_PEARL = 'c16a_steam_pearl';
const MATS = {
  [STEAM_PEARL]: { name: '湯気のしずく', type: 'mat', price: 0, sell: 550, desc: 'いい湯かげんになったノボセが、ぽとんと落とした丸いしずく。半分温かくて、半分冷たい。鍛冶屋で、鍛えた装備のわくに入れられる。' },
};
// 鍛冶屋の 効果（火の 技が 強く なる ／ 氷に 強い）。1こ で 入れられて 値が 1 上がる
export const C16A_FX_MATS = { [STEAM_PEARL]: { weapon: 'el_fire', armor: 'res_ice', plus: 1, n: 1 } };

export const ITEMS_C16A = { ...SHOP, ...FUN, ...MATS };
export const C16A_SHOP_ADD = Object.keys(SHOP);
export const C16A_FUN = Object.keys(FUN);
// 読みがな（あいうえお順の ならびかえ）
export const C16A_ITEM_KANA = {
  c16as_sword: 'あかいやまのけん', c16as_spear: 'あおいやまのやり', c16as_claw: 'やけいしのつめ', c16as_fan: 'ゆきかぜのおうぎ', c16as_staff: 'なつかぜのつえ', c16as_boomerang: 'ふゆぼしのぶーめらん',
  c16as_mail: 'なつのたにのよろい', c16as_robe: 'ふゆのたにのろーぶ', c16as_shield: 'ゆうやけのたて', c16as_helm: 'しものはなのかぶと',
  c16af_half: 'なつふゆはんぶんこのふく', c16af_towel: 'ゆあがりてぬぐい', c16af_oke: 'ゆおけのかぶと', c16af_tsurara: 'つららのかんむり', c16af_milk: 'つめたいぎゅうにゅう', c16af_yugemaru: 'ゆげまるのぬいぐるみ',
  [STEAM_PEARL]: 'ゆげのしずく',
};
