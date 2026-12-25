// 第5部「名もない大地」第3章「落ちてきた星」第3幕「名前が消える朝」の 品（戦いの 係。items.js で まぜる）※ ネタバレ注意
// docs/plan-part5-ch3.md の 4・plan-part5.md の さいごの「実装メモ」
//
// ・店の ランク 25（C17C_SHOP_ADD。10こ）: 名前を よばれて、色が もどった 葉の 品。太鼓の村の店（maps/c15d.js）に、野営地の 名前を よんだ あとから
//   武器 6 … 強さは ランク 22〜24 と 同じ 段（職業の ★5〈k 2.14〉より 上に しない）。おまけが ランク 24 より 少し 多い
//   防具 4 … k 2.8〜2.82（ランク 24 から 1だん。data/shop-rank.js の SHOP_RANK_K[25] と 同じ）
// ・見た目の 品 3こ（C17C_FUN。src: 'c17cf'）: 強くない・着て 楽しい 物。ランク5・★2。お礼など（物語の 係）
// ・合わせの品 4つ（C17C_CRAFT。src: 'c17cc'）: 鉄の葉 ＋ 第1章・第2章の 素材。鍛冶屋の「作る」（C17C_RECIPES）
// ・素材: 荷物のリボン（魔物）・名前入りの札（ツマミーア）。鍛冶屋の 効果の わく
// id の 先頭: c17cs_（店）・c17cf_（見た目）・c17ccs_（合わせの品）・c17c_（素材）
import { IRON_LEAF } from './items-c17a.js';
import { RED_CRYSTAL, BLUE_ICE } from './items-c16bc.js';
import { BACK_FLOWER } from './items-c15b.js';
import { KING_SCALE } from './items-c15d.js';
import { C17C_SHOP_OPEN } from '../maps/c17c-flags.js';

const SWORD = [0, 6, 12, 20, 30, 40, 50, 61, 72, 85, 100];
const CLOTH = [0, 5, 10, 14, 17, 22, 27, 33, 39, 46, 54];
const CAT_K = { sword: 1, axe: 1.1, dagger: 0.72, claw: 0.9, whip: 0.85, staff: 0.36, bat: 0.95 };
const ARMOR_K = { cloth: 1, gi: 1.2, heavy: 1.65, robe: 1.1 };
const W = (cat, R, rarity, k) => ({ type: 'weapon', cat, rank: R, rarity, atk: Math.floor(SWORD[R] * CAT_K[cat] * k) });
const A = (armorType, R, rarity, k) => ({ type: 'armor', armorType, rank: R, rarity, def: Math.round(CLOTH[R] * ARMOR_K[armorType] * k) });
const H = (helm, R, rarity, k) => ({ type: 'head', rank: R, rarity, ...(helm ? { helm: true } : {}), def: Math.round(CLOTH[R] * (helm ? 0.6 : 0.4) * k) });
const S = (R, rarity, k) => ({ type: 'shield', rank: R, rarity, def: Math.round(CLOTH[R] * k) });
const X = (R, rarity) => ({ type: 'acc', rank: R, rarity });

