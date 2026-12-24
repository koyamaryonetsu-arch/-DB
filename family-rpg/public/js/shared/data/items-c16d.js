// 第5部「名もない大地」第2章「燃える氷」第4幕「燃える氷」の 品（戦いの 係。items.js で まぜる）
// docs/plan-part5-ch2.md の 4・plan-part5.md の さいごの「実装メモ」
//
// ・店の ランク 23（C16D_SHOP_ADD。10こ）: 光る 森の 品。C16D_SHOP_OPEN（＝ c16d_start）から、谷の 野営地の 店に ふえる（maps/c16a.js）
//   武器 6 … 強さは ランク 22 と 同じ 段（職業の ★5〈k 2.14〉より 上に しない）。おまけは ランク 22 より 少し 多い ＋ 光・火・氷の どれかの 技が 少し 強く なる（fx）
//   防具 4 … k 2.72〜2.74（ランク 22 の 2.68〜2.70 から 1だん。data/shop-rank.js の SHOP_RANK_K[23] と 同じ）＋ 光か 火と 氷に 少し 強い（resist）
// ・見た目の 品 3こ（C16D_FUN。src: 'c16df'）: 強くない・着て 楽しい 物。ランク5・★2。章が 終わった あとの お礼など（物語の 係）
// ・素材: 光るこけ（魔物）・あったかい氷（ヒエモエ）。鍛冶屋の 効果の わく
// id の 先頭: c16ds_（店）・c16df_（見た目）・c16d_（素材）
const SWORD = [0, 6, 12, 20, 30, 40, 50, 61, 72, 85, 100];
const CLOTH = [0, 5, 10, 14, 17, 22, 27, 33, 39, 46, 54];
const CAT_K = { sword: 1, axe: 1.1, dagger: 0.72, claw: 0.9, whip: 0.85, staff: 0.36, bat: 0.95 };
const ARMOR_K = { cloth: 1, gi: 1.2, heavy: 1.65, robe: 1.1 };
const W = (cat, R, rarity, k) => ({ type: 'weapon', cat, rank: R, rarity, atk: Math.floor(SWORD[R] * CAT_K[cat] * k) });
const A = (armorType, R, rarity, k) => ({ type: 'armor', armorType, rank: R, rarity, def: Math.round(CLOTH[R] * ARMOR_K[armorType] * k) });
const H = (helm, R, rarity, k) => ({ type: 'head', rank: R, rarity, ...(helm ? { helm: true } : {}), def: Math.round(CLOTH[R] * (helm ? 0.6 : 0.4) * k) });
const S = (R, rarity, k) => ({ type: 'shield', rank: R, rarity, def: Math.round(CLOTH[R] * k) });
const X = (R, rarity) => ({ type: 'acc', rank: R, rarity });

export const C16D_SHOP_K = { lo: 2.72, mid: 2.73, hi: 2.74 };
const WK = 2.135, SK = C16D_SHOP_K;
const fx = (k) => [{ k, v: 3 }];
const SHOP = {
  c16ds_sword: { ...W('sword', 10, 0, WK), name: '光る根の剣', price: 90400, bonus: { str: 10, hp: 16 }, fx: fx('el_light'), desc: '山の下で光る、太い根から作った剣。暗い所では、本も読める。力とHPが少し上がり、光の技が少し強くなる。' },
  c16ds_axe: { ...W('axe', 10, 0, WK), name: '大きのこのオノ', price: 90400, bonus: { hp: 32, str: 5 }, fx: fx('el_fire'), desc: '大きなきのこの形のオノ。当たると、ぼわっと明るくなる。HPと力が少し上がり、火の技が少し強くなる。' },
  c16ds_claw: { ...W('claw', 10, 0, WK), name: 'もぐらのツメ', price: 89000, bonus: { str: 9, agi: 8 }, fx: fx('el_ice'), desc: '土も氷も、さくさくほれるツメ。温泉をほりたい人に、人気。力と素早さが少し上がり、氷の技が少し強くなる。' },
  c16ds_whip: { ...W('whip', 10, 0, WK), name: 'クラゲのムチ', price: 88600, bonus: { agi: 12, def: 5 }, fx: fx('el_light'), desc: '光るクラゲの足のような、ゆらゆらのムチ。ふらなくても、ゆれている。素早さと守りが少し上がり、光の技が少し強くなる。' },
  c16ds_dagger: { ...W('dagger', 10, 0, WK), name: 'ほたるのナイフ', price: 88200, bonus: { agi: 17 }, crit: 0.03, fx: fx('el_fire'), desc: '持つ所が、ほたるのように光るナイフ。かくれんぼには、向かない。素早さと会心が上がり、火の技が少し強くなる。' },
  c16ds_staff: { ...W('staff', 10, 0, 2.12), name: '森のあかりのつえ', price: 87200, bonus: { mag: 31, heal: 28 }, fx: fx('el_ice'), desc: '先に、小さな光るきのこが生えているつえ。食べては、いけない。魔力と回復の力が上がり、氷の技が少し強くなる。' },
  c16ds_mail: { ...A('heavy', 10, 0, SK.lo), name: '光る森のよろい', price: 93200, bonus: { hp: 64, str: 5 }, resist: { light: 0.9 }, desc: '光るこけでおおわれたよろい。暗い道で、みんなの目じるしになる。HPと力が少し上がり、光に少し強くなる。' },
  c16ds_gi: { ...A('gi', 10, 0, SK.mid), name: '暗い沢の道着', price: 90800, bonus: { agi: 18, str: 6 }, resist: { fire: 0.94, ice: 0.94 }, desc: '歩くと、すそに光る足あとのもようが出る道着。素早さと力が少し上がり、火と氷に、ほんの少し強くなる。' },
  c16ds_shield: { ...S(10, 0, SK.mid), name: '二つの心ぞうのたて', price: 89000, bonus: { hp: 30, def: 5 }, resist: { fire: 0.94, ice: 0.94 }, desc: '赤と青の水晶が、とくん、とくんと光るたて。HPと守りが少し上がり、火と氷に、ほんの少し強くなる。' },
  c16ds_helm: { ...H(true, 10, 0, SK.hi), def: 85, name: 'ほたる石のかぶと', price: 89600, bonus: { def: 7, mag: 11 }, resist: { light: 0.9 }, desc: 'ひたいの石が、ほたるのように光るかぶと。守りと魔力が少し上がり、光に少し強くなる。' }, // def は 85 まで（items-c16a.js の かぶとと 同じ わけ）
};

