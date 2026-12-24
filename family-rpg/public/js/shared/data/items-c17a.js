// 第5部「名もない大地」第3章「落ちてきた星」第1幕「とびらの中」の 品（戦いの 係。items.js で まぜる）※ ネタバレ注意
// docs/plan-part5-ch3.md の 4・plan-part5.md の さいごの「実装メモ」
//
// ・店の ランク 24（C17A_SHOP_ADD。10こ）: 鉄の森の 品。森の店（maps/c17a.js の C17A_SHOP）
//   武器 6 … 強さは ランク 22・23 と 同じ 段（職業の ★5〈k 2.14〉より 上に しない）。おまけは ランク 23 より 少し 多い ＋ 風・光・雷の どれかの 技が 少し 強く なる（fx）
//   防具 4 … k 2.76〜2.78（ランク 23 の 2.72〜2.74 から 1だん。data/shop-rank.js の SHOP_RANK_K[24] と 同じ）＋ 風か 雷に 少し 強い（resist）
// ・見た目の 品 3こ（C17A_FUN。src: 'c17af'）: 強くない・着て 楽しい 物。ランク5・★2。毛布くばりの お礼など（物語の 係）
// ・素材: 鉄の葉（魔物）・ぴかぴか石けん（ピカピカン）。鍛冶屋の 効果の わく
// id の 先頭: c17as_（店）・c17af_（見た目）・c17a_（素材）
const SWORD = [0, 6, 12, 20, 30, 40, 50, 61, 72, 85, 100];
const CLOTH = [0, 5, 10, 14, 17, 22, 27, 33, 39, 46, 54];
const CAT_K = { sword: 1, axe: 1.1, dagger: 0.72, claw: 0.9, whip: 0.85, staff: 0.36, bat: 0.95 };
const ARMOR_K = { cloth: 1, gi: 1.2, heavy: 1.65, robe: 1.1 };
const W = (cat, R, rarity, k) => ({ type: 'weapon', cat, rank: R, rarity, atk: Math.floor(SWORD[R] * CAT_K[cat] * k) });
const A = (armorType, R, rarity, k) => ({ type: 'armor', armorType, rank: R, rarity, def: Math.round(CLOTH[R] * ARMOR_K[armorType] * k) });
const H = (helm, R, rarity, k) => ({ type: 'head', rank: R, rarity, ...(helm ? { helm: true } : {}), def: Math.round(CLOTH[R] * (helm ? 0.6 : 0.4) * k) });
const S = (R, rarity, k) => ({ type: 'shield', rank: R, rarity, def: Math.round(CLOTH[R] * k) });
const X = (R, rarity) => ({ type: 'acc', rank: R, rarity });

export const C17A_SHOP_K = { lo: 2.76, mid: 2.77, hi: 2.78 };
const WK = 2.136, SK = C17A_SHOP_K;
const fx = (k) => [{ k, v: 3 }];
const SHOP = {
  c17as_sword: { ...W('sword', 10, 0, WK), name: '鉄の葉の剣', price: 94800, bonus: { str: 11, hp: 18 }, fx: fx('el_wind'), desc: '鉄の木の、一番長い葉で作った剣。ふると、ちりんと鳴る。力とHPが少し上がり、風の技が少し強くなる。' },
  c17as_axe: { ...W('axe', 10, 0, WK), name: '鉄の木のオノ', price: 94800, bonus: { hp: 36, str: 5 }, fx: fx('el_bolt'), desc: '落ちていた鉄の枝で作ったオノ。木を切るためではなく、木にもらった物。HPと力が少し上がり、雷の技が少し強くなる。' },
  c17as_claw: { ...W('claw', 10, 0, WK), name: '葉っぱのツメ', price: 93200, bonus: { str: 10, agi: 9 }, fx: fx('el_wind'), desc: 'とがった鉄の葉を、三枚ならべたツメ。じゃんけんは、いつもチョキになる。力と素早さが少し上がり、風の技が少し強くなる。' },
  c17as_whip: { ...W('whip', 10, 0, WK), name: '風鈴のムチ', price: 92800, bonus: { agi: 14, def: 5 }, fx: fx('el_light'), desc: '小さな鉄の葉が、いくつもついたムチ。ふるだけで、音楽になる。素早さと守りが少し上がり、光の技が少し強くなる。' },
  c17as_dagger: { ...W('dagger', 10, 0, WK), name: '若葉のナイフ', price: 92400, bonus: { agi: 19 }, crit: 0.03, fx: fx('el_bolt'), desc: 'まだ小さい鉄の葉で作った、軽いナイフ。切り口が、とてもきれい。素早さと会心が上がり、雷の技が少し強くなる。' },
  c17as_staff: { ...W('staff', 10, 0, 2.12), name: '木もれ日のつえ', price: 91400, bonus: { mag: 33, heal: 30 }, fx: fx('el_light'), desc: '葉のすきまの光を、玉にとじこめたつえ。くもりの日も、少し温かい。魔力と回復の力が上がり、光の技が少し強くなる。' },
  c17as_mail: { ...A('heavy', 10, 0, SK.lo), name: '鉄の木のよろい', price: 97800, bonus: { hp: 68, str: 5 }, resist: { bolt: 0.9 }, desc: '鉄の木の皮を重ねたよろい。鳥が、時々とまりに来る。HPと力が少し上がり、雷に少し強くなる。' },
  c17as_gi: { ...A('gi', 10, 0, SK.mid), name: '森番の道着', price: 95200, bonus: { agi: 19, str: 6 }, resist: { wind: 0.9 }, desc: 'こけ色の、しずかな道着。音を立てずに歩ける。…鳴る板の上は、別だけど。素早さと力が少し上がり、風に少し強くなる。' },
  c17as_shield: { ...S(10, 0, SK.mid), name: '大きな葉のたて', price: 93400, bonus: { hp: 32, def: 5 }, resist: { wind: 0.94, bolt: 0.94 }, desc: '丸くて大きな鉄の葉のたて。雨の日は、頭にのせてもいい。HPと守りが少し上がり、風と雷に、ほんの少し強くなる。' },
  c17as_helm: { ...H(true, 10, 0, SK.hi), def: 85, name: '鳥の巣のかぶと', price: 94000, bonus: { def: 8, mag: 11 }, resist: { bolt: 0.9 }, desc: 'てっぺんに、小さな巣がついたかぶと。中に卵がいる時は、おじぎをしないこと。守りと魔力が少し上がり、雷に少し強くなる。' }, // def は 85 まで（items-c16a.js の かぶとと 同じ わけ）
};

