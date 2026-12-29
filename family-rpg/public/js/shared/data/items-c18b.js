// 第6部 第1章 第2幕「びんの山」の 品（戦いの 係。items.js で まぜる）※ ネタバレ注意。docs/part6/plan-c18b.md
//
// ・店の ランク 27（C18B_SHOP_ADD。10こ）: 綱と 海の ガラスの 品。売る 所は 札の 家の 行商（shops.js の SHOPS[C18B_SHOP]）
//   武器 6 … 強さは ランク 22〜26 と 同じ 段（職業の ★5〈k 2.14〉より 上に しない）。おまけが ランク 26 より 少し 多い
//   防具 4 … k 2.88〜2.90（data/shop-rank.js の SHOP_RANK_K[27] と 同じ）
// ・合わせの品 2つ（C18B_CRAFT。src: 'c18bc'）: 鍛冶屋の「作る」（C18B_RECIPES）
// ・見た目の 品 4つ（C18B_FUN。src: 'c18bf'）: 強さは 無し・1人 1つ・売れない（宝箱・より道の 係が わたす。id は maps/c18b-names.js の C18B_ITEM）
// ・素材 3つ: 海みがきのガラス（山の 魔物・宝箱）・大ばさみのかけら（綱切り）・響きの栓（声集め）
import { C18B_SHOP_OPEN } from '../maps/c18b-flags.js';
import { STORM_CLOTH, SHIP_IRON } from './items-c18a.js';

const SWORD = [0, 6, 12, 20, 30, 40, 50, 61, 72, 85, 100];
const CLOTH = [0, 5, 10, 14, 17, 22, 27, 33, 39, 46, 54];
const CAT_K = { sword: 1, axe: 1.1, dagger: 0.72, claw: 0.9, whip: 0.85, staff: 0.36, bat: 0.95 };
const ARMOR_K = { cloth: 1, gi: 1.2, heavy: 1.65, robe: 1.1 };
const W = (cat, R, rarity, k) => ({ type: 'weapon', cat, rank: R, rarity, atk: Math.floor(SWORD[R] * CAT_K[cat] * k) });
const A = (armorType, R, rarity, k) => ({ type: 'armor', armorType, rank: R, rarity, def: Math.round(CLOTH[R] * ARMOR_K[armorType] * k) });
const H = (helm, R, rarity, k) => ({ type: 'head', rank: R, rarity, ...(helm ? { helm: true } : {}), def: Math.round(CLOTH[R] * (helm ? 0.6 : 0.4) * k) });
const S = (R, rarity, k) => ({ type: 'shield', rank: R, rarity, def: Math.round(CLOTH[R] * k) });

