// 第5部「名もない大地」第1章 第2幕「草の海」の 品（戦いの 係。items.js で まぜる。物語の 係が 店・拾い物・野営地で 使う）
// docs/plan-part5.md の 5・さいごの「実装メモ」
//
// ・店の ランク 20 の つづき（C15B_SHOP_ADD。8こ）: 第1幕の 品に なかった 使い道の 品
//   武器 3 … 花畑のつえ（回復の 人むけ）・草の葉の剣（早さと 会心）・根っこほりのクワ（オノ。守り）／ 防具 2 … 大きな葉のたて（呪文の 人むけ）・風読みのぼうし（早さと 回復）
//   アクセサリー 3 … 草笛・渡り鳥の羽飾り・首長のうろこ（第1幕の 店には アクセサリーが ない）
//   強さは 第1幕と 同じ 段（武器 k 2.12〜2.135・防具 k 2.60〜2.62。職業の ★5 より 下）
// ・見た目の 品 6こ（C15B_FUN。src: 'c15bf'）: 強くない・着て 楽しい 物。草の海に 埋まった 品・背中の 上の 拾い物など（物語の 係）。ランク5・★2
// ・素材: 空の王の羽（オオツバサ）・草山の花（ドスン）。鍛冶屋の 効果の わく
// id の 先頭: c15bs_（店）・c15bf_（見た目）・c15b_（素材）
const SWORD = [0, 6, 12, 20, 30, 40, 50, 61, 72, 85, 100];
const CLOTH = [0, 5, 10, 14, 17, 22, 27, 33, 39, 46, 54];
const CAT_K = { sword: 1, axe: 1.1, spear: 0.92, whip: 0.85, staff: 0.36 };
const W = (cat, R, rarity, k) => ({ type: 'weapon', cat, rank: R, rarity, atk: Math.floor(SWORD[R] * CAT_K[cat] * k) });
const A = (R, rarity, k) => ({ type: 'armor', armorType: 'cloth', rank: R, rarity, def: Math.round(CLOTH[R] * k) });
const H = (R, rarity, k) => ({ type: 'head', rank: R, rarity, def: Math.round(CLOTH[R] * 0.4 * k) });
const S = (R, rarity, k) => ({ type: 'shield', rank: R, rarity, def: Math.round(CLOTH[R] * k) });
const X = (R, rarity) => ({ type: 'acc', rank: R, rarity });

const SHOP = {
  c15bs_sword: { ...W('sword', 10, 0, 2.13), name: '草の葉の剣', price: 80200, bonus: { agi: 9 }, crit: 0.02, desc: '長い草の葉そっくりの、細くてしなる剣。ふると、草の上を風がわたる音がする。素早さが少し上がり、会心が少し出やすい。' },
  c15bs_axe: { ...W('axe', 10, 0, 2.13), name: '根っこほりのクワ', price: 79000, bonus: { def: 9 }, desc: '草の根をほる、丈夫なクワ。おいもも、見つかる。守りが少し上がる。' },
  c15bs_staff: { ...W('staff', 10, 0, 2.12), name: '花畑のつえ', price: 75600, bonus: { heal: 30, mp: 16 }, desc: '先に、いつもさいている花たばがついたつえ。いいにおいで、心も落ち着く。回復の力が上がり、MPも少し上がる。' },
  c15bs_shield: { ...S(10, 0, 2.61), name: '大きな葉のたて', price: 77800, bonus: { mag: 8, mp: 12 }, desc: 'かさにもなる、大きな葉っぱのたて。雨の日は、二人入れる。魔力とMPが少し上がる。' },
  c15bs_hat: { ...H(10, 0, 2.62), name: '風読みのぼうし', price: 76000, bonus: { agi: 8, heal: 8 }, desc: 'てっぺんの小さな羽で、風の向きが分かるぼうし。素早さと回復の力が少し上がる。' },
  c15bs_flute: { ...X(10, 0), name: '草笛', price: 52000, bonus: { mp: 22, mag: 10 }, desc: '葉っぱを1まい、ひもに通した笛。だれでもふけるが、うまい音は、なかなか出ない。MPと魔力が上がる。' },
  c15bs_plume: { ...X(10, 0), name: '渡り鳥の羽飾り', price: 53000, bonus: { agi: 15, str: 6 }, desc: '遠くの空を知っている、渡り鳥の羽。つけると、足が軽くなる。素早さと力が上がる。' },
  c15bs_scale: { ...X(10, 0), name: '首長のうろこ', price: 54000, bonus: { hp: 36, def: 10 }, desc: '首長の竜が、自然に落とした丸いうろこ。手のひらより大きくて、ほんのり温かい。HPと守りが上がる。' },
};

