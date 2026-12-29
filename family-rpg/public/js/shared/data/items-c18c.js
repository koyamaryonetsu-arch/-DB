// 第6部 第1章 第3幕「帆の下の町」の 品（戦いの 係。items.js で まぜる）※ ネタバレ注意。docs/part6/plan-c18c.md
//
// ・店の ランク 28（C18C_SHOP_ADD。10こ）: 白い 帆布と、つるした 灯の 品。売る 所は 町の 市・帆の 上の ツギ（shops.js の SHOPS[C18C_SHOP]）
//   武器 6 … 強さは ランク 22〜27 と 同じ 段（職業の ★5〈k 2.14〉より 上に しない）。おまけが ランク 27 より 少し 多い
//   防具 4 … k 2.90〜2.92（data/shop-rank.js の SHOP_RANK_K[28] と 同じ）
// ・合わせの品 2つ（C18C_CRAFT。src: 'c18cc'）: 鍛冶屋の「作る」（C18C_RECIPES）
// ・見た目の 品 4つ（C18C_FUN。src: 'c18cf'）: 強さは 無し・1人 1つ・売れない（宝箱・寄り道が わたす。id は maps/c18c-names.js の C18C_ITEM）
// ・素材 3つ: 白帆の糸（帆の 上の 魔物・宝箱）・窓明かりのしん（灯食い）・裂け目のふち布（ほころび）
import { C18C_SHOP_OPEN } from '../maps/c18c-flags.js';
import { STORM_CLOTH, SHIP_IRON } from './items-c18a.js';

const SWORD = [0, 6, 12, 20, 30, 40, 50, 61, 72, 85, 100];
const CLOTH = [0, 5, 10, 14, 17, 22, 27, 33, 39, 46, 54];
const CAT_K = { sword: 1, spear: 0.92, claw: 0.9, fan: 0.66, boomerang: 0.62, staff: 0.36 };
const ARMOR_K = { cloth: 1, gi: 1.2, heavy: 1.65, robe: 1.1 };
const W = (cat, R, rarity, k) => ({ type: 'weapon', cat, rank: R, rarity, atk: Math.floor(SWORD[R] * CAT_K[cat] * k) });
const A = (armorType, R, rarity, k) => ({ type: 'armor', armorType, rank: R, rarity, def: Math.round(CLOTH[R] * ARMOR_K[armorType] * k) });
const H = (helm, R, rarity, k) => ({ type: 'head', rank: R, rarity, ...(helm ? { helm: true } : {}), def: Math.round(CLOTH[R] * (helm ? 0.6 : 0.4) * k) });
const S = (R, rarity, k) => ({ type: 'shield', rank: R, rarity, def: Math.round(CLOTH[R] * k) });