export const C18B_SHOP = 'c18b_shop'; // 札の 家の 行商（帆守りの若い者ツギ）
export const C18B_SHOP_K = { lo: 2.88, mid: 2.89, hi: 2.9 };
const WK = 2.136, SK = C18B_SHOP_K;
const fx = (k) => [{ k, v: 3 }];
const SHOP = {
  c18bs_sword: { ...W('sword', 10, 0, WK), name: '海ガラスの剣', price: 100400, bonus: { str: 13, hp: 30 }, fx: fx('el_ice'), desc: '波にもまれて、角の取れたガラスを重ねた剣。光にすかすと、海の色をしている。力とHPが少し上がり、氷の技が少し強くなる。' },
  c18bs_axe: { ...W('axe', 10, 0, WK), name: '滑車のオノ', price: 100400, bonus: { hp: 52, str: 8 }, fx: fx('el_wind'), desc: '荷上げの滑車に、刃を付けたオノ。見た目より、ずっと軽くふれる。HPと力が少し上がり、風の技が少し強くなる。' },
  c18bs_claw: { ...W('claw', 10, 0, WK), name: '荷かぎのツメ', price: 98800, bonus: { str: 13, agi: 11 }, fx: fx('el_dark'), desc: '港で、荷を引き寄せるためのかぎ。引くのも、放すのも、手首一つ。力と素早さが少し上がり、闇の技が少し強くなる。' },
  c18bs_whip: { ...W('whip', 10, 0, WK), name: 'もやい綱のムチ', price: 98400, bonus: { agi: 17, def: 8 }, fx: fx('el_wind'), desc: '船を岸につなぐ太い綱を、ほどいて編み直したムチ。素早さと守りが少し上がり、風の技が少し強くなる。' },
  c18bs_dagger: { ...W('dagger', 10, 0, WK), name: '栓抜きのナイフ', price: 98000, bonus: { agi: 24 }, crit: 0.03, fx: fx('el_bolt'), desc: '柄の先が、栓抜きになっているナイフ。使う順番を、まちがえないこと。素早さと会心が上がり、雷の技が少し強くなる。' },
  c18bs_staff: { ...W('staff', 10, 0, 2.12), name: '灯びんのつえ', price: 97000, bonus: { mag: 38, heal: 38 }, fx: fx('el_light'), desc: 'びんの中に、小さな灯を入れたつえ。風の中でも、火は横を向かない。魔力と回復の力が上がり、光の技が少し強くなる。' },
  c18bs_mail: { ...A('heavy', 10, 0, SK.lo), name: '綱編みのよろい', price: 103200, bonus: { hp: 84, str: 8 }, resist: { wind: 0.9 }, desc: '太い綱を、船大工の結び方で編んだよろい。一か所切れても、ほどけない。HPと力が少し上がり、風に少し強くなる。' },
  c18bs_gi: { ...A('gi', 10, 0, SK.mid), name: '帆守りの道着', price: 100600, bonus: { agi: 24, str: 9 }, resist: { wind: 0.9 }, desc: '帆の番をする人の仕事着。背中に、ちょうど帆布が一巻き入る。素早さと力が少し上がり、風に少し強くなる。' },
  c18bs_shield: { ...S(10, 0, SK.mid), name: '樽板のたて', price: 98800, bonus: { hp: 44, def: 7 }, resist: { ice: 0.94, dark: 0.94 }, desc: '水樽のふたを、そのまま使ったたて。水がもれないなら、ほかの物も通さない。HPと守りが少し上がり、氷と闇に、ほんの少し強くなる。' },
  c18bs_helm: { ...H(true, 10, 0, SK.hi), def: 85, name: '霧見のかぶと', price: 99400, bonus: { def: 11, mag: 14 }, resist: { light: 0.9 }, desc: '目の所に、みがいたガラスをはめたかぶと。霧の日でも、足元だけはよく見える。守りと魔力が少し上がり、光に少し強くなる。' }, // def は 85 まで（items-c16a.js の かぶとと 同じ わけ）
};

// 見た目だけ（強さは 無し）・1人 1つ（unique … ゆずる・分解も できない）・売れない（sell 0）
const F = { rank: 5, rarity: 2, src: 'c18bf', unique: true, price: 0, sell: 0 };
const FUN = {
  c18bf_obi: { type: 'acc', ...F, name: '綱の帯', desc: '細い綱を何重にも巻いた帯。結び目は、一度も自分ではほどけた事がない。見た目を楽しむ品で、強さは上がらない。着けると、今のアクセは袋にもどる。' },
  c18bf_megane: { type: 'acc', ...F, name: 'びん底のめがね', desc: 'びんの底を、二つみがいて作っためがね。目の前の人だけ、大きく見える。見た目を楽しむ品で、強さは上がらない。着けると、今のアクセは袋にもどる。' },
  c18bf_maekake: { type: 'armor', armorType: 'cloth', ...F, def: 0, name: '札だらけの前かけ', desc: '小さな札が、何十枚もゆわえてある前かけ。どの札にも、まだ何も書いていない。見た目を楽しむ品で、強さは変わらない。' },
  c18bf_kanzashi: { type: 'acc', ...F, name: 'ガラスのかんざし', desc: '山から出た、いい色のガラスのかんざし。とがった所は、丸めてある。見た目を楽しむ品で、強さは上がらない。着けると、今のアクセは袋にもどる。' },
};

