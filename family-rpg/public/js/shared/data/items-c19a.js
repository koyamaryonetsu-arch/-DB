// 第6部 第2章 第1幕の 品（戦いの 係。items.js で まぜる）※ ネタバレ注意。docs/part6/plan-c19.md
//
// ・店の ランク 30（C19A_SHOP_ADD。10こ）: 種の 島と 雨の 島の 道具から 作った 品。売る 所は 種の 島の 浜の オクミ（shops.js の SHOPS[C19A_SHOP]）
//   武器 6 … 強さは ランク 22〜29 と 同じ 段（職業の ★5〈k 2.14〉より 上に しない）。おまけが ランク 29 より 少し 多い
//   防具 4 … k 2.94〜2.96（data/shop-rank.js の SHOP_RANK_K[30] と 同じ）
// ・合わせの品 2つ（C19A_CRAFT。src: 'c19ac'）: 鍛冶屋の「作る」（C19A_RECIPES）
// ・見た目の 品 4つ（C19A_FUN。src: 'c19af'）: 強さは 無し。草かんむり・水明かりのランタンは より道の ほうび（1人 1つ）・雨よけの大葉・種まきの前かけは 店（C19A_SHOP_FUN）
// ・素材 4つ: 根のひげ（種の 島の 魔物・宝箱）・雨の糸（雨の 島の 魔物・宝箱）・太ったひげ（ねこそぎ）・四十年のしずく（ながあめ）
import { C19A_SHOP_OPEN } from '../maps/c19a-flags.js';
import { C19A_ITEM } from '../maps/c19a-names.js';
import { SAIL_THREAD } from './items-c18c.js';

const SWORD = [0, 6, 12, 20, 30, 40, 50, 61, 72, 85, 100];
const CLOTH = [0, 5, 10, 14, 17, 22, 27, 33, 39, 46, 54];
const CAT_K = { sword: 1, spear: 0.92, axe: 1.1, claw: 0.9, fan: 0.66, boomerang: 0.62, staff: 0.36 };
const ARMOR_K = { cloth: 1, gi: 1.2, heavy: 1.65, robe: 1.1 };
const W = (cat, R, rarity, k) => ({ type: 'weapon', cat, rank: R, rarity, atk: Math.floor(SWORD[R] * CAT_K[cat] * k) });
const A = (armorType, R, rarity, k) => ({ type: 'armor', armorType, rank: R, rarity, def: Math.round(CLOTH[R] * ARMOR_K[armorType] * k) });
const H = (helm, R, rarity, k) => ({ type: 'head', rank: R, rarity, ...(helm ? { helm: true } : {}), def: Math.round(CLOTH[R] * (helm ? 0.6 : 0.4) * k) });
const S = (R, rarity, k) => ({ type: 'shield', rank: R, rarity, def: Math.round(CLOTH[R] * k) });