export const C18C_SHOP_K = { lo: 2.9, mid: 2.91, hi: 2.92 };
const WK = 2.138, SK = C18C_SHOP_K;
const fx = (k) => [{ k, v: 3 }];
const SHOP = {
  c18cs_sword: { ...W('sword', 10, 0, WK), name: '帆裁ちの剣', price: 102600, bonus: { str: 13, hp: 33 }, fx: fx('el_light'), desc: '帆を真っ直ぐに裁つための、長い刃。迷うと曲がるので、息を止めてふる。力とHPが少し上がり、光の技が少し強くなる。' },
  c18cs_spear: { ...W('spear', 10, 0, WK), name: '帆針のヤリ', price: 102600, bonus: { str: 11, agi: 13 }, fx: fx('el_wind'), desc: '一番厚い帆をぬう針を、柄にすげたヤリ。糸を通す穴も、そのまま残っている。力と素早さが少し上がり、風の技が少し強くなる。' },
  c18cs_claw: { ...W('claw', 10, 0, WK), name: '滑車番のツメ', price: 101000, bonus: { str: 13, agi: 12 }, fx: fx('el_bolt'), desc: '家をつるす綱を、つかんで止めるための道具。落とした家は、一軒も無いという。力と素早さが少し上がり、雷の技が少し強くなる。' },
  c18cs_fan: { ...W('fan', 10, 0, 2.125), name: '帆布の大うちわ', price: 100200, bonus: { mag: 22, agi: 12 }, fx: fx('el_wind'), desc: '風の来ない町で、風を作るための大うちわ。あおぐと、だれかが必ず振り返る。魔力と素早さが上がり、風の技が少し強くなる。' },
  c18cs_boomerang: { ...W('boomerang', 10, 0, WK), name: '帰り帆のブーメラン', price: 100200, bonus: { agi: 19, str: 7 }, fx: fx('el_ice'), desc: '帆の骨組みを曲げて作ったブーメラン。投げた所へ、必ず帰って来る。素早さと力が少し上がり、氷の技が少し強くなる。' },
  c18cs_staff: { ...W('staff', 10, 0, 2.12), name: 'つり灯のつえ', price: 99200, bonus: { mag: 39, heal: 40 }, fx: fx('el_light'), desc: '町の家にさがる灯を、一つ付けたつえ。朝も夜も、同じ明るさで燃える。魔力と回復の力が上がり、光の技が少し強くなる。' },
  c18cs_mail: { ...A('heavy', 10, 0, SK.lo), name: '丸窓のよろい', price: 105400, bonus: { hp: 88, str: 8 }, resist: { ice: 0.9 }, desc: '船室の丸窓のわくを、胸に当てたよろい。のぞくと、向こう側に自分がいる。HPと力が少し上がり、氷に少し強くなる。' },
  c18cs_robe: { ...A('robe', 10, 0, SK.mid), name: '帆のすそのローブ', price: 102800, bonus: { mag: 25, mp: 24 }, resist: { wind: 0.9 }, desc: '帆のすその、一番やわらかい所で仕立てたローブ。ぬい目は、一つも曲がっていない。魔力とMPが上がり、風に少し強くなる。' },
  c18cs_shield: { ...S(10, 0, SK.mid), name: '当て布のたて', price: 101000, bonus: { hp: 48, def: 7 }, resist: { wind: 0.94, light: 0.94 }, desc: '白い帆布を、三十二枚重ねてぬったたて。布とは思えない音がする。HPと守りが少し上がり、風と光に、ほんの少し強くなる。' },
  c18cs_hat: { ...H(false, 10, 0, SK.hi), name: '灯番の帽子', price: 101600, bonus: { mag: 16, agi: 14 }, resist: { dark: 0.9 }, desc: '灯をつけて回る人の、つばの広い帽子。明かりが、まぶしくない所に来る。魔力と素早さが少し上がり、闇に少し強くなる。' },
};

// 見た目だけ（強さは 無し）・1人 1つ（unique … ゆずる・分解も できない）・売れない（sell 0）
const F = { rank: 5, rarity: 2, src: 'c18cf', unique: true, price: 0, sell: 0 };
const FUN = {
  c18cf_akari: { type: 'acc', ...F, name: '腰の灯', desc: '腰に下げる、小さなランプ。歩くと、足元の影が一つふえる。見た目を楽しむ品で、強さは上がらない。着けると、今のアクセは袋にもどる。' },
  c18cf_eri: { type: 'acc', ...F, name: 'ぬい針のえり止め', desc: '先を丸めた帆針を、えり止めにした物。針の穴に、短い白い糸が通っている。見た目を楽しむ品で、強さは上がらない。着けると、今のアクセは袋にもどる。' },
  c18cf_mado: { type: 'acc', ...F, name: '丸窓の耳飾り', desc: '船の丸窓を、小さくした耳飾り。窓の向こうに、灯が一つともっている。見た目を楽しむ品で、強さは上がらない。着けると、今のアクセは袋にもどる。' },
  c18cf_gaitou: { type: 'armor', armorType: 'cloth', ...F, def: 0, name: '帆守りの外とう', desc: '帆の番をする人が、夜に着る外とう。月の下では、帆と同じ色に見える。見た目を楽しむ品で、強さは変わらない。' },
};

