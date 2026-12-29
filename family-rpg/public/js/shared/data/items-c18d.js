// 第6部 第1章 第4幕「からの巣」の 品（戦いの 係。items.js で まぜる）※ ネタバレ注意。docs/part6/plan-c18d.md
//
// ・店の ランク 29（C18D_SHOP_ADD。10こ）: 枝・皮・葉の 品。売る 所は 幹 2階の 入口の ツギ（shops.js の SHOPS[C18D_SHOP]）
//   武器 6 … 強さは ランク 22〜28 と 同じ 段（職業の ★5〈k 2.14〉より 上に しない）。おまけが ランク 28 より 少し 多い
//   防具 4 … k 2.92〜2.94（data/shop-rank.js の SHOP_RANK_K[29] と 同じ）
// ・合わせの品 2つ（C18D_CRAFT。src: 'c18dc'）: 鍛冶屋の「作る」（C18D_RECIPES）
// ・見た目の 品 4つ（C18D_FUN。src: 'c18df'）: 強さは 無し・1人 1つ・売れない（人が 手渡す）
// ・素材 4つ: 若枝の皮（森の 魔物・宝箱）・息の葉（幹の 魔物・宝箱）・借り物の枝（借り巣）・風だまりのこぶ（息づまり・大息づまり）
import { C18D_SHOP_OPEN } from '../maps/c18d-flags.js';
import { SAIL_THREAD } from './items-c18c.js';

const SWORD = [0, 6, 12, 20, 30, 40, 50, 61, 72, 85, 100];
const CLOTH = [0, 5, 10, 14, 17, 22, 27, 33, 39, 46, 54];
const CAT_K = { sword: 1, axe: 1.1, dagger: 0.72, whip: 0.85, staff: 0.36, bat: 0.95, fan: 0.66 };
const ARMOR_K = { cloth: 1, gi: 1.2, heavy: 1.65, robe: 1.1 };
const W = (cat, R, rarity, k) => ({ type: 'weapon', cat, rank: R, rarity, atk: Math.floor(SWORD[R] * CAT_K[cat] * k) });
const A = (armorType, R, rarity, k) => ({ type: 'armor', armorType, rank: R, rarity, def: Math.round(CLOTH[R] * ARMOR_K[armorType] * k) });
const H = (helm, R, rarity, k) => ({ type: 'head', rank: R, rarity, ...(helm ? { helm: true } : {}), def: Math.round(CLOTH[R] * (helm ? 0.6 : 0.4) * k) });
const S = (R, rarity, k) => ({ type: 'shield', rank: R, rarity, def: Math.round(CLOTH[R] * k) });