export const SEA_GLASS = 'c18b_glass', SCISSOR18 = 'c18b_blade', CORK18 = 'c18b_cork';
const MATS = {
  [SEA_GLASS]: { name: '海みがきのガラス', type: 'mat', price: 0, sell: 120, desc: '波にみがかれて、すりガラスのようになったかけら。とがった所は、もう無い。鍛冶屋で、鍛えた装備のわくに入れられる。' },
  [SCISSOR18]: { name: '大ばさみのかけら', type: 'mat', price: 0, sell: 740, desc: '綱切りの刃の先。まだ、よく切れる。鍛冶屋で、鍛えた装備のわくに入れられる。' },
  [CORK18]: { name: '響きの栓', type: 'mat', price: 0, sell: 760, desc: '声集めのびんの栓。耳に当てると、だれかが、だれかを呼んでいる。鍛冶屋で、鍛えた装備のわくに入れられる。' },
};
// 鍛冶屋の 効果: ガラス … 氷の 技 ／ MPのいずみ・大ばさみのかけら … 会心 ／ 守り・響きの栓 … 光の 技 ／ HP（下の 2つは 1こで 入り、値が 1 上がる）
export const C18B_FX_MATS = { [SEA_GLASS]: { weapon: 'el_ice', armor: 'mpregen' }, [SCISSOR18]: { weapon: 'crit', armor: 'def', plus: 1, n: 1 }, [CORK18]: { weapon: 'el_light', armor: 'hp', plus: 1, n: 1 } };

// ───── 合わせの品 ─────
const T = { rarity: 3, src: 'c18bc', forge: true, price: 0, sell: 5900 };
const CRAFT = {
  c18bc_staff: { ...W('staff', 10, 3, 2.1), ...T, name: '響きびんのつえ', bonus: { mag: 40, heal: 40 }, fx: [{ k: 'el_light', v: 3 }, { k: 'el_ice', v: 3 }], desc: '色のちがう三本のびんを、輪にして付けたつえ。ふると、三つの音が重なる。魔力と回復の力が上がり、光と氷の技が少し強くなる。' },
  c18bc_shield: { ...S(10, 3, 2.42), ...T, name: '月びんのたて', bonus: { hp: 58, def: 12 }, resist: { wind: 0.9, light: 0.9 }, desc: '山で一番大きなびんの底を、はめこんだたて。夜は、月が中に一つ見える。HPと守りが上がり、風と光に強くなる。' },
};
// レシピ（data/forge.js が この 幕が 開いて いる 時だけ 足す）
const need = [C18B_SHOP_OPEN];
export const C18B_RECIPES = [
  { id: 'c18bc_staff', gold: 53000, mats: [[SEA_GLASS, 6], [STORM_CLOTH, 3], [SCISSOR18, 1]], open: need },
  { id: 'c18bc_shield', gold: 49000, mats: [[SEA_GLASS, 6], [SHIP_IRON, 3], [SCISSOR18, 1]], open: need },
];

export const ITEMS_C18B = { ...SHOP, ...FUN, ...MATS, ...CRAFT };
export const C18B_SHOP_ADD = Object.keys(SHOP), C18B_FUN = Object.keys(FUN), C18B_CRAFT = Object.keys(CRAFT);
// 読みがな（あいうえお順の ならびかえ）
export const C18B_ITEM_KANA = {
  c18bs_sword: 'うみがらすのけん', c18bs_axe: 'かっしゃのおの', c18bs_claw: 'にかぎのつめ', c18bs_whip: 'もやいづなのむち', c18bs_dagger: 'せんぬきのないふ', c18bs_staff: 'あかりびんのつえ',
  c18bs_mail: 'つなあみのよろい', c18bs_gi: 'ほもりのどうぎ', c18bs_shield: 'たるいたのたて', c18bs_helm: 'きりみのかぶと',
  c18bf_obi: 'つなのおび', c18bf_megane: 'びんぞこのめがね', c18bf_maekake: 'ふだだらけのまえかけ', c18bf_kanzashi: 'がらすのかんざし',
  [SEA_GLASS]: 'うみみがきのがらす', [SCISSOR18]: 'おおばさみのかけら', [CORK18]: 'ひびきのせん',
  c18bc_staff: 'ひびきびんのつえ', c18bc_shield: 'つきびんのたて',
};