export const SAIL_THREAD = 'c18c_thread', WICK18 = 'c18c_wick', HEM18 = 'c18c_hem';
const MATS = {
  [SAIL_THREAD]: { name: '白帆の糸', type: 'mat', price: 0, sell: 124, desc: '帆をぬう、太くて白い糸。ろうが引いてあって、水をはじく。鍛冶屋で、鍛えた装備のわくに入れられる。' },
  [WICK18]: { name: '窓明かりのしん', type: 'mat', price: 0, sell: 780, desc: '灯食いが落として行った、短い灯しん。火は消えているのに、手の中が明るい。鍛冶屋で、鍛えた装備のわくに入れられる。' },
  [HEM18]: { name: '裂け目のふち布', type: 'mat', price: 0, sell: 800, desc: 'ほころびのふちから、最後に切り取った布。まだ少し、風の方を向く。鍛冶屋で、鍛えた装備のわくに入れられる。' },
};
// 鍛冶屋の 効果: 糸 … 光の 技 ／ HP・窓明かりのしん … 光の 技 ／ MPのいずみ・ふち布 … 風の 技 ／ 守り（下の 2つは 1こで 入り、値が 1 上がる）
export const C18C_FX_MATS = { [SAIL_THREAD]: { weapon: 'el_light', armor: 'hp' }, [WICK18]: { weapon: 'el_light', armor: 'mpregen', plus: 1, n: 1 }, [HEM18]: { weapon: 'el_wind', armor: 'def', plus: 1, n: 1 } };

// ───── 合わせの品 ─────
const T = { rarity: 3, src: 'c18cc', forge: true, price: 0, sell: 6000 };
const CRAFT = {
  c18cc_spear: { ...W('spear', 10, 3, 2.12), ...T, name: '一針のヤリ', bonus: { str: 14, agi: 16 }, fx: [{ k: 'el_light', v: 3 }, { k: 'el_wind', v: 3 }], desc: '白い糸を通した、銀の帆針のヤリ。突いた所から、細い光が一本のびる。力と素早さが上がり、光と風の技が少し強くなる。' },
  c18cc_robe: { ...A('robe', 10, 3, 2.42), ...T, name: '窓明かりのローブ', bonus: { mag: 34, mp: 40 }, resist: { dark: 0.87, ice: 0.87 }, desc: 'すそに、小さな窓を並べてぬったローブ。暗い所で、一つずつ灯がともる。魔力とMPが上がり、闇と氷に強くなる。' },
};
// レシピ（data/forge.js が この 幕が 開いて いる 時だけ 足す）
const need = [C18C_SHOP_OPEN];
export const C18C_RECIPES = [
  { id: 'c18cc_spear', gold: 55000, mats: [[SAIL_THREAD, 6], [SHIP_IRON, 3], [WICK18, 1]], open: need },
  { id: 'c18cc_robe', gold: 51000, mats: [[SAIL_THREAD, 6], [STORM_CLOTH, 3], [WICK18, 1]], open: need },
];

export const ITEMS_C18C = { ...SHOP, ...FUN, ...MATS, ...CRAFT };
export const C18C_SHOP_ADD = Object.keys(SHOP), C18C_FUN = Object.keys(FUN), C18C_CRAFT = Object.keys(CRAFT);
// 読みがな（あいうえお順の ならびかえ）
export const C18C_ITEM_KANA = {
  c18cs_sword: 'ほだちのけん', c18cs_spear: 'ほばりのやり', c18cs_claw: 'かっしゃばんのつめ', c18cs_fan: 'ほぬののおおうちわ', c18cs_boomerang: 'かえりほのぶーめらん', c18cs_staff: 'つりあかりのつえ',
  c18cs_mail: 'まるまどのよろい', c18cs_robe: 'ほのすそのろーぶ', c18cs_shield: 'あてぬののたて', c18cs_hat: 'ひばんのぼうし',
  c18cf_akari: 'こしのあかり', c18cf_eri: 'ぬいばりのえりどめ', c18cf_mado: 'まるまどのみみかざり', c18cf_gaitou: 'ほもりのがいとう',
  [SAIL_THREAD]: 'しらほのいと', [WICK18]: 'まどあかりのしん', [HEM18]: 'さけめのふちぬの',
  c18cc_spear: 'ひとはりのやり', c18cc_robe: 'まどあかりのろーぶ',
};