export const C18D_SHOP_K = { lo: 2.92, mid: 2.93, hi: 2.94 };
const WK = 2.139, SK = C18D_SHOP_K; // 斧・こん棒・短剣は、宝の地図の 主の 武器（j5）に 1つ とどかない 数を じかに 書く（店の 品より、集めて 手に 入れる 品が 強い: test/job5-r117.test.js）
const fx = (k) => [{ k, v: 3 }];
const SHOP = {
  c18ds_sword: { ...W('sword', 10, 0, WK), name: '年輪の剣', price: 104800, bonus: { str: 14, hp: 34 }, fx: fx('el_wind'), desc: '大きな木から落ちた枝を、丸ごとけずり出した剣。刃の横に、年輪が百ほど見える。力とHPが少し上がり、風の技が少し強くなる。' },
  c18ds_axe: { ...W('axe', 10, 0, WK), atk: 234, name: '枝打ちのオノ', price: 104800, bonus: { hp: 58, str: 9 }, fx: fx('el_fire'), desc: '黒くなった枝だけを、落とすためのオノ。白い枝には、なぜか当たらない。HPと力が少し上がり、炎の技が少し強くなる。' },
  c18ds_bat: { ...W('bat', 10, 0, WK), atk: 202, name: '根っこのこん棒', price: 103600, bonus: { str: 15, def: 7 }, fx: fx('el_bolt'), desc: '根の曲がりを、そのまま持ち手にしたこん棒。持つと、少し下へ引かれる。力と守りが少し上がり、雷の技が少し強くなる。' },
  c18ds_whip: { ...W('whip', 10, 0, WK), name: '若枝のムチ', price: 102800, bonus: { agi: 19, def: 8 }, fx: fx('el_light'), desc: '皮の白い、若い枝をよって作ったムチ。よくしなって、必ずもどる。素早さと守りが少し上がり、光の技が少し強くなる。' },
  c18ds_dagger: { ...W('dagger', 10, 0, WK), atk: 153, name: '巣作りのナイフ', price: 102400, bonus: { agi: 26 }, crit: 0.03, fx: fx('el_ice'), desc: '枝のはしを、ななめに切るための小さな刃。長さは、いつも同じにそろう。素早さと会心が上がり、氷の技が少し強くなる。' },
  c18ds_staff: { ...W('staff', 10, 0, 2.12), name: '一枚葉のつえ', price: 101400, bonus: { mag: 40, heal: 42 }, fx: fx('el_light'), desc: '葉を一枚だけ残した枝のつえ。どこにいても、足元に、丸い光が一つ落ちる。魔力と回復の力が上がり、光の技が少し強くなる。' },
  c18ds_robe: { ...A('robe', 10, 0, SK.mid), name: '葉重ねのローブ', price: 105000, bonus: { mag: 26, mp: 26 }, resist: { dark: 0.9 }, desc: '落ちた葉を、色の順に重ねてぬったローブ。歩くと、後ろから足音がする。魔力とMPが上がり、闇に少し強くなる。' },
  c18ds_gi: { ...A('gi', 10, 0, SK.lo), name: '木登りの道着', price: 104600, bonus: { agi: 26, str: 9 }, resist: { bolt: 0.9 }, desc: 'ひざとひじに、当て皮のある道着。一番上まで登った人は、まだいない。素早さと力が少し上がり、雷に少し強くなる。' },
  c18ds_shield: { ...S(10, 0, SK.mid), name: '厚皮のたて', price: 103200, bonus: { hp: 50, def: 8 }, resist: { fire: 0.94, wind: 0.94 }, desc: '自然にはがれた、厚い木の皮のたて。古いつめの跡が、三本ある。HPと守りが少し上がり、炎と風に、ほんの少し強くなる。' },
  c18ds_helm: { ...H(true, 10, 0, SK.hi), def: 85, name: '木の実のかぶと', price: 103800, bonus: { def: 12, mag: 15 }, resist: { ice: 0.9 }, desc: '大きな木の実の殻を、半分に割ったかぶと。中は、とても静か。守りと魔力が少し上がり、氷に少し強くなる。' },
};

// 見た目だけ（強さは 無し）・1人 1つ（unique … ゆずる・分解も できない）・売れない（sell 0）
const F = { rank: 5, rarity: 2, src: 'c18df', unique: true, price: 0, sell: 0 };
const LOOK = '見た目を楽しむ品で、強さは変わらない。', LOOK_ACC = '見た目を楽しむ品で、強さは上がらない。着けると、今のアクセは袋にもどる。'; // アクセには 見た目の わくが ない（着けると 本物が 外れる）
const FUN = {
  c18df_su: { type: 'head', ...F, def: 0, name: '落ちた巣の帽子', desc: `落ちていた、八つ目の巣。大きさが、頭だった。${LOOK}` },
  c18df_maekake: { type: 'armor', armorType: 'cloth', ...F, def: 0, name: '若い帆ぬいの前かけ', desc: `四十二年、取りに来ない人の物。すそのぬい目が、細かい。${LOOK}` },
  c18df_erimaki: { type: 'acc', ...F, name: '白い羽のえり巻き', desc: `幹に落ちていた羽を、もどる針でぬった物。とても軽い。${LOOK_ACC}` },
  c18df_tsue: { type: 'weapon', cat: 'staff', ...F, atk: 0, name: '枝のつえ', desc: `年寄りが、うろまで登った枝。はしごの事は、内緒。${LOOK}` },
};