export const C19A_SHOP_K = { lo: 2.94, mid: 2.95, hi: 2.96 };
const WK = 2.139, SK = C19A_SHOP_K; // 斧は、宝の地図の 主の 武器（j5）に 1つ とどかない 数を じかに 書く（店の 品より、集めて 手に 入れる 品が 強い: test/job5-r117.test.js）
const fx = (k) => [{ k, v: 3 }];
const SHOP = {
  c19as_sword: { ...W('sword', 10, 0, WK), name: '草なぎの長刃', price: 107000, bonus: { str: 15, hp: 36 }, fx: fx('el_wind'), desc: '背より高い草を、一度で横に払うための、長い刃。切った草は、同じ向きにたおれる。力とHPが少し上がり、風の技が少し強くなる。' },
  c19as_spear: { ...W('spear', 10, 0, WK), name: '支え木のヤリ', price: 107000, bonus: { str: 13, agi: 15 }, fx: fx('el_light'), desc: '曲がりかけの木を支えていた、真っ直ぐな棒のヤリ。立てておくと、つるが巻く。力と素早さが少し上がり、光の技が少し強くなる。' },
  c19as_axe: { ...W('axe', 10, 0, WK), atk: 234, name: '根切りのオノ', price: 107000, bonus: { hp: 62, str: 9 }, fx: fx('el_fire'), desc: '土の中の根を、手さぐりで切るためのオノ。刃は厚く、柄は短い。HPと力が少し上がり、炎の技が少し強くなる。' },
  c19as_claw: { ...W('claw', 10, 0, WK), name: '草かきのツメ', price: 105400, bonus: { str: 14, agi: 13 }, fx: fx('el_dark'), desc: '畑の草をかき集める道具を、手にはめられるようにしたツメ。力と素早さが少し上がり、闇の技が少し強くなる。' },
  c19as_boomerang: { ...W('boomerang', 10, 0, WK), name: '水切りのブーメラン', price: 104600, bonus: { agi: 21, str: 8 }, fx: fx('el_ice'), desc: '水の上を、いくつもはねてから、手にもどる平たい石。素早さと力が少し上がり、氷の技が少し強くなる。' },
  c19as_staff: { ...W('staff', 10, 0, 2.12), name: '雨だれのつえ', price: 103600, bonus: { mag: 41, heal: 44 }, fx: fx('el_bolt'), desc: '先から、いつも一つ、しずくが落ちるつえ。落ちた所は、すぐかわく。魔力と回復の力が上がり、雷の技が少し強くなる。' },
  c19as_mail: { ...A('heavy', 10, 0, SK.lo), name: '井戸ぶたのよろい', price: 109800, bonus: { hp: 96, str: 9 }, resist: { ice: 0.9 }, desc: '古い井戸の、鉄のふたを打ち直したよろい。たたくと、深い所の音がする。HPと力が少し上がり、氷に少し強くなる。' },
  c19as_robe: { ...A('robe', 10, 0, SK.mid), name: '帆がさのローブ', price: 107200, bonus: { mag: 27, mp: 28 }, resist: { bolt: 0.9 }, desc: '古い帆のかさを、ほどいて仕立て直したローブ。雨が、すべって落ちる。魔力とMPが上がり、雷に少し強くなる。' },
  c19as_shield: { ...S(10, 0, SK.mid), name: '水門のたて', price: 105400, bonus: { hp: 52, def: 8 }, resist: { ice: 0.94, bolt: 0.94 }, desc: '水を止めていた板に、持ち手を付けたたて。真ん中に、水の高さの跡が残る。HPと守りが少し上がり、氷と雷に、ほんの少し強くなる。' },
  c19as_hat: { ...H(false, 10, 0, SK.hi), name: '畑番の帽子', price: 106000, bonus: { mag: 17, agi: 15 }, resist: { wind: 0.9 }, desc: '一日中、日の下にいる人の、つばの広い帽子。裏に、種をしまう所がある。魔力と素早さが少し上がり、風に少し強くなる。' },
};

// 見た目だけ（強さは 無し）・売れない（sell 0）。より道の ほうびは 1人 1つ（unique … ゆずる・分解も できない）
const F = { rank: 5, rarity: 2, src: 'c19af', sell: 0 }, GIFT = { ...F, unique: true, price: 0 };
const LOOK = '見た目を楽しむ品で、強さは変わらない。', LOOK_ACC = '見た目を楽しむ品で、強さは上がらない。着けると、今のアクセは袋にもどる。'; // アクセには 見た目の わくが ない（items-c18d.js と 同じ）
const SHOP_FUN = {
  [C19A_ITEM.ooba]: { type: 'head', ...F, price: 18000, def: 0, name: '雨よけの大葉', desc: `雨の島で育った、大きな葉。一まいずつ、選んだ物。${LOOK}` },
  [C19A_ITEM.maekake]: { type: 'armor', armorType: 'cloth', ...F, price: 24000, def: 0, name: '種まきの前かけ', desc: `ポケットが、九つ。一つだけ、底が抜けている。${LOOK}` },
};
const FUN = {
  [C19A_ITEM.kanmuri]: { type: 'head', ...GIFT, def: 0, name: '草かんむり', desc: `抜いた草で編んだかんむり。日がたっても、まだ青い。${LOOK}` },
  [C19A_ITEM.akari]: { type: 'acc', ...GIFT, name: '水明かりのランタン', desc: `丸いびんの水の中で、灯が一つ、ゆれている。${LOOK_ACC}` },
  ...SHOP_FUN,
};