const F = { src: 'c15bf', price: 0 };
const FUN = {
  c15bf_leaf: { ...H(5, 2, 1), ...F, name: 'かくれんぼの葉っぱ', bonus: { agi: 6 }, sell: 410, desc: '頭にのせる、1まいの葉っぱ。これで、すっかりかくれたつもり。…みんなには、よく見えている。' },
  c15bf_fluff: { ...A(5, 2, 1), ...F, name: '綿毛のもこもこ服', bonus: { hp: 12, mp: 4 }, sell: 440, desc: 'ワタゲマルになりきれる、真ん丸でもこもこの服。強い風の日は、少しうく。' },
  c15bf_jarashi: { ...W('whip', 5, 2, 1), ...F, name: 'ねこじゃらしのムチ', bonus: { agi: 4, mag: 2 }, sell: 430, desc: '大きなねこじゃらし。ふると、ねこも、とらも、小さな竜も、つい目で追ってしまう。' },
  c15bf_net: { ...W('spear', 5, 2, 1), ...F, name: '虫取りあみ', bonus: { agi: 4, hp: 4 }, sell: 430, desc: '長い柄の虫取りあみ。腕より長いトンボは、入りきらない。' },
  c15bf_wings: { ...X(5, 2), ...F, name: 'トンボの羽', bonus: { agi: 6, mp: 4 }, sell: 420, desc: '背中につける、透き通った4まいの羽。走ると、ぶーんと鳴る。まだ、だれも飛べていない。' },
  c15bf_plush: { ...X(5, 2), ...F, name: 'ドスンのぬいぐるみ', bonus: { hp: 10, def: 2 }, sell: 420, desc: '草山のドスンの、小さなぬいぐるみ。だいてねると、とてもよくねむれる。背中の鳥の巣つき。' },
};

export const BIG_FEATHER = 'c15b_big_feather';
export const BACK_FLOWER = 'c15b_back_flower';
const MATS = {
  [BIG_FEATHER]: { name: '空の王の羽', type: 'mat', price: 0, sell: 500, desc: 'オオツバサが落とした、大きな羽。広げると、部屋のはしまである。鍛冶屋で、鍛えた装備のわくに入れられる。' },
  [BACK_FLOWER]: { name: '草山の花', type: 'mat', price: 0, sell: 510, desc: 'ドスンの背中だけにさく花。かれても、いいにおいがする。鍛冶屋で、鍛えた装備のわくに入れられる。' },
};
// 鍛冶屋の 効果（空の王の羽 … 追撃 ／ みかわし・草山の花 … MP吸収 ／ いやし）。1こ で 入れられて 値が 1 上がる
export const C15B_FX_MATS = { [BIG_FEATHER]: { weapon: 'chase', armor: 'evade', plus: 1, n: 1 }, [BACK_FLOWER]: { weapon: 'mana', armor: 'regen', plus: 1, n: 1 } };

export const ITEMS_C15B = { ...SHOP, ...FUN, ...MATS };
export const C15B_SHOP_ADD = Object.keys(SHOP);
export const C15B_FUN = Object.keys(FUN);
// 読みがな（あいうえお順の ならびかえ）
export const C15B_ITEM_KANA = {
  c15bs_sword: 'くさのはのつるぎ', c15bs_axe: 'ねっこほりのくわ', c15bs_staff: 'はなばたけのつえ', c15bs_shield: 'おおきなはのたて', c15bs_hat: 'かぜよみのぼうし', c15bs_flute: 'くさぶえ', c15bs_plume: 'わたりどりのはねかざり', c15bs_scale: 'くびながのうろこ',
  c15bf_leaf: 'かくれんぼのはっぱ', c15bf_fluff: 'わたげのもこもこふく', c15bf_jarashi: 'ねこじゃらしのむち', c15bf_net: 'むしとりあみ', c15bf_wings: 'とんぼのはね', c15bf_plush: 'どすんのぬいぐるみ',
  [BIG_FEATHER]: 'そらのおうのはね', [BACK_FLOWER]: 'くさやまのはな',
};