export const BARK18 = 'c18d_kawa', LEAF18 = 'c18d_iki_ha', TWIG18 = 'c18d_kareeda', KNOB18 = 'c18d_kobu';
const MATS = {
  [BARK18]: { name: '若枝の皮', type: 'mat', price: 0, sell: 128, desc: '皮の白い、若い枝からはがれた皮。曲げても、すぐ、もどる。鍛冶屋で、鍛えた装備のわくに入れられる。' },
  [LEAF18]: { name: '息の葉', type: 'mat', price: 0, sell: 132, desc: '木が息をするたび、ふくらむ葉。手のひらに置くと、少しだけ動く。鍛冶屋で、鍛えた装備のわくに入れられる。' },
  [TWIG18]: { name: '借り物の枝', type: 'mat', price: 0, sell: 820, desc: '借り巣の体に、さしてあった枝。よその巣の匂いが、三つする。鍛冶屋で、鍛えた装備のわくに入れられる。' },
  [KNOB18]: { name: '風だまりのこぶ', type: 'mat', price: 0, sell: 840, desc: '息づまりがまとっていた、木のこぶ。ふると、中で、ふう、と言う。鍛冶屋で、鍛えた装備のわくに入れられる。' },
};
// 鍛冶屋の 効果: 皮 … 風の 技 ／ 守り・息の葉 … 光の 技 ／ MPのいずみ・借り物の枝 … 会心 ／ HP・こぶ … 風の 技 ／ MPのいずみ（下の 2つは 1こで 入り、値が 1 上がる）
export const C18D_FX_MATS = { [BARK18]: { weapon: 'el_wind', armor: 'def' }, [LEAF18]: { weapon: 'el_light', armor: 'mpregen' }, [TWIG18]: { weapon: 'crit', armor: 'hp', plus: 1, n: 1 }, [KNOB18]: { weapon: 'el_wind', armor: 'mpregen', plus: 1, n: 1 } };

// ───── 合わせの品 ─────
const T = { rarity: 3, src: 'c18dc', forge: true, price: 0, sell: 6100 };
const CRAFT = {
  c18dc_fan: { ...W('fan', 10, 3, 2.1), ...T, name: '息の葉のおうぎ', bonus: { mag: 26, agi: 16 }, fx: [{ k: 'el_wind', v: 3 }, { k: 'el_light', v: 3 }], desc: '大きな息の葉を、五枚重ねたおうぎ。あおがなくても、少しだけ風が来る。魔力と素早さが上がり、風と光の技が少し強くなる。' },
  c18dc_mail: { ...A('heavy', 10, 3, 2.42), ...T, name: '若枝編みのよろい', bonus: { hp: 118, def: 12 }, resist: { wind: 0.87, bolt: 0.87 }, desc: '白い若枝を、巣と同じ編み方で組んだよろい。へこんでも、次の朝には直っている。HPと守りが上がり、風と雷に強くなる。' },
};
// レシピ（data/forge.js が この 幕が 開いて いる 時だけ 足す）
const need = [C18D_SHOP_OPEN];
export const C18D_RECIPES = [
  { id: 'c18dc_fan', gold: 57000, mats: [[LEAF18, 6], [BARK18, 3], [TWIG18, 1]], open: need },
  { id: 'c18dc_mail', gold: 53000, mats: [[BARK18, 6], [SAIL_THREAD, 3], [TWIG18, 1]], open: need },
];

export const ITEMS_C18D = { ...SHOP, ...FUN, ...MATS, ...CRAFT };
export const C18D_SHOP_ADD = Object.keys(SHOP), C18D_FUN = Object.keys(FUN), C18D_CRAFT = Object.keys(CRAFT);
// 読みがな（あいうえお順の ならびかえ）
export const C18D_ITEM_KANA = {
  c18ds_sword: 'ねんりんのけん', c18ds_axe: 'えだうちのおの', c18ds_bat: 'ねっこのこんぼう', c18ds_whip: 'わかえだのむち', c18ds_dagger: 'すづくりのないふ', c18ds_staff: 'いちまいはのつえ',
  c18ds_robe: 'はがさねのろーぶ', c18ds_gi: 'きのぼりのどうぎ', c18ds_shield: 'あつかわのたて', c18ds_helm: 'きのみのかぶと',
  c18df_su: 'すのぼうし', c18df_maekake: 'わかいほぬいのまえかけ', c18df_erimaki: 'しろいはねのえりまき', c18df_tsue: 'えだのつえ',
  [BARK18]: 'わかえだのかわ', [LEAF18]: 'いきのは', [TWIG18]: 'かりもののえだ', [KNOB18]: 'かぜだまりのこぶ',
  c18dc_fan: 'いきのはのおうぎ', c18dc_mail: 'わかえだあみのよろい',
};