const F = { src: 'c16df', price: 0 };
const FUN = {
  c16df_hiemoe: { ...X(5, 2), ...F, name: 'ヒエモエのぬいぐるみ', bonus: { hp: 6, mag: 5 }, sell: 460, desc: 'まるい竜のぬいぐるみ。おなかをさわると温かくて、背中をさわると冷たい。どちらを上にねるか、毎晩まよう。' },
  c16df_kinoko: { ...H(false, 5, 2, 1), ...F, name: '光るきのこのぼうし', bonus: { mag: 6, hp: 4 }, sell: 440, desc: 'かぶると、頭がぼわっと光るぼうし。夜ふかしをすると、すぐに見つかる。' },
  c16df_bachi: { ...W('bat', 5, 2, 1), ...F, name: '山の太鼓のばち', bonus: { hp: 8, str: 4 }, sell: 450, desc: '山の心臓の太鼓を打った、大きなばち。ふると、「ドン、ドコ、ドン」と言いたくなる。' },
};

export const WARM_ICE = 'c16d_warm_ice', GLOW_MOSS = 'c16d_glow_moss';
const MATS = {
  [GLOW_MOSS]: { name: '光るこけ', type: 'mat', price: 0, sell: 95, desc: '山の下の森の、ほんのり光るこけ。ポケットに入れると、ポケットが光る。鍛冶屋で、鍛えた装備のわくに入れられる。' },
  [WARM_ICE]: { name: 'あったかい氷', type: 'mat', price: 0, sell: 580, desc: 'ヒエモエがくれた、とけない氷のかけら。まん中に、小さな火がいる。鍛冶屋で、鍛えた装備のわくに入れられる。' },
};
// 鍛冶屋の 効果: 光るこけ … 光の 技 ／ MPのいずみ（ふつうの 素材と おなじ 数）・あったかい氷 … MPアップ ／ 守り（1こ で 入れられて 値が 1 上がる）
export const C16D_FX_MATS = { [GLOW_MOSS]: { weapon: 'el_light', armor: 'mpregen' }, [WARM_ICE]: { weapon: 'mana', armor: 'def', plus: 1, n: 1 } };

export const ITEMS_C16D = { ...SHOP, ...FUN, ...MATS };
export const C16D_SHOP_ADD = Object.keys(SHOP);
export const C16D_FUN = Object.keys(FUN);
// 読みがな（あいうえお順の ならびかえ）
export const C16D_ITEM_KANA = {
  c16ds_sword: 'ひかるねのけん', c16ds_axe: 'おおきのこのおの', c16ds_claw: 'もぐらのつめ', c16ds_whip: 'くらげのむち', c16ds_dagger: 'ほたるのないふ', c16ds_staff: 'もりのあかりのつえ',
  c16ds_mail: 'ひかるもりのよろい', c16ds_gi: 'くらいさわのどうぎ', c16ds_shield: 'ふたつのしんぞうのたて', c16ds_helm: 'ほたるいしのかぶと',
  c16df_hiemoe: 'ひえもえのぬいぐるみ', c16df_kinoko: 'ひかるきのこのぼうし', c16df_bachi: 'やまのたいこのばち',
  [GLOW_MOSS]: 'ひかるこけ', [WARM_ICE]: 'あったかいこおり',
};