export const HIGE19 = C19A_ITEM.hige, ITO19 = C19A_ITEM.ito, FUTO19 = 'c19a_futohige', SHIZUKU19 = 'c19a_shizuku';
const MATS = {
  [HIGE19]: { name: '根のひげ', type: 'mat', price: 0, sell: 136, desc: '細い根。水につけると、朝までに、指一本分、のびている。鍛冶屋で、鍛えた装備のわくに入れられる。' },
  [ITO19]: { name: '雨の糸', type: 'mat', price: 0, sell: 136, desc: 'やまない雨を、つむいだ糸。乾かしても、しめっている。鍛冶屋で、鍛えた装備のわくに入れられる。' },
  [FUTO19]: { name: '太ったひげ', type: 'mat', price: 0, sell: 860, desc: 'ねこそぎが放した、一番太いひげ。先に、土が少し付いている。鍛冶屋で、鍛えた装備のわくに入れられる。' },
  [SHIZUKU19]: { name: '四十年のしずく', type: 'mat', price: 0, sell: 860, desc: 'ながあめが、最後に落とした一つぶ。手のひらで、丸いまま、転がる。鍛冶屋で、鍛えた装備のわくに入れられる。' },
};
// 鍛冶屋の 効果: ひげ … 闇の 技 ／ HP・雨の糸 … 氷の 技 ／ MPのいずみ・太ったひげ … 会心 ／ 守り・しずく … 雷の 技 ／ MPのいずみ（下の 2つは 1こで 入り、値が 1 上がる）
export const C19A_FX_MATS = { [HIGE19]: { weapon: 'el_dark', armor: 'hp' }, [ITO19]: { weapon: 'el_ice', armor: 'mpregen' }, [FUTO19]: { weapon: 'crit', armor: 'def', plus: 1, n: 1 }, [SHIZUKU19]: { weapon: 'el_bolt', armor: 'mpregen', plus: 1, n: 1 } };

// ───── 合わせの品 ─────
const T = { rarity: 3, src: 'c19ac', forge: true, price: 0, sell: 6300 };
const CRAFT = {
  c19ac_claw: { ...W('claw', 10, 3, 2.12), ...T, name: '根ひげのツメ', bonus: { str: 17, agi: 16 }, fx: [{ k: 'el_dark', v: 3 }, { k: 'el_wind', v: 3 }], desc: '太いひげを、指にそわせて編んだツメ。土にさすと、少しだけ、のびる。力と素早さが上がり、闇と風の技が少し強くなる。' },
  c19ac_mantle: { ...A('cloth', 10, 3, 2.42), ...T, name: '雨糸の外とう', bonus: { hp: 68, mp: 40 }, resist: { ice: 0.87, bolt: 0.87 }, desc: '雨の糸で織った外とう。着ると、雨の音だけが、遠くなる。HPとMPが上がり、氷と雷に強くなる。' },
};
// レシピ（data/forge.js が この 幕が 開いて いる 時だけ 足す）
const need = [C19A_SHOP_OPEN];
export const C19A_RECIPES = [
  { id: 'c19ac_claw', gold: 59000, mats: [[HIGE19, 6], [ITO19, 3], [FUTO19, 1]], open: need },
  { id: 'c19ac_mantle', gold: 55000, mats: [[ITO19, 6], [SAIL_THREAD, 3], [SHIZUKU19, 1]], open: need },
];

export const ITEMS_C19A = { ...SHOP, ...FUN, ...MATS, ...CRAFT };
export const C19A_SHOP_ADD = Object.keys(SHOP), C19A_SHOP_FUN = Object.keys(SHOP_FUN), C19A_FUN = Object.keys(FUN), C19A_CRAFT = Object.keys(CRAFT);
// 読みがな（あいうえお順の ならびかえ）
export const C19A_ITEM_KANA = {
  c19as_sword: 'くさなぎのながば', c19as_spear: 'ささえぎのやり', c19as_axe: 'ねきりのおの', c19as_claw: 'くさかきのつめ', c19as_boomerang: 'みずきりのぶーめらん', c19as_staff: 'あまだれのつえ',
  c19as_mail: 'いどぶたのよろい', c19as_robe: 'ほがさのろーぶ', c19as_shield: 'すいもんのたて', c19as_hat: 'はたけばんのぼうし',
  [C19A_ITEM.kanmuri]: 'くさかんむり', [C19A_ITEM.ooba]: 'あまよけのおおば', [C19A_ITEM.akari]: 'みずあかりのらんたん', [C19A_ITEM.maekake]: 'たねまきのまえかけ',
  [HIGE19]: 'ねのひげ', [ITO19]: 'あめのいと', [FUTO19]: 'ふとったひげ', [SHIZUKU19]: 'よんじゅうねんのしずく',
  c19ac_claw: 'ねひげのつめ', c19ac_mantle: 'あめいとのがいとう',
};