const F = { src: 'c17af', price: 0 };
const FUN = {
  c17af_kasa: { ...S(5, 2, 1), ...F, name: '卵番のかさ', bonus: { agi: 4 }, sell: 460, desc: '大きな鉄の葉のかさ。風にのって、ふわりと飛べそうな気がする。着地は、とても下手になる。' },
  c17af_kigurumi: { ...A('cloth', 5, 2, 1), ...F, name: 'ねむるロボの着ぐるみ', bonus: { hp: 12 }, sell: 460, desc: '四角くて、ふかふかの着ぐるみ。着ると、どこでも三つ数えるうちにねむれる。頭に、鳥がとまることがある。' },
  c17af_makura: { ...X(5, 2), ...F, name: 'こけのまくら', bonus: { hp: 6, mp: 5 }, sell: 440, desc: '緑のこけで作った、ふかふかのまくら。まくら投げに使うと、部屋が少し森になる。' },
};

export const IRON_LEAF = 'c17a_iron_leaf', SOAP17 = 'c17a_soap';
const MATS = {
  [IRON_LEAF]: { name: '鉄の葉', type: 'mat', price: 0, sell: 100, desc: '鉄の森の、うすい鉄の葉。指ではじくと、ちりんと鳴る。鍛冶屋で、鍛えた装備のわくに入れられる。' },
  [SOAP17]: { name: 'ぴかぴか石けん', type: 'mat', price: 0, sell: 600, desc: 'ピカピカンがくれた、とっておきの石けん。よごれはよく落ちるが、思い出は落ちない。鍛冶屋で、鍛えた装備のわくに入れられる。' },
};
// 鍛冶屋の 効果: 鉄の葉 … 風の 技 ／ 守り（ふつうの 素材と おなじ 数）・ぴかぴか石けん … MPアップ ／ MPのいずみ（1こ で 入れられて 値が 1 上がる）
export const C17A_FX_MATS = { [IRON_LEAF]: { weapon: 'el_wind', armor: 'def' }, [SOAP17]: { weapon: 'mana', armor: 'mpregen', plus: 1, n: 1 } };

export const ITEMS_C17A = { ...SHOP, ...FUN, ...MATS };
export const C17A_SHOP_ADD = Object.keys(SHOP);
export const C17A_FUN = Object.keys(FUN);
// 読みがな（あいうえお順の ならびかえ）
export const C17A_ITEM_KANA = {
  c17as_sword: 'てつのはのけん', c17as_axe: 'てつのきのおの', c17as_claw: 'はっぱのつめ', c17as_whip: 'ふうりんのむち', c17as_dagger: 'わかばのないふ', c17as_staff: 'こもれびのつえ',
  c17as_mail: 'てつのきのよろい', c17as_gi: 'もりばんのどうぎ', c17as_shield: 'おおきなはのたて', c17as_helm: 'とりのすのかぶと',
  c17af_kasa: 'たまごばんのかさ', c17af_kigurumi: 'ねむるろぼのきぐるみ', c17af_makura: 'こけのまくら',
  [IRON_LEAF]: 'てつのは', [SOAP17]: 'ぴかぴかせっけん',
};