export const C17C_SHOP_K = { lo: 2.8, mid: 2.81, hi: 2.82 };
const WK = 2.136, SK = C17C_SHOP_K;
const fx = (k) => [{ k, v: 3 }];
const SHOP = {
  c17cs_sword: { ...W('sword', 10, 0, WK), name: '七色の葉の剣', price: 96400, bonus: { str: 12, hp: 22 }, fx: fx('el_light'), desc: '色がもどった鉄の葉で作った剣。かたむけるたびに、ちがう色に光る。力とHPが少し上がり、光の技が少し強くなる。' },
  c17cs_axe: { ...W('axe', 10, 0, WK), name: '夕焼けのオノ', price: 96400, bonus: { hp: 42, str: 6 }, fx: fx('el_fire'), desc: '夕焼けの色がしみこんだオノ。見ていると、おなかがすいてくる。HPと力が少し上がり、火の技が少し強くなる。' },
  c17cs_claw: { ...W('claw', 10, 0, WK), name: '花色のツメ', price: 94800, bonus: { str: 11, agi: 10 }, fx: fx('el_wind'), desc: '春の花の色になった葉のツメ。ふると、花びらが見える気がする。力と素早さが少し上がり、風の技が少し強くなる。' },
  c17cs_whip: { ...W('whip', 10, 0, WK), name: 'にじ色のムチ', price: 94400, bonus: { agi: 15, def: 6 }, fx: fx('el_light'), desc: 'ふると、空に小さなにじがかかるムチ。雨上がりは、二本かかる。素早さと守りが少し上がり、光の技が少し強くなる。' },
  c17cs_dagger: { ...W('dagger', 10, 0, WK), name: '海色のナイフ', price: 94000, bonus: { agi: 21 }, crit: 0.03, fx: fx('el_ice'), desc: '朝の海の色のナイフ。耳に当てると、波の音がする…気がする。素早さと会心が上がり、氷の技が少し強くなる。' },
  c17cs_staff: { ...W('staff', 10, 0, 2.12), name: '朝焼けのつえ', price: 93000, bonus: { mag: 35, heal: 33 }, fx: fx('el_light'), desc: '夜明けの光が、玉の中でずっと続いているつえ。ねぼうしなくなる。魔力と回復の力が上がり、光の技が少し強くなる。' },
  c17cs_mail: { ...A('heavy', 10, 0, SK.lo), name: 'にじの木のよろい', price: 99400, bonus: { hp: 74, str: 6 }, resist: { light: 0.9 }, desc: '色がもどった鉄の木の皮を重ねたよろい。鳥が、色を選んでとまりに来る。HPと力が少し上がり、光に少し強くなる。' },
  c17cs_gi: { ...A('gi', 10, 0, SK.mid), name: '空色の道着', price: 96800, bonus: { agi: 21, str: 7 }, resist: { wind: 0.9 }, desc: '晴れた日の空の色の道着。うらに、小さな雲の絵が一つある。素早さと力が少し上がり、風に少し強くなる。' },
  c17cs_shield: { ...S(10, 0, SK.mid), name: '七色の葉のたて', price: 95000, bonus: { hp: 36, def: 6 }, resist: { light: 0.94, dark: 0.94 }, desc: '七つの色がならんだ、大きな葉のたて。色の名前を言う遊びができる。HPと守りが少し上がり、光と闇に、ほんの少し強くなる。' },
  c17cs_helm: { ...H(true, 10, 0, SK.hi), def: 85, name: 'にじ色のかぶと', price: 95600, bonus: { def: 9, mag: 12 }, resist: { dark: 0.9 }, desc: '羽のかざりが、一枚ずつちがう色のかぶと。どれが好きかで、けんかになる。守りと魔力が少し上がり、闇に少し強くなる。' }, // def は 85 まで（items-c16a.js の かぶとと 同じ わけ）
};

const F = { src: 'c17cf', price: 0 };
const FUN = {
  c17cf_boushi: { ...H(false, 5, 2, 1), ...F, name: 'おとどけ屋のぼうし', bonus: { agi: 4 }, sell: 460, desc: '羽のしるしがついたぼうし。かぶると、つい「おとどけでーす」と言ってしまう。' },
  c17cf_kigurumi: { ...A('cloth', 5, 2, 1), ...F, name: '小包の着ぐるみ', bonus: { hp: 12 }, sell: 460, desc: '大きなリボンの着ぐるみ。着て待っていると、だれかが「おとどけ物？」と聞いてくれる。' },
  c17cf_bag: { ...X(5, 2), ...F, name: '空飛ぶ荷ぶくろ', bonus: { agi: 3, hp: 5 }, sell: 440, desc: '小さな羽がついた荷ぶくろ。重い物を入れると、羽が、がんばってぱたぱたする。' },
};

export const TAPE17 = 'c17c_tape', TAG17 = 'c17c_tag';
const MATS = {
  [TAPE17]: { name: '荷物のリボン', type: 'mat', price: 0, sell: 105, desc: 'コヅツミのリボン。何度ほどいても、しわにならない。鍛冶屋で、鍛えた装備のわくに入れられる。' },
  [TAG17]: { name: '名前入りの札', type: 'mat', price: 0, sell: 640, desc: '番号を消して、大きな字で名前を書いた札。ツマミーアの、初めての字。鍛冶屋で、鍛えた装備のわくに入れられる。' },
};
// 鍛冶屋の 効果: リボン … 光の 技 ／ じわじわ回復・名前入りの札 … 力の 会心 ／ MPのいずみ
export const C17C_FX_MATS = { [TAPE17]: { weapon: 'el_light', armor: 'regen' }, [TAG17]: { weapon: 'crit', armor: 'mpregen', plus: 1, n: 1 } };

// ───── 合わせの品（第1章・第2章・第3章の 素材）─────
const T = { rarity: 3, src: 'c17cc', forge: true, price: 0, sell: 5600 }, THREE = [{ k: 'el_wind', v: 3 }, { k: 'el_light', v: 3 }], RESIST = { wind: 0.87, light: 0.87 };
const CRAFT = {
  c17ccs_sword: { ...W('sword', 10, 3, 2.12), ...T, name: '名もない大地の剣', bonus: { str: 14, hp: 28 }, fx: THREE, desc: '海岸と山と鉄の森。歩いてきた所の物を、全部合わせて打った剣。力とHPが上がり、風と光の技が少し強くなる。' },
  c17ccs_staff: { ...W('staff', 10, 3, 2.12), ...T, name: '大地のつえ', bonus: { mag: 35, heal: 31 }, fx: THREE, desc: 'つえの先に、小さな大地が乗っている。よく見ると、野営地もある。魔力と回復の力が上がり、風と光の技が少し強くなる。' },
  c17ccs_mantle: { ...A('cloth', 10, 3, 2.38), ...T, name: '大地のマント', bonus: { hp: 58, agi: 14 }, resist: RESIST, desc: '草の色、火の色、氷の色、葉の色。四つの色を、ぬい合わせたマント。だれでも着られる。HPと素早さが上がり、風と光に強くなる。' },
  c17ccs_shield: { ...S(10, 3, 2.78), ...T, name: '大地のたて', bonus: { hp: 38, def: 7 }, resist: RESIST, desc: '表に、大地の地図がほってあるたて。まよった時は、うら返して見る。HPと守りが上がり、風と光に強くなる。' },
};
// レシピ（data/forge.js が 第3幕が 開いて いる 時だけ 足す）
const need = [C17C_SHOP_OPEN], base = (n) => [[IRON_LEAF, n], [RED_CRYSTAL, 3], [BLUE_ICE, 3]];
export const C17C_RECIPES = [
  { id: 'c17ccs_sword', gold: 50000, mats: [...base(6), [KING_SCALE, 1]], open: need },
  { id: 'c17ccs_staff', gold: 50000, mats: [...base(6), [BACK_FLOWER, 1]], open: need },
  { id: 'c17ccs_mantle', gold: 46000, mats: base(5), open: need },
  { id: 'c17ccs_shield', gold: 46000, mats: base(5), open: need },
];

export const ITEMS_C17C = { ...SHOP, ...FUN, ...MATS, ...CRAFT };
export const C17C_SHOP_ADD = Object.keys(SHOP), C17C_FUN = Object.keys(FUN), C17C_CRAFT = Object.keys(CRAFT);
// 読みがな（あいうえお順の ならびかえ）
export const C17C_ITEM_KANA = {
  c17cs_sword: 'なないろのはのけん', c17cs_axe: 'ゆうやけのおの', c17cs_claw: 'はないろのつめ', c17cs_whip: 'にじいろのむち', c17cs_dagger: 'うみいろのないふ', c17cs_staff: 'あさやけのつえ',
  c17cs_mail: 'にじのきのよろい', c17cs_gi: 'そらいろのどうぎ', c17cs_shield: 'なないろのはのたて', c17cs_helm: 'にじいろのかぶと',
  c17cf_boushi: 'おとどけやのぼうし', c17cf_kigurumi: 'こづつみのきぐるみ', c17cf_bag: 'そらとぶにぶくろ', [TAPE17]: 'にもつのりぼん', [TAG17]: 'なまえいりのふだ',
  c17ccs_sword: 'なもないだいちのけん', c17ccs_staff: 'だいちのつえ', c17ccs_mantle: 'だいちのまんと', c17ccs_shield: 'だいちのたて',
};
